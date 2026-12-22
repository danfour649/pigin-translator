import { DEFAULT_LOCALE, LOCALE_COOKIE, LOCALES } from "./lib/i18n/locales";
import type { NextConfig } from "next";

/** The pages, as they are addressed in English. Each has all the languages. */
const PAGES = ["", "/embed"];

const nextConfig: NextConfig = {
  // The root layout is under app/[lang], so an address with no page has no
  // layout. This lets app/global-not-found.tsx answer it.
  experimental: { globalNotFound: true },

  async headers() {
    return [
      {
        // The /embed route is built to live in other people's iframes —
        // starting with crustaceansoftware.ca and its Vercel previews.
        // Everywhere else the site stays unframed by default policy of
        // the embedding page, not ours; this header only opens /embed.
        source: `/:lang(${LOCALES.join("|")})?/embed`,
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "frame-ancestors 'self' https://crustaceansoftware.ca https://*.vercel.app",
          },
        ],
      },
    ];
  },

  /**
   * Every page is built once per language, under app/[lang]. "/" and "/embed"
   * have no language in them, so they open in the one the visitor picked
   * last, or in English.
   */
  async rewrites() {
    const picked = LOCALES.filter((locale) => locale !== DEFAULT_LOCALE);
    return {
      beforeFiles: PAGES.flatMap((page) => [
        ...picked.map((locale) => ({
          source: page || "/",
          has: [{ type: "cookie" as const, key: LOCALE_COOKIE, value: locale }],
          destination: `/${locale}${page}`,
        })),
        { source: page || "/", destination: `/${DEFAULT_LOCALE}${page}` },
      ]),
    };
  },
};

export default nextConfig;
