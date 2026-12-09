export const categories = [
  { slug: "cpu", label: "CPU", description: "Compare processors by socket, core count and generation." },
  { slug: "gpu", label: "GPU", description: "Explore graphics cards by chipset, video memory and memory type." },
  { slug: "motherboards", label: "Motherboards", description: "Find the right platform by socket, chipset, memory type and board size." },
  { slug: "ram", label: "RAM", description: "Compare memory kits by DDR generation, capacity, speed and module count." },
  { slug: "storage", label: "Storage", description: "Compare solid-state drives and hard drives by capacity and interface." },
  { slug: "pc-cases", label: "PC Cases", description: "Check case size, supported motherboards and graphics-card clearance." },
  { slug: "cooling", label: "Cooling", description: "Explore air coolers and liquid coolers with different mounting and radiator options." },
  { slug: "psu", label: "PSU", description: "Compare power supplies by wattage, efficiency rating and cable modularity." },
] as const;

export type Category = (typeof categories)[number]["slug"];

export const retailers = [
  { slug: "benchline-hardware", name: "Benchline Hardware", location: "Dhaka", summary: "Desktop components and cooling", sponsored: true },
  { slug: "bracket-components", name: "Bracket Components", location: "Chattogram", summary: "Graphics cards and build essentials", sponsored: true },
  { slug: "circuit-shelf", name: "Circuit Shelf", location: "Sylhet", summary: "Storage, memory and everyday upgrades", sponsored: false },
  { slug: "rig-corner", name: "Rig Corner", location: "Dhaka", summary: "Cases, power supplies and system upgrades", sponsored: false },
] as const;

export type Retailer = (typeof retailers)[number];
export const retailerBySlug = new Map<string, Retailer>(retailers.map((retailer) => [retailer.slug, retailer]));

export const purposes = [
  { slug: "gaming", label: "Gaming", detail: "Graphics, frame rates and room to upgrade" },
  { slug: "creative", label: "Creative work", detail: "Memory, storage and graphics for heavier workflows" },
  { slug: "everyday", label: "Study and everyday use", detail: "A practical starting point for a balanced build" },
] as const;

type Purpose = (typeof purposes)[number]["slug"];
type FormFactor = "ATX" | "Micro-ATX" | "Mini-ITX";
type Socket = "AM5" | "LGA1700";
type MemoryType = "DDR4" | "DDR5";

type Specifications = {
  cpu: { socket: Socket; cores: number; threads: number; generation: string };
  gpu: { chipset: string; vram: number; memoryType: string; interface: string; length: number };
  motherboards: { socket: Socket; chipset: string; memoryType: MemoryType; formFactor: FormFactor };
  ram: { ddr: MemoryType; capacity: number; speed: number; kitSize: number };
  storage: { driveType: "SSD" | "HDD"; capacity: number; interface: string; formFactor: string };
  "pc-cases": { formFactor: string; motherboardSupport: readonly FormFactor[]; gpuClearance: number };
  cooling: { coolerType: "Air" | "Liquid"; radiatorSize?: number; socketSupport: readonly Socket[] };
  psu: { wattage: number; efficiency: string; modularity: string; formFactor: "ATX" | "SFX" };
};

type ProductImage = { src: string; alt: string };
type ProductBase = {
  slug: string;
  brand: string;
  model: string;
  name: string;
  images: readonly ProductImage[];
  description: string;
  introducedAt: string;
  purposes: readonly Purpose[];
};

export type Product = { [C in Category]: ProductBase & { category: C; specs: Specifications[C] } }[Category];

const art: Record<Category, ProductImage> = {
  cpu: { src: "/hardware/cpu.webp", alt: "Illustrative desktop processor with a silver heat spreader" },
  gpu: { src: "/hardware/gpu.webp", alt: "Illustrative graphite dual-fan graphics card" },
  motherboards: { src: "/hardware/motherboard.webp", alt: "Illustrative motherboard with an empty CPU socket and expansion slots" },
  ram: { src: "/hardware/ram.webp", alt: "Illustrative memory module with a dark heat spreader" },
  storage: { src: "/hardware/storage.webp", alt: "Illustrative M.2 solid-state drive with a gold connector" },
  "pc-cases": { src: "/hardware/case.webp", alt: "Illustrative graphite PC case with a vented front" },
  cooling: { src: "/hardware/cooler.webp", alt: "Illustrative air cooler with a fan and fin stack" },
  psu: { src: "/hardware/psu.webp", alt: "Illustrative desktop power supply with a circular fan grille" },
};

