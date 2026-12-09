import assert from "node:assert/strict";
import test from "node:test";
import { comparisonInput, comparisonRows, normalizeComparison, readComparison } from "../src/lib/comparison.ts";
import { products } from "../src/lib/discovery.ts";
import { availablePrice, estimateBuild, evaluateBuild, setPart, slots } from "../src/lib/builder.ts";
import { createBuildId, parseBuilds, putBuild, removeBuild } from "../src/lib/build-storage.ts";

const cpuSlugs = products.filter(({ category }) => category === "cpu").map(({ slug }) => slug);
const byRule = (parts, rule) => evaluateBuild(parts).find(({ id }) => id === rule)?.severity;

test("comparison enforces readiness, category, uniqueness and a four-product maximum", () => {
  assert.equal(normalizeComparison([]).ready, false);
  assert.equal(normalizeComparison(cpuSlugs.slice(0, 1)).ready, false);
  assert.equal(normalizeComparison(cpuSlugs.slice(0, 2)).ready, true);
  const result = normalizeComparison([...cpuSlugs, cpuSlugs[0], "raster-rx-7600", "missing"]);
  assert.equal(result.selection.length, 4);
  assert.equal(result.issues.length, 3);
  const extra = { ...result.selection[0], slug: "another-cpu" };
  assert.deepEqual(normalizeComparison([...cpuSlugs, extra.slug], [...products, extra]).issues, ["Compare up to four products."]);
  assert.equal(normalizeComparison(result.selection.slice(0, 1).map(({ slug }) => slug)).ready, false);
});

test("comparison highlights unequal facts and separates missing values", () => {
  const selection = normalizeComparison(["fin-tower-120", "loop-flow-240"]).selection;
  const rows = comparisonRows(selection);
  assert.equal(rows.find(({ key }) => key === "coolerType").differs, true);
  assert.deepEqual(rows.find(({ key }) => key === "radiatorSize").values, [null, "240 mm"]);
  assert.equal(rows.find(({ key }) => key === "radiatorSize").differs, false);
});

test("comparison restores session selections and supports product-link handoff", () => {
  const saved = readComparison(JSON.stringify(cpuSlugs.slice(0, 2)));
  assert.deepEqual(comparisonInput([], saved), cpuSlugs.slice(0, 2));
  assert.deepEqual(comparisonInput([cpuSlugs[2]], saved), cpuSlugs.slice(0, 3));
  assert.deepEqual(comparisonInput(cpuSlugs.slice(1), saved), cpuSlugs.slice(1));
  assert.deepEqual(readComparison("{oops"), []);
});

test("builder replacement and removal preserve every other slot", () => {
  assert.equal(slots.length, 8);
  assert.equal(slots[0].category, "cpu");
  const parts = { cpu: "ridge-r5-7600", motherboards: "junction-b650m", ram: "stride-ddr5-32" };
  assert.equal(byRule(parts, "cpu-socket"), "compatible");
  assert.equal(byRule(parts, "memory"), "compatible");
  assert.deepEqual(setPart(parts, "cpu", "ridge-r5-7600"), parts);
  assert.equal(setPart(parts, "cpu", "raster-rx-7600"), parts);
  const changed = setPart(parts, "cpu", "coreline-i5-14400");
  assert.equal(byRule(changed, "cpu-socket"), "incompatible");
  assert.equal(changed.motherboards, parts.motherboards);
  assert.equal(changed.ram, parts.ram);
  assert.equal(byRule(setPart(changed, "cpu"), "cpu-socket"), "insufficient");
  assert.equal(byRule(setPart(parts, "ram", "stride-ddr4-16"), "memory"), "incompatible");
});

test("builder checks actual case clearances, cooler mounts and storage support", () => {
  const parts = { cpu: "coreline-i5-14400", motherboards: "junction-b760", "pc-cases": "frame-compact-mini",
    cooling: "loop-flow-240", gpu: "vector-arc-a580", storage: "trace-nvme-1tb" };
  for (const rule of ["board-case", "gpu-clearance", "cooler-socket", "cooler-case"]) assert.equal(byRule(parts, rule), "incompatible");
  assert.equal(byRule(parts, "storage-interface"), "insufficient");
  assert.equal(byRule({ ...parts, motherboards: "junction-b650m" }, "storage-interface"), "compatible");
  assert.equal(byRule({ ...parts, cooling: "fin-tower-120" }, "cooler-case"), "incompatible");
});

test("builder uses eligible available prices and explicit power estimates", () => {
  assert.equal(availablePrice("raster-rx-7600"), 32500);
  assert.equal(availablePrice("wattline-850"), null);
  assert.deepEqual(estimateBuild({cpu:"ridge-r5-7600", gpu:"raster-rx-7600", psu:"wattline-850"}), {total:50000, omitted:["psu"], watts:305, knownWatts:305});
  assert.equal(byRule({ cpu:"coreline-i7-14700", gpu:"vector-aura-5060", psu:"wattline-650" }, "power"), "warning");
  assert.equal(byRule({ psu:"wattline-650" }, "power"), "insufficient");
});

test("saved builds support CRUD, preserve stale slots and reject corrupted data", () => {
  const original = { id:"one", name:"Test", parts:{cpu:"stale-product"} };
  const renamed = { ...original, name:"Renamed" };
  const duplicated = { ...renamed, id:"two", name:"Renamed (copy)" };
  let records = putBuild([], original);
  records = putBuild(records, renamed);
  records = putBuild(records, duplicated);
  const envelope = JSON.stringify({version:1, builds:records});
  assert.deepEqual(parseBuilds(envelope), [renamed, duplicated]);
  assert.deepEqual(removeBuild(records, original.id), [duplicated]);
  assert.deepEqual(parseBuilds(null), []);
  for (const bad of ["{", "[]", '{"version":2,"builds":[]}', '{"version":1,"builds":[{"id":"1","name":"x","parts":{"cpu":1}}]}']) assert.throws(() => parseBuilds(bad));
});

test("SATA motherboard support does not assert case drive-bay fit", () => {
  const check = evaluateBuild({ motherboards: "junction-b650m", storage: "archive-sata-4tb" })
    .find(({ id }) => id === "storage-interface");
  assert.equal(check.severity, "compatible");
  assert.match(check.reason, /drive-bay fit still needs checking/i);
});

test("save identifiers use random bytes without requiring randomUUID", () => {
  const first = createBuildId();
  assert.match(first, /^[a-f0-9]{32}$/);
  assert.notEqual(first, createBuildId());
});
