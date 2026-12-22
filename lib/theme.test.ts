import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { THEME_SCRIPT, THEME_STORAGE_KEY } from "./theme.ts";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

/** The colours set in one block of the stylesheet. */
function colours(selector: string): Record<string, string> {
  const start = css.indexOf(`\n${selector} {`);
  assert.notEqual(start, -1, `${selector} is in globals.css`);
  const block = css.slice(start, css.indexOf("\n}", start));
  return Object.fromEntries(
    [...block.matchAll(/--([a-z]+): (#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]),
  );
}

const light: Record<string, string> = { ...colours(":root"), white: "#ffffff" };
const dark = { ...light, ...colours(':root[data-theme="dark"]') };

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const value = parseInt(hex.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

test("words can be read on every surface, in both themes", () => {
  const surfaces: Record<string, string[]> = {
    paper: ["ink", "soft", "leaf", "alert"],
    mist: ["ink", "soft", "leaf"],
    fog: ["ink", "leaf"],
    flag: ["white"],
    press: ["white"],
    field: ["white", "mint"],
    forest: ["white", "mint"],
    white: ["field"],
    mint: ["field", "forest"],
  };
  for (const [theme, colour] of Object.entries({ light, dark })) {
    for (const [surface, words] of Object.entries(surfaces)) {
      for (const word of words) {
        const ratio = contrast(colour[word], colour[surface]);
        assert.ok(
          ratio >= 4.5,
          `${theme}: ${word} on ${surface} is ${ratio.toFixed(2)}, below 4.5`,
        );
      }
    }
    // The outline of the text boxes needs less.
    assert.ok(contrast(colour.flag, colour.paper) >= 3, `${theme}: flag on paper`);
  }
});

test("a phone's own bar is given the green of the strip under it", () => {
  const layout = readFileSync(
    new URL("../app/[lang]/layout.tsx", import.meta.url),
    "utf8",
  );
  for (const [theme, colour] of Object.entries({ light, dark })) {
    const tag = `media: "(prefers-color-scheme: ${theme})", color: "${colour.field}"`;
    assert.ok(layout.includes(tag), tag);
  }
});

/** What the script in <head> settles on. */
function themeAtStart(deviceIsDark: boolean, storage: () => string | null) {
  const dataset: { theme?: string } = {};
  runInNewContext(THEME_SCRIPT, {
    document: { documentElement: { dataset } },
    localStorage: {
      getItem: (key: string) => (key === THEME_STORAGE_KEY ? storage() : null),
    },
    matchMedia: (query: string) => ({
      matches: query === "(prefers-color-scheme: dark)" && deviceIsDark,
    }),
  });
  return dataset.theme;
}

test("the page starts in the theme picked, or else the device's", () => {
  assert.equal(themeAtStart(false, () => null), "light");
  assert.equal(themeAtStart(true, () => null), "dark");
  assert.equal(themeAtStart(false, () => "dark"), "dark");
  assert.equal(themeAtStart(true, () => "light"), "light");
  assert.equal(themeAtStart(true, () => "purple"), "dark");
});

test("a browser that blocks storage still gets a theme", () => {
  const blocked = () => {
    throw new Error("SecurityError");
  };
  assert.equal(themeAtStart(true, blocked), "dark");
  assert.equal(themeAtStart(false, blocked), "light");
});
