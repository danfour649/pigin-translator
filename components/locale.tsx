"use client";

import { ChevronIcon, GlobeIcon } from "@/components/icons";
import { STRINGS, type Strings } from "@/lib/i18n";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  LOCALE_NAMES,
  LOCALES,
  localePath,
  type Locale,
} from "@/lib/i18n/locales";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

const LocaleContext = createContext<{
  locale: Locale;
  choose: (locale: Locale) => void;
}>({ locale: DEFAULT_LOCALE, choose: () => {} });

/** Holds the language of the page, starting with the one it was built in. */
export function LocaleProvider({
  initial,
  children,
}: {
  initial: Locale;
  children: ReactNode;
}) {
  const [locale, setLocale] = useState(initial);

  function choose(next: Locale) {
    setLocale(next);
    rememberLocale(next);
  }

  return (
    <LocaleContext value={{ locale, choose }}>{children}</LocaleContext>
  );
}

/** Everything the site says, in the language of the page. */
export function useStrings(): Strings {
  return STRINGS[useContext(LocaleContext).locale];
}

/**
 * The page's own heading, for screen readers. It also keeps the browser tab
 * in the language of the page.
 */
export function PageHeading({ embed = false }: { embed?: boolean }) {
  const { meta } = useStrings();
  const title = embed ? meta.embedTitle : meta.title;
  useEffect(() => {
    document.title = title;
  }, [title]);
  return (
    <h1 className="sr-only">{embed ? meta.embedHeading : meta.heading}</h1>
  );
}

/**
 * The language menu. It takes its colour from whatever it sits on. Where the
 * header is a narrow strip, it goes without the outline to save room.
 */
export function LanguageMenu() {
  const { locale, choose } = useContext(LocaleContext);
  const t = useStrings();
  return (
    <div className="relative flex h-10 items-center">
      <GlobeIcon className="pointer-events-none absolute left-1.5 h-5 w-5 @5xl:left-3" />
      <select
        aria-label={t.header.language}
        title={t.header.language}
        value={locale}
        // Firefox would otherwise bring back an old choice on reload.
        autoComplete="off"
        onChange={(event) => choose(event.target.value as Locale)}
        className="h-full cursor-pointer appearance-none rounded-full bg-transparent pr-6 pl-8 text-base font-semibold hover:bg-current/10 @5xl:border-2 @5xl:border-current/40 @5xl:pr-8 @5xl:pl-9.5"
      >
        {LOCALES.map((code) => (
          // Some browsers draw the open list in the colours of the page.
          <option
            key={code}
            value={code}
            lang={code}
            className="bg-paper text-ink"
          >
            {LOCALE_NAMES[code]}
          </option>
        ))}
      </select>
      <ChevronIcon className="pointer-events-none absolute right-1 h-4 w-4 @5xl:right-2.5" />
    </div>
  );
}

/**
 * Keep the choice for next time, and put it in the address so the page can be
 * shared in that language. The address changes in place: loading the page
 * again would lose what the visitor has typed and translated.
 */
function rememberLocale(locale: Locale) {
  const { protocol, pathname, search, hash } = window.location;
  // Inside another site's frame, only a cookie marked like this is kept.
  const reach =
    protocol === "https:"
      ? "samesite=none; secure; partitioned"
      : "samesite=lax";
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; ${reach}`;
  document.documentElement.lang = locale;
  window.history.replaceState(
    null,
    "",
    localePath(locale, pathname) + search + hash,
  );
}
