"use client";

import { ChevronDown } from "lucide-react";
import { useSyncExternalStore } from "react";
import {
  DEFAULT_THEME,
  getThemePreference,
  setThemePreference,
  subscribeToTheme,
} from "../lib/theme";

export function ThemeControl() {
  const preference = useSyncExternalStore(
    subscribeToTheme,
    getThemePreference,
    () => DEFAULT_THEME,
  );

  return (
    <label className="site-header__theme">
      <span className="site-header__sr-only">Theme</span>
      <select
        value={preference}
        onChange={(event) => setThemePreference(event.target.value)}
      >
        <option value="light">Light</option>
        <option value="dark">Dark</option>
        <option value="system">System</option>
      </select>
      <ChevronDown aria-hidden="true" size={14} strokeWidth={1.5} />
    </label>
  );
}
