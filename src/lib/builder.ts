import { products, type Category } from "./discovery.ts";
import { lowestListedPrice, offersForProduct } from "./offers.ts";

export const slots: readonly { category: Category; label: string }[] = [
  { category: "cpu", label: "CPU" }, { category: "motherboards", label: "Motherboard" },
  { category: "ram", label: "RAM" }, { category: "gpu", label: "GPU" }, { category: "storage", label: "Storage" },
  { category: "psu", label: "PSU" }, { category: "pc-cases", label: "Case" }, { category: "cooling", label: "CPU Cooler" },
];
export type BuildParts = Partial<Record<Category, string>>;
export type Result = {
  id: string;
  severity: "compatible" | "warning" | "incompatible" | "insufficient";
  categories: Category[];
  reason: string;
};

export function resolvePart(parts: BuildParts, category: Category) {
  return products.find((product) => product.slug === parts[category] && product.category === category);
}

export function setPart(parts: BuildParts, category: Category, slug?: string): BuildParts {
  if (slug) return resolvePart({ [category]: slug }, category) ? { ...parts, [category]: slug } : parts;
  const next = { ...parts };
  delete next[category];
  return next;
}

// Curated illustrative design loads and fit limits. Missing entries stay unknown.
const watts: Record<string, number | undefined> = {
  "ridge-r5-7600": 65, "ridge-r7-9700": 65, "coreline-i5-14400": 148, "coreline-i7-14700": 219,
  "raster-rx-7600": 165, "vector-arc-a580": 185, "vector-aura-5060": 260,
};
const coolerHeight: Record<string, number | undefined> = { "fin-tower-120": 154 };
const caseClearance: Record<string, number | undefined> = { "bracket-mesh-mid": 165, "frame-compact-mini": 145 };
const radiatorMounts: Record<string, readonly number[] | undefined> = { "bracket-mesh-mid": [240], "frame-compact-mini": [] };
const storageSupport: Record<string, readonly string[] | undefined> = {
  "junction-b650m": ["PCIe 4.0/M.2 2280", "SATA"],
};

export function availablePrice(slug: string) {
  return lowestListedPrice(offersForProduct(slug).filter((offer) => offer.availability === "available"))?.price ?? null;
}

export function estimateBuild(parts: BuildParts) {
  let sum = 0;
  let priced = 0;
  const omitted: Category[] = [];
  for (const { category } of slots) {
    const slug = parts[category];
    if (!slug) continue;
    const price = resolvePart(parts, category) ? availablePrice(slug) : null;
    if (price === null) omitted.push(category);
    else {
      sum += price;
      priced += 1;
    }
  }
  const cpu = resolvePart(parts, "cpu");
  const gpu = resolvePart(parts, "gpu");
  const cpuWatts = cpu ? watts[cpu.slug] : undefined;
  const gpuWatts = gpu ? watts[gpu.slug] : undefined;
  const knownWatts = (cpuWatts ?? 0) + (gpuWatts ?? 0) + (cpuWatts !== undefined ? 75 : 0);
  return {
    total: priced ? sum : null,
    omitted,
    watts: cpuWatts !== undefined && (!parts.gpu || gpuWatts !== undefined) ? knownWatts : null,
    knownWatts,
  };
}

