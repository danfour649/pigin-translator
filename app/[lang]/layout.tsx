import { LocaleProvider } from "@/components/locale";
import { WebAnalytics } from "@/components/web-analytics";
import { STRINGS } from "@/lib/i18n";
import {
  LOCALES,
  localePath,
  toLocale,
  type Locale,
} from "@/lib/i18n/locales";
import { SHARE_CARD } from "@/lib/share-card";
import type { Metadata, Viewport } from "next";
import { Ojuju, Radio_Canada } from "next/font/google";
import "../globals.css";

/*
 * Both faces were picked because they stack a dot below and a tone mark on
 * the same letter (ẹ́, ọ̀, ṣ). Many popular sans faces do not, so check a line
 * of Yorùbá before swapping either one. Google serves the combining tone
 * marks, ẹ and ọ in the "vietnamese" subset. Ojuju is by a Nigerian foundry.
 */
const display = Ojuju({
  subsets: ["latin", "vietnamese"],
  variable: "--font-ojuju",
  display: "swap",
});

const sans = Radio_Canada({
  subsets: ["latin", "vietnamese"],
  variable: "--font-radio-canada",
  display: "swap",
});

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

export const viewport: Viewport = {
  themeColor: "#00784a",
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
      className={`${display.variable} ${sans.variable} h-full antialiased`}
    >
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
