export function SpeechNotes() {
  return (
    <section
      id="voices"
      aria-labelledby="voices-title"
      className="px-5 py-12 @2xl:px-8 @5xl:py-16 @7xl:px-12"
    >
      <h2 id="voices-title" className="display text-4xl">
        Voices and privacy
      </h2>
      <div className="mt-6 grid gap-8 text-base text-soft @2xl:grid-cols-3">
        <div>
          <h3 className="text-lg font-semibold text-ink">Microphone</h3>
          <p className="mt-1.5">
            Your browser turns speech into text. Pigin never receives the audio.
            Chrome and Edge can listen. Safari often cannot, Firefox varies, and
            iPhone is the most limited.
          </p>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-ink">Speaking</h3>
          <p className="mt-1.5">
            Speak uses a cloud voice for each language when one is available,
            and Replay plays the same recording again. You can download that MP3
            for WhatsApp or Messages. Without a cloud voice, your browser speaks
            instead. Browsers rarely have a Yorùbá voice, so the tones will be
            off, and there is no recording to download.
          </p>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-ink">What you save</h3>
          <p className="mt-1.5">
            Saved translations and corrections stay in this browser. Saving one
            sends nothing anywhere. If you open it and press Speak or Try again,
            its text is sent the same way a new translation is.
          </p>
        </div>
      </div>
    </section>
  );
}
