import { retailerBySlug, type Retailer } from "./discovery.ts";

export type Availability = "available" | "unavailable" | "unknown";

export const availabilityLabels: Record<Availability, string> = {
  available: "Available",
  unavailable: "Unavailable",
  unknown: "Availability unknown",
};

export type RetailerOffer = {
  productSlug: string;
  retailerSlug: string;
  priceBDT: number | null;
  availability: Availability;
  warranty?: string;
  observedAt: string;
  source: "Curated demo fixture";
};
export type ListedOffer = RetailerOffer & { retailer: Retailer };

function offer(productSlug: string, retailerSlug: string, priceBDT: number | null,
  availability: Availability = "available", warranty?: string): RetailerOffer {
  return { productSlug, retailerSlug, priceBDT, availability, warranty,
    observedAt: "2026-12-01T10:00:00+06:00", source: "Curated demo fixture" };
}

export const offers: readonly RetailerOffer[] = [
  offer("ridge-r5-7600", "benchline-hardware", 18900, "available", "3 years"),
  offer("ridge-r5-7600", "bracket-components", 19500, "available", "3 years"),
  offer("ridge-r5-7600", "circuit-shelf", 17500, "unavailable"),
  offer("ridge-r5-7600", "rig-corner", 17500, "available", "2 years"),
  offer("raster-rx-7600", "benchline-hardware", null, "unknown"),
  offer("raster-rx-7600", "bracket-components", 32500, "available", "2 years"),
  offer("raster-rx-7600", "rig-corner", 31700, "unavailable"),
  offer("stride-ddr5-32", "circuit-shelf", 10800, "available", "3 years"),
  offer("stride-ddr5-32", "rig-corner", 11200, "available"),
  offer("trace-nvme-1tb", "circuit-shelf", 7600, "available", "3 years"),
  offer("trace-nvme-1tb", "rig-corner", 8000, "available"),
  offer("ridge-r7-9700", "benchline-hardware", 31900, "available"),
  offer("coreline-i5-14400", "rig-corner", 21500, "available"),
  offer("coreline-i7-14700", "rig-corner", 41500, "available"),
  offer("vector-arc-a580", "circuit-shelf", 23500, "available"),
  offer("vector-aura-5060", "bracket-components", 47500, "unavailable"),
  offer("junction-b650m", "benchline-hardware", 16600, "available"),
  offer("junction-b760", "rig-corner", 14500, "available"),
  offer("stride-ddr4-16", "circuit-shelf", 4800, "available"),
  offer("relay-ddr5-64", "bracket-components", 21300, "available"),
  offer("trace-nvme-2tb", "circuit-shelf", 12900, "available"),
  offer("archive-sata-4tb", "rig-corner", 9900, "available"),
  offer("bracket-mesh-mid", "bracket-components", 6500, "available"),
  offer("frame-compact-mini", "rig-corner", 4800, "unavailable"),
  offer("fin-tower-120", "benchline-hardware", 3500, "available"),
  offer("loop-flow-240", "benchline-hardware", 9400, "unknown"),
  offer("wattline-650", "rig-corner", 6050, "available"),
];

const byProduct = new Map<string, ListedOffer[]>();
for (const row of offers) {
  const retailer = retailerBySlug.get(row.retailerSlug);
  if (!retailer) throw new Error(`Unknown retailer in fixture: ${row.retailerSlug}`);
  const list = byProduct.get(row.productSlug) ?? [];
  list.push({ ...row, retailer });
  byProduct.set(row.productSlug, list);
}

export function offersForProduct(slug: string): readonly ListedOffer[] {
  return byProduct.get(slug) ?? [];
}

export function rankOffers(list: readonly ListedOffer[]) {
  return [...list].sort((a, b) =>
    Number(b.retailer.sponsored) - Number(a.retailer.sponsored) ||
    (a.priceBDT ?? Infinity) - (b.priceBDT ?? Infinity) ||
    a.retailerSlug.localeCompare(b.retailerSlug),
  );
}

export function lowestListedPrice(list: readonly ListedOffer[]) {
  const price = list.reduce((lowest, row) => Math.min(lowest, row.priceBDT ?? Infinity), Infinity);
  return Number.isFinite(price)
    ? { price, offers: list.filter((row) => row.priceBDT === price).sort((a, b) => a.retailerSlug.localeCompare(b.retailerSlug)) }
    : undefined;
}

export function availabilitySummary(list: readonly ListedOffer[]) {
  if (!list.length) return "No demo offers";
  const available = list.filter((row) => row.availability === "available").length;
  if (available) return `${available} available`;
  return list.some((row) => row.availability === "unknown") ? "Availability unknown" : "All offers unavailable";
}

const numberFormat = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 });

export function formatBdt(amount: number) {
  return `৳${numberFormat.format(amount)}`;
}
