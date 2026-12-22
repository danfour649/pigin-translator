import { Logo } from "@/components/brand";
import { FONTS } from "@/lib/fonts";
import { STRINGS } from "@/lib/i18n";
import { localePath, type Locale } from "@/lib/i18n/locales";
import { THEME_SCRIPT } from "@/lib/theme";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://pigin.ca"),
  title: `Pigin — ${STRINGS.en.notFound.title}`,
};

/**
 * For an address that leads nowhere. Such an address has no language, so this
 * says the same thing in all three, laid out as the translator is. No layout
 * goes around it, which is why it has its own <html>.
 */
export default function GlobalNotFound() {
  return (
    <html
      lang="en"
      className={`${FONTS} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <main className="@container flex flex-1">
          <div className="grid w-full grid-cols-1 @5xl:grid-cols-3">
            <Band locale="en" className="on-paper @5xl:order-2" />
            <Band locale="pcm" className="on-green bg-field @5xl:order-1" />
            <Band
              locale="yo"
              className="on-green border-t border-white/40 bg-field @5xl:order-3 @5xl:border-t-0"
            />
          </div>
        </main>
      </body>
    </html>
  );
}

function Band({ locale, className }: { locale: Locale; className: string }) {
  const { title, home } = STRINGS[locale].notFound;
  const main = locale === "en";
  const Title = main ? "h1" : "h2";
  return (
    <section
      lang={locale}
      className={`relative flex flex-col items-start justify-center gap-6 px-5 py-10 @2xl:px-8 @7xl:px-10 ${className}`}
    >
      {main ? (
        <Logo className="text-2xl @2xl:text-3xl @5xl:absolute @5xl:top-6 @5xl:text-4xl" />
      ) : null}
      <Title className="display pane-title">{title}</Title>
      <a
        href={localePath(locale, "/")}
        className={`inline-flex h-12 items-center rounded-full px-6 font-semibold ${
          main
            ? "bg-flag text-white hover:bg-press"
            : "bg-white text-field hover:bg-mint"
        }`}
      >
        {home}
      </a>
    </section>
  );
}
