export type Correction = {
  english: string;
  naija: string;
  yoruba: string;
  note: string;
};

export type CatalogItem = {
  id: string;
  english: string;
  naija: string;
  yoruba: string;
  modelId: string;
  modelLabel: string;
  savedAt: string;
  correction: Correction | null;
};

export const CATALOG_STORAGE_KEY = "pigin.catalog";

const CATALOG_EVENT = "pigin-catalog-change";
const EMPTY_CATALOG: CatalogItem[] = [];

let cachedRaw: string | null | undefined;
let cachedItems: CatalogItem[] = EMPTY_CATALOG;

/** What to show and speak for a saved item: the correction where there is one. */
export function correctedText(item: CatalogItem) {
  return {
    english: item.correction?.english || item.english,
    naija: item.correction?.naija || item.naija,
    yoruba: item.correction?.yoruba || item.yoruba,
  };
}

/** The correction form starts from the current text, so one mark is one edit. */
export function correctionDraft(item: CatalogItem): Correction {
  return { ...correctedText(item), note: item.correction?.note ?? "" };
}

/** Keep only what differs from the translation. Null when nothing does. */
export function correctionFromDraft(
  item: CatalogItem,
  draft: Correction,
): Correction | null {
  const changed = (next: string, original: string) =>
    next.trim() === original.trim() ? "" : next.trim();
  const correction = {
    english: changed(draft.english, item.english),
    naija: changed(draft.naija, item.naija),
    yoruba: changed(draft.yoruba, item.yoruba),
    note: draft.note.trim(),
  };
  return Object.values(correction).some(Boolean) ? correction : null;
}

export function parseCatalog(raw: string | null): CatalogItem[] {
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item) => {
      const valid = asCatalogItem(item);
      return valid ? [valid] : [];
    });
  } catch {
    return [];
  }
}

/**
 * Null where the browser is set to block storage, or the page is in a frame
 * that may not use it. Even looking at localStorage throws there.
 */
function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Whether this browser lets the site keep a list at all. */
export function canStoreCatalog(): boolean {
  return storage() !== null;
}

export function getCatalogSnapshot(): CatalogItem[] {
  if (typeof window === "undefined") return EMPTY_CATALOG;
  const raw = storage()?.getItem(CATALOG_STORAGE_KEY) ?? null;
  if (raw === cachedRaw) return cachedItems;
  cachedRaw = raw;
  cachedItems = parseCatalog(raw);
  return cachedItems;
}

export function getServerCatalogSnapshot(): CatalogItem[] {
  return EMPTY_CATALOG;
}

export function subscribeCatalog(onStoreChange: () => void) {
  const notify = () => onStoreChange();
  window.addEventListener("storage", notify);
  window.addEventListener(CATALOG_EVENT, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(CATALOG_EVENT, notify);
  };
}

export function addCatalogItem(item: CatalogItem) {
  writeCatalog([item, ...getCatalogSnapshot()]);
}

/** Put a removed item back where it was. */
export function restoreCatalogItem(item: CatalogItem, index: number) {
  const items = getCatalogSnapshot();
  if (items.some((entry) => entry.id === item.id)) return;
  writeCatalog([...items.slice(0, index), item, ...items.slice(index)]);
}

/** Fill in a language that failed when the item was saved and has since worked. */
export function fillCatalogText(
  id: string,
  language: "naija" | "yoruba",
  text: string,
) {
  writeCatalog(
    getCatalogSnapshot().map((item) =>
      item.id === id && !item[language] ? { ...item, [language]: text } : item,
    ),
  );
}

export function updateCatalogCorrection(
  id: string,
  correction: Correction | null,
) {
  writeCatalog(
    getCatalogSnapshot().map((item) =>
      item.id === id ? { ...item, correction } : item,
    ),
  );
}

export function removeCatalogItem(id: string) {
  writeCatalog(getCatalogSnapshot().filter((item) => item.id !== id));
}

function writeCatalog(items: CatalogItem[]) {
  const raw = JSON.stringify(items);
  storage()?.setItem(CATALOG_STORAGE_KEY, raw);
  cachedRaw = raw;
  cachedItems = items;
  window.dispatchEvent(new Event(CATALOG_EVENT));
}

function asCatalogItem(value: unknown): CatalogItem | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Partial<CatalogItem>;
  if (
    typeof record.id !== "string" ||
    typeof record.english !== "string" ||
    typeof record.naija !== "string" ||
    typeof record.yoruba !== "string" ||
    typeof record.modelId !== "string" ||
    typeof record.modelLabel !== "string" ||
    typeof record.savedAt !== "string"
  ) {
    return null;
  }

  return {
    id: record.id,
    english: record.english,
    naija: record.naija,
    yoruba: record.yoruba,
    modelId: record.modelId,
    modelLabel: record.modelLabel,
    savedAt: record.savedAt,
    correction: asCorrection(record.correction),
  };
}

function asCorrection(value: unknown): Correction | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Partial<Correction>;
  return {
    english: typeof record.english === "string" ? record.english : "",
    naija: typeof record.naija === "string" ? record.naija : "",
    yoruba: typeof record.yoruba === "string" ? record.yoruba : "",
    note: typeof record.note === "string" ? record.note : "",
  };
}
