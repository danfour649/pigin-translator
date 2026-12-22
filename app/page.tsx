import { Adire, Logo } from "@/components/brand";
import { SpeechNotes } from "@/components/speech-notes";
import { Tones } from "@/components/tones";
import { Translator } from "@/components/translator";

export default function Home() {
  return (
    <div className="@container relative flex-1 [--flag-top:clamp(6rem,15svh,8.5rem)]">
      {/*
       * On a wide screen the header sits on the flag: links on the green
       * bands, the eagle on the white one. Otherwise it is a plain white bar.
       */}
      <header className="z-10 flex items-center justify-between gap-4 px-5 pt-5 @2xl:px-8 @5xl:absolute @5xl:inset-x-0 @5xl:top-0 @5xl:grid @5xl:grid-cols-3 @5xl:gap-0 @5xl:px-0 @5xl:pt-6">
        <Logo className="text-3xl @5xl:col-start-2 @5xl:px-8 @5xl:text-4xl @7xl:px-10" />
        <nav aria-label="Page" className="font-semibold @5xl:contents">
          <div className="flex gap-5 @5xl:on-green @5xl:col-start-1 @5xl:row-start-1 @5xl:gap-7 @5xl:px-8 @7xl:pr-10 @7xl:pl-24">
            <NavLink href="#saved">Saved</NavLink>
            <NavLink href="#tones">Tones</NavLink>
          </div>
          <div className="hidden @5xl:on-green @5xl:col-start-3 @5xl:flex @5xl:justify-end @5xl:px-8 @7xl:pr-24 @7xl:pl-10">
            <NavLink href="#voices">Voices and privacy</NavLink>
          </div>
        </nav>
      </header>
      <main>
        <h1 className="sr-only">
          Pigin: translate English into Nigerian Pidgin (Naijá) and Yorùbá
        </h1>
        <Translator />
        <Tones />
        <SpeechNotes />
      </main>
      <footer>
        <Adire className="h-12 text-flag" />
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-8 text-sm text-soft @2xl:px-8 @7xl:px-12">
          <Logo className="text-2xl" />
          <p>
            Computer translation. Check anything important with a fluent
            speaker.
          </p>
          <p>
            By{" "}
            <a
              href="https://crustaceansoftware.ca"
              className="font-semibold text-flag underline underline-offset-4 hover:text-forest"
            >
              Crustacean Software
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

function NavLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      className="-mx-2 -my-3 px-2 py-3 underline-offset-8 hover:underline hover:decoration-2"
    >
      {children}
    </a>
  );
}
