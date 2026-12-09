export const FAVOURITES_KEY = "modurig:favourites";
export const favouriteChange = "modurig:favourites-change";

export function parseFavourites(raw: string | null): string[] {
  if (raw === null) return [];
  const data: unknown = JSON.parse(raw);
  if (!data || typeof data !== "object" || !("version" in data) || data.version !== 1 ||
    !("slugs" in data) || !Array.isArray(data.slugs) || !data.slugs.every((value): value is string => typeof value === "string" && !!value)) {
    throw new Error("Unreadable favourites");
  }
  return [...new Set(data.slugs)];
}

export function toggleFavourite(slugs: readonly string[], slug: string) {
  return slugs.includes(slug) ? slugs.filter((item) => item !== slug) : [...slugs, slug];
}

export function favouriteSnapshot() {
  try { return localStorage.getItem(FAVOURITES_KEY); } catch { return undefined; }
}

export function subscribeFavourites(callback: () => void) {
  const storage = (event: StorageEvent) => {
    if (event.key === null || event.key === FAVOURITES_KEY) callback();
  };
  window.addEventListener("storage", storage);
  window.addEventListener(favouriteChange, callback);
  return () => {
    window.removeEventListener("storage", storage);
    window.removeEventListener(favouriteChange, callback);
  };
}

export function writeFavourites(change: (current: string[]) => string[]) {
  const current = parseFavourites(localStorage.getItem(FAVOURITES_KEY));
  localStorage.setItem(FAVOURITES_KEY, JSON.stringify({ version: 1, slugs: change(current) }));
  window.dispatchEvent(new Event(favouriteChange));
}

export function resetFavourites() {
  localStorage.removeItem(FAVOURITES_KEY);
  window.dispatchEvent(new Event(favouriteChange));
}
