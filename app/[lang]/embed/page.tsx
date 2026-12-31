import { PageHeading } from "@/components/locale";
import { EmbedFooter } from "@/components/site-footer";
import { EmbedHeader } from "@/components/site-header";
import { SpeechNotes } from "@/components/speech-notes";
import { Translator } from "@/components/translator";
import { STRINGS } from "@/lib/i18n";
import { toLocale } from "@/lib/i18n/locales";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/embed">): Promise<Metadata> {
  const { meta } = STRINGS[toLocale((await params).lang)];
  return { title: meta.embedTitle, description: meta.embedDescription };
}

/**
 * Embeddable translator: the same Translator as the home page, in a
 * compact frame-friendly layout. Framing is allowed for
 * crustaceansoftware.ca (see next.config.ts frame-ancestors) — anyone
 * else who wants it on their site, just ask.
 */
export default function EmbedPage() {
  return (
    <div className="embed-frame @container flex-1 [--flag-top:2.5rem]">
      <EmbedHeader />
      <main>
        <PageHeading embed />
        <Translator embed />
        <SpeechNotes />
      </main>
      <EmbedFooter />
    </div>
  );
}
