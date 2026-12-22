import type { Strings } from "./en.ts";

/**
 * Naijá. Words that come from English keep the English spelling ("the",
 * "talk", "people"), as the translator's own titles do. A machine wrote this
 * draft, so have a fluent speaker read it.
 */
export const pcm: Strings = {
  meta: {
    title: "Pigin — Turn English to Naijá and Yorùbá",
    description:
      "Turn English to Nigerian Pidgin (Naijá) and Yorùbá. Type am or use microphone, then hear how e dey sound.",
    heading: "Pigin: turn English to Nigerian Pidgin (Naijá) and Yorùbá",
    embedTitle: "Pigin Translator — for any website",
    embedDescription:
      "The small Pigin Translator: English to Nigerian Pidgin (Naijá) and Yorùbá. You fit put am for any website.",
    embedHeading:
      "Pigin Translator: English to Nigerian Pidgin (Naijá) and Yorùbá",
  },
  header: {
    nav: "This page",
    saved: "Saved",
    tones: "Tones",
    privacy: "Privacy",
    language: "Language for this site",
    darkMode: "Dark mode",
  },
  english: {
    title: ["Talk am", "for English."],
    label: "English",
    listening: "Pigin dey listen for English…",
    hint: "Type am, or touch the microphone",
    hintNoMicrophone: "Type am here",
    clear: "Clear am",
    shortcut: "Press Ctrl or ⌘ + Enter to translate am",
    examples: "Examples wey you fit try",
    startMicrophone: "On microphone",
    stopMicrophone: "Off microphone",
    sayIt: "Talk am for English",
    noMicrophone: "This browser no fit use microphone",
    translate: "Translate am",
    translating: "E dey translate…",
    newPhrase: "Try another one",
  },
  save: {
    save: "Save am",
    saved: "E don save",
    saveThis: "Save this translation",
    savedThis: "This translation don save",
    savedHere: "E don save for this browser",
  },
  microphoneErrors: {
    "in-use": "The microphone don dey work already. Off am, then try again.",
    "service-not-allowed":
      "Pigin no fit hear your voice for here. If you open Pigin from your home screen, open am for browser instead.",
    "not-allowed":
      "The browser block the microphone. Allow am for the browser, then try again.",
    "audio-capture": "We no see any microphone.",
    network: "This browser need network before e fit hear wetin you talk.",
    "language-not-supported": "This browser no sabi hear English.",
    other: "The microphone just stop by itself. Try am again.",
  },
  models: {
    legend: "Model wey go translate am",
    notes: {
      "openai/gpt-6-astra":
        "The main one. Newest from OpenAI. Na this one e dey start with.",
      "openai/gpt-6.3-astra": "The newest. Dec 11, 2026.",
      "openai/gpt-6.1-sol": "Newer. E fast pass, e cheap pass.",
      "openai/gpt-5.4": "No be free one.",
      "google/gemini-2.5-flash-lite": "Free one",
      "google/gemini-3.1-flash-lite": "The newer Gemini",
    },
  },
  speed: "How fast e go talk",
  session: "Wetin you don translate",
  result: {
    notes: {
      naija: "Pidgin wey Naija people dey talk",
      yoruba: "Yorùbá, with the tone marks",
    },
    placeholder: {
      naija:
        "The Naijá translation go show here. For example, “How are you?” na",
      yoruba:
        "The Yorùbá translation go show here. For example, “How are you?” na",
    },
    source: (english) => `This one na for “${english}”`,
    tryAgain: "Try am again",
    speak: "Talk am",
    stop: "Stop am",
    learn: "Learn am",
    learnHint:
      "Practise am: play the recording as you like, or hear am word by word",
    replay: "Play am again",
    copy: "Copy am",
    copied: "E don copy",
    copyBlocked: "The browser no gree make we copy am.",
    download: "Download the audio",
    downloadHint: "Download MP3 wey you fit send for WhatsApp or Messages",
    share: "Share the audio",
    shareHint: "Share this MP3 give your people",
    fileNote: "Download the MP3 make you send am for WhatsApp or Messages.",
    yourCorrection: "Na you correct am",
    translatedBy: (model) => `Na ${model} translate am`,
    translatedByVia: (model, provider) =>
      `Na ${model} translate am through ${provider}`,
  },
  learn: {
    play: "Play the recording",
    pause: "Pause the recording",
    seek: "Move go front or back for the recording",
    words: "Word by word",
    stopWords: "Stop am",
    back: "Go back 5 seconds",
    loop: "Repeat am",
    loading: "The recording dey load…",
    empty: "No recording dey. Press “Talk am” make you try again.",
    wordsLimited:
      "Word by word don stop: the cloud voice don reach the limit for now. Try am again later.",
    wordsSilent:
      "Word by word don stop: your browser no play the sound. Try am again.",
    wordsUnavailable:
      "Word by word need the cloud voice, and e no answer. Try am again.",
  },
  voice: {
    speaking: (voice) => `Na ${voice} dey talk.`,
    spoken: (voice) => `Na ${voice} talk am.`,
    noYoruba:
      "This browser no get Yorùbá voice, so na another voice go talk am and the tones no go correct.",
    noNigerian:
      "We no see Nigerian English voice. Na normal English voice go talk the Naijá.",
    waiting: "The voice dey come…",
    didNotStart:
      "The voice no start, so e no talk anything. You fit still download the recording.",
    browserFailed: "This browser no fit play the translation.",
    noFile: "No be cloud voice talk am, so audio file no dey to save.",
    limited:
      "The cloud voice don reach the limit for now, so audio file no dey to save. Try am again later.",
  },
  failures: {
    offline: "We no fit reach Pigin. Check your network, then try again.",
    noAnswer: "The translation no come back. Try am again.",
    rejected: (model) => `AI Gateway no gree for ${model}.`,
    failed: (model) => `${model} no fit translate am.`,
    empty: (model) => `${model} bring empty translation.`,
    limited:
      "This network don reach the limit for translations today. Try am again tomorrow.",
  },
  saved: {
    title: "Translations wey you save",
    none: "You never save anything. Touch the bookmark wey dey near “Translate am” make you keep translation here.",
    some: "All of them dey inside this browser. Open one make you hear am again or practise am.",
    blocked:
      "This browser no gree make Pigin keep anything, so you no fit save translation for here.",
    removed: (english) => `“${english}” don comot`,
    undo: "Bring am back",
    missing: (language) => `${language} text no dey here.`,
    corrected: (language) => `${language} wey you correct`,
    wrong: "Wetin dey wrong",
    saveCorrection: "Save the correction",
    cancel: "Cancel",
    open: "Open and hear am",
    edit: "Change the correction",
    add: "Correct am",
    remove: "Comot am",
    letters: "Letters and tone marks for Yorùbá",
    letterNames: {
      e: "e wey get dot for under",
      o: "o wey get dot for under",
      s: "s wey get dot for under",
      low: "Low tone for the letter wey dey before",
      high: "High tone for the letter wey dey before",
    },
  },
  tones: {
    title: ["Na the same letters.", "But four words."],
    intro:
      "Every Yorùbá syllable dey high, middle or low. If you change the tone, you don talk another thing be that. Na why Pigin dey write the marks and make you hear them.",
    husband: "husband",
    hoe: "hoe",
    vehicle: "motor",
    spear: "spear",
    slowTitle: "Slow am down",
    slow: "Play any translation for three-quarter or half speed. The voice no go change, so the tones go still correct.",
    wordsTitle: "Word by word",
    words:
      "Open “Learn am” make you hear each word alone, with small time for you to talk am back.",
    loopTitle: "Repeat am",
    loop: "Make the sentence dey repeat, go back five seconds, and practise with the voice as many times as you like.",
  },
  privacy: {
    title: "Voice and privacy",
    microphoneTitle: "Microphone",
    microphone:
      "Na your browser dey turn wetin you talk to text. Pigin no dey ever receive the audio. Chrome and Edge fit listen. Safari no dey fit most times, Firefox na sometimes, and iPhone na the one wey hard pass.",
    speakingTitle: "How e dey talk",
    speaking:
      "“Talk am” dey use cloud voice for each language when e dey, and “Play am again” go play the same recording. You fit download that MP3 for WhatsApp or Messages. If cloud voice no dey, na your browser go talk. Browser no too dey get Yorùbá voice, so the tones no go correct, and no recording go dey to download.",
    savingTitle: "Wetin you save",
    saving:
      "Translations and corrections wey you save dey inside this browser. When you save one, e no dey send anything go anywhere. If you open am and press “Talk am” or “Try am again”, the text go travel the same way new translation dey take travel.",
  },
  footer: {
    note: "Na computer translate am. If the matter important, ask person wey sabi the language well.",
    credit: "Na {company} make am",
    embedCredit:
      "Pigin Translator, from {company}. Computer translation wey anybody fit use.",
    openSite: "Open the full site",
  },
  notFound: {
    title: "No page dey here.",
    home: "Open Pigin",
  },
};
