import { products, purposes, retailerBySlug, type Category, type Product } from "./discovery.ts";
import { lowestListedPrice, offersForProduct } from "./offers.ts";

export const categoryFilters: Record<Category, readonly { key: string; label: string }[]> = {
  cpu: [{ key: "socket", label: "Socket" }, { key: "cores", label: "Core count" }, { key: "generation", label: "Generation" }],
  gpu: [{ key: "chipset", label: "Chipset" }, { key: "vram", label: "VRAM" }, { key: "memoryType", label: "Memory type" }],
  motherboards: [{ key: "socket", label: "Socket" }, { key: "chipset", label: "Chipset" }, { key: "memoryType", label: "RAM type" }, { key: "formFactor", label: "Form factor" }],
  ram: [{ key: "ddr", label: "DDR generation" }, { key: "capacity", label: "Capacity" }, { key: "speed", label: "Speed" }, { key: "kitSize", label: "Kit size" }],
  storage: [{ key: "driveType", label: "Drive type" }, { key: "capacity", label: "Capacity" }, { key: "interface", label: "Interface" }, { key: "formFactor", label: "Form factor" }],
  "pc-cases": [{ key: "formFactor", label: "Form factor" }, { key: "motherboardSupport", label: "Motherboard support" }, { key: "gpuClearance", label: "GPU clearance" }],
  cooling: [{ key: "coolerType", label: "Cooling type" }, { key: "radiatorSize", label: "Radiator size" }, { key: "socketSupport", label: "Socket support" }],
  psu: [{ key: "wattage", label: "Wattage" }, { key: "efficiency", label: "Efficiency" }, { key: "modularity", label: "Modularity" }],
};

const extraLabels: Record<string, string> = { threads: "Thread count", interface: "Interface", length: "Card length", formFactor: "Form factor" };
const numeric = new Intl.Collator("en-BD", { numeric: true });

function displaySpec(key: string, value: string | number, category: Category) {
  if (typeof value === "string") return value;
  switch (key) {
    case "capacity": return category === "storage" && value >= 1000 ? `${value / 1000} TB` : `${value} GB`;
    case "vram": return `${value} GB`;
    case "cores": return `${value} cores`;
    case "threads": return `${value} threads`;
    case "speed": return `${value} MT/s`;
    case "kitSize": return `${value} modules`;
    case "length":
    case "gpuClearance":
    case "radiatorSize": return `${value} mm`;
    case "wattage": return `${value} W`;
    default: return String(value);
  }
}

function readSpec(product: Product, key: string): string[] {
  const value = (product.specs as Record<string, string | number | readonly string[] | undefined>)[key];
  if (value === undefined) return [];
  if (typeof value === "string" || typeof value === "number") return [displaySpec(key, value, product.category)];
  return [...value];
}

const cardFields: Record<Category, readonly string[]> = {
  cpu: ["cores", "threads", "socket"],
  gpu: ["vram", "memoryType", "interface"],
  motherboards: ["socket", "memoryType", "formFactor"],
  ram: ["ddr", "capacity", "speed"],
  storage: ["capacity", "formFactor", "interface"],
  "pc-cases": ["formFactor", "gpuClearance"],
  cooling: ["coolerType", "radiatorSize"],
  psu: ["wattage", "efficiency", "modularity"],
};

export function keyFacts(product: Product) {
  return cardFields[product.category].flatMap((key) => readSpec(product, key));
}

export function specificationRows(product: Product) {
  const fields = categoryFilters[product.category];
  const extraKeys = Object.keys(product.specs).filter((key) => !fields.some((field) => field.key === key));
  return [...fields, ...extraKeys.map((key) => ({ key, label: extraLabels[key] ?? key }))].flatMap(({ key, label }) => {
    const values = readSpec(product, key);
    return values.length ? [{ key, label, value: values.join(", ") }] : [];
  });
}

export type CatalogueState = {
  query: string;
  purpose: string;
  brand: string;
  retailer: string;
  availability: string;
  min: string;
  max: string;
  specs: Record<string, string>;
  sort: string;
  page: number;
};

const sorts = ["recommended", "price-low", "price-high", "offers", "newest"];
const availabilities = ["available", "unavailable", "unknown"];
const specKeys = new Set(Object.values(categoryFilters).flatMap((fields) => fields.map((field) => field.key)));

function priceParam(raw: string | null) {
  return raw && /^\d{1,9}$/.test(raw) ? String(Number(raw)) : "";
}

