"use client";

import {
  correctionDraft,
  correctionFromDraft,
  getCatalogSnapshot,
  getServerCatalogSnapshot,
  removeCatalogItem,
  restoreCatalogItem,
  subscribeCatalog,
  updateCatalogCorrection,
  type CatalogItem,
  type Correction,
} from "@/lib/catalog";
import { useStrings } from "@/components/locale";
import { LANGUAGES } from "@/lib/languages";
import { insertLetter, YORUBA_LETTERS } from "@/lib/yoruba-letters";
import { Fragment, useRef, useState, useSyncExternalStore } from "react";

const NAIJA = LANGUAGES.naija.label;
const YORUBA = LANGUAGES.yoruba.label;

export function SavedCatalog({
  canStore,
  onOpen,
}: {
  canStore: boolean;
  onOpen: (item: CatalogItem) => void;
}) {
  const strings = useStrings();
  const t = strings.saved;
  const english = strings.english.label;
  const items = useSyncExternalStore(
    subscribeCatalog,
    getCatalogSnapshot,
    getServerCatalogSnapshot,
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Correction | null>(null);
  /** The last item removed, and where it was, until it is put back or replaced. */
  const [removed, setRemoved] = useState<{
    item: CatalogItem;
    index: number;
  } | null>(null);

  function openCorrection(item: CatalogItem) {
    setEditingId(item.id);
    setDraft(correctionDraft(item));
  }

  function saveCorrection(item: CatalogItem) {
    if (draft) updateCatalogCorrection(item.id, correctionFromDraft(item, draft));
    setEditingId(null);
  }

  function remove(item: CatalogItem, index: number) {
    setRemoved({ item, index });
    removeCatalogItem(item.id);
  }

  function undoRemove() {
    if (removed) restoreCatalogItem(removed.item, removed.index);
    setRemoved(null);
  }

  // It sits in the gap the item left, so it is on screen in a long list.
  const removedNotice = removed ? (
    <li
      key={`removed-${removed.item.id}`}
      className="flex items-center gap-3 rounded-2xl bg-mist py-2 pr-2 pl-5"
    >
      <p role="status" className="min-w-0 flex-1 truncate text-base">
        {t.removed(removed.item.english)}
      </p>
      <button
        type="button"
        autoFocus
        onClick={undoRemove}
        className="h-11 shrink-0 rounded-full bg-paper px-5 text-sm font-semibold text-leaf hover:bg-fog"
      >
        {t.undo}
      </button>
    </li>
  ) : null;

  return (
    <section
      id="saved"
      aria-labelledby="saved-translations"
      className="mx-auto w-full max-w-7xl px-5 py-12 @2xl:px-8 @5xl:py-16 @7xl:px-12"
    >
      <h2 id="saved-translations" className="display text-4xl">
        {t.title}
      </h2>
      <p className="mt-2 max-w-prose text-base text-soft">
        {!canStore ? t.blocked : items.length === 0 ? t.none : t.some}
      </p>
      {items.length === 0 && !removedNotice ? null : (
        <ul className="mt-6 flex flex-col gap-4">
          {items.map((item, index) => {
            const editing = editingId === item.id;
            return (
              <Fragment key={item.id}>
                {removed?.index === index ? removedNotice : null}
                <li className="overflow-hidden rounded-2xl border border-line">
                  {/* Each one is a small flag, in the same order as the translator. */}
                  <div className="grid @5xl:grid-cols-3">
                    <SavedText
                      label={english}
                      lang="en"
                      text={item.english}
                      className="@5xl:order-2"
                    />
                    <SavedText
                      label={NAIJA}
                      lang="pcm"
                      text={item.naija}
                      fallback={t.missing(NAIJA)}
                      className="bg-mist @5xl:order-1"
                    />
                    <SavedText
                      label={YORUBA}
                      lang="yo"
                      text={item.yoruba}
                      fallback={t.missing(YORUBA)}
                      className="border-t border-line bg-mist @5xl:order-3 @5xl:border-t-0"
                    />
                  </div>

                  {item.correction && !editing ? (
                    <dl className="grid gap-x-6 gap-y-1 border-t border-line px-5 py-4 text-base @2xl:grid-cols-[auto_1fr]">
                      <CorrectionLine
                        label={t.corrected(english)}
                        lang="en"
                        text={item.correction.english}
                      />
                      <CorrectionLine
                        label={t.corrected(NAIJA)}
                        lang="pcm"
                        text={item.correction.naija}
                      />
                      <CorrectionLine
                        label={t.corrected(YORUBA)}
                        lang="yo"
                        text={item.correction.yoruba}
                      />
                      <CorrectionLine
                        label={t.wrong}
                        text={item.correction.note}
                      />
                    </dl>
                  ) : null}

                  {editing && draft ? (
                    <form
                      className="border-t border-line p-5"
                      onSubmit={(event) => {
                        event.preventDefault();
                        saveCorrection(item);
                      }}
                    >
                      <div className="grid gap-4 @2xl:grid-cols-2">
                        <CorrectionField
                          id={`${item.id}-english`}
                          label={t.corrected(english)}
                          lang="en"
                          value={draft.english}
                          onChange={(english) =>
                            setDraft({ ...draft, english })
                          }
                        />
                        <CorrectionField
                          id={`${item.id}-naija`}
                          label={t.corrected(NAIJA)}
                          lang="pcm"
                          value={draft.naija}
                          onChange={(naija) =>
                            setDraft({ ...draft, naija })
                          }
                        />
                        <CorrectionField
                          id={`${item.id}-yoruba`}
                          label={t.corrected(YORUBA)}
                          lang="yo"
                          letters
                          value={draft.yoruba}
                          onChange={(yoruba) =>
                            setDraft({ ...draft, yoruba })
                          }
                        />
                        <CorrectionField
                          id={`${item.id}-note`}
                          label={t.wrong}
                          value={draft.note}
                          onChange={(note) =>
                            setDraft({ ...draft, note })
                          }
                        />
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          type="submit"
                          className="h-11 rounded-full bg-flag px-5 text-sm font-semibold text-white hover:bg-press"
                        >
                          {t.saveCorrection}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="h-11 rounded-full bg-mist px-5 text-sm font-semibold hover:bg-fog"
                        >
                          {t.cancel}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2 border-t border-line px-3 py-2">
                      <button
                        type="button"
                        onClick={() => onOpen(item)}
                        className="h-11 rounded-full px-3 text-sm font-semibold text-leaf hover:bg-mist"
                      >
                        {t.open}
                      </button>
                      <button
                        type="button"
                        onClick={() => openCorrection(item)}
                        className="h-11 rounded-full px-3 text-sm font-semibold text-leaf hover:bg-mist"
                      >
                        {item.correction ? t.edit : t.add}
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(item, index)}
                        className="h-11 rounded-full px-3 text-sm font-semibold text-leaf hover:bg-mist"
                      >
                        {t.remove}
                      </button>
                      <p className="ml-auto px-2 text-sm text-soft">
                        {item.modelLabel}
                      </p>
                    </div>
                  )}
                </li>
              </Fragment>
            );
          })}
          {removed && removed.index >= items.length ? removedNotice : null}
        </ul>
      )}
    </section>
  );
}

