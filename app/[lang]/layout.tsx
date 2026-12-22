import { LocaleProvider } from "@/components/locale";
import { WebAnalytics } from "@/components/web-analytics";
import { FONTS } from "@/lib/fonts";
import { STRINGS } from "@/lib/i18n";
import {
  LOCALES,
  localePath,
  toLocale,
  type Locale,
} from "@/lib/i18n/locales";
import { SHARE_CARD } from "@/lib/share-card";
import { THEME_SCRIPT } from "@/lib/theme";
import type { Metadata, Viewport } from "next";
import "../globals.css";

/** Every page is built once in each language. Any other word here is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

const OPEN_GRAPH_LOCALES: Record<Locale, string> = {
  en: "en_CA",
  pcm: "pcm_NG",
  yo: "yo_NG",
};

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const locale = toLocale((await params).lang);
  const { title, description } = STRINGS[locale].meta;
  const canonical = localePath(locale, "/");
  return {
    metadataBase: new URL("https://pigin.ca"),
    title,
    description,
    alternates: {
      canonical,
      languages: {
        ...Object.fromEntries(
          LOCALES.map((item) => [item, localePath(item, "/")]),
        ),
        "x-default": "/",
      },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "Pigin",
      type: "website",
      locale: OPEN_GRAPH_LOCALES[locale],
      // It is made above this layout, so it has to be named here.
      images: SHARE_CARD,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

/** --field in each theme, so a phone's own bar runs into the green strip. */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#00784a" },
    { media: "(prefers-color-scheme: dark)", color: "#005c39" },
  ],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Pigin",
  url: "https://pigin.ca",
  description: STRINGS.en.meta.description,
  applicationCategory: "EducationalApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "CAD",
  },
  inLanguage: LOCALES,
};

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const locale = toLocale((await params).lang);
  return (
    <html
      lang={locale}
      className={`${FONTS} h-full antialiased`}
      // The script below adds the theme before React compares the two.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <LocaleProvider initial={locale}>{children}</LocaleProvider>
        <WebAnalytics />
      </body>
    </html>
  );
}
