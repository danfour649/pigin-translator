"use client";

import { Adire, EagleWing } from "@/components/brand";
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  DrumIcon,
  LearnIcon,
  LoopIcon,
  PauseIcon,
  PlayIcon,
  ReplayIcon,
  ShareIcon,
  StopIcon,
  ToneBars,
} from "@/components/icons";
import { LANGUAGES, type LanguageId } from "@/lib/languages";
import {
  PLAYBACK_SPEEDS,
  splitWords,
  type PlaybackSpeed,
} from "@/lib/speak-playback";
import {
  isTranslationModelId,
  translationModelById,
} from "@/lib/translation-models";
import {
  Fragment,
  useEffect,
  useId,
  useReducer,
  useRef,
  type ReactNode,
  type Ref,
} from "react";

export type Side = {
  text: string;
  /** This language is being translated now. */
  pending: boolean;
  provider: string | null;
  model: string | null;
  /** The text is the visitor's own correction, not the model's. */
  corrected: boolean;
  error: string | null;
  voiceNote: string | null;
  audioHint: string | null;
  copied: boolean;
};

export type SavedCloudAudio = {
  url: string;
  file: File;
  shareable: boolean;
};

const PROVIDER_LABELS: Record<string, string> = {
  "ai-gateway": "AI Gateway",
  openai: "OpenAI",
  anthropic: "Anthropic",
};

/** Titles say "say it in …" in the language itself. Samples say "How are you?" */
const PANE_COPY: Record<
  LanguageId,
  { title: [string, string]; note: string; sample: string }
> = {
  naija: {
    title: ["Talk am", "for Naijá."],
    note: "Nigerian Pidgin",
    sample: "How you dey?",
  },
  yoruba: {
    title: ["Sọ ọ́ ní", "Yorùbá."],
    note: "Yoruba, tone marks included",
    sample: "Báwo ni?",
  },
};

export const SAMPLE_ENGLISH = "How are you?";

/** Short phrases read as a headline. Long passages read as text. */
export function phraseSize(length: number) {
  if (length <= 60) return "text-3xl leading-snug";
  if (length <= 220) return "text-2xl leading-snug";
  return "text-lg leading-relaxed";
}

