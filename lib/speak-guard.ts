import { createHash, randomUUID } from "node:crypto";
import { getCache } from "@vercel/functions";

/**
 * Origin and Referer are a browser courtesy, not a lock: a non-browser
 * client can send either header. Missing headers, or a host that is not
 * this site, never reach Azure. The counters below still apply when the
 * headers are spoofed.
 *
 * Each counter is a list with one entry per request, kept in Vercel Runtime
 * Cache under the namespace pigin-speak. That cache is per region, shared by
 * every Hobby project on the team, and evictable, so this is a cap rather than
 * a global ledger. Off Vercel the same API falls back to process memory.
 *
 * The cache cannot add to a number, and it answers each read from one of
 * several copies that can be two seconds old. In quick use about 40% of reads
 * were out of date, and a burst of requests ran on up to 50 servers at once
 * (measured 2026-12-22). A single number went wrong both ways: it refused
 * visitors who were under the limit, and it lost count of others. With a list,
 * servers can merge what each of them knows, and a request can check that its
 * own entry was kept.
 *
 * A request whose entry never shows up is denied, because a dropped cache
 * write must not fail open onto Azure.
 *
 * On Vercel, x-real-ip and x-forwarded-for are replaced with the connecting
 * client. Off Vercel those headers are caller-controlled.
 */
export const PRODUCTION_SPEAK_HOSTS = [
  "pigin.ca",
  "www.pigin.ca",
  "pigin-translator.vercel.app",
] as const;

export const SPEAK_LIMITS = {
  // Word by word makes one request per word, so this covers a few sentences.
  burstRequests: 30,
  burstWindowMs: 10 * 60 * 1000,
  visitorDailyRequests: 60,
  visitorDailyCharacters: 16_000,
  globalDailyRequests: 160,
  globalDailyCharacters: 30_000,
  dailyWindowMs: 24 * 60 * 60 * 1000,
} as const;

/** Reads of a list at a time. Each one may reach a different copy. */
const COPIES = 3;
/**
 * Pauses between writing an entry and checking that it was kept. The first is
 * longer than another server takes to read a list and write over it, and is
 * nearly always enough.
 */
const SETTLE_MS = [15, 25, 40, 60, 100, 150, 250, 400] as const;
/** Lists that one server keeps in memory. */
const REMEMBERED_KEYS = 1_000;

const DAY_TTL_SECONDS = SPEAK_LIMITS.dailyWindowMs / 1000;
const GLOBAL_KEY = "global";

export type SpeakCounterStore = {
  get(key: string): Promise<unknown>;
  set(key: string, value: unknown, ttlSeconds: number): Promise<void>;
};

export type SpeakAccess =
  | { ok: true }
  | { ok: false; status: 403 | 429; message: string };

type Entry = { id: string; at: number; chars: number };

type SpeakEnv = Record<string, string | undefined>;

const SITE_DENIED: SpeakAccess = {
  ok: false,
  status: 403,
  message: "Cloud speech is only available on this site.",
};

const LIMITED: SpeakAccess = {
  ok: false,
  status: 429,
  message: "Cloud speech is limited right now.",
};

/** The entries that this server knows of, for each store and key. */
const remembered = new WeakMap<SpeakCounterStore, Map<string, Entry[]>>();

let sharedStore: SpeakCounterStore | undefined;

export function speakCounterStore(): SpeakCounterStore {
  if (!sharedStore) {
    const cache = getCache({ namespace: "pigin-speak" });
    sharedStore = {
      get: (key) => cache.get(key),
      set: (key, value, ttlSeconds) =>
        cache.set(key, value, {
          ttl: ttlSeconds,
          name: key === GLOBAL_KEY ? "pigin-speak-global" : "pigin-speak-visitor",
        }),
    };
  }
  return sharedStore;
}

export function createMemorySpeakStore(
  now: () => number = Date.now,
): SpeakCounterStore {
  const entries = new Map<string, { raw: string; expiresAt: number }>();
  return {
    async get(key) {
      const entry = entries.get(key);
      if (!entry) return null;
      if (entry.expiresAt <= now()) {
        entries.delete(key);
        return null;
      }
      return JSON.parse(entry.raw) as unknown;
    },
    async set(key, value, ttlSeconds) {
      entries.set(key, {
        raw: JSON.stringify(value),
        expiresAt: now() + ttlSeconds * 1000,
      });
    },
  };
}

export function clientAddress(headers: Headers): string {
  return (
    firstAddress(headers.get("x-real-ip")) ??
    firstAddress(headers.get("x-forwarded-for")) ??
    "unknown"
  );
}

export async function decideSpeakAccess(input: {
  origin: string | null;
  referer: string | null;
  ip: string;
  textLength: number;
  now: number;
  env: SpeakEnv;
  store: SpeakCounterStore;
  wait?: (ms: number) => Promise<void>;
}): Promise<SpeakAccess> {
  const host = requestHost(input.origin, input.referer);
  if (!host || !hostAllowed(host, input.env)) return SITE_DENIED;

  const { store, now, wait = sleep } = input;
  const chars = Math.max(0, Math.floor(input.textLength));
  const entry: Entry = { id: randomUUID().slice(0, 8), at: now, chars };
  const claim = (key: string, isFull: (others: Entry[]) => boolean) =>
    claimPlace({ store, key, entry, wait, isFull });

  try {
    // One after the other, so that a visitor who is over their own limit does
    // not use up the shared one.
    const allowed =
      (await claim(`v:${visitorHash(input.ip)}`, (others) => {
        const recent = others.filter(({ at }) => now - at < SPEAK_LIMITS.burstWindowMs);
        return (
          recent.length >= SPEAK_LIMITS.burstRequests ||
          others.length >= SPEAK_LIMITS.visitorDailyRequests ||
          totalChars(others) + chars > SPEAK_LIMITS.visitorDailyCharacters
        );
      })) &&
      (await claim(
        GLOBAL_KEY,
        (others) =>
          others.length >= SPEAK_LIMITS.globalDailyRequests ||
          totalChars(others) + chars > SPEAK_LIMITS.globalDailyCharacters,
      ));
    return allowed ? { ok: true } : LIMITED;
  } catch {
    return LIMITED;
  }
}

