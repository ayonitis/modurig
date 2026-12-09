import { slots, type BuildParts } from "./builder.ts";

export const STORAGE_KEY = "modurig:saved-builds";
export type SavedBuild = { id: string; name: string; parts: BuildParts };

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseBuilds(raw: string | null): SavedBuild[] {
  if (raw === null) return [];
  const value: unknown = JSON.parse(raw);
  if (!object(value) || value.version !== 1 || !Array.isArray(value.builds)) throw new Error("Unsupported saved-build data.");
  const ids = new Set<string>();
  return value.builds.map((build: unknown) => {
    if (!object(build) || typeof build.id !== "string" || !build.id || ids.has(build.id) ||
      typeof build.name !== "string" || !build.name.trim() || build.name.length > 80 || !object(build.parts)) {
      throw new Error("Invalid saved build.");
    }
    ids.add(build.id);
    const parts: BuildParts = {};
    for (const { category } of slots) {
      const slug = build.parts[category];
      if (slug === undefined) continue;
      if (typeof slug !== "string" || !slug) throw new Error("Invalid saved component.");
      parts[category] = slug;
    }
    return { id: build.id, name: build.name, parts };
  });
}
export function putBuild(items: readonly SavedBuild[], build: SavedBuild): SavedBuild[] {
  return items.some((item) => item.id === build.id) ? items.map((item) => item.id === build.id ? build : item) : [...items, build];
}
export function removeBuild(items: readonly SavedBuild[], id: string): SavedBuild[] {
  return items.filter((item) => item.id !== id);
}


export function createBuildId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
