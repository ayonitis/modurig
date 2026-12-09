import { products, type Product } from "./discovery.ts";
import { specificationRows } from "./catalogue.ts";

export function normalizeComparison(slugs: readonly string[], catalogue: readonly Product[] = products) {
  const selection: Product[] = [];
  const issues = new Set<string>();
  for (const slug of slugs) {
    const product = catalogue.find((item) => item.slug === slug);
    if (!product) issues.add("A selected product is unavailable in the demo.");
    else if (selection.some((item) => item.slug === slug)) issues.add("That product is already selected.");
    else if (selection[0] && selection[0].category !== product.category) issues.add("Compare products from the same category.");
    else if (selection.length === 4) issues.add("Compare up to four products.");
    else selection.push(product);
  }
  return { selection, issues: [...issues], ready: selection.length >= 2 };
}

export function comparisonRows(selection: readonly Product[]) {
  const columns = selection.map((product) => new Map(specificationRows(product).map((row) => [row.key, row])));
  const keys = new Set(columns.flatMap((column) => [...column.keys()]));
  return [...keys].map((key) => {
    const fields = columns.map((column) => column.get(key));
    const values = fields.map((field) => field?.value ?? null);
    const known = values.filter((value) => value !== null);
    return { key, label: fields.find((field) => field)?.label ?? key, values, differs: new Set(known).size > 1 };
  });
}

export function readComparison(raw: string | null) {
  try {
    const value: unknown = raw === null ? [] : JSON.parse(raw);
    return Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === "string") : [];
  } catch {
    return [];
  }
}

export function comparisonInput(query: readonly string[], saved: readonly string[]) {
  return query.length === 1 && saved.length ? [...saved, ...query.filter((slug) => !saved.includes(slug))]
    : query.length ? query : saved;
}
