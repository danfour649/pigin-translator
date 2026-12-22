import assert from "node:assert/strict";
import test from "node:test";
import { insertLetter } from "./yoruba-letters.ts";

const LOW = "\u0300";
const HIGH = "\u0301";

test("a letter replaces the selection and the caret follows it", () => {
  assert.deepEqual(insertLetter("ni eko", 3, 4, "ẹ"), {
    value: "ni ẹko",
    caret: 4,
  });
});

test("a letter that opens a sentence is a capital", () => {
  assert.equal(insertLetter("", 0, 0, "ẹ").value, "Ẹ");
  assert.equal(insertLetter("Ẹ ṣé. ", 6, 6, "ọ").value, "Ẹ ṣé. Ọ");
  assert.equal(insertLetter("Ẹ ", 2, 2, "ṣ").value, "Ẹ ṣ");
});

test("a tone goes on the letter before the caret", () => {
  assert.deepEqual(insertLetter("wa ni", 2, 2, LOW), {
    value: "wà ni",
    caret: 2,
  });
});

test("a tone goes on a selected letter instead of deleting it", () => {
  assert.equal(insertLetter("wa ni", 1, 2, HIGH).value, "wá ni");
});

test("a new tone replaces the old one and keeps the dot below", () => {
  assert.equal(insertLetter("wà", 2, 2, HIGH).value, "wá");
  const dotted = `kọ${LOW}`;
  assert.equal(
    insertLetter(dotted, dotted.length, dotted.length, HIGH).value,
    `kọ${HIGH}`,
  );
});

test("the same tone twice takes it off", () => {
  assert.equal(insertLetter("wà", 2, 2, LOW).value, "wa");
  const dotted = `kọ${HIGH}`;
  assert.equal(
    insertLetter(dotted, dotted.length, dotted.length, HIGH).value,
    "kọ",
  );
});

test("a tone with no letter before it changes nothing", () => {
  assert.deepEqual(insertLetter("wa ", 3, 3, LOW), { value: "wa ", caret: 3 });
  assert.deepEqual(insertLetter("", 0, 0, HIGH), { value: "", caret: 0 });
});
