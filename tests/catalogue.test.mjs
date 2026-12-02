import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { categories, products, retailers } from "../src/lib/discovery.ts";
import { categoryFilters, filterCatalogue, getCatalogueOptions, readCatalogueState, writeCatalogueState } from "../src/lib/catalogue.ts";
import { formatBdt, lowestListedPrice, offers, offersForProduct, rankOffers } from "../src/lib/offers.ts";

function filter(query, items = products) {
  return filterCatalogue(items, readCatalogueState(new URLSearchParams(query)));
}

test("catalogue fixtures have unique identities, valid references and local images", () => {
  for (const list of [categories, products, retailers]) {
    assert.equal(new Set(list.map(({ slug }) => slug)).size, list.length);
  }
  assert.equal(categories.length, 8);
  assert.equal(new Set(offers.map((row) => row.productSlug + "/" + row.retailerSlug)).size, offers.length);
  for (const product of products) {
    assert.ok(categories.some(({ slug }) => slug === product.category));
    assert.ok(product.images.length > 0 && product.images.every(({ src }) => existsSync(new URL(".." + "/public" + src, import.meta.url))));
  }
  for (const row of offers) {
    assert.ok(products.some(({ slug }) => slug === row.productSlug));
    assert.ok(retailers.some(({ slug }) => slug === row.retailerSlug));
    assert.ok(row.priceBDT === null || Number.isSafeInteger(row.priceBDT) && row.priceBDT > 0);
    assert.ok(/(?:Z|[+-]\d\d:\d\d)$/.test(row.observedAt) && Number.isFinite(Date.parse(row.observedAt)));
    assert.equal(row.source, "Curated demo fixture");
  }
  assert.equal(formatBdt(17500), "৳17,500");
});

test("search, purpose and brand operate together and identify empty results", () => {
  assert.deepEqual(filter({ query: "  r5 AM5  ", brand: "Ridge" }).map(({ slug }) => slug), ["ridge-r5-7600"]);
  assert.deepEqual(filter({ query: "trace nvme", purpose: "everyday" }).map(({ slug }) => slug), ["trace-nvme-1tb"]);
  assert.equal(filter({ query: "no sample uses this name" }).length, 0);
});

test("each advanced filter value affects its category", () => {
  for (const { slug } of categories) {
    const items = products.filter((product) => product.category === slug);
    assert.ok(items.length >= 2, slug);
    const { specs } = getCatalogueOptions(slug);
    for (const { key } of categoryFilters[slug]) {
      assert.ok(specs[key].length > 0, key);
      assert.equal(filter({ ["spec." + key]: "not-a-fixture-value" }, items).length, 0, key);
      for (const value of specs[key]) {
        const matches = filter({ ["spec." + key]: value }, items);
        assert.ok(matches.length > 0, key + ": " + value);

      }
    }
  }
});

test("retailer, availability and BDT range must match the same offer", () => {
  assert.equal(filter({ brand: "Ridge", retailer: "circuit-shelf", availability: "available", max: "17500" }).length, 0);
  assert.deepEqual(filter({ brand: "Ridge", retailer: "circuit-shelf", availability: "unavailable", min: "17500", max: "17500", "spec.socket": "AM5" }).map(({ slug }) => slug), ["ridge-r5-7600"]);
  assert.equal(filter({ retailer: "benchline-hardware", availability: "unknown", max: "999999999", query: "raster" }).length, 0);
});

test("sort order is deterministic and records without listed prices are last in both directions", () => {
  assert.equal(filter({ sort: "recommended" })[0].slug, "ridge-r5-7600");
  assert.equal(filter({ sort: "offers" })[0].slug, "ridge-r5-7600");
  assert.equal(filter({ sort: "newest" })[0].slug, "vector-aura-5060");
  for (const sort of ["price-low", "price-high"]) {
    const ranked = filter({ sort });
    const prices = ranked.map(({ slug }) => lowestListedPrice(offersForProduct(slug))?.price);
    assert.equal(prices.at(-1), undefined);
    assert.ok(prices.slice(0, -1).every((price, i) => i === 0 || (sort === "price-low" ? price >= prices[i - 1] : price <= prices[i - 1])));
  }
});

test("catalogue URL state preserves filters and drops invalid values", () => {
  const params = new URLSearchParams("query=nvme&purpose=creative&brand=Trace&retailer=rig-corner&availability=available&min=100&max=9000&spec.interface=PCIe%204.0&sort=newest&page=2");
  const state = readCatalogueState(params);
  assert.equal(state.specs.interface, "PCIe 4.0");
  assert.deepEqual(readCatalogueState(writeCatalogueState(state)), state);
  const invalid = readCatalogueState(new URLSearchParams("brand=unknown&retailer=missing&min=100&max=10&page=-1&sort=bad&spec.__proto__=bad"));
  assert.equal(invalid.brand, "");
  assert.equal(invalid.retailer, "");
  assert.equal(invalid.min, "");
  assert.equal(invalid.max, "");
  assert.equal(invalid.page, 1);
  assert.equal(invalid.sort, "recommended");
  assert.deepEqual(invalid.specs, {});
});

test("sponsorship, missing price and unavailable ties are independent of lowest price", () => {
  const cpu = offersForProduct("ridge-r5-7600");
  assert.deepEqual(rankOffers(cpu).map(({ retailerSlug }) => retailerSlug), ["benchline-hardware", "bracket-components", "circuit-shelf", "rig-corner"]);
  assert.equal(lowestListedPrice(cpu)?.price, 17500);
  assert.deepEqual(lowestListedPrice(cpu)?.offers.map(({ availability }) => availability), ["unavailable", "available"]);

  const gpu = offersForProduct("raster-rx-7600");
  assert.deepEqual(rankOffers(gpu).map(({ priceBDT }) => priceBDT), [32500, null, 31700]);
  assert.equal(lowestListedPrice(gpu)?.price, 31700);
  assert.equal(lowestListedPrice(gpu)?.offers[0].availability, "unavailable");
  assert.equal(lowestListedPrice(gpu.filter(({ priceBDT }) => priceBDT === null)), undefined);
  assert.equal(lowestListedPrice(offersForProduct("wattline-850")), undefined);
});
