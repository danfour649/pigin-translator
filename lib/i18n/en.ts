import type { TranslationModelId } from "../translation-models.ts";

/**
 * Everything the site says. pcm.ts and yo.ts follow this shape in the same
 * order, so a missing line fails the build. Language names, the titles over
 * the green bands and the example phrases are not here: they stay in their
 * own language whatever the site is set to.
 */
export const en = {
  meta: {
    title: "Pigin — English to Naijá and Yorùbá",
    description:
      "Translate English into Nigerian Pidgin (Naijá) and Yorùbá. Type or use the microphone, then hear the result.",
    heading: "Pigin: translate English into Nigerian Pidgin (Naijá) and Yorùbá",
    embedTitle: "Pigin Translator — embed",
    embedDescription:
      "The Pigin Translator widget: English into Nigerian Pidgin (Naijá) and Yorùbá, made to be embedded anywhere.",
    embedHeading:
      "Pigin Translator: English into Nigerian Pidgin (Naijá) and Yorùbá",
  },
  header: {
    nav: "Page",
    saved: "Saved",
    tones: "Tones",
    privacy: "Privacy",
    language: "Site language",
    darkMode: "Dark mode",
  },
  english: {
    title: ["Say it in", "English."] as [string, string],
    label: "English",
    listening: "Listening for English…",
    hint: "Type it, or tap the microphone",
    hintNoMicrophone: "Type it here",
    clear: "Clear",
    shortcut: "Ctrl or ⌘ + Enter to translate",
    examples: "Example phrases",
    startMicrophone: "Start microphone",
    stopMicrophone: "Stop microphone",
    sayIt: "Say it in English",
    noMicrophone: "This browser cannot use the microphone",
    translate: "Translate",
    translating: "Translating…",
    newPhrase: "New phrase",
  },
  save: {
    save: "Save",
    saved: "Saved",
    saveThis: "Save this translation",
    savedThis: "Translation saved",
    savedHere: "Saved in this browser",
  },
  /** By SpeechRecognition error code, and two of our own. */
  microphoneErrors: {
    "in-use": "The microphone is already in use. Stop it, then try again.",
    // iPhone web apps opened from the home screen get this one.
    "service-not-allowed":
      "Speech recognition is not available here. If you opened Pigin from your home screen, open it in the browser instead.",
    "not-allowed":
      "Microphone permission was blocked. Allow it in the browser, then try again.",
    "audio-capture": "No microphone was found.",
    network: "This browser’s speech recognition needs a network connection.",
    "language-not-supported": "This browser cannot recognize English speech.",
    other: "Speech recognition stopped unexpectedly.",
  },
  models: {
    legend: "Translation model",
    notes: {
      "openai/gpt-6-astra": "Flagship. Newest OpenAI. Selected by default.",
      "openai/gpt-6.3-astra": "Newest. Dec 11, 2026.",
      "openai/gpt-6.1-sol": "Newer. Faster, cheaper.",
      "openai/gpt-5.4": "Paid.",
      "google/gemini-2.5-flash-lite": "Free",
      "google/gemini-3.1-flash-lite": "Newer Gemini",
    } satisfies Record<TranslationModelId, string>,
  },
  speed: "Speech speed",
  session: "This session",
  result: {
    notes: {
      naija: "Nigerian Pidgin",
      yoruba: "Yoruba, tone marks included",
    },
    /** Read out before the sample translation, which follows it. */
    placeholder: {
      naija:
        "The Nigerian Pidgin translation will show up here. For example, “How are you?” is",
      yoruba:
        "The Yorùbá translation will show up here. For example, “How are you?” is",
    },
    source: (english: string) => `For “${english}”`,
    tryAgain: "Try again",
    speak: "Speak",
    stop: "Stop",
    learn: "Learn",
    learnHint:
      "Practise: play the recording with controls, or hear it word by word",
    replay: "Replay",
    copy: "Copy",
    copied: "Copied",
    copyBlocked: "Copying was blocked by the browser.",
    download: "Download audio",
    downloadHint: "Download an MP3 you can attach in WhatsApp or Messages",
    share: "Share audio",
    shareHint: "Open the share sheet to attach this MP3",
    fileNote: "Download the MP3 to send it in WhatsApp or Messages.",
    yourCorrection: "Your correction",
    translatedBy: (model: string) => `Translated by ${model}`,
    translatedByVia: (model: string, provider: string) =>
      `Translated by ${model} via ${provider}`,
  },
  learn: {
    play: "Play the recording",
    pause: "Pause the recording",
    seek: "Seek through the recording",
    words: "Word by word",
    stopWords: "Stop words",
    back: "Back 5 seconds",
    loop: "Loop",
    loading: "Loading the recording…",
    empty: "No recording is loaded. Press Speak to try again.",
    wordsLimited:
      "Word by word stopped: the cloud voice has reached its limit for now. Try again later.",
    wordsSilent:
      "Word by word stopped: your browser did not play the sound. Try again.",
    wordsUnavailable:
      "Word by word needs the cloud voice, and it did not answer. Try again.",
  },
  voice: {
    speaking: (voice: string) => `Speaking with ${voice}.`,
    spoken: (voice: string) => `Spoken with ${voice}.`,
    noYoruba:
      "This browser has no Yorùbá voice, so a fallback is used and the tones will not sound right.",
    noNigerian:
      "No Nigerian English voice was found. Naijá will play with a general English voice.",
    waiting: "Getting the voice…",
    didNotStart:
      "The voice did not start playing, so nothing was spoken. You can still download the recording.",
    browserFailed: "This browser could not play the translation.",
    noFile: "The cloud voice was not used, so there is no audio file to save.",
    limited:
      "The cloud voice has reached its limit for now, so there is no audio file to save. Try again later.",
  },
  failures: {
    offline: "Pigin could not be reached. Check your connection, then try again.",
    noAnswer: "The translation did not come back. Try again.",
    rejected: (model: string) => `${model} was rejected by the AI Gateway.`,
    failed: (model: string) => `${model} could not translate.`,
    empty: (model: string) => `${model} returned an empty translation.`,
    // Visitors are told apart by address, which a household or an office shares.
    limited:
      "This internet connection has reached today’s limit for translations. Try again tomorrow.",
  },
  saved: {
    title: "Saved translations",
    none: "Nothing saved yet. Tap the bookmark beside Translate to keep a translation here.",
    some: "These stay in this browser. Open one to hear it again or practise it.",
    blocked:
      "This browser does not let Pigin store anything, so translations cannot be saved here.",
    removed: (english: string) => `Removed “${english}”`,
    undo: "Undo",
    missing: (language: string) => `No ${language} text was saved.`,
    corrected: (language: string) => `Corrected ${language}`,
    wrong: "What was wrong",
    saveCorrection: "Save correction",
    cancel: "Cancel",
    open: "Open and listen",
    edit: "Edit correction",
    add: "Add a correction",
    remove: "Remove",
    letters: "Yorùbá letters and tone marks",
    letterNames: {
      e: "e with a dot below",
      o: "o with a dot below",
      s: "s with a dot below",
      low: "Low tone on the letter before",
      high: "High tone on the letter before",
    },
  },
  tones: {
    title: ["Same letters.", "Four words."] as [string, string],
    intro:
      "Every Yorùbá syllable is high, middle or low. Change the tone and you have said something else, so Pigin writes the marks and lets you hear them.",
    husband: "husband",
    hoe: "hoe",
    vehicle: "vehicle",
    spear: "spear",
    slowTitle: "Slow it down",
    slow: "Play any translation at three-quarter or half speed. The pitch stays the same, so the tones stay true.",
    wordsTitle: "Word by word",
    words:
      "Open Learn to hear each word alone, with a pause for you to say it back.",
    loopTitle: "Loop it",
    loop: "Repeat a sentence, jump back five seconds, and practise against the voice as often as you like.",
  },
  privacy: {
    title: "Voices and privacy",
    microphoneTitle: "Microphone",
    microphone:
      "Your browser turns speech into text. Pigin never receives the audio. Chrome and Edge can listen. Safari often cannot, Firefox varies, and iPhone is the most limited.",
    speakingTitle: "Speaking",
    speaking:
      "Speak uses a cloud voice for each language when one is available, and Replay plays the same recording again. You can download that MP3 for WhatsApp or Messages. Without a cloud voice, your browser speaks instead. Browsers rarely have a Yorùbá voice, so the tones will be off, and there is no recording to download.",
    savingTitle: "What you save",
    saving:
      "Saved translations and corrections stay in this browser. Saving one sends nothing anywhere. If you open it and press Speak or Try again, its text is sent the same way a new translation is.",
  },
  /** {company} is where the link to Crustacean Software goes. */
  footer: {
    note: "Computer translation. Check anything important with a fluent speaker.",
    credit: "By {company}",
    embedCredit:
      "Pigin Translator by {company}, computer translation anyone can use.",
    openSite: "Open the full site",
  },
  notFound: {
    title: "There is no page here.",
    home: "Open Pigin",
  },
};

export type Strings = typeof en;

/**
 * A message kept in state. It is worded when it is shown, so it changes
 * language along with the page. `speaking` is for a note that reads
 * differently once the voice has finished.
 */
export type Notice = (strings: Strings, speaking?: boolean) => string;
