import type { MetadataRoute } from "next";

/** Lets a phone keep Pigin on the home screen, with the eagle as its icon. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pigin: English to Naijá and Yorùbá",
    short_name: "Pigin",
    description:
      "Translate English into Nigerian Pidgin (Naijá) and Yorùbá, then hear it.",
    start_url: "/",
    // Not "standalone": iPhones have no speech recognition in home screen web
    // apps (WebKit bug 225298). They ignore "minimal-ui", so the microphone has
    // a chance there, and Android still installs it.
    display: "minimal-ui",
    background_color: "#ffffff",
    theme_color: "#00784a",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
