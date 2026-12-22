import { en, type Strings } from "./en";
import type { Locale } from "./locales";
import { pcm } from "./pcm";
import { yo } from "./yo";

export type { Notice, Strings } from "./en";

/** All three ship with the page, so changing language never waits on a request. */
export const STRINGS: Record<Locale, Strings> = { en, pcm, yo };
