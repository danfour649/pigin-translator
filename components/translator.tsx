"use client";

import {
  addCatalogItem,
  getCatalogSnapshot,
  getServerCatalogSnapshot,
  subscribeCatalog,
} from "@/lib/catalog";
import {
  EXAMPLE_PHRASES,
  LANGUAGE_IDS,
  MAX_SOURCE_LENGTH,
  type LanguageId,
} from "@/lib/languages";
import {
  DEFAULT_TRANSLATION_MODEL_ID,
  TRANSLATION_MODELS,
  translationModelById,
  type TranslationModelId,
} from "@/lib/translation-models";
import { Adire } from "@/components/brand";
import { BookmarkIcon, MicIcon, ToneBars } from "@/components/icons";
import {
  phraseSize,
  ResultPane,
  SAMPLE_ENGLISH,
  SpeedControl,
  type SavedCloudAudio,
  type Side,
} from "@/components/result-pane";
import { SavedCatalog } from "@/components/saved-catalog";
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
  CLOUD_AUDIO_MISSING,
  audioFileForSpeak,
  canShareAudioFile,
  downloadAudioFile,
  shareSpokenAudio,
} from "@/lib/spoken-audio";
import { getCachedSpeakClip, storeSpeakClip } from "@/lib/speak-cache";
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
  status: "pending" | "ready";
  sides: Record<LanguageId, Side>;
};

type SpeechTarget = {
  entryId: string;
  language: LanguageId;
  via: SpeechVia;
};

type CloudAudioMap = Record<string, Partial<Record<LanguageId, SavedCloudAudio>>>;

const EMPTY_SIDES: Record<LanguageId, Side> = {
  naija: blankSide(),
  yoruba: blankSide(),
};

