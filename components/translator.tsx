"use client";

import {
  addCatalogItem,
  canStoreCatalog,
  correctedText,
  fillCatalogText,
  getCatalogSnapshot,
  getServerCatalogSnapshot,
  subscribeCatalog,
  type CatalogItem,
} from "@/lib/catalog";
import { copyText } from "@/lib/copy-text";
import {
  EXAMPLE_PHRASES,
  LANGUAGE_IDS,
  LANGUAGES,
  MAX_SOURCE_LENGTH,
  type LanguageId,
} from "@/lib/languages";
import {
  DEFAULT_TRANSLATION_MODEL_ID,
  TRANSLATION_MODELS,
  isTranslationModelId,
  translationModelById,
  type TranslationModelId,
} from "@/lib/translation-models";
import { Adire } from "@/components/brand";
import { BookmarkIcon, MicIcon, ToneBars } from "@/components/icons";
import { useStrings } from "@/components/locale";
import {
  phraseSize,
  ResultPane,
  SAMPLE_ENGLISH,
  SpeedControl,
  type SavedCloudAudio,
  type Side,
} from "@/components/result-pane";
import { SavedCatalog } from "@/components/saved-catalog";
import type { Strings } from "@/lib/i18n";
import {
  chooseVoice,
  createRecognition,
  loadVoices,
  recognitionSupported,
  synthesisSupported,
} from "@/lib/speech";
import {
  BROWSER_PLAYBACK_FAILED,
  BROWSER_SPEECH_START_MS,
  IDLE_SESSION,
  PLAYBACK_SESSION,
  SPEAK_WAITING,
  armSpeaker,
  audioSessionOf,
  browserSpeechCard,
  cloudSpeakCard,
  type PlaybackSpeed,
  applyPlaybackSpeed,
  playClipToEnd,
  playCloudMp3,
  replayClip,
  splitWords,
  setAudioSessionType,
  stopSpeaker,
} from "@/lib/speak-playback";
import {
  CLOUD_AUDIO_LIMITED,
  CLOUD_AUDIO_MISSING,
  audioFileForSpeak,
  canShareAudioFile,
  downloadAudioFile,
  shareSpokenAudio,
} from "@/lib/spoken-audio";
import { getCachedSpeakClip, storeSpeakClip } from "@/lib/speak-cache";
import { requestTranslation } from "@/lib/translate-client";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

type Phase = "idle" | "listening" | "translating";
type SpeechVia = "speak" | "replay";

type ReadyState = {
  ready: boolean;
  provider: string | null;
};

type HistoryEntry = {
  id: string;
  english: string;
  modelId: TranslationModelId;
  sides: Record<LanguageId, Side>;
};

type SpeechTarget = {
  entryId: string;
  language: LanguageId;
  via: SpeechVia;
};

/** `limited` is true when the speech route turned the request down for volume. */
type CloudFetch = { clip: SavedCloudAudio | null; limited: boolean };

const NO_CLIP: CloudFetch = { clip: null, limited: false };

type CloudAudioMap = Record<string, Partial<Record<LanguageId, SavedCloudAudio>>>;

const EMPTY_SIDES: Record<LanguageId, Side> = {
  naija: blankSide(),
  yoruba: blankSide(),
};

