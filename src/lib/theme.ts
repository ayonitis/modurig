export type ThemePreference = "light" | "dark" | "system";

export const DEFAULT_THEME: ThemePreference = "light";
const STORAGE_KEY = "modurig:theme";
const DARK_SCHEME = "(prefers-color-scheme: dark)";
const THEME_CHANGE = "modurig:theme-change";

export const THEME_BOOTSTRAP = `(() => {
  let preference = "${DEFAULT_THEME}";
  try {
    const stored = localStorage.getItem("${STORAGE_KEY}");
    if (stored === "light" || stored === "dark" || stored === "system") preference = stored;
  } catch {}
  const root = document.documentElement;
  root.dataset.themePreference = preference;
  root.dataset.theme = preference === "system"
    ? (matchMedia("${DARK_SCHEME}").matches ? "dark" : "light")
    : preference;
})();`;

function isThemePreference(value: unknown): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

export function getThemePreference(): ThemePreference {
  const preference = document.documentElement.dataset.themePreference;
  return isThemePreference(preference) ? preference : DEFAULT_THEME;
}

function applyTheme(preference: ThemePreference) {
  const { dataset } = document.documentElement;
  dataset.themePreference = preference;
  dataset.theme = preference === "system"
    ? (window.matchMedia(DARK_SCHEME).matches ? "dark" : "light")
    : preference;
}

export function setThemePreference(preference: string) {
  if (!isThemePreference(preference)) return;

  try {
    window.localStorage.setItem(STORAGE_KEY, preference);
  } catch {
    // Keep the choice active in this tab when storage is unavailable.
  }
  applyTheme(preference);
  window.dispatchEvent(new Event(THEME_CHANGE));
}

export function subscribeToTheme(onChange: () => void) {
  const media = window.matchMedia(DARK_SCHEME);

  function onSystemChange() {
    if (getThemePreference() === "system") applyTheme("system");
  }

  function onStorage(event: StorageEvent) {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    try {
      if (event.storageArea !== window.localStorage) return;
    } catch {
      return;
    }
    applyTheme(isThemePreference(event.newValue) ? event.newValue : DEFAULT_THEME);
    onChange();
  }

  media.addEventListener("change", onSystemChange);
  onSystemChange();
  window.addEventListener(THEME_CHANGE, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    media.removeEventListener("change", onSystemChange);
    window.removeEventListener(THEME_CHANGE, onChange);
    window.removeEventListener("storage", onStorage);
  };
}