export function Translator() {
  const [text, setText] = useState("");
  const [modelId, setModelId] = useState<TranslationModelId>(
    DEFAULT_TRANSLATION_MODEL_ID,
  );
  /** Catalog item id for each translation saved in this session. */
  const [savedAs, setSavedAs] = useState<Record<string, string>>({});
  const [interim, setInterim] = useState("");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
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

  const catalog = useSyncExternalStore(
    subscribeCatalog,
    getCatalogSnapshot,
    getServerCatalogSnapshot,
  );

  const flagRef = useRef<HTMLDivElement | null>(null);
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
  const phaseRef = useRef(phase);
  const voicesRef = useRef(voices);
  const speakStatus = useRef<{
    known: boolean;
    providers: Partial<Record<LanguageId, string | null>>;
  }>({ known: false, providers: {} });

  // Speech runs across awaits, so its handlers read the latest committed values.
  useLayoutEffect(() => {
    learnLoopRef.current = learnLoop;
    historyRef.current = history;
    phaseRef.current = phase;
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
      status: "pending",
      sides: { naija: blankSide(), yoruba: blankSide() },
    };
    setHistory((current) => [entry, ...current]);
    setActiveId(id);
    setLearnTarget(null);
    setPhase("translating");
    requestAnimationFrame(showResults);

    const outcomes = await Promise.all(
      LANGUAGE_IDS.map(async (language) => {
        try {
          const response = await fetch("/api/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: source, language, model: modelId }),
          });
          const data = (await response.json()) as {
            translation?: string;
            provider?: string;
            model?: string;
            error?: string;
          };
          if (!response.ok || !data.translation) {
            throw new Error(data.error ?? "Translation failed.");
          }
          return {
            language,
            text: data.translation,
            provider: data.provider ?? null,
            model: data.model ?? modelId,
            error: null,
          };
        } catch (translateError) {
          return {
            language,
            text: "",
            provider: null,
            model: null,
            error:
              translateError instanceof Error
                ? translateError.message
                : "Translation failed.",
          };
        }
      }),
    );

    setHistory((current) =>
      current.map((item) => {
        if (item.id !== id) return item;
        const sides = { ...item.sides };
        for (const outcome of outcomes) {
          sides[outcome.language] = {
            ...sides[outcome.language],
            text: outcome.text,
            provider: outcome.provider,
            model: outcome.model,
            error: outcome.error,
          };
        }
        return { ...item, status: "ready" as const, sides };
      }),
    );
    setPhase("idle");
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
        setInputError(recognitionErrorMessage(event.error));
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
      setInputError("The microphone is already in use. Stop it, then try again.");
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
    if (!entry) return;
    const shown = historyRef.current.find((item) => item.id === activeId);
    const draft = text.trim();
    stopSpeaking();
    setLearnTarget(null);
    // Keep English the visitor typed but has not translated yet.
    if (!draft || draft === shown?.english) setText(entry.english);
    setActiveId(entryId);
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
  ): Promise<SavedCloudAudio | null> {
    let playbackUrl: string | null = null;
    let transferred = false;
    try {
      // A clip for this exact text may already sit in the browser cache.
      // It plays (and saves) like a fresh cloud success, with no provider
      // call and no speak-guard spend.
      const voice = voicesRef.current[spokenLanguage] ?? null;
      const cached = await getCachedSpeakClip(spokenLanguage, voice, spoken);
      if (speakGen.current !== generation) return null;
      if (cached) {
        const cachedFile = audioFileForSpeak(
          "cloud",
          spokenLanguage,
          cached.blob,
          cached.contentType,
        );
        if (cachedFile) {
          playbackUrl = URL.createObjectURL(cachedFile);
          if (speakGen.current !== generation) return null;
          transferred = true;
          return {
            url: playbackUrl,
            file: cachedFile,
            shareable: canShareAudioFile(cachedFile),
          };
        }
      }

      const response = await fetch("/api/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: spoken, language: spokenLanguage }),
      });
      if (speakGen.current !== generation) return null;
      const contentType = response.headers.get("content-type") ?? "";
      if (!response.ok || !contentType.startsWith("audio/")) return null;

      const blob = await response.blob();
      if (speakGen.current !== generation) return null;
      const file = audioFileForSpeak("cloud", spokenLanguage, blob, contentType);
      if (!file) return null;

      // Keep the clip so the next Speak or Replay of this exact text is
      // served from the browser cache instead of the provider. Only real
      // provider audio reaches this line; errors and fallbacks never do.
      void storeSpeakClip(spokenLanguage, voice, spoken, { blob, contentType });

      playbackUrl = URL.createObjectURL(file);
      if (speakGen.current !== generation) return null;
      transferred = true;
      return {
        url: playbackUrl,
        file,
        shareable: canShareAudioFile(file),
      };
    } catch {
      return null;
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
  ): Promise<"settled" | "fallback" | "stale"> {
    const outcome = await replayClip({
      saved: existing,
      fetchClip: () => fetchCloudClip(spoken, spokenLanguage, generation),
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
      return "fallback";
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
    if (!entry || entry.status !== "ready" || !spoken || phaseRef.current === "translating") {
      return;
    }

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
      if (outcome !== "fallback" || speakGen.current !== generation) return;
      updateEntry(entryId, language, { audioHint: CLOUD_AUDIO_MISSING });
    }

    if (!canSpeak) {
      stopSpeaker(audioRef.current);
      setPreparing((current) =>
        matchesSpeech(current, entryId, language) ? null : current,
      );
      updateEntry(entryId, language, {
        voiceNote: BROWSER_PLAYBACK_FAILED,
        audioHint: useCloud ? CLOUD_AUDIO_MISSING : null,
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
    if (!entry || entry.status !== "ready" || !text) return;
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

    try {
      do {
        for (let index = 0; index < words.length; index += 1) {
          if (cancelled()) return;
          const clip = await fetchCloudClip(words[index], language, generation);
          if (!clip || cancelled()) return;
          setLearnWord({ entryId, language, index });
          const played = await playClipToEnd(speaker, clip.url, playbackSpeed);
          URL.revokeObjectURL(clip.url);
          if (!played || cancelled()) return;
          if (index < words.length - 1 || learnLoopRef.current) {
            await new Promise((resolve) => window.setTimeout(resolve, gapMs));
          }
        }
      } while (learnLoopRef.current && !cancelled());
    } finally {
      if (!cancelled()) setLearnWord(null);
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
    try {
      await navigator.clipboard.writeText(value);
      updateEntry(entryId, language, { copied: true });
      const key = `${entryId}:${language}`;
      const existing = copyTimers.current[key];
      if (existing) window.clearTimeout(existing);
      copyTimers.current[key] = window.setTimeout(() => {
        updateEntry(entryId, language, { copied: false });
      }, 2000);
    } catch {
      updateEntry(entryId, language, {
        error: "Copying was blocked by the browser.",
      });
    }
  }

  const listening = phase === "listening";
  const translating = phase === "translating";

  const active = history.find((entry) => entry.id === activeId) ?? null;
  const activeSaved =
    active !== null &&
    catalog.some((item) => item.id === savedAs[active.id]);
  const canSave =
    active?.status === "ready" &&
    Boolean(active.sides.naija.text || active.sides.yoruba.text);
  const draft = text.trim();

  function resultPane(language: LanguageId, edge: "left" | "right", className: string) {
    const entryId = active?.id ?? null;
    return (
      <ResultPane
        ref={language === "naija" ? resultsRef : undefined}
        language={language}
        edge={edge}
        className={className}
        status={active?.status ?? "placeholder"}
        side={(active?.sides ?? EMPTY_SIDES)[language]}
        clip={(entryId && cloudAudio[entryId]?.[language]) || null}
        sourceNote={
          active && draft !== active.english ? oneLine(active.english) : null
        }
        canPlay={canSpeak || Boolean(providers[language])}
        translating={translating}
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
        className="grid @2xl:grid-cols-2 @5xl:min-h-[min(92svh,56rem)] @5xl:grid-cols-3 @5xl:grid-rows-[1fr_auto]"
      >
        <section
          aria-labelledby="english-title"
          className="on-white flex flex-col bg-white px-5 pt-6 pb-8 @2xl:col-span-2 @2xl:px-8 @5xl:order-2 @5xl:col-span-1 @5xl:pt-(--flag-top) @7xl:px-10"
        >
          <h2 id="english-title" className="display pane-title">
            <span className="@5xl:block">Say it in</span>{" "}
            <span className="@5xl:block">English.</span>
          </h2>
          <p aria-live="polite" className="mt-2 text-base text-soft">
            {listening
              ? interim || "Listening for English…"
              : canListen
                ? "Type it, or tap the microphone"
                : "Type it here"}
          </p>

          <div className="mt-6 flex flex-1 flex-col @5xl:mt-8">
            <label htmlFor="english" className="sr-only">
              English
            </label>
            <textarea
              id="english"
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
              className={`field-sizing-content max-h-[28rem] min-h-36 w-full flex-1 resize-none rounded-2xl border-2 border-flag bg-white px-4 py-3 font-medium placeholder:font-normal placeholder:text-soft/75 ${phraseSize(text.length)}`}
            />
            <div className="mt-2 flex justify-between gap-3 text-sm text-soft">
              <p className="pointer-coarse:invisible">
                Ctrl or ⌘ + Enter to translate
              </p>
              <p className="tabular-nums">
                {text.length}/{MAX_SOURCE_LENGTH}
              </p>
            </div>
            {text ? null : (
              <div
                role="group"
                aria-label="Example phrases"
                className="mt-3 flex flex-wrap gap-2"
              >
                {EXAMPLE_PHRASES.map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => setText(phrase)}
                    className="rounded-full bg-mist px-3.5 py-2 text-left text-sm hover:bg-mint"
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
              aria-label={listening ? "Stop microphone" : "Start microphone"}
              title={
                canListen
                  ? "Say it in English"
                  : "This browser cannot use the microphone"
              }
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full disabled:cursor-not-allowed disabled:opacity-40 ${
                listening
                  ? "listening bg-flag text-white"
                  : "bg-mist text-flag hover:bg-mint"
              }`}
            >
              <MicIcon className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={() => void onTranslate()}
              disabled={translating || draft.length === 0}
              className="flex h-14 flex-1 items-center justify-center gap-3 rounded-full bg-flag px-6 text-lg font-semibold text-white hover:bg-forest disabled:cursor-not-allowed disabled:bg-mist disabled:text-soft"
            >
              {translating ? <ToneBars /> : null}
              {translating ? "Translating…" : "Translate"}
            </button>
            <button
              type="button"
              onClick={() => active && onBookmark(active.id)}
              disabled={!canSave || activeSaved}
              aria-label={
                activeSaved ? "Translation saved" : "Save this translation"
              }
              title={activeSaved ? "Saved in this browser" : "Save"}
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-mist text-flag hover:bg-mint disabled:cursor-not-allowed ${
                activeSaved ? "" : "disabled:opacity-40"
              }`}
            >
              <BookmarkIcon className="h-6 w-6" filled={activeSaved} />
            </button>
          </div>
          <p role="status" className="sr-only">
            {activeSaved ? "Saved in this browser." : ""}
          </p>

          {inputError ? (
            <p role="alert" className="mt-3 text-base text-alert">
              {inputError}
            </p>
          ) : null}
          {ready && !ready.ready ? (
            <p className="mt-3 text-sm text-alert">
              The server has no translation credential yet. On Vercel, enable AI
              Gateway and deploy without a key. Locally, set AI_GATEWAY_API_KEY,
              OPENAI_API_KEY, or ANTHROPIC_API_KEY in .env.local.
            </p>
          ) : null}
        </section>

        {resultPane("naija", "left", "@5xl:order-1")}
        {resultPane(
          "yoruba",
          "right",
          "border-t border-white/40 @2xl:border-t-0 @2xl:border-l @5xl:order-3 @5xl:border-l-0",
        )}
        <div className="order-last col-span-full bg-field @7xl:hidden">
          <Adire className="h-12 text-white/40" />
        </div>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-x-12 gap-y-6 border-b border-line px-5 py-6 @2xl:px-8 @7xl:px-12">
        <fieldset className="min-w-0">
          <legend className="text-sm font-semibold">Translation model</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {TRANSLATION_MODELS.map((model) => (
              <label
                key={model.id}
                className="relative flex h-10 cursor-pointer items-center rounded-full bg-mist px-4 text-sm font-semibold hover:bg-mint has-checked:bg-flag has-checked:text-white"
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
            {translationModelById(modelId).note}{" "}
            <span className="font-mono text-xs">{modelId}</span>
          </p>
        </fieldset>
        <SpeedControl speed={playbackSpeed} onChange={changeSpeed} />
      </div>

      {history.length > 1 ? (
        <section
          aria-labelledby="session-title"
          className="border-b border-line px-5 py-10 @2xl:px-8 @7xl:px-12"
        >
          <h2 id="session-title" className="display text-3xl">
            This session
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
                  <span className="truncate font-semibold">
                    {oneLine(entry.english)}
                  </span>
                  <span lang="pcm" className="truncate text-soft">
                    {entry.status === "pending"
                      ? "Translating…"
                      : sidePreview(entry.sides.naija)}
                  </span>
                  <span lang="yo" className="truncate text-soft">
                    {entry.status === "pending"
                      ? ""
                      : sidePreview(entry.sides.yoruba)}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <SavedCatalog />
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
    provider: null,
    model: null,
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

function sidePreview(side: Side) {
  if (side.text) return oneLine(side.text);
  if (side.error) return oneLine(side.error);
  return "…";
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

function recognitionErrorMessage(code: string) {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone permission was blocked. Allow it in the browser, then try again.";
    case "audio-capture":
      return "No microphone was found.";
    case "network":
      return "This browser’s speech recognition needs a network connection.";
    case "language-not-supported":
      return "This browser cannot recognize English speech.";
    default:
      return "Speech recognition stopped unexpectedly.";
  }
}
