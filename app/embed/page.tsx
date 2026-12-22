import { Logo } from "@/components/brand";
import { SpeechNotes } from "@/components/speech-notes";
import { Translator } from "@/components/translator";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pigin Translator — embed",
  description:
    "The Pigin Translator widget: English into Nigerian Pidgin (Naijá) and Yorùbá, made to be embedded anywhere.",
};

/**
 * Embeddable translator: the same Translator as the home page, in a
 * compact frame-friendly layout. Framing is allowed for
 * crustaceansoftware.ca (see next.config.ts frame-ancestors) — anyone
 * else who wants it on their site, just ask.
 */
export default function EmbedPage() {
  return (
    <div className="@container flex-1 [--flag-top:2.5rem]">
      <header className="flex items-center border-b border-line px-5 py-3 @2xl:px-8 @7xl:px-12">
        <Logo className="text-2xl" />
      </header>
      <main>
        <h1 className="sr-only">
          Pigin Translator: English into Nigerian Pidgin (Naijá) and Yorùbá
        </h1>
        <Translator />
        <SpeechNotes />
      </main>
      <footer className="border-t border-line px-5 py-5 text-sm text-soft @2xl:px-8 @7xl:px-12">
        Pigin Translator by{" "}
        <a
          href="https://crustaceansoftware.ca"
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-flag underline underline-offset-4 hover:text-forest"
        >
          Crustacean Software
        </a>
        , computer translation anyone can use.{" "}
        <a
          href="https://pigin.ca"
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-flag underline underline-offset-4 hover:text-forest"
        >
          Open the full site
        </a>
      </footer>
    </div>
  );
}
