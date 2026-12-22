import { createHash, randomUUID } from "node:crypto";
import { getCache } from "@vercel/functions";

/**
 * Limits how often something is called, with a list that has one entry for
 * each request of the last 24 hours. Lists are kept in Vercel Runtime Cache.
 * That cache is per region, shared by every Hobby project on the team, and
 * evictable, so a limit is a cap rather than a global ledger. Off Vercel the
 * same API falls back to process memory.
 *
 * The cache cannot add to a number, and it answers each read from one of
 * several copies that can be two seconds old. In quick use about 40% of reads
 * were out of date, and a burst of requests ran on up to 50 servers at once
 * (measured 2026-12-22). A single number went wrong both ways: it refused
 * visitors who were under the limit, and it lost count of others. With a list,
 * servers can merge what each of them knows, and a request can check that its
 * own entry was kept.
 *
 * On Vercel, x-real-ip and x-forwarded-for are replaced with the connecting
 * client. Off Vercel those headers are caller-controlled.
 */

export const DAY_MS = 24 * 60 * 60 * 1000;

/** Reads of a list at a time. Each one may reach a different copy. */
const COPIES = 3;
/**
 * Pauses between writing an entry and checking that it was kept. The first is
 * longer than another server takes to read a list and write over it, and is
 * nearly always enough.
 */
const SETTLE_MS = [15, 25, 40, 60, 100, 150, 250, 400] as const;
/** How many of those pauses a request makes before failOpen lets it through. */
const LOOKS_BEFORE_OPENING = 3;
/** Lists that one server keeps in memory. */
const REMEMBERED_KEYS = 1_000;

export type CounterStore = {
  get(key: string): Promise<unknown>;
  set(key: string, value: unknown, ttlSeconds: number): Promise<void>;
};

export type Entry = { id: string; at: number; chars: number };

/** The entries that this server knows of, for each store and key. */
const remembered = new WeakMap<CounterStore, Map<string, Entry[]>>();

const cacheStores = new Map<string, CounterStore>();

/** One store for each namespace, because what a server remembers belongs to it. */
export function runtimeCacheStore(namespace: string): CounterStore {
  const existing = cacheStores.get(namespace);
  if (existing) return existing;

  const cache = getCache({ namespace });
  const store: CounterStore = {
    get: (key) => cache.get(key),
    set: (key, value, ttlSeconds) =>
      cache.set(key, value, {
        ttl: ttlSeconds,
        name: `${namespace}-${key.startsWith("v:") ? "visitor" : key}`,
      }),
  };
  cacheStores.set(namespace, store);
  return store;
}

export function createMemoryStore(
  now: () => number = Date.now,
): CounterStore {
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

export function visitorKey(namespace: string, ip: string): string {
  const hash = createHash("sha256").update(`${namespace}:${ip}`).digest("hex");
  return `v:${hash.slice(0, 32)}`;
}

export function newEntry(at: number, textLength: number): Entry {
  return {
    id: randomUUID().slice(0, 8),
    at,
    chars: Math.max(0, Math.floor(textLength)),
  };
}

export function totalChars(entries: Entry[]): number {
  return entries.reduce((total, { chars }) => total + chars, 0);
}

/** Adds an entry to a list. True once the entry is known to have been kept. */
export async function claimPlace({
  store,
  key,
  entry,
  isFull,
  failOpen = false,
  wait = sleep,
}: {
  store: CounterStore;
  key: string;
  entry: Entry;
  /** Whether the other entries leave no room for this one. */
  isFull: (others: Entry[]) => boolean;
  /** Also true when the list has room but the entry never shows up on it. */
  failOpen?: boolean;
  wait?: (ms: number) => Promise<void>;
}): Promise<boolean> {
  // What this server remembers can be enough to refuse without any reads.
  if (isFull(recall(store, key, entry.at))) return false;
  let known = merge(...(await readCopies(store, key, entry.at)));
  const full = () => isFull(known.filter(({ id }) => id !== entry.id));

  for (const pause of failOpen ? SETTLE_MS.slice(0, LOOKS_BEFORE_OPENING) : SETTLE_MS) {
    // Nothing may be awaited between recalling and remembering, so that
    // parallel requests on this server always see each other.
    known = merge(known, recall(store, key, entry.at));
    if (full()) return false;
    const written = merge(known, [entry]);
    remember(store, key, written);
    await store.set(key, written, DAY_MS / 1000);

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
  return failOpen && !full();
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readCopies(
  store: CounterStore,
  key: string,
  now: number,
): Promise<Entry[][]> {
  return Promise.all(
    Array.from({ length: COPIES }, async () => currentEntries(await store.get(key), now)),
  );
}

function recall(store: CounterStore, key: string, now: number): Entry[] {
  return currentEntries(remembered.get(store)?.get(key), now);
}

function remember(store: CounterStore, key: string, entries: Entry[]): void {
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

function firstAddress(value: string | null): string | null {
  const first = value?.split(",")[0]?.trim().toLowerCase() ?? "";
  if (!first || first.length > 64) return null;
  if (!/^[0-9a-f:.]+$/.test(first)) return null;
  return first;
}

/** The entries of the last 24 hours. Anything else in the cache is ignored. */
function currentEntries(value: unknown, now: number): Entry[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (entry): entry is Entry =>
      typeof entry?.id === "string" &&
      typeof entry.at === "number" &&
      typeof entry.chars === "number" &&
      Math.abs(now - entry.at) < DAY_MS,
  );
}

function merge(...lists: Entry[][]): Entry[] {
  return [...new Map(lists.flat().map((entry) => [entry.id, entry])).values()];
}

function includes(list: Entry[], entry: Entry): boolean {
  return list.some(({ id }) => id === entry.id);
}
