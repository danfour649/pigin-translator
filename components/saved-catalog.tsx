"use client";

import {
  emptyCorrection,
  getCatalogSnapshot,
  getServerCatalogSnapshot,
  removeCatalogItem,
  subscribeCatalog,
  updateCatalogCorrection,
  type Correction,
} from "@/lib/catalog";
import { useState, useSyncExternalStore } from "react";

export function SavedCatalog() {
  const items = useSyncExternalStore(
    subscribeCatalog,
    getCatalogSnapshot,
    getServerCatalogSnapshot,
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Correction>(emptyCorrection());

  function openCorrection(id: string) {
    const item = items.find((entry) => entry.id === id);
    setEditingId(id);
    setDraft(item?.correction ?? emptyCorrection());
  }

  function saveCorrection(id: string) {
    updateCatalogCorrection(id, {
      english: draft.english.trim(),
      naija: draft.naija.trim(),
      yoruba: draft.yoruba.trim(),
      note: draft.note.trim(),
    });
    setEditingId(null);
  }

  return (
    <section
      id="saved"
      aria-labelledby="saved-translations"
      className="px-5 py-12 @2xl:px-8 @5xl:py-16 @7xl:px-12"
    >
      <h2 id="saved-translations" className="display text-4xl">
        Saved translations
      </h2>
      <p className="mt-2 max-w-prose text-base text-soft">
        {items.length === 0
          ? "Nothing saved yet. Tap the bookmark beside Translate to keep a translation here."
          : "Saved translations and corrections stay in this browser. They are not sent to the translation model."}
      </p>
      {items.length === 0 ? null : (
        <ul className="mt-6 flex flex-col gap-4">
          {items.map((item) => {
            const editing = editingId === item.id;
            return (
              <li
                key={item.id}
                className="overflow-hidden rounded-2xl border border-line"
              >
                {/* Each one is a small flag, in the same order as the translator. */}
                <div className="grid @5xl:grid-cols-3">
                  <SavedText
                    label="English"
                    text={item.english}
                    className="@5xl:order-2"
                  />
                  <SavedText
                    label="Naijá"
                    lang="pcm"
                    text={item.naija}
                    fallback="No Naijá text was saved."
                    className="bg-mist @5xl:order-1"
                  />
                  <SavedText
                    label="Yorùbá"
                    lang="yo"
                    text={item.yoruba}
                    fallback="No Yorùbá text was saved."
                    className="border-t border-line bg-mist @5xl:order-3 @5xl:border-t-0"
                  />
                </div>

                {item.correction && !editing ? (
                  <dl className="grid gap-x-6 gap-y-1 border-t border-line px-5 py-4 text-base @2xl:grid-cols-[auto_1fr]">
                    <CorrectionLine
                      label="Corrected English"
                      text={item.correction.english}
                    />
                    <CorrectionLine
                      label="Corrected Naijá"
                      lang="pcm"
                      text={item.correction.naija}
                    />
                    <CorrectionLine
                      label="Corrected Yorùbá"
                      lang="yo"
                      text={item.correction.yoruba}
                    />
                    <CorrectionLine
                      label="What was wrong"
                      text={item.correction.note}
                    />
                  </dl>
                ) : null}

                {editing ? (
                  <form
                    className="border-t border-line p-5"
                    onSubmit={(event) => {
                      event.preventDefault();
                      saveCorrection(item.id);
                    }}
                  >
                    <div className="grid gap-4 @2xl:grid-cols-2">
                      <CorrectionField
                        id={`${item.id}-english`}
                        label="Corrected English"
                        value={draft.english}
                        onChange={(english) =>
                          setDraft((current) => ({ ...current, english }))
                        }
                      />
                      <CorrectionField
                        id={`${item.id}-naija`}
                        label="Corrected Naijá"
                        lang="pcm"
                        value={draft.naija}
                        onChange={(naija) =>
                          setDraft((current) => ({ ...current, naija }))
                        }
                      />
                      <CorrectionField
                        id={`${item.id}-yoruba`}
                        label="Corrected Yorùbá"
                        lang="yo"
                        value={draft.yoruba}
                        onChange={(yoruba) =>
                          setDraft((current) => ({ ...current, yoruba }))
                        }
                      />
                      <CorrectionField
                        id={`${item.id}-note`}
                        label="What was wrong"
                        value={draft.note}
                        onChange={(note) =>
                          setDraft((current) => ({ ...current, note }))
                        }
                      />
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="submit"
                        className="h-11 rounded-full bg-flag px-5 text-sm font-semibold text-white hover:bg-forest"
                      >
                        Save correction
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="h-11 rounded-full bg-mist px-5 text-sm font-semibold hover:bg-mint"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 border-t border-line px-3 py-2">
                    <button
                      type="button"
                      onClick={() => openCorrection(item.id)}
                      className="h-10 rounded-full px-3 text-sm font-semibold text-field hover:bg-mist"
                    >
                      {item.correction ? "Edit correction" : "Add a correction"}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeCatalogItem(item.id)}
                      className="h-10 rounded-full px-3 text-sm font-semibold text-field hover:bg-mist"
                    >
                      Remove
                    </button>
                    <p className="ml-auto px-2 text-sm text-soft">
                      {item.modelLabel}
                    </p>
                  </div>
                )}
              </li>
            );
          })}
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
      <p className="text-sm font-semibold text-field">{label}</p>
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
      <dt className="text-sm leading-6 font-semibold text-flag">{label}</dt>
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
  value,
  onChange,
}: {
  id: string;
  label: string;
  lang?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label htmlFor={id} className="block text-sm">
      <span className="font-semibold">{label}</span>
      <textarea
        id={id}
        lang={lang}
        value={value}
        rows={2}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full resize-y rounded-xl border-2 border-flag bg-white px-3 py-2 text-base"
      />
    </label>
  );
}