function SavedText({
  label,
  lang,
  text,
  fallback,
  className,
}: {
  label: string;
  lang?: string;
  text: string;
  fallback?: string;
  className: string;
}) {
  return (
    <div className={`px-5 py-4 ${className}`}>
      <p className="text-sm font-semibold text-leaf">{label}</p>
      {text ? (
        <p
          lang={lang}
          className="mt-1 text-lg leading-snug break-words whitespace-pre-wrap"
        >
          {text}
        </p>
      ) : (
        <p className="mt-1 text-soft">{fallback}</p>
      )}
    </div>
  );
}

function CorrectionLine({
  label,
  lang,
  text,
}: {
  label: string;
  lang?: string;
  text: string;
}) {
  if (!text) return null;
  return (
    <>
      <dt className="text-sm leading-6 font-semibold text-leaf">{label}</dt>
      <dd lang={lang} className="mb-2 break-words @2xl:mb-0">
        {text}
      </dd>
    </>
  );
}

function CorrectionField({
  id,
  label,
  lang,
  letters,
  value,
  onChange,
}: {
  id: string;
  label: string;
  lang?: string;
  /** Offer the Yorùbá letters and tone marks that most keyboards lack. */
  letters?: boolean;
  value: string;
  onChange: (value: string) => void;
}) {
  const { saved: t } = useStrings();
  const field = useRef<HTMLTextAreaElement | null>(null);

  function insert(letter: string) {
    const target = field.current;
    if (!target) return;
    const next = insertLetter(
      value,
      target.selectionStart,
      target.selectionEnd,
      letter,
    );
    onChange(next.value);
    requestAnimationFrame(() => {
      target.focus();
      target.setSelectionRange(next.caret, next.caret);
    });
  }

  return (
    <div className="text-sm">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <textarea
        ref={field}
        id={id}
        lang={lang}
        value={value}
        rows={2}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 block w-full resize-y rounded-xl border-2 border-flag bg-paper px-3 py-2 text-base"
      />
      {letters ? (
        <div
          role="group"
          aria-label={t.letters}
          className="mt-2 flex gap-1.5"
        >
          {YORUBA_LETTERS.map((letter) => (
            <button
              key={letter.id}
              type="button"
              aria-label={t.letterNames[letter.id]}
              title={t.letterNames[letter.id]}
              // Keep the caret where it is in the text.
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => insert(letter.insert)}
              className="h-11 w-11 rounded-xl bg-mist text-xl font-semibold hover:bg-fog"
            >
              {letter.show}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
