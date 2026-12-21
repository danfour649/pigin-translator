import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://pigin.ca/",
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: "https://pigin.ca/embed",
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];
}
