"use client";

import { Logo } from "@/components/brand";
import { LanguageMenu, useStrings } from "@/components/locale";
import { ThemeToggle } from "@/components/theme-toggle";

/**
 * On a wide screen the header sits on the flag: links on one green band, the
 * eagle on the white one, language and dark mode on the other green band.
 * Otherwise they all share a green strip, with the eagle under it.
 */
export function SiteHeader() {
  const t = useStrings();
  return (
    <header className="z-10 flex flex-col @5xl:absolute @5xl:inset-x-0 @5xl:top-0 @5xl:grid @5xl:grid-cols-3 @5xl:items-center @5xl:pt-6">
      <div className="on-green flex min-h-12 flex-wrap items-center gap-x-4 gap-y-1 bg-field px-5 py-1 @2xl:px-8 @5xl:contents">
        <nav
          aria-label={t.header.nav}
          className="flex gap-5 font-semibold @5xl:col-start-1 @5xl:row-start-1 @5xl:gap-6 @5xl:px-8 @7xl:pr-10 @7xl:pl-24"
        >
          <NavLink href="#saved">{t.header.saved}</NavLink>
          <NavLink href="#tones">{t.header.tones}</NavLink>
          <NavLink href="#voices" className="hidden @5xl:block">
            {t.header.privacy}
          </NavLink>
        </nav>
        <div className="-mr-2.5 ml-auto flex items-center @5xl:col-start-3 @5xl:row-start-1 @5xl:mr-0 @5xl:gap-2 @5xl:px-8 @7xl:pr-24 @7xl:pl-10">
          <LanguageMenu />
          <ThemeToggle />
        </div>
      </div>
      <Logo className="px-5 pt-3 text-2xl @2xl:px-8 @2xl:text-3xl @5xl:col-start-2 @5xl:row-start-1 @5xl:pt-0 @5xl:text-4xl @7xl:px-10" />
    </header>
  );
}

/** The same for /embed, in one row, to leave the frame to the translator. */
export function EmbedHeader() {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-line px-5 py-3 @2xl:px-8 @7xl:px-12">
      <Logo className="text-2xl" />
      <div className="-mr-2.5 flex items-center text-leaf @5xl:mr-0 @5xl:gap-2">
        <LanguageMenu />
        <ThemeToggle />
      </div>
    </header>
  );
}

function NavLink({
  href,
  className = "",
  children,
}: {
  href: string;
  className?: string;
  children: string;
}) {
  return (
    <a
      href={href}
      className={`-mx-2 -my-3 px-2 py-3 whitespace-nowrap underline-offset-8 hover:underline hover:decoration-2 ${className}`}
    >
      {children}
    </a>
  );
}
