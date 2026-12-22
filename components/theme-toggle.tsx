"use client";

import { MoonIcon, SunIcon } from "@/components/icons";
import { useStrings } from "@/components/locale";
import {
  chooseTheme,
  getServerTheme,
  getTheme,
  subscribeTheme,
} from "@/lib/theme";
import { useSyncExternalStore } from "react";

/**
 * Dark mode, on or off. The icon is what pressing it brings. CSS picks it, so
 * it is right from the first paint, before React knows the theme.
 */
export function ThemeToggle() {
  const { header } = useStrings();
  const dark =
    useSyncExternalStore(subscribeTheme, getTheme, getServerTheme) === "dark";
  return (
    <button
      type="button"
      aria-pressed={dark}
      aria-label={header.darkMode}
      title={header.darkMode}
      onClick={() => chooseTheme(dark ? "light" : "dark")}
      className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-current/10 @5xl:border-2 @5xl:border-current/40"
    >
      <MoonIcon className="h-5 w-5 dark:hidden" />
      <SunIcon className="hidden h-5 w-5 dark:block" />
    </button>
  );
}