/** Adds an entry to a list. True once the entry is known to have been kept. */
async function claimPlace({
  store,
  key,
  entry,
  wait,
  isFull,
}: {
  store: SpeakCounterStore;
  key: string;
  entry: Entry;
  wait: (ms: number) => Promise<void>;
  isFull: (others: Entry[]) => boolean;
}): Promise<boolean> {
  // What this server remembers can be enough to refuse without any reads.
  if (isFull(recall(store, key, entry.at))) return false;
  let known = merge(...(await readCopies(store, key, entry.at)));

  for (const pause of SETTLE_MS) {
    // Nothing may be awaited between recalling and remembering, so that
    // parallel requests on this server always see each other.
    known = merge(known, recall(store, key, entry.at));
    if (isFull(known.filter(({ id }) => id !== entry.id))) return false;
    const written = merge(known, [entry]);
    remember(store, key, written);
    await store.set(key, written, DAY_TTL_SECONDS);

    await wait(pause);
    const copies = await readCopies(store, key, entry.at);
    const kept = copies.some((copy) => includes(copy, entry));
    // Another server wrote its own list without having seen this entry.
    const overtaken = copies.some(
      (copy) => !includes(copy, entry) && copy.some((other) => !includes(written, other)),
    );
    if (kept && !overtaken) return true;
    known = merge(known, ...copies);
  }
  return false;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readCopies(
  store: SpeakCounterStore,
  key: string,
  now: number,
): Promise<Entry[][]> {
  return Promise.all(
    Array.from({ length: COPIES }, async () => currentEntries(await store.get(key), now)),
  );
}

function recall(store: SpeakCounterStore, key: string, now: number): Entry[] {
  return currentEntries(remembered.get(store)?.get(key), now);
}

function remember(store: SpeakCounterStore, key: string, entries: Entry[]): void {
  const memory = remembered.get(store) ?? new Map<string, Entry[]>();
  remembered.set(store, memory);
  // Newest last, so the visitor seen longest ago is the one dropped.
  memory.delete(key);
  memory.set(key, entries);
  if (memory.size > REMEMBERED_KEYS) {
    const [oldest] = memory.keys();
    memory.delete(oldest);
  }
}

function requestHost(origin: string | null, referer: string | null): string | null {
  const originValue = origin?.trim() ?? "";
  if (originValue) return headerHost(originValue);
  return headerHost(referer?.trim() ?? "");
}

function headerHost(value: string): string | null {
  if (!value || value === "null") return null;
  try {
    return normalizeHost(new URL(value).hostname);
  } catch {
    return null;
  }
}

function hostAllowed(host: string, env: SpeakEnv): boolean {
  if ((PRODUCTION_SPEAK_HOSTS as readonly string[]).includes(host)) return true;
  for (const key of [
    "VERCEL_URL",
    "VERCEL_BRANCH_URL",
    "VERCEL_PROJECT_PRODUCTION_URL",
  ]) {
    const allowed = envHost(env[key]);
    if (allowed && allowed === host) return true;
  }
  if (!env.VERCEL) {
    return host === "localhost" || host === "127.0.0.1" || host === "::1";
  }
  return false;
}

function normalizeHost(hostname: string): string {
  return hostname.replace(/^\[|\]$/g, "").replace(/\.$/, "").toLowerCase();
}

function envHost(value: string | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  try {
    const withProtocol = trimmed.includes("://") ? trimmed : `https://${trimmed}`;
    return normalizeHost(new URL(withProtocol).hostname);
  } catch {
    return null;
  }
}

function firstAddress(value: string | null): string | null {
  const first = value?.split(",")[0]?.trim().toLowerCase() ?? "";
  if (!first || first.length > 64) return null;
  if (!/^[0-9a-f:.]+$/.test(first)) return null;
  return first;
}

function visitorHash(ip: string): string {
  return createHash("sha256").update(`pigin-speak:${ip}`).digest("hex").slice(0, 32);
}

/** The entries of the last 24 hours. Anything else in the cache is ignored. */
function currentEntries(value: unknown, now: number): Entry[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (entry): entry is Entry =>
      typeof entry?.id === "string" &&
      typeof entry.at === "number" &&
      typeof entry.chars === "number" &&
      Math.abs(now - entry.at) < SPEAK_LIMITS.dailyWindowMs,
  );
}

function merge(...lists: Entry[][]): Entry[] {
  return [...new Map(lists.flat().map((entry) => [entry.id, entry])).values()];
}

function includes(list: Entry[], entry: Entry): boolean {
  return list.some(({ id }) => id === entry.id);
}

function totalChars(entries: Entry[]): number {
  return entries.reduce((total, { chars }) => total + chars, 0);
}
