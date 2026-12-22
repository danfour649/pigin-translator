/**
 * Languages the site itself can be read in, by HTML language code. English
 * keeps the short addresses: "/", "/pcm" and "/yo".
 */
export const LOCALES = ["en", "pcm", "yo"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

/** Remembers the choice, so that "/" opens in it. See next.config.ts. */
export const LOCALE_COOKIE = "pigin-lang";

/** Each one under its own name, so people find theirs in any language. */
export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  pcm: "Naijá",
  yo: "Yorùbá",
};

export function isLocale(value: string | undefined): value is Locale {
  return LOCALES.some((locale) => locale === value);
}

/** For the language in an address, which app/[lang] has already checked. */
export function toLocale(value: string): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/** The address of the same page in another language. */
export function localePath(locale: Locale, pathname: string): string {
  const parts = pathname.split("/").filter(Boolean);
  if (isLocale(parts[0])) parts.shift();
  if (locale !== DEFAULT_LOCALE) parts.unshift(locale);
  return `/${parts.join("/")}`;
}
