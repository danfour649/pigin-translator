/**
 * Light or dark, as `data-theme` on <html>. It follows the visitor's device
 * until they choose otherwise. The colours are at the top of app/globals.css.
 */

export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "pigin.theme";

/** Same-tab updates: `storage` only fires in the other tabs. */
const THEME_EVENT = "pigin-theme-change";

const DEVICE_IS_DARK = "(prefers-color-scheme: dark)";

/**
 * Runs in <head> before anything is drawn, so a dark page never flashes
 * white. Storage can be off, or blocked inside another site's frame.
 */
export const THEME_SCRIPT = `(function () {
  var theme;
  try { theme = localStorage.getItem("${THEME_STORAGE_KEY}"); } catch (error) {}
  if (theme !== "light" && theme !== "dark") {
    theme = matchMedia("${DEVICE_IS_DARK}").matches ? "dark" : "light";
  }
  document.documentElement.dataset.theme = theme;
})();`;

export function getTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

/** The pages are built once for everyone, so they are built light. */
export function getServerTheme(): Theme {
  return "light";
}

export function subscribeTheme(onStoreChange: () => void) {
  const device = window.matchMedia(DEVICE_IS_DARK);
  const follow = () => {
    show(savedTheme() ?? deviceTheme());
    onStoreChange();
  };
  device.addEventListener("change", follow);
  window.addEventListener("storage", follow);
  window.addEventListener(THEME_EVENT, onStoreChange);
  // The script above came before the tags that colour the browser's own bar.
  show(getTheme());
  return () => {
    device.removeEventListener("change", follow);
    window.removeEventListener("storage", follow);
    window.removeEventListener(THEME_EVENT, onStoreChange);
  };
}

/** Choosing what the device already uses goes back to following it. */
export function chooseTheme(theme: Theme) {
  try {
    if (theme === deviceTheme()) {
      window.localStorage.removeItem(THEME_STORAGE_KEY);
    } else {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
  } catch {
    // It still changes, but only until the page is closed.
  }
  show(theme);
  window.dispatchEvent(new Event(THEME_EVENT));
}

function deviceTheme(): Theme {
  return window.matchMedia(DEVICE_IS_DARK).matches ? "dark" : "light";
}

function savedTheme(): Theme | null {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

/** On a phone the browser's bar meets the green strip, so they match. */
function show(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  const green = getComputedStyle(root).getPropertyValue("--field").trim();
  for (const bar of document.querySelectorAll('meta[name="theme-color"]')) {
    bar.setAttribute("content", green);
  }
}
