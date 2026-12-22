import assert from "node:assert/strict";
import test from "node:test";
import {
  addCatalogItem,
  canStoreCatalog,
  correctedText,
  correctionDraft,
  correctionFromDraft,
  getCatalogSnapshot,
  parseCatalog,
  removeCatalogItem,
  restoreCatalogItem,
  subscribeCatalog,
  updateCatalogCorrection,
  type CatalogItem,
} from "./catalog.ts";

const item: CatalogItem = {
  id: "item-1",
  english: "my husband is vaping every time",
  naija: "My husband dey vape every time.",
  yoruba: "saved yoruba line",
  modelId: "openai/gpt-5.4",
  modelLabel: "GPT-5.4",
  savedAt: "2026-10-04T12:00:00.000Z",
  correction: {
    english: "",
    naija: "",
    yoruba: "a different yoruba line",
    note: "The kinship word was wrong.",
  },
};

/** Runs in a browser window where looking at localStorage does what is given. */
function inBrowser(localStorage: () => unknown, run: () => void) {
  const window = Object.defineProperty(new EventTarget(), "localStorage", {
    get: localStorage,
  });
  Object.assign(globalThis, { window });
  try {
    run();
  } finally {
    Reflect.deleteProperty(globalThis, "window");
  }
}

test("catalog keeps a correction with the saved translation", () => {
  const parsed = parseCatalog(JSON.stringify([item, { id: 1 }]));
  assert.deepEqual(parsed, [item]);
});

test("catalog ignores storage that is not a list", () => {
  assert.deepEqual(parseCatalog("nope"), []);
  assert.deepEqual(parseCatalog(null), []);
});

test("a correction starts from the current text and keeps only the changes", () => {
  const draft = correctionDraft(item);
  assert.equal(draft.naija, item.naija);
  assert.equal(draft.yoruba, "a different yoruba line");
  assert.deepEqual(correctionFromDraft(item, draft), item.correction);
});

test("a correction that changes nothing is no correction", () => {
  const plain = { ...item, correction: null };
  assert.equal(correctionFromDraft(plain, correctionDraft(plain)), null);
});

test("saved text uses the correction only where there is one", () => {
  assert.deepEqual(correctedText(item), {
    english: item.english,
    naija: item.naija,
    yoruba: "a different yoruba line",
  });
});

test("a translation can be saved, corrected, removed and put back", () => {
  const kept = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => void kept.set(key, value),
  };
  inBrowser(() => localStorage, () => {
    let changes = 0;
    const stop = subscribeCatalog(() => (changes += 1));
    const older = { ...item, id: "item-0" };
    assert.equal(canStoreCatalog(), true);
    assert.deepEqual(getCatalogSnapshot(), []);
    addCatalogItem(older);
    addCatalogItem(item);
    assert.deepEqual(getCatalogSnapshot(), [item, older]);
    updateCatalogCorrection("item-1", null);
    assert.equal(getCatalogSnapshot()[0].correction, null);
    removeCatalogItem("item-1");
    assert.deepEqual(getCatalogSnapshot(), [older]);
    restoreCatalogItem(item, 0);
    assert.deepEqual(getCatalogSnapshot(), [item, older]);
    assert.equal(changes, 5);
    stop();
  });
});

test("a browser that blocks storage gets an empty list instead of an error", () => {
  const refuse = () => {
    throw new DOMException("Access is denied for this document.", "SecurityError");
  };
  // Some browsers have nothing there instead of refusing.
  for (const localStorage of [refuse, () => null]) {
    inBrowser(localStorage, () => {
      assert.equal(canStoreCatalog(), false);
      assert.deepEqual(getCatalogSnapshot(), []);
      // React renders without end when the same list looks new each time.
      assert.equal(getCatalogSnapshot(), getCatalogSnapshot());
      // Nothing may look saved when it is not.
      addCatalogItem(item);
      assert.deepEqual(getCatalogSnapshot(), []);
    });
  }
});