export function ResultPane({
  ref,
  language,
  side,
  clip,
  sourceNote,
  canPlay,
  preparing,
  speaking,
  learnOpen,
  activeWord,
  loop,
  speed,
  edge,
  className,
  getSpeaker,
  onLoadClip,
  onRetry,
  onLearn,
  onLearnWords,
  onLoopChange,
  onSpeedChange,
  onSpeak,
  onReplay,
  onStop,
  onCopy,
  onDownload,
  onShare,
}: {
  ref?: Ref<HTMLElement>;
  language: LanguageId;
  side: Side;
  clip: SavedCloudAudio | null;
  /** Set when the English box no longer matches this translation. */
  sourceNote: string | null;
  canPlay: boolean;
  preparing: boolean;
  speaking: boolean;
  learnOpen: boolean;
  activeWord: number | null;
  loop: boolean;
  speed: PlaybackSpeed;
  edge: "left" | "right";
  className?: string;
  getSpeaker: () => HTMLAudioElement | null;
  onLoadClip: (url: string) => void;
  onRetry: () => void;
  onLearn: () => void;
  onLearnWords: () => void;
  onLoopChange: (loop: boolean) => void;
  onSpeedChange: (speed: PlaybackSpeed) => void;
  onSpeak: () => void;
  onReplay: () => void;
  onStop: () => void;
  onCopy: () => void;
  onDownload: () => void;
  onShare: () => void;
}) {
  const item = LANGUAGES[language];
  const copy = PANE_COPY[language];
  const titleId = `${language}-title`;
  const wordsActive = activeWord !== null;
  const sounding = speaking || preparing || wordsActive;
  const providerLabel = side.provider
    ? (PROVIDER_LABELS[side.provider] ?? side.provider)
    : null;
  const modelLabel =
    side.model && isTranslationModelId(side.model)
      ? translationModelById(side.model).label
      : side.model;

  return (
    <section
      ref={ref}
      aria-labelledby={titleId}
      className={`on-green relative isolate overflow-hidden bg-field px-5 pt-8 pb-8 @2xl:row-span-2 @2xl:grid @2xl:grid-cols-1 @2xl:grid-rows-subgrid @2xl:px-8 @5xl:pt-(--flag-top) ${
        edge === "left" ? "@7xl:pr-10 @7xl:pl-24" : "@7xl:pr-24 @7xl:pl-10"
      } ${className ?? ""}`}
    >
      <EagleWing
        side={edge}
        className={`pointer-events-none absolute top-0 -z-10 h-[22rem] text-forest/30 @2xl:h-[28rem] @5xl:top-[calc(var(--flag-h)*0.18)] @5xl:h-[calc(var(--flag-h)*0.82)] ${
          edge === "left" ? "right-0" : "left-0"
        }`}
      />
      <Adire
        className={`absolute inset-y-0 hidden w-12 text-white/30 @7xl:block ${
          edge === "left" ? "left-0" : "right-0"
        }`}
      />
      <div className="flex flex-col">
        <h2 id={titleId} lang={item.htmlLang} className="display pane-title">
          <span className="@2xl:block">{copy.title[0]}</span>{" "}
          <span className="@2xl:block">{copy.title[1]}</span>
        </h2>
        <p className="mt-2 text-base text-mint">{copy.note}</p>

        <div
          aria-live="polite"
          className="mt-6 flex min-h-28 flex-1 flex-col @5xl:mt-8"
        >
          {side.text ? (
            <>
              {sourceNote ? (
                <p className="mb-2 line-clamp-2 text-sm text-mint">
                  For “{sourceNote}”
                </p>
              ) : null}
              <p
                lang={item.htmlLang}
                className={`arrive font-medium break-words whitespace-pre-wrap ${phraseSize(side.text.length)}`}
              >
                {wordsActive
                  ? splitWords(side.text).map((word, index) => (
                      <Fragment key={index}>
                        <span
                          className={
                            index === activeWord
                              ? "-mx-1 rounded-md bg-white px-1 text-field"
                              : undefined
                          }
                        >
                          {word}
                        </span>{" "}
                      </Fragment>
                    ))
                  : side.text}
              </p>
            </>
          ) : side.pending ? (
            <p className="flex items-center gap-3 text-2xl text-mint">
              <ToneBars />
              Translating…
            </p>
          ) : side.error ? null : (
            <p className="text-3xl leading-snug text-white/65">
              <span className="sr-only">
                The {item.description} translation will show up here. For example,
                “{SAMPLE_ENGLISH}” is{" "}
              </span>
              <span lang={item.htmlLang}>{copy.sample}</span>
            </p>
          )}
          {side.error ? (
            <div className="on-white mt-3 rounded-xl bg-white px-4 py-3">
              <p role="alert" className="text-base text-alert">
                {side.error}
              </p>
              {side.text ? null : (
                <button
                  type="button"
                  onClick={onRetry}
                  aria-label={`Try ${item.label} again`}
                  className="mt-2 h-11 rounded-full bg-mist px-5 font-semibold text-field hover:bg-mint"
                >
                  Try again
                </button>
              )}
            </div>
          ) : null}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {sounding ? (
            <button
              type="button"
              onClick={onStop}
              aria-label={`Stop ${item.label}`}
              className="inline-flex h-12 min-w-28 items-center justify-center gap-2 rounded-full bg-white px-5 font-semibold text-field hover:bg-mint"
            >
              {preparing ? <ToneBars /> : <StopIcon />}
              Stop
            </button>
          ) : (
            <button
              type="button"
              onClick={onSpeak}
              disabled={!side.text || !canPlay}
              aria-label={`Speak ${item.label}`}
              className="inline-flex h-12 min-w-28 items-center justify-center gap-2 rounded-full bg-white px-5 font-semibold text-field hover:bg-mint disabled:cursor-not-allowed disabled:bg-white/25 disabled:text-white"
            >
              <DrumIcon />
              Speak
            </button>
          )}
          <button
            type="button"
            onClick={onLearn}
            disabled={!side.text || !canPlay}
            aria-expanded={learnOpen}
            aria-label={`Learn ${item.label} pronunciation`}
            title="Practise: play the recording with controls, or hear it word by word"
            className={`inline-flex h-12 items-center gap-2 rounded-full border-2 border-white px-5 font-semibold disabled:cursor-not-allowed disabled:border-white/40 ${
              learnOpen ? "bg-white text-field" : "hover:bg-white/15"
            }`}
          >
            <LearnIcon />
            Learn
          </button>
          {/* Their own line where the buttons are pinned to the bottom, so a new
              icon does not make Speak jump. */}
          <span className="flex items-center @2xl:-ml-3 @2xl:basis-full">
            <PaneAction
              label={`Replay ${item.label}`}
              title="Replay"
              onClick={onReplay}
              disabled={
                !side.text || !(clip || canPlay) || preparing
              }
            >
              <ReplayIcon />
            </PaneAction>
            <PaneAction
              label={side.copied ? `${item.label} copied` : `Copy ${item.label}`}
              title={side.copied ? "Copied" : "Copy"}
              onClick={onCopy}
              disabled={!side.text}
            >
              {side.copied ? <CheckIcon /> : <CopyIcon />}
            </PaneAction>
            {clip ? (
              <PaneAction
                label={`Download ${item.label} audio`}
                title="Download an MP3 you can attach in WhatsApp or Messages"
                onClick={onDownload}
              >
                <DownloadIcon />
              </PaneAction>
            ) : null}
            {clip?.shareable ? (
              <PaneAction
                label={`Share ${item.label} audio`}
                title="Open the share sheet to attach this MP3"
                onClick={onShare}
              >
                <ShareIcon />
              </PaneAction>
            ) : null}
          </span>
        </div>

      </div>

      <div>
        {learnOpen ? (
          <LearnPlayer
            url={clip?.url ?? null}
            loading={preparing}
            getSpeaker={getSpeaker}
            onLoadClip={onLoadClip}
            loop={loop}
            onLoopChange={onLoopChange}
            speed={speed}
            onSpeedChange={onSpeedChange}
            wordsActive={wordsActive}
            onWords={onLearnWords}
            onStop={onStop}
          />
        ) : null}

        <div
          aria-live="polite"
          className="mt-3 flex flex-col gap-1 text-sm text-mint empty:hidden"
        >
          {side.voiceNote ? (
            <p>
              {speaking
                ? side.voiceNote
                : side.voiceNote.replace(/^Speaking with /, "Spoken with ")}
            </p>
          ) : null}
          {side.audioHint ? <p>{side.audioHint}</p> : null}
          {clip ? <p>Download the MP3 to send it in WhatsApp or Messages.</p> : null}
          {side.text && side.corrected ? <p>Your correction</p> : null}
          {side.text && !side.corrected && modelLabel ? (
            <p>
              Translated by {modelLabel}
              {providerLabel ? ` via ${providerLabel}` : ""}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function PaneAction({
  label,
  title,
  onClick,
  disabled,
  children,
}: {
  label: string;
  title: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={title}
      className="flex h-12 w-11 items-center justify-center rounded-full hover:bg-white/15 disabled:cursor-not-allowed disabled:bg-transparent disabled:opacity-50"
    >
      {children}
    </button>
  );
}

/** Radio group drawn as one segmented control. */
export function SpeedControl({
  speed,
  onChange,
}: {
  speed: PlaybackSpeed;
  onChange: (speed: PlaybackSpeed) => void;
}) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-semibold">Speech speed</legend>
      <div className="mt-2 inline-flex rounded-full bg-mist p-1">
        {PLAYBACK_SPEEDS.map((option) => (
          <label
            key={option}
            className="relative flex h-10 min-w-14 cursor-pointer items-center justify-center rounded-full px-3 text-sm font-semibold tabular-nums hover:text-field has-checked:bg-flag has-checked:text-white"
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={speed === option}
              onChange={() => onChange(option)}
              className="sr-only"
            />
            {option}×
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

/**
 * Learn mode player: the controls a learner actually asked for — play and
 * pause, a seek bar, a 5-second rewind, looping, and a word-by-word pass
 * that speaks each word separately with pauses between. It drives the
 * shared page audio element, so it agrees with Speak/Replay about what
 * is playing, and the Speech speed control applies to everything here.
 */
function LearnPlayer({
  url,
  loading,
  getSpeaker,
  onLoadClip,
  loop,
  onLoopChange,
  speed,
  onSpeedChange,
  wordsActive,
  onWords,
  onStop,
}: {
  url: string | null;
  loading: boolean;
  getSpeaker: () => HTMLAudioElement | null;
  onLoadClip: (url: string) => void;
  loop: boolean;
  onLoopChange: (loop: boolean) => void;
  speed: PlaybackSpeed;
  onSpeedChange: (speed: PlaybackSpeed) => void;
  wordsActive: boolean;
  onWords: () => void;
  onStop: () => void;
}) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [, tick] = useReducer((count: number) => count + 1, 0);
  // It opens under the buttons, which is often below the screen.
  useEffect(() => {
    rootRef.current?.scrollIntoView({ block: "nearest" });
  }, []);
  useEffect(() => {
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, []);

  const audio = getSpeaker();
  const loaded = Boolean(audio && url && audio.src === url);
  const duration = loaded && audio ? audio.duration || 0 : 0;
  const current = loaded && audio ? audio.currentTime || 0 : 0;
  const playing = loaded && audio ? !audio.paused && !audio.ended : false;

  const togglePlay = () => {
    if (!url) return;
    const speaker = getSpeaker();
    if (!speaker || speaker.src !== url || speaker.ended) {
      onLoadClip(url);
      return;
    }
    if (speaker.paused) void speaker.play().catch(() => {});
    else speaker.pause();
  };

  return (
    <div
      ref={rootRef}
      className="on-white mt-4 scroll-my-6 rounded-2xl bg-white p-4"
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={togglePlay}
          disabled={!url}
          aria-label={playing ? "Pause the recording" : "Play the recording"}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-flag text-white hover:bg-forest disabled:cursor-not-allowed disabled:opacity-40"
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>
        <div className="min-w-0 flex-1">
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(current, duration || 0)}
            disabled={!loaded}
            aria-label="Seek through the recording"
            onChange={(event) => {
              const speaker = getSpeaker();
              if (speaker && url && speaker.src === url) {
                speaker.currentTime = Number(event.target.value);
              }
            }}
            className="block w-full accent-flag"
          />
          <p className="mt-1 text-sm text-soft tabular-nums">
            {formatClock(current)} / {formatClock(duration)}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={wordsActive ? onStop : onWords}
          className="h-10 rounded-full bg-mist px-4 text-sm font-semibold hover:bg-mint"
        >
          {wordsActive ? "Stop words" : "Word by word"}
        </button>
        <button
          type="button"
          onClick={() => {
            const speaker = getSpeaker();
            if (speaker && url && speaker.src === url) {
              speaker.currentTime = Math.max(0, speaker.currentTime - 5);
            }
          }}
          disabled={!loaded}
          aria-label="Back 5 seconds"
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-mist px-4 text-sm font-semibold hover:bg-mint disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ReplayIcon className="h-4 w-4" />
          5s
        </button>
        <button
          type="button"
          aria-pressed={loop}
          onClick={() => {
            const next = !loop;
            onLoopChange(next);
            const speaker = getSpeaker();
            if (speaker && url && speaker.src === url) speaker.loop = next;
          }}
          className={`inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold ${
            loop ? "bg-flag text-white" : "bg-mist hover:bg-mint"
          }`}
        >
          <LoopIcon className="h-4 w-4" />
          Loop
        </button>
      </div>

      <div className="mt-4">
        <SpeedControl speed={speed} onChange={onSpeedChange} />
      </div>

      {url ? null : (
        <p className="mt-3 text-sm text-soft">
          {loading
            ? "Loading the recording…"
            : "No recording is loaded. Press Speak to try again."}
        </p>
      )}
    </div>
  );
}
