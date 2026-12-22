import { LOCALES, localePath } from "@/lib/i18n/locales";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const home = Object.fromEntries(
    LOCALES.map((locale) => [
      locale,
      `https://pigin.ca${localePath(locale, "/")}`,
    ]),
  );
  return [
    ...LOCALES.map((locale) => ({
      url: home[locale],
      changeFrequency: "weekly" as const,
      priority: 1,
      alternates: { languages: home },
    })),
    {
      url: "https://pigin.ca/embed",
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];
}
