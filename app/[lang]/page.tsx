import { PageHeading } from "@/components/locale";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SpeechNotes } from "@/components/speech-notes";
import { Tones } from "@/components/tones";
import { Translator } from "@/components/translator";

export default function Home() {
  return (
    <div className="@container relative flex-1 [--flag-top:clamp(6rem,15svh,8.5rem)]">
      <SiteHeader />
      <main>
        <PageHeading />
        <Translator />
        <Tones />
        <SpeechNotes />
      </main>
      <SiteFooter />
    </div>
  );
}
