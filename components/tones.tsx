import { Adire } from "@/components/brand";

type Tone = "high" | "middle" | "low";

/** The staff, top to bottom. Yorùbá teachers count the tones as mí, re, dò. */
const STAFF: { tone: Tone; note: string }[] = [
  { tone: "high", note: "mí" },
  { tone: "middle", note: "re" },
  { tone: "low", note: "dò" },
];

/** Same letters, four words. An acute is high, a grave is low, no mark is middle. */
const WORDS: { meaning: string; syllables: [string, Tone][] }[] = [
  { meaning: "husband", syllables: [["ọ", "middle"], ["kọ", "middle"]] },
  { meaning: "hoe", syllables: [["ọ", "middle"], ["kọ́", "high"]] },
  { meaning: "vehicle", syllables: [["ọ", "middle"], ["kọ̀", "low"]] },
  { meaning: "spear", syllables: [["ọ̀", "low"], ["kọ̀", "low"]] },
];

/* The staff is spaced in ems, so a syllable moves exactly one line. */
const LIFT: Record<Tone, string> = {
  high: "-translate-y-[0.85em]",
  middle: "",
  low: "translate-y-[0.85em]",
};

export function Tones() {
  return (
    <section
      id="tones"
      aria-labelledby="tones-title"
      className="on-green bg-forest"
    >
      <Adire className="h-16 text-white/35 [--tile:64px]" />
      <div className="px-5 py-14 @2xl:px-8 @5xl:py-20 @7xl:px-12">
        <h2 id="tones-title" className="display text-4xl @5xl:text-6xl">
          <span className="block @5xl:inline">Same letters.</span>{" "}
          <span className="block @5xl:inline">Four words.</span>
        </h2>
        <p className="mt-4 max-w-prose text-lg text-mint">
          Every Yorùbá syllable is high, middle or low. Change the tone and you
          have said something else, so Pigin writes the marks and lets you hear
          them.
        </p>

        <div className="mt-8 flex gap-4 @5xl:mt-10 @5xl:gap-8">
          <div
            aria-hidden="true"
            lang="yo"
            className="relative h-[3.1em] w-[0.4em] text-6xl @5xl:text-8xl"
          >
            {STAFF.map((line) => (
              <span
                key={line.tone}
                className={`absolute top-1/2 flex h-0 items-center ${LIFT[line.tone]}`}
              >
                <span className="text-base text-mint">{line.note}</span>
              </span>
            ))}
          </div>
          <ul className="grid flex-1 grid-cols-2 gap-x-4 gap-y-6 @5xl:grid-cols-4 @5xl:gap-x-8">
            {WORDS.map((word) => (
              <li key={word.meaning}>
                <p
                  lang="yo"
                  className="display relative flex h-[3.1em] items-center pl-[0.15em] text-6xl @5xl:text-8xl"
                >
                  {STAFF.map((line) => (
                    <span
                      key={line.tone}
                      aria-hidden="true"
                      className={`absolute inset-x-0 top-1/2 border-t border-white/25 ${LIFT[line.tone]}`}
                    />
                  ))}
                  {word.syllables.map(([syllable, tone], index) => (
                    <span
                      key={index}
                      className={`relative -top-[0.14em] ${LIFT[tone]}`}
                    >
                      {syllable}
                    </span>
                  ))}
                </p>
                <p className="pl-2.5 text-xl font-semibold @5xl:pl-3.5">
                  {word.meaning}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-12 grid gap-8 border-t border-white/25 pt-8 @2xl:grid-cols-3 @5xl:mt-16">
          <LearnPoint title="Slow it down">
            Play any translation at three-quarter or half speed. The pitch stays
            the same, so the tones stay true.
          </LearnPoint>
          <LearnPoint title="Word by word">
            Open Learn to hear each word alone, with a pause for you to say it
            back.
          </LearnPoint>
          <LearnPoint title="Loop it">
            Repeat a sentence, jump back five seconds, and practise against the
            voice as often as you like.
          </LearnPoint>
        </div>
      </div>
    </section>
  );
}

function LearnPoint({ title, children }: { title: string; children: string }) {
  return (
    <div>
      <h3 className="text-xl font-semibold">{title}</h3>
      <p className="mt-1.5 max-w-prose text-base text-mint">{children}</p>
    </div>
  );
}
