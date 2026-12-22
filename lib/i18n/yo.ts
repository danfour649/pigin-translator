import type { Strings } from "./en.ts";

/**
 * Yorùbá. A machine wrote this draft, so have a fluent speaker read it.
 *
 * These words were checked against published Yorùbá help pages:
 * - microphone is "makirofóònù". "Gbohùngbohùn" is a loudspeaker there.
 * - download is "wa … jáde", share is "fi … ránṣẹ́", copy is "ṣe ẹ̀dà"
 * - website is "ìkànnì", tone mark is "àmì ohùn"
 * "Aṣàwákiri" (browser) is Microsoft's word. Many people just say "browser",
 * so the longest text gives both.
 */
export const yo: Strings = {
  meta: {
    title: "Pigin — Láti Gẹ̀ẹ́sì sí Naijá àti Yorùbá",
    description:
      "Túmọ̀ Gẹ̀ẹ́sì sí Pidgin Nàìjíríà (Naijá) àti Yorùbá. Kọ ọ́ tàbí lo makirofóònù, kí o sì gbọ́ ohùn rẹ̀.",
    heading: "Pigin: túmọ̀ Gẹ̀ẹ́sì sí Pidgin Nàìjíríà (Naijá) àti Yorùbá",
    embedTitle: "Pigin Translator — fún ìkànnì èyíkéyìí",
    embedDescription:
      "Pigin Translator kékeré: Gẹ̀ẹ́sì sí Pidgin Nàìjíríà (Naijá) àti Yorùbá, tí a lè fi sórí ìkànnì èyíkéyìí.",
    embedHeading:
      "Pigin Translator: Gẹ̀ẹ́sì sí Pidgin Nàìjíríà (Naijá) àti Yorùbá",
  },
  header: {
    nav: "Ojú ìwé yìí",
    saved: "Ìpamọ́",
    tones: "Àmì ohùn",
    privacy: "Ìsọfúnni rẹ",
    language: "Èdè ìkànnì yìí",
    darkMode: "Ìrísí dúdú",
  },
  english: {
    title: ["Sọ ọ́ ní", "Gẹ̀ẹ́sì."],
    label: "Gẹ̀ẹ́sì",
    listening: "Pigin ń tẹ́tí sí Gẹ̀ẹ́sì rẹ…",
    hint: "Kọ ọ́ síbí, tàbí kí o tẹ makirofóònù",
    hintNoMicrophone: "Kọ ọ́ síbí",
    clear: "Pa á rẹ́",
    shortcut: "Ctrl tàbí ⌘ + Enter láti túmọ̀ rẹ̀",
    examples: "Àwọn àpẹẹrẹ gbólóhùn",
    startMicrophone: "Tan makirofóònù",
    stopMicrophone: "Pa makirofóònù",
    sayIt: "Sọ ọ́ ní Gẹ̀ẹ́sì",
    noMicrophone: "Aṣàwákiri yìí kò lè lo makirofóònù",
    translate: "Túmọ̀ rẹ̀",
    translating: "Ó ń túmọ̀ rẹ̀…",
    newPhrase: "Gbólóhùn tuntun",
  },
  save: {
    save: "Fi pamọ́",
    saved: "Ó ti wà nípamọ́",
    saveThis: "Fi ìtumọ̀ yìí pamọ́",
    savedThis: "A ti fi ìtumọ̀ yìí pamọ́",
    savedHere: "Ó ti wà nípamọ́ nínú aṣàwákiri yìí",
  },
  microphoneErrors: {
    "in-use": "Makirofóònù ti ń ṣiṣẹ́ tẹ́lẹ̀. Pa á, kí o sì tún gbìyànjú.",
    "service-not-allowed":
      "A kò lè gbọ́ ọ̀rọ̀ rẹ níbí. Bí o bá ṣí Pigin láti ojú fóònù rẹ, ṣí i nínú aṣàwákiri dípò bẹ́ẹ̀.",
    "not-allowed":
      "A dí makirofóònù lọ́wọ́. Gbà á láyè nínú aṣàwákiri, kí o sì tún gbìyànjú.",
    "audio-capture": "A kò rí makirofóònù kankan.",
    network: "Aṣàwákiri yìí nílò íńtánẹ́ẹ̀tì kí ó tó lè gbọ́ ọ̀rọ̀ rẹ.",
    "language-not-supported": "Aṣàwákiri yìí kò lè gbọ́ ọ̀rọ̀ Gẹ̀ẹ́sì.",
    other: "Makirofóònù dúró lójijì. Tún gbìyànjú.",
  },
  models: {
    legend: "Àwòṣe ìtumọ̀",
    notes: {
      "openai/gpt-6-astra":
        "Olórí gbogbo wọn. Tuntun jùlọ láti OpenAI. Òun ni a ti yàn fún ọ.",
      "openai/gpt-6.3-astra": "Tuntun jùlọ. Ọjọ́ 11, oṣù Kejìlá, 2026.",
      "openai/gpt-6.1-sol": "Tuntun sí i. Ó yára jù, owó rẹ̀ sì kéré jù.",
      "openai/gpt-5.4": "Kì í ṣe ọ̀fẹ́.",
      "google/gemini-2.5-flash-lite": "Ọ̀fẹ́ ni",
      "google/gemini-3.1-flash-lite": "Gemini tuntun sí i",
    },
  },
  speed: "Ìwọ̀n ìyára ohùn",
  session: "Ohun tí o ti túmọ̀",
  result: {
    notes: {
      naija: "Èdè Pidgin ti Nàìjíríà",
      yoruba: "Yorùbá, pẹ̀lú àmì ohùn rẹ̀",
    },
    placeholder: {
      naija: "Ìtumọ̀ Naijá yóò hàn níbí. Fún àpẹẹrẹ, “How are you?” ni",
      yoruba: "Ìtumọ̀ Yorùbá yóò hàn níbí. Fún àpẹẹrẹ, “How are you?” ni",
    },
    source: (english) => `Fún “${english}”`,
    tryAgain: "Tún gbìyànjú",
    speak: "Sọ ọ́",
    stop: "Dá a dúró",
    learn: "Kọ́ ọ",
    learnHint:
      "Fi kọ́ra: gbọ́ ohùn náà bí o ṣe fẹ́, tàbí gbọ́ ọ ní ọ̀rọ̀ kọ̀ọ̀kan",
    replay: "Tún un gbọ́",
    copy: "Ṣe ẹ̀dà rẹ̀",
    copied: "A ti ṣe ẹ̀dà rẹ̀",
    copyBlocked: "Aṣàwákiri kò gbà kí a ṣe ẹ̀dà rẹ̀.",
    download: "Wa ohùn náà jáde",
    downloadHint: "Wa MP3 jáde, kí o lè fi ránṣẹ́ lórí WhatsApp tàbí Messages",
    share: "Fi ohùn náà ránṣẹ́",
    shareHint: "Fi MP3 yìí ránṣẹ́ sí àwọn ẹlòmíràn",
    fileNote: "Wa MP3 náà jáde kí o lè fi ránṣẹ́ lórí WhatsApp tàbí Messages.",
    yourCorrection: "Àtúnṣe rẹ",
    translatedBy: (model) => `${model} ló túmọ̀ rẹ̀`,
    translatedByVia: (model, provider) =>
      `${model} ló túmọ̀ rẹ̀ nípasẹ̀ ${provider}`,
  },
  learn: {
    play: "Gbọ́ ohùn náà",
    pause: "Dá ohùn náà dúró ná",
    seek: "Lọ síwájú tàbí sẹ́yìn nínú ohùn náà",
    words: "Ọ̀rọ̀ kọ̀ọ̀kan",
    stopWords: "Dá a dúró",
    back: "Padà sẹ́yìn ní ìṣẹ́jú àáyá 5",
    loop: "Léraléra",
    loading: "Ohùn náà ń bọ̀…",
    empty: "Kò sí ohùn kankan níbí. Tẹ “Sọ ọ́” láti tún gbìyànjú.",
    wordsLimited:
      "Ọ̀rọ̀ kọ̀ọ̀kan ti dúró: ohùn orí íńtánẹ́ẹ̀tì ti dé ìwọ̀n tí a lè lò ní báyìí. Tún gbìyànjú tó bá yá.",
    wordsSilent:
      "Ọ̀rọ̀ kọ̀ọ̀kan ti dúró: aṣàwákiri rẹ kò gbé ohùn náà jáde. Tún gbìyànjú.",
    wordsUnavailable:
      "Ọ̀rọ̀ kọ̀ọ̀kan nílò ohùn orí íńtánẹ́ẹ̀tì, ṣùgbọ́n kò dáhùn. Tún gbìyànjú.",
  },
  voice: {
    speaking: (voice) => `${voice} ló ń sọ̀rọ̀.`,
    spoken: (voice) => `${voice} ló sọ ọ́.`,
    noYoruba:
      "Aṣàwákiri yìí kò ní ohùn Yorùbá, nítorí náà ohùn mìíràn ló ń sọ ọ́, àwọn ohùn rẹ̀ kò sì ní tọ̀nà.",
    noNigerian:
      "A kò rí ohùn Gẹ̀ẹ́sì ti Nàìjíríà. Ohùn Gẹ̀ẹ́sì lásán ni yóò sọ Naijá náà.",
    waiting: "Ohùn ń bọ̀…",
    didNotStart:
      "Ohùn náà kò bẹ̀rẹ̀, nítorí náà a kò sọ nǹkan kan. O ṣì lè wa ohùn náà jáde.",
    browserFailed: "Aṣàwákiri yìí kò lè gbé ìtumọ̀ náà jáde.",
    noFile:
      "A kò lo ohùn orí íńtánẹ́ẹ̀tì, nítorí náà kò sí fáìlì ohùn láti fi pamọ́.",
    limited:
      "Ohùn orí íńtánẹ́ẹ̀tì ti dé ìwọ̀n tí a lè lò ní báyìí, nítorí náà kò sí fáìlì ohùn láti fi pamọ́. Tún gbìyànjú tó bá yá.",
  },
  failures: {
    offline:
      "A kò lè dé ọ̀dọ̀ Pigin. Yẹ íńtánẹ́ẹ̀tì rẹ wò, kí o sì tún gbìyànjú.",
    noAnswer: "Ìtumọ̀ náà kò padà wá. Tún gbìyànjú.",
    rejected: (model) => `AI Gateway kò gba ${model}.`,
    failed: (model) => `${model} kò lè túmọ̀ rẹ̀.`,
    empty: (model) => `${model} kò dá ìtumọ̀ kankan padà.`,
    limited:
      "Íńtánẹ́ẹ̀tì yìí ti dé ìwọ̀n ìtumọ̀ tí a lè ṣe lónìí. Tún gbìyànjú lọ́la.",
  },
  saved: {
    title: "Àwọn ìtumọ̀ tí o fi pamọ́",
    none: "O kò tíì fi nǹkan kan pamọ́. Tẹ àmì ìpamọ́ tó wà lẹ́gbẹ̀ẹ́ “Túmọ̀ rẹ̀” láti fi ìtumọ̀ pamọ́ síbí.",
    some: "Inú aṣàwákiri yìí ni àwọn wọ̀nyí wà. Ṣí ọ̀kan láti tún un gbọ́ tàbí láti fi kọ́ra.",
    blocked:
      "Aṣàwákiri yìí kò gbà kí Pigin fi nǹkan kan pamọ́, nítorí náà o kò lè fi ìtumọ̀ pamọ́ síbí.",
    removed: (english) => `A ti yọ “${english}” kúrò`,
    undo: "Dá a padà",
    missing: (language) => `Kò sí ọ̀rọ̀ ${language} tí a fi pamọ́.`,
    corrected: (language) => `Àtúnṣe ${language}`,
    wrong: "Ohun tí kò tọ́",
    saveCorrection: "Fi àtúnṣe pamọ́",
    cancel: "Fagi lé e",
    open: "Ṣí i kí o sì gbọ́ ọ",
    edit: "Yí àtúnṣe padà",
    add: "Ṣe àtúnṣe",
    remove: "Yọ ọ́ kúrò",
    letters: "Àwọn lẹ́tà àti àmì ohùn Yorùbá",
    letterNames: {
      e: "e tó ní àmì nísàlẹ̀",
      o: "o tó ní àmì nísàlẹ̀",
      s: "s tó ní àmì nísàlẹ̀",
      low: "Ohùn ìsàlẹ̀ (dò) lórí lẹ́tà tó ṣáájú",
      high: "Ohùn òkè (mí) lórí lẹ́tà tó ṣáájú",
    },
  },
  tones: {
    title: ["Lẹ́tà kan náà.", "Ọ̀rọ̀ mẹ́rin."],
    intro:
      "Gbogbo sílébù Yorùbá ló ní ohùn òkè, àárín tàbí ìsàlẹ̀. Bí o bá yí ohùn padà, o ti sọ nǹkan mìíràn nìyẹn. Ìdí nìyí tí Pigin fi ń kọ àmì ohùn, tó sì ń jẹ́ kí o gbọ́ wọn.",
    husband: "ọkọ ìyàwó",
    hoe: "irinṣẹ́ àgbẹ̀",
    vehicle: "ohun ìrìnnà",
    spear: "ohun ìjà",
    slowTitle: "Dín ìyára rẹ̀ kù",
    slow: "Gbọ́ ìtumọ̀ èyíkéyìí ní ìdá mẹ́ta nínú mẹ́rin ìyára rẹ̀ tàbí ní ìdajì. Ohùn kì í yí padà, nítorí náà àmì ohùn á ṣì tọ̀nà.",
    wordsTitle: "Ọ̀rọ̀ kọ̀ọ̀kan",
    words:
      "Ṣí “Kọ́ ọ” láti gbọ́ ọ̀rọ̀ kọ̀ọ̀kan lọ́tọ̀, pẹ̀lú ìdánudúró díẹ̀ kí o lè tún un sọ.",
    loopTitle: "Tún un gbọ́ léraléra",
    loop: "Tún gbólóhùn kan gbọ́ léraléra, padà sẹ́yìn ní ìṣẹ́jú àáyá márùn-ún, kí o sì máa sọ ọ́ tẹ̀ lé ohùn náà ní iye ìgbà tí o bá fẹ́.",
  },
  privacy: {
    title: "Ohùn àti ìsọfúnni rẹ",
    microphoneTitle: "Makirofóònù",
    microphone:
      "Aṣàwákiri (browser) rẹ ló ń sọ ọ̀rọ̀ ẹnu rẹ di ọ̀rọ̀ kíkọ. Pigin kì í gba ohùn rẹ rárá. Chrome àti Edge lè gbọ́ ọ. Safari kì í sábà lè ṣe é, ti Firefox yàtọ̀ síra, iPhone ló sì ní ìdíwọ́ jùlọ.",
    speakingTitle: "Sísọ̀rọ̀",
    speaking:
      "“Sọ ọ́” ń lo ohùn orí íńtánẹ́ẹ̀tì fún èdè kọ̀ọ̀kan nígbà tó bá wà, “Tún un gbọ́” sì máa ń gbé ohùn kan náà jáde. O lè wa MP3 náà jáde fún WhatsApp tàbí Messages. Bí kò bá sí ohùn orí íńtánẹ́ẹ̀tì, aṣàwákiri rẹ ni yóò sọ ọ́. Aṣàwákiri kì í sábà ní ohùn Yorùbá, nítorí náà àwọn ohùn rẹ̀ kò ní tọ̀nà, kò sì ní sí ohùn tí o lè wà jáde.",
    savingTitle: "Ohun tí o fi pamọ́",
    saving:
      "Inú aṣàwákiri yìí ni àwọn ìtumọ̀ àti àtúnṣe tí o fi pamọ́ máa ń wà. Fífi wọ́n pamọ́ kì í fi ohunkóhun ránṣẹ́ síbikíbi. Bí o bá ṣí ọ̀kan tí o sì tẹ “Sọ ọ́” tàbí “Tún gbìyànjú”, a ó fi ọ̀rọ̀ rẹ̀ ránṣẹ́ gẹ́gẹ́ bí a ṣe ń ṣe fún ìtumọ̀ tuntun.",
  },
  footer: {
    note: "Kọ̀ǹpútà ló ṣe ìtumọ̀ yìí. Bí ọ̀rọ̀ bá ṣe pàtàkì, béèrè lọ́wọ́ ẹni tó gbọ́ èdè náà dáadáa.",
    credit: "Láti ọwọ́ {company}",
    embedCredit:
      "Pigin Translator láti ọwọ́ {company}, ìtumọ̀ kọ̀ǹpútà tí ẹnikẹ́ni lè lò.",
    openSite: "Ṣí ìkànnì kíkún",
  },
  notFound: {
    title: "Kò sí ojú ìwé níbí.",
    home: "Ṣí Pigin",
  },
};
