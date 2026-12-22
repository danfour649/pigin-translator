import assert from "node:assert/strict";
import test from "node:test";
import {
  correctedText,
  correctionDraft,
  correctionFromDraft,
  parseCatalog,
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
