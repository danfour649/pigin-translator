import {
  DAY_MS,
  claimPlace,
  newEntry,
  runtimeCacheStore,
  totalChars,
  visitorKey,
  type CounterStore,
  type Entry,
} from "./rate-limit.ts";

const NAMESPACE = "pigin-speak";
const GLOBAL_KEY = "global";

/**
 * Origin and Referer are a browser courtesy, not a lock: a non-browser
 * client can send either header. Missing headers, or a host that is not
 * this site, never reach Azure. The counters below still apply when the
 * headers are spoofed.
 *
 * A request whose entry never shows up is denied, because a dropped cache
 * write must not fail open onto Azure.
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
  dailyWindowMs: DAY_MS,
} as const;

export type SpeakAccess =
  | { ok: true }
  | { ok: false; status: 403 | 429; message: string };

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

export function speakCounterStore(): CounterStore {
  return runtimeCacheStore(NAMESPACE);
}

export async function decideSpeakAccess(input: {
  origin: string | null;
  referer: string | null;
  ip: string;
  textLength: number;
  now: number;
  env: SpeakEnv;
  store: CounterStore;
  wait?: (ms: number) => Promise<void>;
}): Promise<SpeakAccess> {
  const host = requestHost(input.origin, input.referer);
  if (!host || !hostAllowed(host, input.env)) return SITE_DENIED;

  const { store, now, wait } = input;
  const entry = newEntry(now, input.textLength);
  const { chars } = entry;
  const claim = (key: string, isFull: (others: Entry[]) => boolean) =>
    claimPlace({ store, key, entry, wait, isFull });

  try {
    // One after the other, so that a visitor who is over their own limit does
    // not use up the shared one.
    const allowed =
      (await claim(visitorKey(NAMESPACE, input.ip), (others) => {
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
