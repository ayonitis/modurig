"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ProductCard } from "@/components/product-card";
import {
  categoryFilters,
  filterCatalogue,
  getCatalogueOptions,
  readCatalogueState,
  writeCatalogueState,
  type CatalogueState,
} from "@/lib/catalogue";
import { products, purposes, type Category } from "@/lib/discovery";
import { formatBdt } from "@/lib/offers";
import "./catalogue.css";

const PAGE_SIZE = 9;
const availabilityOptions = [
  { value: "available", label: "Available" },
  { value: "unavailable", label: "Unavailable" },
  { value: "unknown", label: "Unknown" },
];
const sortOptions = [
  { value: "recommended", label: "Recommended" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
  { value: "offers", label: "Most offers" },
  { value: "newest", label: "Newest" },
];

type FilterChanges = Partial<CatalogueState>;
type CatalogueOptions = ReturnType<typeof getCatalogueOptions>;
type SpecFilter = { key: string; label: string };
type Option = { value: string; label: string };

function textOptions(values: string[]): Option[] {
  return values.map((value) => ({ value, label: value }));
}

function clearFilters(state: CatalogueState): CatalogueState {
  return { ...state, brand: "", retailer: "", availability: "", min: "", max: "", specs: {}, page: 1 };
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="catalogue__field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">Any</option>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}

function CommonFilters({
  state,
  options,
  onChange,
  priceControl,
}: {
  state: CatalogueState;
  options: CatalogueOptions;
  onChange: (changes: FilterChanges) => void;
  priceControl: ReactNode;
}) {
  return (
    <>
      <FilterSelect label="Brand" value={state.brand} options={textOptions(options.brands)} onChange={(brand) => onChange({ brand })} />
      {priceControl}
      <FilterSelect label="Availability" value={state.availability} options={availabilityOptions} onChange={(availability) => onChange({ availability })} />
      <FilterSelect
        label="Retailer"
        value={state.retailer}
        options={options.retailers.map(({ slug, name }) => ({ value: slug, label: name }))}
        onChange={(retailer) => onChange({ retailer })}
      />
    </>
  );
}

function SpecFilters({
  filters,
  options,
  state,
  onChange,
}: {
  filters: readonly SpecFilter[];
  options: CatalogueOptions;
  state: CatalogueState;
  onChange: (changes: FilterChanges) => void;
}) {
  return filters.map(({ key, label }) => (
    <FilterSelect
      key={key}
      label={label}
      value={state.specs[key] ?? ""}
      options={textOptions(options.specs[key] ?? [])}
      onChange={(value) => onChange({ specs: { ...state.specs, [key]: value } })}
    />
  ));
}

function PriceFields({ min, max }: { min: string; max: string }) {
  return (
    <div className="catalogue__price-fields">
      <label className="catalogue__field">
        <span>Minimum (৳)</span>
        <input name="min" type="number" min="0" max="999999999" step="1" inputMode="numeric" defaultValue={min} />
      </label>
      <label className="catalogue__field">
        <span>Maximum (৳)</span>
        <input name="max" type="number" min="0" max="999999999" step="1" inputMode="numeric" defaultValue={max} />
      </label>
    </div>
  );
}

function readPriceRange(form: HTMLFormElement) {
  const data = new FormData(form);
  const minimum = data.get("min");
  const maximum = data.get("max");
  const min = minimum ? String(Number(minimum)) : "";
  const max = maximum ? String(Number(maximum)) : "";
  if (min && max && Number(min) > Number(max)) return null;
  return { min, max };
}

function PricePopover({ state, onChange }: { state: CatalogueState; onChange: (changes: FilterChanges) => void }) {
  const disclosure = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const [error, setError] = useState(false);

  const priceForm = useRef<HTMLFormElement>(null);

  function close() {
    priceForm.current?.reset();
    if (disclosure.current) disclosure.current.open = false;
    trigger.current?.focus();
  }

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const range = readPriceRange(event.currentTarget);
    if (!range) {
      setError(true);
      return;
    }
    setError(false);
    onChange(range);
    close();
  }

  return (
    <details
      className="catalogue__price-popover"
      ref={disclosure}
      onToggle={(event) => {
        if (!event.currentTarget.open) {
          setError(false);
          priceForm.current?.reset();
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && disclosure.current?.open) {
          event.preventDefault();
          close();
        }
      }}
    >
      <summary ref={trigger}>Price</summary>
      <form className="catalogue__popover-content" ref={priceForm} onSubmit={apply}>
        <PriceFields key={`${state.min}-${state.max}`} min={state.min} max={state.max} />
        {error && <p className="catalogue__error" role="alert">Minimum price must be no more than maximum price.</p>}
        <button type="submit" className="button button-primary">Apply price</button>
      </form>
    </details>
  );
}

