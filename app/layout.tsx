import { WebAnalytics } from "@/components/web-analytics";
import type { Metadata, Viewport } from "next";
import { Ojuju, Radio_Canada } from "next/font/google";
import "./globals.css";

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

const description =
  "Translate English into Nigerian Pidgin (Naijá) and Yorùbá. Type or use the microphone, then hear the result.";

export const metadata: Metadata = {
  metadataBase: new URL("https://pigin.ca"),
  title: "Pigin — English to Naijá and Yorùbá",
  description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Pigin — English to Naijá and Yorùbá",
    description,
    url: "https://pigin.ca",
    siteName: "Pigin",
    type: "website",
    locale: "en_CA",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pigin — English to Naijá and Yorùbá",
    description,
  },
};

export const viewport: Viewport = {
  themeColor: "#00784a",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Pigin",
  url: "https://pigin.ca",
  description,
  applicationCategory: "EducationalApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "CAD",
  },
  inLanguage: ["en", "pcm", "yo"],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        <WebAnalytics />
      </body>
    </html>
  );
}
