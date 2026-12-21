import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: "https://pigin.ca/sitemap.xml",
    host: "https://pigin.ca",
  };
}