function FilterDrawer({
  state,
  options,
  filters,
  activeCount,
  onApply,
}: {
  state: CatalogueState;
  options: CatalogueOptions;
  filters: readonly SpecFilter[];
  activeCount: number;
  onApply: (changes: FilterChanges) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const drawerTitle = useRef<HTMLHeadingElement>(null);
  const [priceRevision, setPriceRevision] = useState(0);
  const [draft, setDraft] = useState(state);
  const [error, setError] = useState(false);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    function closeOnDesktop() {
      if (desktop.matches && dialog.current?.open) {
        dialog.current.close();
        document.getElementById("results-title")?.focus({ preventScroll: true });
      }
    }
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  function show() {
    setDraft(state);
    setError(false);
    setPriceRevision((revision) => revision + 1);
    dialog.current?.showModal();
    drawerTitle.current?.focus();
  }

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const range = readPriceRange(event.currentTarget);
    if (!range) {
      setError(true);
      return;
    }
    onApply({
      brand: draft.brand,
      retailer: draft.retailer,
      availability: draft.availability,
      specs: draft.specs,
      ...range,
    });
    dialog.current?.close();
  }

  function updateDraft(changes: FilterChanges) {
    setDraft((current) => ({ ...current, ...changes }));
  }

  function reset() {
    setDraft(clearFilters);
    setPriceRevision((revision) => revision + 1);
    setError(false);
  }

  return (
    <>
      <button className="button button-secondary catalogue__filter-trigger" ref={trigger} type="button" aria-haspopup="dialog" onClick={show}>
        <SlidersHorizontal size={16} aria-hidden="true" />
        Filters{activeCount > 0 && ` (${activeCount})`}
      </button>
      <dialog
        className="catalogue__drawer"
        ref={dialog}
        aria-labelledby="catalogue-drawer-title"
        onClose={() => {
          if (trigger.current?.offsetWidth) trigger.current.focus();
        }}
      >
        <form className="catalogue__drawer-layout" onSubmit={apply}>
          <div className="catalogue__drawer-header">
            <h2 id="catalogue-drawer-title" ref={drawerTitle} tabIndex={-1}>Filters</h2>
            <button type="button" className="catalogue__icon-button" aria-label="Close filters" onClick={() => dialog.current?.close()}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <div className="catalogue__drawer-body">
            <CommonFilters
              state={draft}
              options={options}
              onChange={updateDraft}
              priceControl={<PriceFields key={priceRevision} min={draft.min} max={draft.max} />}
            />
            {filters.length > 0 && (
              <details className="catalogue__drawer-extra">
                <summary>More filters</summary>
                <div className="catalogue__drawer-specs">
                  <SpecFilters filters={filters} options={options} state={draft} onChange={updateDraft} />
                </div>
              </details>
            )}
            {error && <p className="catalogue__error" role="alert">Minimum price must be no more than maximum price.</p>}
          </div>
          <div className="catalogue__drawer-footer">
            <button type="button" className="button button-secondary" onClick={reset}>Reset filters</button>
            <button type="submit" className="button button-primary">Apply filters</button>
          </div>
        </form>
      </dialog>
    </>
  );
}