export function readCatalogueState(search: URLSearchParams): CatalogueState {
  const sort = search.get("sort") ?? "";
  const availability = search.get("availability") ?? "";
  const purpose = search.get("purpose") ?? "";
  const retailer = search.get("retailer") ?? "";
  const brand = search.get("brand") ?? "";
  const min = priceParam(search.get("min"));
  const max = priceParam(search.get("max"));
  const validRange = !min || !max || Number(min) <= Number(max);
  const page = Number(search.get("page"));
  return {
    query: (search.get("query") ?? "").trim().slice(0, 200),
    purpose: purposes.some((item) => item.slug === purpose) ? purpose : "",
    brand: products.some((item) => item.brand === brand) ? brand : "",
    retailer: retailerBySlug.has(retailer) ? retailer : "",
    availability: availabilities.includes(availability) ? availability : "",
    min: validRange ? min : "",
    max: validRange ? max : "",
    specs: Object.fromEntries([...search].filter(([key, value]) => key.startsWith("spec.") && specKeys.has(key.slice(5)) && value.length <= 80).map(([key, value]) => [key.slice(5), value])),
    sort: sorts.includes(sort) ? sort : "recommended",
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}

export function writeCatalogueState(state: CatalogueState) {
  const params = new URLSearchParams();
  const { specs, page, sort, ...common } = state;
  for (const [key, value] of Object.entries(common)) if (value) params.set(key, value);
  if (sort !== "recommended") params.set("sort", sort);
  for (const [key, value] of Object.entries(specs)) if (value) params.set(`spec.${key}`, value);
  if (page > 1) params.set("page", String(page));
  return params;
}

export function getCatalogueOptions(category?: Category) {
  const matching = category ? products.filter((product) => product.category === category) : products;
  const brands = [...new Set(matching.map((product) => product.brand))].sort(numeric.compare);
  const retailers = [...new Map(matching.flatMap((product) =>
    offersForProduct(product.slug).map(({ retailer }) => [retailer.slug, retailer] as const),
  )).values()].sort((a, b) => numeric.compare(a.name, b.name));
  const specs = Object.fromEntries((category ? categoryFilters[category] : []).map(({ key }) =>
    [key, [...new Set(matching.flatMap((product) => readSpec(product, key)))].sort(numeric.compare)],
  ));
  return { brands, retailers, specs };
}

export function filterCatalogue(items: readonly Product[], state: CatalogueState) {
  const terms = state.query.toLowerCase().split(/\s+/).filter(Boolean);
  const offerFilter = state.retailer || state.availability || state.min || state.max;
  const matching = items.filter((product) => {
    if (state.brand && product.brand !== state.brand) return false;
    if (state.purpose && !product.purposes.some((purpose) => purpose === state.purpose)) return false;
    if (terms.length) {
      const text = [product.name, product.category, product.description, ...specificationRows(product).map(({ value }) => value)].join(" ").toLowerCase();
      if (!terms.every((term) => text.includes(term))) return false;
    }
    if (!Object.entries(state.specs).every(([key, value]) => !value || readSpec(product, key).includes(value))) return false;
    return !offerFilter || offersForProduct(product.slug).some((offer) =>
      (!state.retailer || offer.retailerSlug === state.retailer) &&
      (!state.availability || offer.availability === state.availability) &&
      (!state.min || (offer.priceBDT !== null && offer.priceBDT >= Number(state.min))) &&
      (!state.max || (offer.priceBDT !== null && offer.priceBDT <= Number(state.max))),
    );
  });
  if (state.sort === "recommended") return matching;
  return matching.sort((a, b) => {
    let difference = 0;
    if (state.sort === "newest") difference = b.introducedAt.localeCompare(a.introducedAt);
    if (state.sort === "offers") difference = offersForProduct(b.slug).length - offersForProduct(a.slug).length;
    if (state.sort === "price-low" || state.sort === "price-high") {
      const aPrice = lowestListedPrice(offersForProduct(a.slug))?.price;
      const bPrice = lowestListedPrice(offersForProduct(b.slug))?.price;
      if (aPrice === undefined || bPrice === undefined) difference = Number(aPrice === undefined) - Number(bPrice === undefined);
      else difference = state.sort === "price-low" ? aPrice - bPrice : bPrice - aPrice;
    }
    return difference || a.slug.localeCompare(b.slug);
  });
}
