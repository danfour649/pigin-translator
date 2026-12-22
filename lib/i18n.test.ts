import assert from "node:assert/strict";
import test from "node:test";
import { en, type Strings } from "./i18n/en.ts";
import {
  isLocale,
  LOCALE_NAMES,
  LOCALES,
  localePath,
  toLocale,
} from "./i18n/locales.ts";
import { pcm } from "./i18n/pcm.ts";
import { yo } from "./i18n/yo.ts";

const ALL: Record<string, Strings> = { en, pcm, yo };
const TRANSLATED = { pcm, yo };

/** Every line with its path. Lines that take a value are given a marker. */
function lines(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (typeof value === "function") {
    const markers = Array.from({ length: value.length }, (_, i) => `<${i}>`);
    return [[path, value(...markers) as string]];
  }
  return Object.entries(value as object).flatMap(([key, child]) =>
    lines(child, path ? `${path}.${key}` : key),
  );
}

test("every language says the same things, and nothing is blank", () => {
  const expected = lines(en).map(([path]) => path);
  for (const [locale, strings] of Object.entries(ALL)) {
    assert.deepEqual(
      lines(strings).map(([path]) => path),
      expected,
      locale,
    );
    for (const [path, line] of lines(strings)) {
      assert.notEqual(line.trim(), "", `${locale} ${path}`);
      assert.equal(line, line.trim(), `${locale} ${path} has a stray space`);
    }
  }
});

test("a line keeps the names, models and links put into it", () => {
  const english = Object.fromEntries(lines(en));
  const slots = (line: string) =>
    (line.match(/<\d>|\{company\}/g) ?? []).sort().join();
  for (const [locale, strings] of Object.entries(TRANSLATED)) {
    for (const [path, line] of lines(strings)) {
      assert.equal(slots(line), slots(english[path]), `${locale} ${path}`);
    }
  }
});

test("letters with marks are stored in one form", () => {
  // Otherwise the same Yorùbá word can fail to match itself, and draw badly.
  for (const [locale, strings] of Object.entries(ALL)) {
    for (const [path, line] of lines(strings)) {
      assert.equal(line, line.normalize("NFC"), `${locale} ${path}`);
    }
  }
});

test("help text calls each button what the button says", () => {
  for (const [locale, { english, learn, privacy, result, saved, tones }] of Object.entries(ALL)) {
    const mentions: [string, string[]][] = [
      [learn.empty, [result.speak]],
      [saved.none, [english.translate]],
      [tones.words, [result.learn]],
      [privacy.speaking, [result.speak, result.replay]],
      [privacy.saving, [result.speak, result.tryAgain]],
    ];
    for (const [line, buttons] of mentions) {
      for (const button of buttons) {
        const name = locale === "en" ? button : `“${button}”`;
        assert.ok(line.includes(name), `${locale}: ${name} is not in: ${line}`);
      }
    }
  }
});

test("each language has a name and its own address for a page", () => {
  assert.deepEqual(Object.keys(LOCALE_NAMES), [...LOCALES]);
  assert.equal(localePath("en", "/"), "/");
  assert.equal(localePath("yo", "/"), "/yo");
  assert.equal(localePath("pcm", "/yo"), "/pcm");
  assert.equal(localePath("en", "/yo"), "/");
  assert.equal(localePath("en", "/en"), "/");
  assert.equal(localePath("yo", "/embed"), "/yo/embed");
  assert.equal(localePath("en", "/pcm/embed"), "/embed");
  assert.equal(isLocale("fr"), false);
  assert.equal(isLocale(undefined), false);
  assert.equal(toLocale("yo"), "yo");
  assert.equal(toLocale("fr"), "en");
});