export function CatalogPreview({ category }: { category?: Category }) {
  const params = useSearchParams();

  const specs = category ? categoryFilters[category] : [];
  const options = getCatalogueOptions(category);

  function readPageState(search: URLSearchParams): CatalogueState {
    const state = readCatalogueState(search);
    return {
      ...state,
      brand: options.brands.includes(state.brand) ? state.brand : "",
      retailer: options.retailers.some(({ slug }) => slug === state.retailer) ? state.retailer : "",
      specs: Object.fromEntries(specs.flatMap(({ key }) => {
        const value = state.specs[key];
        return options.specs[key]?.includes(value) ? [[key, value]] : [];
      })),
    };
  }

  const state = readPageState(new URLSearchParams(params.toString()));
  const categoryProducts = category ? products.filter((product) => product.category === category) : products;
  const matches = filterCatalogue(categoryProducts, state);
  const pageCount = Math.ceil(matches.length / PAGE_SIZE);
  const page = Math.max(1, Math.min(state.page, pageCount));
  const pageItems = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const resultsHeading = useRef<HTMLHeadingElement>(null);

  function update(changes: FilterChanges) {
    const current = readPageState(new URLSearchParams(window.location.search));
    const next = writeCatalogueState({ ...current, page: 1, ...changes }).toString();
    if (next === window.location.search.slice(1)) return;
    window.history.pushState(null, "", `${window.location.pathname}${next ? `?${next}` : ""}`);
  }

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get("query");
    update({ query: typeof query === "string" ? query.trim().slice(0, 200) : "" });
    resultsHeading.current?.focus({ preventScroll: true });
  }

  function reset() {
    update({ ...clearFilters(state), query: "", purpose: "", sort: "recommended" });
    resultsHeading.current?.focus({ preventScroll: true });
  }

  function goToPage(nextPage: number) {
    update({ page: nextPage });
    resultsHeading.current?.scrollIntoView({ block: "start" });
    resultsHeading.current?.focus({ preventScroll: true });
  }

  function specChip(key: string, label: string) {
    return { label, changes: { specs: { ...state.specs, [key]: "" } } };
  }

  const appliedFilters = [
    ...(state.brand ? [{ label: `Brand: ${state.brand}`, changes: { brand: "" } }] : []),
    ...(state.availability ? [{ label: availabilityOptions.find(({ value }) => value === state.availability)?.label ?? state.availability, changes: { availability: "" } }] : []),
    ...(state.retailer ? [{ label: options.retailers.find(({ slug }) => slug === state.retailer)?.name ?? state.retailer, changes: { retailer: "" } }] : []),
    ...(state.min || state.max ? [{
      label: state.min && state.max
        ? `${formatBdt(Number(state.min))}–${formatBdt(Number(state.max))}`
        : state.min ? `From ${formatBdt(Number(state.min))}` : `Up to ${formatBdt(Number(state.max))}`,
      changes: { min: "", max: "" },
    }] : []),
    ...specs.flatMap(({ key, label }) => state.specs[key] ? [specChip(key, `${label}: ${state.specs[key]}`)] : []),
  ];
  const chips = [
    ...(state.query ? [{ label: `Search: ${state.query}`, changes: { query: "" } }] : []),
    ...(state.purpose ? [{ label: purposes.find(({ slug }) => slug === state.purpose)?.label ?? state.purpose, changes: { purpose: "" } }] : []),
    ...appliedFilters,
  ];

  return (
    <section className="catalog-results catalogue" aria-labelledby="results-title">
      <div className="catalogue__toolbar">
        <form className="catalogue__search" role="search" aria-label="Catalogue" onSubmit={search}>
          <label className="catalogue__field">
            <span>Search catalogue</span>
            <input name="query" key={state.query} type="search" maxLength={200} defaultValue={state.query} placeholder="Name or specification" />
          </label>
          <button type="submit" className="button button-primary">Search</button>
        </form>
        <div className="catalogue__sort-controls">
          <FilterDrawer state={state} options={options} filters={specs} activeCount={appliedFilters.length} onApply={update} />
          <label className="catalogue__field">
            <span>Sort by</span>
            <select value={state.sort} onChange={(event) => update({ sort: event.target.value })}>
              {sortOptions.map(({ value, label }) => <option value={value} key={value}>{label}</option>)}
            </select>
          </label>
        </div>
      </div>
      <div className="catalogue__desktop">
        <div className="catalogue__desktop-filters">
          <CommonFilters state={state} options={options} onChange={update} priceControl={<PricePopover state={state} onChange={update} />} />
        </div>
        {specs.length > 0 && (
          <details className="catalogue__advanced">
            <summary>More filters</summary>
            <div className="catalogue__advanced-fields">
              <SpecFilters filters={specs} options={options} state={state} onChange={update} />
            </div>
          </details>
        )}
      </div>

      {chips.length > 0 && (
        <div className="catalogue__active">
          <ul aria-label="Active filters">
            {chips.map(({ label, changes }) => (
              <li key={Object.keys(changes)[0] === "specs" ? label : Object.keys(changes)[0]}>
                <button
                  type="button"
                  className="catalogue__chip"
                  aria-label={`Remove filter: ${label}`}
                  onClick={() => {
                    update(changes);
                    resultsHeading.current?.focus({ preventScroll: true });
                  }}
                >
                  {label}<X size={14} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <button className="text-link" type="button" onClick={reset}>Clear all filters</button>
        </div>
      )}

      <h2 id="results-title" ref={resultsHeading} tabIndex={-1}>Results</h2>
      <p className="catalogue__status" role="status">
        {matches.length > 0
          ? `Showing ${(page - 1) * PAGE_SIZE + 1}–${(page - 1) * PAGE_SIZE + pageItems.length} of ${matches.length} demo components`
          : "0 demo components"}
      </p>
      {pageItems.length > 0 && (state.retailer || state.availability || state.min || state.max) && (
        <p className="metadata catalogue__offer-note">Filters match individual offers. Prices and offer counts shown on each card include all demo retailers.</p>
      )}
      {pageItems.length > 0 ? (
        <ul className="product-grid">{pageItems.map((product) => <ProductCard key={product.slug} product={product} catalogue />)}</ul>
      ) : (
        <div className="catalogue__empty">
          <p>No demo components match your search and filters.</p>
          <button type="button" className="button button-secondary" onClick={reset}>Reset search and filters</button>
        </div>
      )}

      {pageCount > 1 && (
        <nav className="catalogue__pagination" aria-label="Catalogue pagination">
          <button type="button" className="button button-secondary" disabled={page === 1} onClick={() => goToPage(page - 1)}>Previous</button>
          <span aria-current="page">Page {page} of {pageCount}</span>
          <button type="button" className="button button-secondary" disabled={page === pageCount} onClick={() => goToPage(page + 1)}>Next</button>
        </nav>
      )}
    </section>
  );
}
