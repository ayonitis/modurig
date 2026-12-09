"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { categories, products, type Product } from "@/lib/discovery";
import { availabilityLabels, formatBdt, lowestListedPrice, offersForProduct, rankOffers } from "@/lib/offers";
import { comparisonInput, comparisonRows, normalizeComparison, readComparison } from "@/lib/comparison";
import "./comparison-workspace.css";

const storageKey = "modurig:comparison";
const changeEvent = "modurig:comparison-change";
const queryOverride = "modurigComparisonEdit";
const emptySnapshot = "[]";

function snapshot() {
  let saved: string[] = [];
  try { saved = readComparison(sessionStorage.getItem(storageKey)); } catch {}
  const query = new URLSearchParams(window.location.search).getAll("product");
  return JSON.stringify(history.state?.[queryOverride] ? query : comparisonInput(query, saved));
}

function subscribe(callback: () => void) {
  window.addEventListener(changeEvent, callback);
  window.addEventListener("popstate", callback);
  return () => {
    window.removeEventListener(changeEvent, callback);
    window.removeEventListener("popstate", callback);
  };
}

function PriceSummary({ product }: { product: Product }) {
  const offers = offersForProduct(product.slug);
  const lowest = lowestListedPrice(offers);
  return <div className="comparison-price">
    <strong>{lowest ? formatBdt(lowest.price) : "Price unavailable"}</strong>
    <small>Lowest listed demo price</small>
    {lowest && <ul>{lowest.offers.map(({ retailer, availability }) => <li key={retailer.slug}>{retailer.name} · {availabilityLabels[availability]}</li>)}</ul>}
    {offers.length > 0 && <details>
      <summary>{offers.length} demo {offers.length === 1 ? "offer" : "offers"}</summary>
      <ul>{rankOffers(offers).map((offer) => <li key={offer.retailerSlug}>
        <a className="text-link" href={`/retailers/${offer.retailerSlug}/`}>{offer.retailer.name}</a>
        {offer.retailer.sponsored && <span className="state-chip state-chip--sponsor">Sponsored</span>}
        <small>{offer.priceBDT === null ? "Price not listed" : formatBdt(offer.priceBDT)} · {availabilityLabels[offer.availability]}</small>
      </li>)}</ul>
    </details>}
  </div>;
}

export function ComparisonWorkspace() {
  const serialized = useSyncExternalStore(subscribe, snapshot, () => emptySnapshot);
  const { selection, issues, ready } = normalizeComparison(readComparison(serialized));
  const category = selection[0]?.category;
  const categoryName = categories.find((item) => item.slug === category)?.label;
  const [candidate, setCandidate] = useState("");
  const [notice, setNotice] = useState("");
  const selector = useRef<HTMLSelectElement>(null);
  const options = products.filter((product) => (!category || category === product.category) && !selection.some((item) => item.slug === product.slug));
  const selectedCandidate = options.some(({ slug }) => slug === candidate) ? candidate : "";
  const saved = JSON.stringify(selection.map(({ slug }) => slug));

  useEffect(() => {
    if (serialized !== snapshot()) return;
    try { sessionStorage.setItem(storageKey, saved); } catch {}
  }, [saved, serialized]);

  function update(slugs: string[]) {
    if (!history.state?.[queryOverride]) {
      const prior = new URL(location.href);
      prior.searchParams.delete("product");
      for (const slug of readComparison(serialized)) prior.searchParams.append("product", slug);
      history.replaceState({ ...history.state, [queryOverride]: true }, "", prior);
    }
    const url = new URL(location.href);
    url.searchParams.delete("product");
    for (const slug of slugs) url.searchParams.append("product", slug);
    history.pushState({ ...history.state, [queryOverride]: true }, "", url);
    window.dispatchEvent(new Event(changeEvent));
  }

  function add() {
    if (!selectedCandidate || selection.length >= 4) return;
    update([...selection.map(({ slug }) => slug), selectedCandidate]);
    setCandidate("");
    setNotice("Product added.");
  }

  function remove(slug: string) {
    update(selection.filter((product) => product.slug !== slug).map((product) => product.slug));
    setNotice("Product removed.");
    requestAnimationFrame(() => selector.current?.focus());
  }

  const rows = ready ? comparisonRows(selection) : [];

  return <section className="comparison-workspace" aria-label="Product comparison">
    <form className="comparison-picker" onSubmit={(event) => { event.preventDefault(); add(); }}>
      <label><span>{categoryName ? `Add a ${categoryName} product` : "Choose a product"}</span>
        <select ref={selector} value={selectedCandidate} onChange={(event) => setCandidate(event.target.value)}>
          <option value="">{options.length ? "Select a demo component" : "No more products in this category"}</option>
          {categories.filter((item) => !category || category === item.slug).map((item) => {
            const items = options.filter((product) => product.category === item.slug);
            return items.length > 0 && <optgroup key={item.slug} label={item.label}>{items.map((product) => <option key={product.slug} value={product.slug}>{product.name}</option>)}</optgroup>;
          })}
        </select>
      </label>
      <button className="button button-primary" disabled={!selectedCandidate || selection.length === 4}>Add product</button>
      {selection.length > 0 && <button className="button button-secondary" type="button" onClick={() => { update([]); setNotice("Comparison cleared."); selector.current?.focus(); }}>Clear comparison</button>}
    </form>
    <p className="metadata" role="status">{selection.length} of 4 products selected. {notice || issues.join(" ")}</p>
    {!ready && <div className="comparison-empty">
      <p>{selection.length ? "Add one more product from this category to compare specifications." : "Select two to four products from the same category."}</p>
      {selection.map((product) => <div key={product.slug} className="comparison-partial">
        <a className="text-link" href={`/products/${product.slug}/`}>{product.name}</a>
        <button className="button button-secondary" onClick={() => remove(product.slug)}>Remove {product.name}</button>
      </div>)}
      <a className="text-link" href={category ? `/components/${category}/` : "/components/"}>Browse components</a>
    </div>}
    {ready && <>
      <p className="metadata" id="comparison-hint">Scroll sideways if needed. Rows labelled Different have unequal listed specifications.</p>
      <div className="comparison-scroll" tabIndex={0} role="region" aria-label="Side-by-side specifications" aria-describedby="comparison-hint">
        <table className="comparison-table">
          <thead><tr><th scope="col">Specification</th>{selection.map((product) => <th scope="col" key={product.slug}>
            <a href={`/products/${product.slug}/`} className="comparison-product">
              <Image src={product.images[0].src} alt="" width={110} height={80} />
              <span>{product.name}</span>
            </a>
            <button className="button button-secondary" aria-label={`Remove ${product.name}`} onClick={() => remove(product.slug)}>Remove</button>
          </th>)}</tr></thead>
          <tbody>
            <tr><th scope="row">Retailer prices</th>{selection.map((product) => <td key={product.slug}><PriceSummary product={product} /></td>)}</tr>
            {rows.map((row) => <tr key={row.key} className={row.differs ? "comparison-difference" : undefined}>
              <th scope="row">{row.label}{row.differs && <small>Different</small>}</th>
              {row.values.map((value, index) => <td key={selection[index].slug}>{value ?? "Not listed"}</td>)}
            </tr>)}
          </tbody>
        </table>
      </div>
    </>}
  </section>;
}
