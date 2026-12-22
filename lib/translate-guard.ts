import {
  claimPlace,
  newEntry,
  runtimeCacheStore,
  totalChars,
  visitorKey,
  type CounterStore,
} from "./rate-limit.ts";

const NAMESPACE = "pigin-translate";

/**
 * What one visitor can ask for in 24 hours. The page makes two requests for
 * each translation, one for each language, so this is 60 translations. Long
 * texts cost more, so their characters are counted as well.
 */
export const TRANSLATE_LIMITS = {
  dailyRequests: 120,
  dailyCharacters: 60_000,
} as const;

/** Visitors are told apart by address, which a household or an office shares. */
export const TRANSLATE_LIMITED =
  "This internet connection has reached today’s limit for translations. Try again tomorrow.";

export function translateCounterStore(): CounterStore {
  return runtimeCacheStore(NAMESPACE);
}

/** Counts a request, and says whether the visitor may make it. */
export async function mayTranslate(input: {
  ip: string;
  textLength: number;
  now: number;
  store: CounterStore;
  wait?: (ms: number) => Promise<void>;
}): Promise<boolean> {
  const { ip, textLength, now, store, wait } = input;
  const entry = newEntry(now, textLength);

  try {
    return await claimPlace({
      store,
      key: visitorKey(NAMESPACE, ip),
      entry,
      wait,
      // Unlike speech, translating goes on when the cache is down. It is what
      // the site is for, and each server still counts what it was asked.
      failOpen: true,
      isFull: (others) =>
        others.length >= TRANSLATE_LIMITS.dailyRequests ||
        totalChars(others) + entry.chars > TRANSLATE_LIMITS.dailyCharacters,
    });
  } catch {
    return true;
  }
}
