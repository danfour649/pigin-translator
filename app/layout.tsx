import { WebAnalytics } from "@/components/web-analytics";
import type { Metadata } from "next";
import { Fraunces, Noto_Sans } from "next/font/google";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin", "latin-ext"],
  variable: "--font-fraunces",
  display: "swap",
});

const sans = Noto_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-noto",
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