export function evaluateBuild(parts: BuildParts): Result[] {
  const cpu = resolvePart(parts, "cpu");
  const board = resolvePart(parts, "motherboards");
  const ram = resolvePart(parts, "ram");
  const enclosure = resolvePart(parts, "pc-cases");
  const gpu = resolvePart(parts, "gpu");
  const cooler = resolvePart(parts, "cooling");
  const drive = resolvePart(parts, "storage");
  const psu = resolvePart(parts, "psu");
  const result: Result[] = [];

  function check(id: string, categories: Category[], passes: boolean | undefined, pass: string, fail: string, unknown: string) {
    if (!categories.some((category) => parts[category])) return;
    result.push({ id, categories, severity: passes === undefined ? "insufficient" : passes ? "compatible" : "incompatible", reason: passes === undefined ? unknown : passes ? pass : fail });
  }
  check("cpu-socket", ["cpu", "motherboards"], cpu?.category === "cpu" && board?.category === "motherboards" ? cpu.specs.socket === board.specs.socket : undefined,
    "CPU and motherboard sockets match. Firmware support still requires verification.", "The CPU and motherboard use different sockets.", "Select both a CPU and motherboard to check sockets.");
  check("memory", ["motherboards", "ram"], board?.category === "motherboards" && ram?.category === "ram" ? board.specs.memoryType === ram.specs.ddr : undefined,
    "Motherboard and RAM use the same DDR generation.", "The selected RAM uses a different DDR generation from the motherboard.", "Select both a motherboard and RAM to check DDR type.");
  check("board-case", ["motherboards", "pc-cases"], board?.category === "motherboards" && enclosure?.category === "pc-cases" ? enclosure.specs.motherboardSupport.includes(board.specs.formFactor) : undefined,
    "The case lists the motherboard form factor.", "The case does not support the motherboard form factor.", "Select a case and motherboard to check form factor.");
  check("gpu-clearance", ["gpu", "pc-cases"], gpu?.category === "gpu" && enclosure?.category === "pc-cases" ? gpu.specs.length <= enclosure.specs.gpuClearance : undefined,
    "GPU length fits the listed case clearance.", "GPU length exceeds the listed case clearance.", "Select a GPU and case to check graphics clearance.");
  check("cooler-socket", ["cpu", "cooling"], cooler?.category === "cooling" && cpu?.category === "cpu" ? cooler.specs.socketSupport.includes(cpu.specs.socket) : undefined,
    "The cooler lists the CPU socket.", "The cooler does not list the selected CPU socket.", "Select a CPU and cooler to check socket support.");
  if (cooler || parts.cooling) {
    const height = cooler && coolerHeight[cooler.slug];
    const clearance = enclosure && caseClearance[enclosure.slug];
    const mounts = enclosure && radiatorMounts[enclosure.slug];
    const radiator = cooler?.category === "cooling" ? cooler.specs.radiatorSize : undefined;
    const fits = radiator !== undefined && mounts ? mounts.includes(radiator)
      : height !== undefined && clearance !== undefined ? height <= clearance : undefined;
    check("cooler-case", ["cooling", "pc-cases"], fits, "The cooler fits the listed height or radiator mount.", "The case clearance or radiator mounts do not support the selected cooler.", "Cooler height or case mount data is missing for this combination.");
  }
  const ports = board && storageSupport[board.slug];
  const driveSpec = drive?.category === "storage" ? drive.specs : undefined;
  const storageConnection = driveSpec && (driveSpec.interface === "SATA"
    ? driveSpec.interface
    : `${driveSpec.interface}/${driveSpec.formFactor}`);
  check("storage-interface", ["motherboards", "storage"], ports && storageConnection ? ports.includes(storageConnection) : undefined,
    driveSpec?.interface === "SATA" ? "The motherboard lists a SATA connection. Case drive-bay fit still needs checking." : "The motherboard lists the selected M.2 interface and slot format.",
    "The selected drive connection is not listed for this motherboard.", "Storage support is unknown for this motherboard and drive combination.");
  if (parts.psu) {
    const load = estimateBuild(parts).watts;
    const capacity = psu?.category === "psu" ? psu.specs.wattage : undefined;
    const severity = load === null || capacity === undefined ? "insufficient" : capacity < load ? "incompatible" : capacity < load * 1.25 ? "warning" : "compatible";
    const reason = severity === "insufficient" ? "The CPU/GPU load or PSU capacity is missing."
      : severity === "incompatible" ? `The estimated ${load} W exceeds the ${capacity} W PSU rating.`
      : severity === "warning" ? `The ${capacity} W PSU leaves less than 25% headroom for a ${load} W estimated load.`
      : `The ${capacity} W PSU leaves at least 25% headroom for a ${load} W estimated load. Verify connectors separately.`;
    result.push({ id: "power", categories: ["cpu", "gpu", "psu"], severity, reason });
  }
  return result;
}
