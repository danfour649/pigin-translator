"use client";

import { useStrings } from "@/components/locale";

export function SpeechNotes() {
  const { privacy: t } = useStrings();
  return (
    <section
      id="voices"
      aria-labelledby="voices-title"
      className="mx-auto w-full max-w-7xl px-5 py-12 @2xl:px-8 @5xl:py-16 @7xl:px-12"
    >
      <h2 id="voices-title" className="display text-4xl">
        {t.title}
      </h2>
      <div className="mt-6 grid gap-8 text-base text-soft @2xl:grid-cols-3">
        <Note title={t.microphoneTitle}>{t.microphone}</Note>
        <Note title={t.speakingTitle}>{t.speaking}</Note>
        <Note title={t.savingTitle}>{t.saving}</Note>
      </div>
    </section>
  );
}

function Note({ title, children }: { title: string; children: string }) {
  return (
    <div>
      <h3 className="text-lg font-semibold text-ink">{title}</h3>
      <p className="mt-1.5">{children}</p>
    </div>
  );
}
