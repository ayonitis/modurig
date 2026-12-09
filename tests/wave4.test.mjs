import assert from "node:assert/strict";
import test from "node:test";
import { parseFavourites, toggleFavourite, writeFavourites, resetFavourites, FAVOURITES_KEY } from "../src/lib/favourites.ts";
import { offers, rankOffers, offersForProduct, lowestListedPrice } from "../src/lib/offers.ts";
import { retailers, products } from "../src/lib/discovery.ts";

test("favourites toggle and deduplicate while retaining stale identities for removal", () => {
  assert.deepEqual(toggleFavourite([], "ridge-r5-7600"), ["ridge-r5-7600"]);
  assert.deepEqual(toggleFavourite(["ridge-r5-7600"], "ridge-r5-7600"), []);
  assert.deepEqual(parseFavourites('{"version":1,"slugs":["obsolete","obsolete"]}'), ["obsolete"]);
  assert.throws(() => parseFavourites('{"version":1,"slugs":[3]}'));
  assert.throws(() => parseFavourites('{"version":2,"slugs":[]}'));
});

test("favourite writes read latest storage and reset only the favourites key", () => {
  const values = new Map([["modurig:saved-builds", "preserve"], [FAVOURITES_KEY, "{broken"]]);
  const originalWindow = globalThis.window;
  const originalStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  globalThis.window = new EventTarget();
  Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{
    getItem:key => values.get(key) ?? null, setItem:(key,value) => values.set(key,value), removeItem:key => values.delete(key),
  }});
  try {
    assert.throws(() => writeFavourites(() => ["new"]));
    assert.equal(values.get(FAVOURITES_KEY), "{broken");
    resetFavourites();
    assert.equal(values.get("modurig:saved-builds"), "preserve");
    writeFavourites(current => toggleFavourite(current,"a"));
    writeFavourites(current => toggleFavourite(current,"b"));
    assert.deepEqual(parseFavourites(values.get(FAVOURITES_KEY)), ["a","b"]);
    writeFavourites(() => []);
    assert.deepEqual(parseFavourites(values.get(FAVOURITES_KEY)), []);
  } finally {
    globalThis.window = originalWindow;
    if (originalStorage) Object.defineProperty(globalThis,"localStorage",originalStorage);
    else delete globalThis.localStorage;
  }
});

test("retailer listings associate canonical products and per-product prices keep unavailable offers", () => {
  for (const retailer of retailers) {
    const listed = offers.filter(offer => offer.retailerSlug === retailer.slug);
    assert.ok(listed.length);
    assert.ok(listed.every(offer => products.some(product => product.slug === offer.productSlug)));
  }
  const gpu = offersForProduct("raster-rx-7600");
  assert.equal(rankOffers(gpu)[0].retailer.sponsored, true);
  assert.equal(lowestListedPrice(gpu).offers[0].availability, "unavailable");
});