const alternateImages: Record<string, ProductImage | undefined> = {
  "ridge-r5-7600": { src: "/hardware/cpu-rear.webp", alt: "Illustrative rear view of a CPU with gold contact pads" },
  "raster-rx-7600": { src: "/hardware/gpu-rear.webp", alt: "Illustrative rear view of a graphite graphics card backplate" },
};

function product<C extends Category>(slug: string, category: C, brand: string, model: string,
  specs: Specifications[C], introducedAt: string, purposes: readonly Purpose[], description: string, image = art[category]
): ProductBase & { category: C; specs: Specifications[C] } {
  const alternate = alternateImages[slug];
  return { slug, category, brand, model, name: `${brand} ${model}`, specs, introducedAt, purposes, description, images: alternate ? [image, alternate] : [image] };
}

export const products: readonly Product[] = [
  product("ridge-r5-7600", "cpu", "Ridge", "R5 7600", { socket: "AM5", cores: 6, threads: 12, generation: "R5 7000" }, "2025-01-15", ["gaming", "everyday"], "A six-core processor for a balanced AM5 system. Check motherboard firmware before choosing a board."),
  product("raster-rx-7600", "gpu", "Raster", "RX 7600", { chipset: "RX 7600", vram: 8, memoryType: "GDDR6", interface: "PCIe 4.0", length: 240 }, "2025-02-05", ["gaming", "creative"], "An eight-gigabyte graphics card in a compact dual-fan design. Check case length and power connectors."),
  product("stride-ddr5-32", "ram", "Stride", "DDR5 32 GB", { ddr: "DDR5", capacity: 32, speed: 6000, kitSize: 2 }, "2025-03-05", ["gaming", "creative"], "A two-module desktop memory kit. Its rated speed may require a supported memory profile."),
  product("trace-nvme-1tb", "storage", "Trace", "NVMe 1 TB", { driveType: "SSD", capacity: 1000, interface: "PCIe 4.0", formFactor: "M.2 2280" }, "2025-04-02", ["creative", "everyday"], "A compact NVMe drive for a motherboard with a compatible M.2 slot."),
  product("ridge-r7-9700", "cpu", "Ridge", "R7 9700", { socket: "AM5", cores: 8, threads: 16, generation: "R7 9000" }, "2025-08-04", ["gaming", "creative"], "An eight-core AM5 processor for heavier multitasking and content creation."),
  product("coreline-i5-14400", "cpu", "Coreline", "i5 14400", { socket: "LGA1700", cores: 10, threads: 16, generation: "14th generation" }, "2025-02-18", ["everyday"], "A ten-core processor for LGA1700 boards. Verify firmware support for this generation."),
  product("coreline-i7-14700", "cpu", "Coreline", "i7 14700", { socket: "LGA1700", cores: 20, threads: 28, generation: "14th generation" }, "2025-02-18", ["creative"], "A high-core-count demo processor for LGA1700 motherboards. Confirm cooling and firmware support."),
  product("vector-arc-a580", "gpu", "Vector", "Arc A580", { chipset: "Arc A580", vram: 8, memoryType: "GDDR6", interface: "PCIe 4.0", length: 275 }, "2025-01-29", ["gaming"], "A longer graphics card with 8 GB of video memory. Check platform requirements and case clearance."),
  product("vector-aura-5060", "gpu", "Vector", "Aura 5060", { chipset: "Aura 5060", vram: 12, memoryType: "GDDR7", interface: "PCIe 5.0", length: 255 }, "2025-10-11", ["gaming", "creative"], "A discrete graphics card with 12 GB of video memory for larger graphics workloads."),
  product("junction-b650m", "motherboards", "Junction", "B650M", { socket: "AM5", chipset: "B650", memoryType: "DDR5", formFactor: "Micro-ATX" }, "2025-01-24", ["gaming", "everyday"], "A compact AM5 motherboard for DDR5 memory. Check firmware for supported processors."),
  product("junction-b760", "motherboards", "Junction", "B760", { socket: "LGA1700", chipset: "B760", memoryType: "DDR4", formFactor: "ATX" }, "2025-02-12", ["everyday"], "An ATX motherboard for LGA1700 and DDR4 systems."),
  product("stride-ddr4-16", "ram", "Stride", "DDR4 16 GB", { ddr: "DDR4", capacity: 16, speed: 3200, kitSize: 1 }, "2025-01-25", ["everyday"], "One 16 GB module for supported DDR4 desktop motherboards."),
  product("relay-ddr5-64", "ram", "Relay", "DDR5 64 GB", { ddr: "DDR5", capacity: 64, speed: 5600, kitSize: 2 }, "2025-06-17", ["creative"], "A higher-capacity two-module kit for large files and multitasking."),
  product("trace-nvme-2tb", "storage", "Trace", "NVMe 2 TB", { driveType: "SSD", capacity: 2000, interface: "PCIe 4.0", formFactor: "M.2 2280" }, "2025-08-20", ["creative", "gaming"], "A two-terabyte solid-state drive for compatible M.2 slots."),
  product("archive-sata-4tb", "storage", "Archive", "SATA 4 TB", { driveType: "HDD", capacity: 4000, interface: "SATA", formFactor: "3.5-inch" }, "2025-02-20", ["creative", "everyday"], "A desktop hard drive for bulk storage. Requires a 3.5-inch bay and SATA connection.", { src: "/hardware/hdd.webp", alt: "Illustrative three-and-a-half-inch SATA hard drive" }),
  product("bracket-mesh-mid", "pc-cases", "Bracket", "Mesh Mid", { formFactor: "Mid tower", motherboardSupport: ["ATX", "Micro-ATX", "Mini-ITX"], gpuClearance: 340 }, "2025-03-15", ["gaming", "creative"], "A ventilated tower with room for ATX boards and longer graphics cards."),
  product("frame-compact-mini", "pc-cases", "Frame", "Compact Mini", { formFactor: "Mini tower", motherboardSupport: ["Micro-ATX", "Mini-ITX"], gpuClearance: 250 }, "2025-05-02", ["everyday"], "A smaller case for compact boards. Verify graphics clearance with the intended parts installed."),
  product("fin-tower-120", "cooling", "Fin", "Tower 120", { coolerType: "Air", socketSupport: ["AM5", "LGA1700"] }, "2025-02-10", ["everyday", "gaming"], "A tower air cooler with mounting support for both demo platforms. Check case and memory clearance."),
  product("loop-flow-240", "cooling", "Loop", "Flow 240", { coolerType: "Liquid", radiatorSize: 240, socketSupport: ["AM5"] }, "2025-09-19", ["gaming", "creative"], "An AM5 liquid cooler with a 240 mm radiator. The case must have space and mounts for that radiator.", { src: "/hardware/liquid.webp", alt: "Illustrative 240 mm radiator with two fans and a separate pump block" }),
  product("wattline-650", "psu", "Wattline", "650 Bronze", { wattage: 650, efficiency: "80 PLUS Bronze", modularity: "Fixed cables", formFactor: "ATX" }, "2025-03-12", ["everyday", "gaming"], "A 650-watt ATX power supply with fixed cables. Confirm connectors and headroom for the selected parts."),
  product("wattline-850", "psu", "Wattline", "850 Gold", { wattage: 850, efficiency: "80 PLUS Gold", modularity: "Fully modular", formFactor: "ATX" }, "2025-07-07", ["creative", "gaming"], "An 850-watt power supply with removable cables for adaptable cable routing."),
];

export const homepageProducts = products.slice(0, 4);