export function Translator({ embed = false }: { embed?: boolean } = {}) {
  const t = useStrings();
  const [text, setText] = useState("");
  const [modelId, setModelId] = useState<TranslationModelId>(
    DEFAULT_TRANSLATION_MODEL_ID,
  );
  /** Catalog item id for each translation saved in this session. */
  const [savedAs, setSavedAs] = useState<Record<string, string>>({});
  const [interim, setInterim] = useState("");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  /** What stopped the microphone: a speech recognition error, or "in-use". */
  const [inputError, setInputError] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [playbackSpeed, setPlaybackSpeed] = useState<PlaybackSpeed>(1);
  const [learnTarget, setLearnTarget] = useState<{
    entryId: string;
    language: LanguageId;
  } | null>(null);
  const [learnWord, setLearnWord] = useState<{
    entryId: string;
    language: LanguageId;
    index: number;
  } | null>(null);
  const [learnLoop, setLearnLoop] = useState(false);
  const learnGen = useRef(0);
  const learnLoopRef = useRef(false);
  const [speaking, setSpeaking] = useState<SpeechTarget | null>(null);
  const [preparing, setPreparing] = useState<SpeechTarget | null>(null);
  const [ready, setReady] = useState<ReadyState | null>(null);
  const [voices, setVoices] = useState<Partial<Record<LanguageId, string>>>({});
  const [providers, setProviders] = useState<
    Partial<Record<LanguageId, string | null>>
  >({});
  const canListen = useSyncExternalStore(
    subscribeBrowser,
    recognitionSupported,
    () => false,
  );
  const canSpeak = useSyncExternalStore(
    subscribeBrowser,
    synthesisSupported,
    () => false,
  );
  const canStore = useSyncExternalStore(
    subscribeBrowser,
    canStoreCatalog,
    () => true,
  );

  const catalog = useSyncExternalStore(
    subscribeCatalog,
    getCatalogSnapshot,
    getServerCatalogSnapshot,
  );

  const flagRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  /** The first green band: Naijá, with Yorùbá beside or below it. */
  const resultsRef = useRef<HTMLElement | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const copyTimers = useRef<Record<string, number>>({});
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cloudAudioRef = useRef<CloudAudioMap>({});
  const [cloudAudio, setCloudAudio] = useState<CloudAudioMap>({});
  const speakGen = useRef(0);
  const speechWatch = useRef<number | null>(null);
  const inflightFetches = useRef(new Set<string>());
  const historyRef = useRef(history);
  const savedAsRef = useRef(savedAs);
  const voicesRef = useRef(voices);
  const speakStatus = useRef<{
    known: boolean;
    providers: Partial<Record<LanguageId, string | null>>;
  }>({ known: false, providers: {} });

  // Speech runs across awaits, so its handlers read the latest committed values.
  useLayoutEffect(() => {
    learnLoopRef.current = learnLoop;
    historyRef.current = history;
    savedAsRef.current = savedAs;
    voicesRef.current = voices;
  });

  useEffect(() => {
    const saved = cloudAudioRef;
    const timers = copyTimers.current;
    return () => {
      recognitionRef.current?.abort();
      speakGen.current += 1;
      clearSpeechWatch(speechWatch);
      haltPlayback(audioRef);
      audioRef.current?.remove();
      audioRef.current = null;
      setAudioSessionType(audioSessionOf(navigator), IDLE_SESSION);
      releaseCloudAudio(saved.current);
      saved.current = {};
      for (const timer of Object.values(timers)) {
        window.clearTimeout(timer);
      }
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/translate", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Status check failed");
        return (await response.json()) as ReadyState;
      })
      .then((data) => setReady(data))
      .catch((fetchError: unknown) => {
        if (fetchError instanceof DOMException && fetchError.name === "AbortError") {
          return;
        }
        setReady({ ready: false, provider: null });
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/speak", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Speech status check failed");
        return (await response.json()) as {
          providers?: Partial<Record<LanguageId, string | null>>;
          voices?: Partial<Record<LanguageId, string>>;
        };
      })
      .then((data) => {
        const nextProviders = data.providers ?? {};
        speakStatus.current = { known: true, providers: nextProviders };
        setProviders(nextProviders);
        setVoices(data.voices ?? {});
      })
      .catch((fetchError: unknown) => {
        if (
          fetchError instanceof DOMException &&
          fetchError.name === "AbortError"
        ) {
          return;
        }
        speakStatus.current = { known: true, providers: {} };
        setProviders({});
      });

    return () => controller.abort();
  }, []);

  function updateEntry(entryId: string, language: LanguageId, patch: Partial<Side>) {
    setHistory((current) =>
      current.map((entry) =>
        entry.id === entryId
          ? {
              ...entry,
              sides: {
                ...entry.sides,
                [language]: { ...entry.sides[language], ...patch },
              },
            }
          : entry,
      ),
    );
  }

  function publishCloudAudio(next: CloudAudioMap) {
    cloudAudioRef.current = next;
    setCloudAudio(next);
  }

  function commitCloudAudio(
    entryId: string,
    language: LanguageId,
    file: File,
    url: string,
  ) {
    const previous = cloudAudioRef.current[entryId]?.[language];
    if (previous && previous.url !== url) URL.revokeObjectURL(previous.url);
    publishCloudAudio({
      ...cloudAudioRef.current,
      [entryId]: {
        ...cloudAudioRef.current[entryId],
        [language]: {
          url,
          file,
          shareable: canShareAudioFile(file),
        },
      },
    });
  }

  async function onTranslate() {
    const source = text.trim();
    if (!source || phase === "translating") return;

    stopListening();
    stopSpeaking();
    setInputError(null);
    const id = crypto.randomUUID();
    const entry: HistoryEntry = {
      id,
      english: source,
      modelId,
      sides: {
        naija: { ...blankSide(), pending: true },
        yoruba: { ...blankSide(), pending: true },
      },
    };
    setHistory((current) => [entry, ...current]);
    setActiveId(id);
    setLearnTarget(null);
    setPhase("translating");
    requestAnimationFrame(showResults);

    // Each language shows up as soon as it is ready, not when both are.
    await Promise.all(
      LANGUAGE_IDS.map((language) => translateSide(entry, language)),
    );
    setPhase("idle");
  }

  async function translateSide(entry: HistoryEntry, language: LanguageId) {
    updateEntry(entry.id, language, { pending: true, error: null });
    const outcome = await requestTranslation({
      text: entry.english,
      language,
      model: entry.modelId,
    });
    if (!outcome.ok) {
      updateEntry(entry.id, language, { pending: false, error: outcome.message });
      return;
    }
    updateEntry(entry.id, language, {
      pending: false,
      text: outcome.text,
      provider: outcome.provider,
      model: outcome.model,
    });
    // It may have been saved while this language was still missing.
    const itemId = savedAsRef.current[entry.id];
    if (itemId) fillCatalogText(itemId, language, outcome.text);
  }

  function retrySide(entryId: string, language: LanguageId) {
    const entry = historyRef.current.find((item) => item.id === entryId);
    if (!entry || entry.sides[language].pending) return;
    void translateSide(entry, language);
  }

  /**
   * Where the bands stack, as on a phone, the translations land below the
   * screen. Put away the keyboard and bring them up. Side by side, or when
   * everything already fits, the page stays where it is.
   */
  function showResults() {
    const flag = flagRef.current?.getBoundingClientRect();
    const results = resultsRef.current;
    if (!flag || !results) return;
    const stacked = results.getBoundingClientRect().top > flag.top + 1;
    if (!stacked || flag.bottom <= window.innerHeight) return;
    if (document.activeElement instanceof HTMLTextAreaElement) {
      document.activeElement.blur();
    }
    results.scrollIntoView({ block: "start" });
  }

  function toggleListening() {
    const recognition = recognitionRef.current ?? createRecognition();
    if (!recognition) return;
    recognitionRef.current = recognition;

    if (phase === "listening") {
      recognition.stop();
      return;
    }

    stopSpeaking();
    setInputError(null);
    setInterim("");
    bindRecognition(recognition, {
      onResult: (event) => {
        let finalText = "";
        let interimText = "";

        for (let index = event.resultIndex; index < event.results.length; index++) {
          const transcript = event.results[index]?.[0]?.transcript ?? "";
          if (event.results[index]?.isFinal) finalText += transcript;
          else interimText += transcript;
        }

        if (finalText.trim()) {
          setText((current) => joinTranscript(current, finalText));
        }
        setInterim(interimText);
      },
      onError: (event) => {
        if (event.error === "aborted" || event.error === "no-speech") return;
        setInputError(event.error);
        setPhase("idle");
      },
      onEnd: () => {
        setInterim("");
        setPhase((current) => (current === "listening" ? "idle" : current));
      },
    });

    try {
      recognition.start();
      setPhase("listening");
    } catch {
      setInputError("in-use");
    }
  }

  function onBookmark(entryId: string) {
    const entry = historyRef.current.find((item) => item.id === entryId);
    if (!entry || (!entry.sides.naija.text && !entry.sides.yoruba.text)) return;
    const model = translationModelById(entry.modelId);
    const itemId = crypto.randomUUID();
    addCatalogItem({
      id: itemId,
      english: entry.english,
      naija: entry.sides.naija.text,
      yoruba: entry.sides.yoruba.text,
      modelId: model.id,
      modelLabel: model.label,
      savedAt: new Date().toISOString(),
      correction: null,
    });
    setSavedAs((current) => ({ ...current, [entryId]: itemId }));
  }

  function stopListening() {
    recognitionRef.current?.stop();
    setInterim("");
    setPhase((current) => (current === "listening" ? "idle" : current));
  }

  /** Put an earlier translation back in the three bands. */
  function openEntry(entryId: string) {
    const entry = historyRef.current.find((item) => item.id === entryId);
    if (entry) showEntry(entry);
  }

  /** Put a saved translation back, corrected, so it can be heard and learned. */
  function openSaved(item: CatalogItem) {
    const shown = correctedText(item);
    const open = historyRef.current.find(
      (entry) =>
        savedAs[entry.id] === item.id &&
        entry.english === shown.english &&
        entry.sides.naija.text === shown.naija &&
        entry.sides.yoruba.text === shown.yoruba,
    );
    if (open) {
      showEntry(open);
      return;
    }
    const savedSide = (language: LanguageId): Side => ({
      ...blankSide(),
      text: shown[language],
      model: item.modelId,
      corrected: Boolean(item.correction?.[language]),
      error: shown[language]
        ? null
        : (words) => words.saved.missing(LANGUAGES[language].label),
    });
    const entry: HistoryEntry = {
      id: crypto.randomUUID(),
      english: shown.english,
      modelId: isTranslationModelId(item.modelId) ? item.modelId : modelId,
      sides: { naija: savedSide("naija"), yoruba: savedSide("yoruba") },
    };
    setHistory((current) => [entry, ...current]);
    setSavedAs((current) => ({ ...current, [entry.id]: item.id }));
    showEntry(entry);
  }

  function showEntry(entry: HistoryEntry) {
    const shown = historyRef.current.find((item) => item.id === activeId);
    const draft = text.trim();
    stopSpeaking();
    setLearnTarget(null);
    // Keep English the visitor typed but has not translated yet.
    if (!draft || draft === shown?.english) setText(entry.english);
    setActiveId(entry.id);
    flagRef.current?.scrollIntoView({ block: "start" });
  }

  function clearText() {
    setText("");
    inputRef.current?.focus({ preventScroll: true });
  }

  /** From the translations on a phone, back up to an empty English box. */
  function startOver() {
    clearText();
    flagRef.current?.scrollIntoView({ block: "start" });
  }

  function changeSpeed(speed: PlaybackSpeed) {
    setPlaybackSpeed(speed);
    const speaker = audioRef.current;
    if (speaker && !speaker.paused) applyPlaybackSpeed(speaker, speed);
  }

  async function loadSpeakStatus() {
    try {
      const response = await fetch("/api/speak");
      if (!response.ok) throw new Error("Speech status check failed");
      const data = (await response.json()) as {
        providers?: Partial<Record<LanguageId, string | null>>;
        voices?: Partial<Record<LanguageId, string>>;
      };
      const nextProviders = data.providers ?? {};
      speakStatus.current = { known: true, providers: nextProviders };
      setProviders(nextProviders);
      setVoices(data.voices ?? {});
      return nextProviders;
    } catch {
      speakStatus.current = { known: true, providers: {} };
      setProviders({});
      return {};
    }
  }

  async function fetchCloudClip(
    spoken: string,
    spokenLanguage: LanguageId,
    generation: number,
  ): Promise<CloudFetch> {
    let playbackUrl: string | null = null;
    let transferred = false;
    try {
      // A clip for this exact text may already sit in the browser cache.
      // It plays (and saves) like a fresh cloud success, with no provider
      // call and no speak-guard spend.
      const voice = voicesRef.current[spokenLanguage] ?? null;
      const cached = await getCachedSpeakClip(spokenLanguage, voice, spoken);
      if (speakGen.current !== generation) return NO_CLIP;
      if (cached) {
        const cachedFile = audioFileForSpeak(
          "cloud",
          spokenLanguage,
          cached.blob,
          cached.contentType,
        );
        if (cachedFile) {
          playbackUrl = URL.createObjectURL(cachedFile);
          if (speakGen.current !== generation) return NO_CLIP;
          transferred = true;
          return {
            clip: {
              url: playbackUrl,
              file: cachedFile,
              shareable: canShareAudioFile(cachedFile),
            },
            limited: false,
          };
        }
      }

      const response = await fetch("/api/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: spoken, language: spokenLanguage }),
      });
      if (speakGen.current !== generation) return NO_CLIP;
      const contentType = response.headers.get("content-type") ?? "";
      if (response.status === 429) return { clip: null, limited: true };
      if (!response.ok || !contentType.startsWith("audio/")) return NO_CLIP;

      const blob = await response.blob();
      if (speakGen.current !== generation) return NO_CLIP;
      const file = audioFileForSpeak("cloud", spokenLanguage, blob, contentType);
      if (!file) return NO_CLIP;

      // Keep the clip so the next Speak or Replay of this exact text is
      // served from the browser cache instead of the provider. Only real
      // provider audio reaches this line; errors and fallbacks never do.
      void storeSpeakClip(spokenLanguage, voice, spoken, { blob, contentType });

      playbackUrl = URL.createObjectURL(file);
      if (speakGen.current !== generation) return NO_CLIP;
      transferred = true;
      return {
        clip: { url: playbackUrl, file, shareable: canShareAudioFile(file) },
        limited: false,
      };
    } catch {
      return NO_CLIP;
    } finally {
      if (playbackUrl && !transferred) URL.revokeObjectURL(playbackUrl);
    }
  }

  async function settleCloud(
    entryId: string,
    spokenLanguage: LanguageId,
    spoken: string,
    generation: number,
    via: SpeechVia,
    existing: SavedCloudAudio | null,
  ): Promise<"settled" | "fallback" | "limited" | "stale"> {
    let limited = false;
    const outcome = await replayClip({
      saved: existing,
      fetchClip: async () => {
        const fetched = await fetchCloudClip(spoken, spokenLanguage, generation);
        limited = fetched.limited;
        return fetched.clip;
      },
      play: (clip) => {
        const active = audioRef.current;
        if (!active || speakGen.current !== generation) return Promise.resolve(false);
        return playCloudMp3(active, clip.url, undefined, playbackSpeed);
      },
    });

    if (speakGen.current !== generation) {
      if (outcome.fetched && outcome.clip) URL.revokeObjectURL(outcome.clip.url);
      return "stale";
    }

    if (!outcome.clip) {
      stopSpeaker(audioRef.current);
      return limited ? "limited" : "fallback";
    }

    // Label the card from the provider the status check actually reported
    // for this language (Naijá is Spitch-first now, Azure only as its
    // dormant fallback), not from the language alone.
    const providerName = speakStatus.current.providers[spokenLanguage];
    const isAzure = providerName === "azure";
    const providerLabel = isAzure ? "Azure" : "Spitch";
    const voiceName =
      voicesRef.current[spokenLanguage] ??
      (spokenLanguage === "yoruba"
        ? "sade"
        : isAzure
          ? "en-NG-EzinneNeural"
          : "tayo");
    const card = cloudSpeakCard({
      receivedAudio: true,
      playbackStarted: outcome.started,
      providerLabel,
      voiceName,
    });

    if (card.offerFile) {
      commitCloudAudio(entryId, spokenLanguage, outcome.clip.file, outcome.clip.url);
    } else if (outcome.fetched) {
      URL.revokeObjectURL(outcome.clip.url);
    }

    const speaker = audioRef.current;
    setPreparing((current) =>
      matchesSpeech(current, entryId, spokenLanguage) ? null : current,
    );
    setSpeaking(card.speaking ? { entryId, language: spokenLanguage, via } : null);
    if (!card.speaking) {
      setAudioSessionType(audioSessionOf(navigator), IDLE_SESSION);
    }
    updateEntry(entryId, spokenLanguage, {
      voiceNote: card.voiceNote,
      audioHint: card.audioHint,
      error: card.error,
    });

    if (card.speaking && speaker) {
      speaker.onended = () => {
        if (speakGen.current !== generation) return;
        setSpeaking((current) =>
          matchesSpeech(current, entryId, spokenLanguage) ? null : current,
        );
        setAudioSessionType(audioSessionOf(navigator), IDLE_SESSION);
      };
    } else {
      stopSpeaker(speaker);
    }

    return card.useBrowserVoice ? "fallback" : "settled";
  }

  async function speakEntry(
    entryId: string,
    language: LanguageId,
    via: SpeechVia,
  ) {
    const entry = historyRef.current.find((item) => item.id === entryId);
    const spoken = entry?.sides[language].text;
    if (!entry || !spoken) return;

    const saved =
      via === "replay" ? (cloudAudioRef.current[entryId]?.[language] ?? null) : null;
    const fetchKey = `${entryId}:${language}`;
    if (!saved && via === "replay" && inflightFetches.current.has(fetchKey)) return;

    const generation = ++speakGen.current;
    // This ends any word-by-word pass, so its highlight has to go too.
    learnGen.current += 1;
    setLearnWord(null);
    clearSpeechWatch(speechWatch);
    haltPlayback(audioRef);
    setSpeaking(null);
    setPreparing(null);

    const speaker = audioRef.current ?? document.createElement("audio");
    audioRef.current = speaker;
    // Arm before any await so iOS still treats the later MP3 as this click.
    armSpeaker(speaker, document.body);

    if (saved) {
      updateEntry(entryId, language, {
        voiceNote: null,
        error: null,
        audioHint: null,
      });
      await settleCloud(entryId, language, spoken, generation, via, saved);
      return;
    }

    if (via === "replay") inflightFetches.current.add(fetchKey);
    try {
      await speakFromProvider(entryId, language, spoken, generation, via);
    } finally {
      if (via === "replay") inflightFetches.current.delete(fetchKey);
    }
  }

  async function speakFromProvider(
    entryId: string,
    language: LanguageId,
    spoken: string,
    generation: number,
    via: SpeechVia,
  ) {
    setPreparing({ entryId, language, via });
    updateEntry(entryId, language, {
      voiceNote: null,
      error: null,
      audioHint: SPEAK_WAITING,
    });

    const knownProviders = speakStatus.current.known
      ? speakStatus.current.providers
      : await loadSpeakStatus();
    if (speakGen.current !== generation) return;

    const useCloud = Boolean(knownProviders[language]);
    let missingAudio = CLOUD_AUDIO_MISSING;
    if (!useCloud && !canSpeak) {
      stopSpeaker(audioRef.current);
      setPreparing((current) =>
        matchesSpeech(current, entryId, language) ? null : current,
      );
      updateEntry(entryId, language, {
        voiceNote: BROWSER_PLAYBACK_FAILED,
        audioHint: null,
      });
      return;
    }

    if (useCloud) {
      const outcome = await settleCloud(
        entryId,
        language,
        spoken,
        generation,
        via,
        null,
      );
      if (outcome === "settled" || outcome === "stale") return;
      if (speakGen.current !== generation) return;
      if (outcome === "limited") missingAudio = CLOUD_AUDIO_LIMITED;
      updateEntry(entryId, language, { audioHint: missingAudio });
    }

    if (!canSpeak) {
      stopSpeaker(audioRef.current);
      setPreparing((current) =>
        matchesSpeech(current, entryId, language) ? null : current,
      );
      updateEntry(entryId, language, {
        voiceNote: BROWSER_PLAYBACK_FAILED,
        audioHint: useCloud ? missingAudio : null,
      });
      return;
    }

    await speakWithBrowser(entryId, spoken, language, generation, via);
  }

  async function speakWithBrowser(
    entryId: string,
    spoken: string,
    spokenLanguage: LanguageId,
    generation: number,
    via: SpeechVia,
  ) {
    if (!synthesisSupported() || speakGen.current !== generation) return;

    stopSpeaker(audioRef.current);
    window.speechSynthesis.cancel();
    const available = await loadVoices();
    if (speakGen.current !== generation) return;

    setAudioSessionType(audioSessionOf(navigator), PLAYBACK_SESSION);
    const choice = chooseVoice(spokenLanguage, available);
    const utterance = new SpeechSynthesisUtterance(spoken);
    if (choice.voice) {
      utterance.voice = choice.voice;
      utterance.lang = choice.voice.lang;
    } else {
      utterance.lang = spokenLanguage === "yoruba" ? "yo-NG" : "en-NG";
    }
    utterance.rate = 0.95 * playbackSpeed;

    let speechPhase: "wait" | "started" | "failed" = "wait";
    const apply = (event: "start" | "end" | "error" | "timeout") => {
      if (speakGen.current !== generation || speechPhase === "failed") return;
      if (event === "timeout" && speechPhase === "started") return;
      if (event === "end" && speechPhase !== "started") return;
      if (event === "start" && speechPhase !== "wait") return;

      const card = browserSpeechCard(event, choice.note);
      if (event === "start") speechPhase = "started";
      if (event === "error" || event === "timeout") {
        speechPhase = "failed";
        clearSpeechWatch(speechWatch);
        if (event === "timeout") window.speechSynthesis.cancel();
      }
      if (event === "end" || event === "start") clearSpeechWatch(speechWatch);

      setPreparing((current) =>
        matchesSpeech(current, entryId, spokenLanguage) ? null : current,
      );
      setSpeaking(
        card.speaking ? { entryId, language: spokenLanguage, via } : null,
      );
      setHistory((current) =>
        current.map((item) => {
          if (item.id !== entryId) return item;
          const side = item.sides[spokenLanguage];
          return {
            ...item,
            sides: {
              ...item.sides,
              [spokenLanguage]: {
                ...side,
                voiceNote: card.voiceNote,
                error: card.error,
                audioHint: side.audioHint === SPEAK_WAITING ? null : side.audioHint,
              },
            },
          };
        }),
      );
      if (!card.speaking) {
        setAudioSessionType(audioSessionOf(navigator), IDLE_SESSION);
      }
    };

    utterance.onstart = () => apply("start");
    utterance.onend = () => apply("end");
    utterance.onerror = () => apply("error");
    clearSpeechWatch(speechWatch);
    speechWatch.current = window.setTimeout(
      () => apply("timeout"),
      BROWSER_SPEECH_START_MS,
    );
    window.speechSynthesis.speak(utterance);
  }

  function stopSpeaking() {
    speakGen.current += 1;
    learnGen.current += 1;
    setLearnWord(null);
    clearSpeechWatch(speechWatch);
    haltPlayback(audioRef);
    setAudioSessionType(audioSessionOf(navigator), IDLE_SESSION);
    setSpeaking(null);
    setPreparing(null);
  }

  function ensureSpeaker(): HTMLAudioElement {
    const speaker = audioRef.current ?? document.createElement("audio");
    audioRef.current = speaker;
    if (!speaker.parentNode) armSpeaker(speaker, document.body);
    return speaker;
  }

  /** Load a saved clip into the shared element and play it, at the chosen speed. */
  function loadAndPlayClip(url: string) {
    const speaker = ensureSpeaker();
    speaker.loop = learnLoopRef.current;
    if (speaker.src !== url) {
      speaker.pause();
      speaker.src = url;
    }
    applyPlaybackSpeed(speaker, playbackSpeed);
    void speaker.play().catch(() => {});
  }

  function onLearn(entryId: string, language: LanguageId) {
    if (learnTarget?.entryId === entryId && learnTarget?.language === language) {
      stopSpeaking();
      setLearnTarget(null);
      return;
    }
    setLearnTarget({ entryId, language });
    const saved = cloudAudioRef.current[entryId]?.[language];
    if (saved) {
      stopSpeaking();
      setLearnTarget({ entryId, language });
      loadAndPlayClip(saved.url);
    } else {
      void speakEntry(entryId, language, "speak");
    }
  }

  /**
   * Learn mode, word by word: speak each word of the translation on its
   * own, with a real pause between words, highlighting the word being
   * spoken. Word clips come through the same cache-first fetch as whole
   * sentences, so repeats cost no provider call. The gap widens as the
   * chosen speed slows. Loop repeats the whole sentence until stopped.
   */
  async function learnWords(entryId: string, language: LanguageId) {
    const entry = historyRef.current.find((item) => item.id === entryId);
    const text = entry?.sides[language].text;
    if (!entry || !text) return;
    const words = splitWords(text);
    if (words.length === 0) return;

    stopSpeaking();
    setLearnTarget({ entryId, language });
    const generation = speakGen.current;
    const token = ++learnGen.current;
    const speaker = ensureSpeaker();
    const gapMs = Math.round(650 / playbackSpeed);
    const cancelled = () =>
      learnGen.current !== token || speakGen.current !== generation;
    updateEntry(entryId, language, { error: null });
    // Until the first word arrives, the button should say so.
    setPreparing({ entryId, language, via: "speak" });

    try {
      do {
        for (let index = 0; index < words.length; index += 1) {
          if (cancelled()) return;
          const { clip, limited } = await fetchCloudClip(
            words[index],
            language,
            generation,
          );
          if (cancelled()) {
            if (clip) URL.revokeObjectURL(clip.url);
            return;
          }
          if (!clip) {
            updateEntry(entryId, language, {
              error: (words) =>
                limited
                  ? words.learn.wordsLimited
                  : words.learn.wordsUnavailable,
            });
            return;
          }
          setPreparing(null);
          setLearnWord({ entryId, language, index });
          const played = await playClipToEnd(speaker, clip.url, playbackSpeed);
          URL.revokeObjectURL(clip.url);
          if (cancelled()) return;
          if (!played) {
            updateEntry(entryId, language, {
              error: (words) => words.learn.wordsSilent,
            });
            return;
          }
          if (index < words.length - 1 || learnLoopRef.current) {
            await new Promise((resolve) => window.setTimeout(resolve, gapMs));
          }
        }
      } while (learnLoopRef.current && !cancelled());
    } finally {
      if (!cancelled()) {
        setLearnWord(null);
        setPreparing(null);
      }
    }
  }

  function onDownloadAudio(entryId: string, language: LanguageId) {
    const saved = cloudAudioRef.current[entryId]?.[language];
    if (!saved) return;
    downloadAudioFile(saved.url, saved.file.name);
  }

  async function onShareAudio(entryId: string, language: LanguageId) {
    const saved = cloudAudioRef.current[entryId]?.[language];
    if (!saved) return;
    const result = await shareSpokenAudio(saved.file);
    if (result === "unavailable") downloadAudioFile(saved.url, saved.file.name);
  }

  async function onCopy(entryId: string, language: LanguageId) {
    const value = historyRef.current.find((item) => item.id === entryId)?.sides[
      language
    ].text;
    if (!value) return;
    if (!(await copyText(value))) {
      updateEntry(entryId, language, {
        error: (words) => words.result.copyBlocked,
      });
      return;
    }
    updateEntry(entryId, language, { copied: true });
    const key = `${entryId}:${language}`;
    const existing = copyTimers.current[key];
    if (existing) window.clearTimeout(existing);
    copyTimers.current[key] = window.setTimeout(() => {
      updateEntry(entryId, language, { copied: false });
    }, 2000);
  }

  const listening = phase === "listening";
  const translating = phase === "translating";

  const active = history.find((entry) => entry.id === activeId) ?? null;
  const activeSaved =
    active !== null &&
    catalog.some((item) => item.id === savedAs[active.id]);
  const canSave =
    canStore &&
    active !== null &&
    !active.sides.naija.pending &&
    !active.sides.yoruba.pending &&
    Boolean(active.sides.naija.text || active.sides.yoruba.text);
  const draft = text.trim();
  // Shorter while the examples are under it, so that typing the first letter
  // does not move the buttons.
  const boxHeight = text ? "min-h-36" : "min-h-36 @2xl:min-h-23";

  function saveActive() {
    if (active && !activeSaved) onBookmark(active.id);
  }

  function resultPane(language: LanguageId, edge: "left" | "right", className: string) {
    const entryId = active?.id ?? null;
    return (
      <ResultPane
        embed={embed}
        ref={language === "naija" ? resultsRef : undefined}
        language={language}
        edge={edge}
        className={className}
        side={(active?.sides ?? EMPTY_SIDES)[language]}
        clip={(entryId && cloudAudio[entryId]?.[language]) || null}
        sourceNote={
          active && draft !== active.english ? oneLine(active.english) : null
        }
        canPlay={canSpeak || Boolean(providers[language])}
        preparing={matchesSpeech(preparing, entryId, language)}
        speaking={matchesSpeech(speaking, entryId, language)}
        learnOpen={
          learnTarget !== null &&
          learnTarget.entryId === entryId &&
          learnTarget.language === language
        }
        activeWord={
          learnWord?.entryId === entryId && learnWord?.language === language
            ? learnWord.index
            : null
        }
        loop={learnLoop}
        speed={playbackSpeed}
        getSpeaker={() => audioRef.current}
        onLoadClip={loadAndPlayClip}
        onRetry={() => entryId && retrySide(entryId, language)}
        onLearn={() => entryId && onLearn(entryId, language)}
        onLearnWords={() => entryId && void learnWords(entryId, language)}
        onLoopChange={setLearnLoop}
        onSpeedChange={changeSpeed}
        onSpeak={() => entryId && void speakEntry(entryId, language, "speak")}
        onReplay={() => entryId && void speakEntry(entryId, language, "replay")}
        onStop={stopSpeaking}
        onCopy={() => entryId && void onCopy(entryId, language)}
        onDownload={() => entryId && onDownloadAudio(entryId, language)}
        onShare={() => entryId && void onShareAudio(entryId, language)}
      />
    );
  }

  return (
    <div>
      {/*
       * The flag is the layout: English in the white band, a translation in
       * each green band. English comes first in the document, so it is also
       * first to tab to and first on a phone, where the bands stack.
       */}
      <div
        ref={flagRef}
        className={`flag-rows grid grid-cols-1 @2xl:grid-cols-2 ${embed ? "@4xl:grid-cols-3" : "@5xl:grid-cols-3"}`}
      >
        <section
          aria-labelledby="english-title"
          className={`on-paper bg-paper px-5 pt-4 pb-8 @2xl:col-span-2 @2xl:px-8 ${embed ? "@4xl:order-2 @4xl:col-span-1 @4xl:row-span-2 @4xl:grid @4xl:grid-cols-1 @4xl:grid-rows-subgrid @4xl:pt-(--flag-top)" : "@5xl:order-2 @5xl:col-span-1 @5xl:row-span-2 @5xl:grid @5xl:grid-cols-1 @5xl:grid-rows-subgrid @5xl:pt-(--flag-top)"} @7xl:px-10`}
        >
          {/*
           * This band keeps to the first screen even when a translation runs
           * longer. The space below lines Translate up with Speak, which has
           * a row of icons under it.
           */}
          <div className={`flex flex-col ${embed ? "@4xl:min-h-[calc(var(--band-h)-var(--flag-top))] @4xl:self-start @4xl:pb-13" : "@5xl:min-h-[calc(var(--band-h)-var(--flag-top))] @5xl:self-start @5xl:pb-13"}`}>
            <h2 id="english-title" className="display pane-title">
              <span className={embed ? "@4xl:block" : "@5xl:block"}>{t.english.title[0]}</span>{" "}
              <span className={embed ? "@4xl:block" : "@5xl:block"}>{t.english.title[1]}</span>
            </h2>
            <p aria-live="polite" className="mt-2 text-base text-soft">
              {listening
                ? interim || t.english.listening
                : canListen
                  ? t.english.hint
                  : t.english.hintNoMicrophone}
            </p>

            <div className={`mt-6 flex flex-1 flex-col ${embed ? "@4xl:mt-8" : "@5xl:mt-8"}`}>
              <label htmlFor="english" className="sr-only">
                {t.english.label}
              </label>
              <textarea
                ref={inputRef}
                id="english"
                lang="en"
                value={text}
                maxLength={MAX_SOURCE_LENGTH}
                rows={3}
                placeholder={SAMPLE_ENGLISH}
                onChange={(event) => setText(event.target.value)}
                onKeyDown={(event) => {
                  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                    event.preventDefault();
                    void onTranslate();
                  }
                }}
                className={`field-sizing-content max-h-[45svh] w-full flex-1 resize-none rounded-2xl border-2 border-flag bg-paper px-4 py-3 font-medium placeholder:font-normal placeholder:text-soft/75 ${embed ? "@4xl:max-h-[36svh]" : "@5xl:max-h-[36svh]"} ${boxHeight} ${phraseSize(text.length)}`}
              />
              {text ? (
                <div className="mt-1 flex h-11 items-center gap-3 text-sm text-soft">
                  <button
                    type="button"
                    onClick={clearText}
                    className="-ml-3 h-11 rounded-full px-3 font-semibold text-leaf hover:bg-mist"
                  >
                    {t.english.clear}
                  </button>
                  <p className="pointer-coarse:hidden">{t.english.shortcut}</p>
                  <p className="ml-auto tabular-nums">
                    {text.length}/{MAX_SOURCE_LENGTH}
                  </p>
                </div>
              ) : (
                <div
                  role="group"
                  aria-label={t.english.examples}
                  className="mt-3 flex flex-wrap gap-2"
                >
                  {EXAMPLE_PHRASES.map((phrase) => (
                    <button
                      key={phrase}
                      type="button"
                      lang="en"
                      onClick={() => setText(phrase)}
                      className={`min-h-10 rounded-full bg-mist px-3 py-2 text-left text-sm hover:bg-fog ${embed ? "@4xl:short:nth-[n+3]:hidden" : "@5xl:short:nth-[n+3]:hidden"}`}
                    >
                      {phrase}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center gap-2">
              <button
                type="button"
                onClick={toggleListening}
                disabled={!canListen || translating}
                aria-pressed={listening}
                aria-label={
                  listening ? t.english.stopMicrophone : t.english.startMicrophone
                }
                title={canListen ? t.english.sayIt : t.english.noMicrophone}
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full disabled:cursor-not-allowed disabled:opacity-40 ${
                  listening
                    ? "listening bg-flag text-white"
                    : "bg-mist text-leaf hover:bg-fog"
                }`}
              >
                <MicIcon className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={() => void onTranslate()}
                disabled={draft.length === 0}
                aria-disabled={translating || undefined}
                className="flex h-14 flex-1 items-center justify-center gap-3 rounded-full bg-flag px-6 text-lg font-semibold text-white hover:bg-press disabled:cursor-not-allowed disabled:bg-mist disabled:text-soft aria-disabled:cursor-progress aria-disabled:hover:bg-flag"
              >
                {translating ? <ToneBars /> : null}
                {translating ? t.english.translating : t.english.translate}
              </button>
              <button
                type="button"
                onClick={saveActive}
                disabled={!canSave}
                aria-disabled={activeSaved || undefined}
                aria-label={activeSaved ? t.save.savedThis : t.save.saveThis}
                title={
                  !canStore
                    ? t.saved.blocked
                    : activeSaved
                      ? t.save.savedHere
                      : t.save.save
                }
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-mist text-leaf hover:bg-fog disabled:cursor-not-allowed disabled:opacity-40"
              >
                <BookmarkIcon className="h-6 w-6" filled={activeSaved} />
              </button>
            </div>
            <p role="status" className="sr-only">
              {activeSaved ? t.save.savedHere : ""}
            </p>
          </div>

          <div>
            {inputError ? (
              <p role="alert" className="mt-3 text-base text-alert">
                {microphoneError(t, inputError)}
              </p>
            ) : null}
            {/* For whoever runs the site, so it is only in English. */}
            {ready && !ready.ready ? (
              <p className="mt-3 text-sm text-alert">
                The server has no translation credential yet. On Vercel, enable AI
                Gateway and deploy without a key. Locally, set AI_GATEWAY_API_KEY,
                OPENAI_API_KEY, or ANTHROPIC_API_KEY in .env.local.
              </p>
            ) : null}
          </div>
        </section>

        {resultPane("naija", "left", embed ? "@4xl:order-1" : "@5xl:order-1")}
        {resultPane(
          "yoruba",
          "right",
          embed ? "border-t border-white/40 @2xl:border-t-0 @2xl:border-l @4xl:order-3 @4xl:border-l-0" : "border-t border-white/40 @2xl:border-t-0 @2xl:border-l @5xl:order-3 @5xl:border-l-0",
        )}
        {/* On a phone the English box and its Save button are a screen away. */}
        {active ? (
          <div className="on-green flex gap-2 border-t border-white/40 bg-field px-5 py-5 @2xl:hidden">
            <button
              type="button"
              onClick={startOver}
              className="h-12 flex-1 rounded-full bg-white px-5 font-semibold text-field hover:bg-mint"
            >
              {t.english.newPhrase}
            </button>
            <button
              type="button"
              onClick={saveActive}
              disabled={!canSave}
              aria-disabled={activeSaved || undefined}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full border-2 border-white px-5 font-semibold hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <BookmarkIcon filled={activeSaved} />
              {activeSaved ? t.save.saved : t.save.save}
            </button>
          </div>
        ) : null}
        <div className="order-last col-span-full bg-field @7xl:hidden">
          <Adire className="h-12 text-white/40" />
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-start justify-between gap-x-12 gap-y-6 border-b border-line px-5 py-6 @2xl:px-8 @7xl:px-12">
        <fieldset className="min-w-0">
          <legend className="text-sm font-semibold">{t.models.legend}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {TRANSLATION_MODELS.map((model) => (
              <label
                key={model.id}
                className="relative flex h-10 cursor-pointer items-center rounded-full bg-mist px-4 text-sm font-semibold hover:bg-fog has-checked:bg-flag has-checked:text-white"
              >
                <input
                  type="radio"
                  name="translation-model"
                  value={model.id}
                  checked={modelId === model.id}
                  onChange={() => setModelId(model.id)}
                  className="sr-only"
                />
                {model.label}
              </label>
            ))}
          </div>
          <p className="mt-2 text-sm text-soft">
            {t.models.notes[modelId]}{" "}
            <span className="font-mono text-xs">{modelId}</span>
          </p>
        </fieldset>
        <SpeedControl speed={playbackSpeed} onChange={changeSpeed} />
      </div>

      {history.length > 1 ? (
        <section
          aria-labelledby="session-title"
          className="mx-auto w-full max-w-7xl border-b border-line px-5 py-10 @2xl:px-8 @7xl:px-12"
        >
          <h2 id="session-title" className="display text-3xl">
            {t.session}
          </h2>
          <ol className="mt-4 divide-y divide-line">
            {history.map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  onClick={() => openEntry(entry.id)}
                  aria-current={entry.id === activeId ? "true" : undefined}
                  className="grid w-full gap-x-8 gap-y-1 rounded-xl px-3 py-3.5 text-left hover:bg-mist aria-[current]:bg-mist @2xl:grid-cols-3"
                >
                  <span lang="en" className="truncate font-semibold">
                    {oneLine(entry.english)}
                  </span>
                  {LANGUAGE_IDS.map((language) => {
                    const { text: translated } = entry.sides[language];
                    return (
                      <span
                        key={language}
                        lang={translated ? LANGUAGES[language].htmlLang : undefined}
                        className="truncate text-soft"
                      >
                        {sidePreview(t, entry.sides[language])}
                      </span>
                    );
                  })}
                </button>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <SavedCatalog canStore={canStore} onOpen={openSaved} />
    </div>
  );
}

function bindRecognition(
  recognition: SpeechRecognition,
  handlers: {
    onResult: (event: SpeechRecognitionEvent) => void;
    onError: (event: SpeechRecognitionErrorEvent) => void;
    onEnd: () => void;
  },
) {
  recognition.onresult = handlers.onResult;
  recognition.onerror = handlers.onError;
  recognition.onend = handlers.onEnd;
}

function blankSide(): Side {
  return {
    text: "",
    pending: false,
    provider: null,
    model: null,
    corrected: false,
    error: null,
    voiceNote: null,
    audioHint: null,
    copied: false,
  };
}

function matchesSpeech(
  current: SpeechTarget | null,
  entryId: string | null,
  language: LanguageId,
) {
  return current?.entryId === entryId && current.language === language;
}

function oneLine(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function sidePreview(t: Strings, side: Side) {
  if (side.text) return oneLine(side.text);
  if (side.pending) return t.english.translating;
  return side.error ? oneLine(side.error(t)) : "…";
}

function haltPlayback(audioRef: { current: HTMLAudioElement | null }) {
  if (synthesisSupported()) window.speechSynthesis.cancel();
  stopSpeaker(audioRef.current);
}

function clearSpeechWatch(watch: { current: number | null }) {
  if (watch.current == null) return;
  window.clearTimeout(watch.current);
  watch.current = null;
}

function releaseCloudAudio(saved: CloudAudioMap) {
  for (const entry of Object.values(saved)) {
    for (const clip of Object.values(entry)) {
      if (clip) URL.revokeObjectURL(clip.url);
    }
  }
}

function subscribeBrowser() {
  return () => {};
}

function joinTranscript(current: string, transcript: string) {
  const next = transcript.trim();
  if (!current) return next;
  const spacer = /\s$/.test(current) ? "" : " ";
  return `${current}${spacer}${next}`;
}

function microphoneError({ microphoneErrors }: Strings, code: string) {
  const known: Record<string, string> = microphoneErrors;
  return known[code] ?? microphoneErrors.other;
}
