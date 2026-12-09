"use client";

import Image from "next/image";
import { Plus, Search, X } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import {
  availablePrice,
  estimateBuild,
  evaluateBuild,
  resolvePart,
  setPart,
  slots,
  type BuildParts,
} from "@/lib/builder";
import { createBuildId, parseBuilds, putBuild, removeBuild, STORAGE_KEY, type SavedBuild } from "@/lib/build-storage";
import { keyFacts } from "@/lib/catalogue";
import { products, type Category, type Product } from "@/lib/discovery";
import { availabilityLabels, formatBdt, lowestListedPrice, offersForProduct, rankOffers } from "@/lib/offers";
import "./builder-workspace.css";

const severityLabels = {
  compatible: "Compatible",
  warning: "Warning",
  incompatible: "Incompatible",
  insufficient: "Insufficient information",
};
const severityOrder = { incompatible: 0, warning: 1, insufficient: 2, compatible: 3 };

const savedBuildsChange = "modurig:saved-builds-change";
const slotNames = new Map<Category, string>(slots.map(({ category, label }) => [category, label]));

type BuildAction =
  | { type: "save" | "start" | "reset-storage" }
  | { type: "rename" | "duplicate" | "delete" | "load"; build: SavedBuild };

function storedSnapshot() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return undefined;
  }
}

function subscribeToBuilds(callback: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key === STORAGE_KEY) callback();
  }

  window.addEventListener("storage", onStorage);
  window.addEventListener(savedBuildsChange, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(savedBuildsChange, callback);
  };
}

function sameParts(first: BuildParts, second: BuildParts) {
  return slots.every(({ category }) => first[category] === second[category]);
}

function BuilderDialog({
  id,
  title,
  onClose,
  children,
}: {
  id: string;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!dialog.current || dialog.current.open) return;
    dialog.current.showModal();
    dialog.current.querySelector<HTMLElement>("[data-builder-autofocus]")?.focus();
  }, []);

  function close() {
    dialog.current?.close();
  }

  return (
    <dialog ref={dialog} className="builder-dialog" aria-labelledby={id} onClose={onClose}>
      <div className="builder-dialog__heading">
        <h2 id={id}>{title}</h2>
        <button type="button" className="builder-icon-button" aria-label="Close dialog" onClick={close}>
          <X aria-hidden="true" size={20} />
        </button>
      </div>
      <div className="builder-dialog__body">{children}</div>
    </dialog>
  );
}

function PartPicker({
  category,
  selected,
  onChange,
  onClose,
}: {
  category: Category;
  selected?: string;
  onChange: (product: Product) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const options = products.filter((product) =>
    product.category === category &&
    `${product.name} ${keyFacts(product).join(" ")}`.toLowerCase().includes(search),
  );

  return (
    <BuilderDialog id="builder-picker-heading" title={`Choose ${slotNames.get(category)}`} onClose={onClose}>
      <label className="builder-field">
        <span>Search components</span>
        <span className="builder-field__search">
          <Search aria-hidden="true" size={16} />
          <input type="search" data-builder-autofocus value={query} onChange={(event) => setQuery(event.target.value)} />
        </span>
      </label>
      {options.length === 0 ? (
        <p role="status">No demo components match this search.</p>
      ) : (
        <ul className="builder-picker-options">
          {options.map((product) => {
            const image = product.images[0];
            const price = availablePrice(product.slug);
            const isSelected = product.slug === selected;

            return (
              <li key={product.slug}>
                <Image className="builder-thumbnail" src={image.src} alt="" width={72} height={64} />
                <div>
                  <strong>{product.name}</strong>
                  <p>{keyFacts(product).join(" · ")}</p>
                  <p>{price === null ? "No available priced offer" : `${formatBdt(price)} · Available demo offer`}</p>
                </div>
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={isSelected}
                  aria-label={isSelected ? `${product.name} selected` : `Select ${product.name}`}
                  onClick={(event) => {
                    event.currentTarget.closest("dialog")?.close();
                    onChange(product);
                  }}
                >
                  {isSelected ? "Selected" : "Select"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </BuilderDialog>
  );
}

function PartOffers({ slug }: { slug: string }) {
  const offers = offersForProduct(slug);
  const lowest = lowestListedPrice(offers);

  if (offers.length === 0) return <p className="builder-meta">No demo offers listed.</p>;

  return (
    <details className="builder-offers">
      <summary>Retailer offers ({offers.length})</summary>
      {lowest ? (
        <p>
          Lowest listed demo price <strong>{formatBdt(lowest.price)}</strong>
          {" · "}{lowest.offers.map((offer) => `${offer.retailer.name} (${availabilityLabels[offer.availability]})`).join(", ")}
        </p>
      ) : <p>No numeric price is listed.</p>}
      <ul>
        {rankOffers(offers).map((offer) => (
          <li key={offer.retailerSlug}>
            <a href={`/retailers/${offer.retailerSlug}/`}>{offer.retailer.name}</a>
            {offer.retailer.sponsored && <span className="builder-sponsored">Sponsored</span>}
            <span>{offer.priceBDT === null ? "Price unavailable" : formatBdt(offer.priceBDT)}</span>
            <span>{availabilityLabels[offer.availability]}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}

function BuildActionDialog({
  action,
  currentName,
  onClose,
  onSubmit,
}: {
  action: BuildAction;
  currentName: string;
  onClose: () => void;
  onSubmit: (name: string) => void;
}) {
  const [error, setError] = useState("");
  const initialName = action.type === "rename"
    ? action.build.name
    : action.type === "duplicate" ? `${action.build.name.slice(0, 74)} copy` : currentName;
  const needsName = action.type === "save" || action.type === "rename" || action.type === "duplicate";
  const copy = {
    save: { title: "Save build", body: "Keep this configuration in this browser.", button: "Save build" },
    rename: { title: "Rename build", body: "Change how this build appears in your saved list.", button: "Rename build" },
    duplicate: { title: "Duplicate build", body: "Save a copy with its own name.", button: "Duplicate build" },
    delete: { title: "Delete saved build", body: "This removes the saved copy from this browser.", button: "Delete build" },
    start: { title: "Start a new build", body: "Starting over clears the current selections. Saved builds remain available.", button: "Start new build" },
    load: { title: "Load saved build", body: "Loading replaces the unsaved changes in the current build.", button: "Load build" },
    "reset-storage": { title: "Reset saved build storage", body: "This deletes unreadable saved build data from this browser.", button: "Reset saved builds" },
  }[action.type];

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name") ?? "").trim();
    if (needsName && !name) {
      setError("Enter a build name.");
      return;
    }

    try {
      onSubmit(name);
      event.currentTarget.closest("dialog")?.close();
    } catch {
      setError("Saved builds could not be updated. Check your browser storage and try again.");
    }
  }

  return (
    <BuilderDialog id="builder-action-heading" title={copy.title} onClose={onClose}>
      <form className="builder-action-form" onSubmit={submit}>
        <p>{copy.body}</p>
        {needsName && (
          <label className="builder-field">
            <span>Build name</span>
            <input name="name" data-builder-autofocus defaultValue={initialName} maxLength={80} required />
          </label>
        )}
        {error && <p role="alert" className="builder-error">{error}</p>}
        <div className="builder-actions">
          <button type="button" className="button button-secondary" data-builder-autofocus={!needsName ? "" : undefined} onClick={(event) => event.currentTarget.closest("dialog")?.close()}>Cancel</button>
          <button type="submit" className="button button-primary">{copy.button}</button>
        </div>
      </form>
    </BuilderDialog>
  );
}

function buildRequest() {
  return new URLSearchParams(window.location.search).get("build") ?? "";
}

function initialSavedBuild(id: string) {
  if (!id) return undefined;
  try { return parseBuilds(storedSnapshot() ?? null).find((build) => build.id === id); }
  catch { return undefined; }
}

export function BuilderEntry() {
  const requestedId = useSyncExternalStore(subscribeToBuilds, buildRequest, () => "");
  return <BuilderWorkspace key={requestedId} requestedId={requestedId} />;
}

export function BuilderWorkspace({ managementOnly = false, requestedId = "" }: { managementOnly?: boolean; requestedId?: string }) {
  const [initial] = useState(() => initialSavedBuild(requestedId));
  const [parts, setParts] = useState<BuildParts>(() => initial?.parts ?? {});
  const [activeId, setActiveId] = useState<string | undefined>(initial?.id);
  const [picker, setPicker] = useState<Category>();
  const [action, setAction] = useState<BuildAction>();
  const [notice, setNotice] = useState(requestedId ? initial ? `${initial.name} loaded.` : "This saved build is unavailable in this browser." : "");
  const pickerTriggers = useRef<Partial<Record<Category, HTMLButtonElement | null>>>({});
  const guide = useRef<HTMLDivElement>(null);
  const guideTrigger = useRef<HTMLButtonElement>(null);
  const raw = useSyncExternalStore(subscribeToBuilds, storedSnapshot, () => null);
  let savedBuilds: SavedBuild[] = [];
  let invalidStorage = false;

  try {
    if (raw !== undefined) savedBuilds = parseBuilds(raw);
  } catch {
    invalidStorage = true;
  }

  const activeBuild = savedBuilds.find((build) => build.id === activeId);
  const hasSelections = slots.some(({ category }) => parts[category]);
  const missing = slots.filter(({ category }) => !resolvePart(parts, category));
  const selectedCount = slots.length - missing.length;
  const dirty = activeBuild ? !sameParts(parts, activeBuild.parts) : hasSelections;
  const checks = evaluateBuild(parts).sort((first, second) => severityOrder[first.severity] - severityOrder[second.severity]);
  const estimate = estimateBuild(parts);
  const nextSlot = slots.find(({ category }) => !resolvePart(parts, category));

  function choose(product: Product) {
    const fillsLastSlot = missing.length === 1 && missing[0].category === product.category;
    if (fillsLastSlot && document.activeElement === guideTrigger.current) {
      requestAnimationFrame(() => guide.current?.focus({ preventScroll: true }));
    }
    setParts((current) => setPart(current, product.category, product.slug));
    setNotice(`${product.name} selected for ${slotNames.get(product.category)}.`);
    setPicker(undefined);
  }

  function remove(category: Category) {
    pickerTriggers.current[category]?.focus();
    setParts((current) => setPart(current, category));
    setNotice(`${slotNames.get(category)} selection removed.`);
  }

  function load(build: SavedBuild) {
    setParts(build.parts);
    setActiveId(build.id);
    setNotice(`${build.name} loaded.`);
    requestAnimationFrame(() => guide.current?.focus());
  }

  function writeBuilds(change: (current: SavedBuild[]) => SavedBuild[]) {
    const current = parseBuilds(window.localStorage.getItem(STORAGE_KEY));
    const next = change(current);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, builds: next }));
    window.dispatchEvent(new Event(savedBuildsChange));
  }

  function execute(name: string) {
    if (!action) return;

    switch (action.type) {
      case "save": {
        let id = activeId ?? createBuildId();
        writeBuilds((current) => {
          if (activeId && !current.some((build) => build.id === activeId)) id = createBuildId();
          return putBuild(current, { id, name, parts });
        });
        setActiveId(id);
        setNotice(`${name} saved in this browser.`);
        break;
      }
      case "rename":
      case "duplicate": {
        const { build, type } = action;
        writeBuilds((current) => {
          const latest = current.find(({ id }) => id === build.id);
          if (!latest) throw new Error("Build is missing.");
          return putBuild(current, { ...latest, id: type === "duplicate" ? createBuildId() : latest.id, name });
        });
        setNotice(type === "rename" ? `Build renamed to ${name}.` : `${name} saved as a copy.`);
        break;
      }
      case "delete":
        writeBuilds((current) => removeBuild(current, action.build.id));
        if (activeId === action.build.id) setActiveId(undefined);
        setNotice(`${action.build.name} deleted.`);
        requestAnimationFrame(() => document.getElementById("builder-saved-heading")?.focus({ preventScroll: true }));
        break;
      case "load":
        load(action.build);
        break;
      case "start":
        setParts({});
        setActiveId(undefined);
        setNotice("New build started.");
        break;
      case "reset-storage":
        window.localStorage.removeItem(STORAGE_KEY);
        window.dispatchEvent(new Event(savedBuildsChange));
        setNotice("Saved build storage reset.");
        break;
    }

    setAction(undefined);
  }

  return (
    <div className="builder-workspace">
      {!managementOnly && <div className="builder-guide" ref={guide} tabIndex={-1}>
        <div>
          <strong>{activeBuild?.name ?? "Untitled build"}</strong>
          <p>{nextSlot
            ? selectedCount === 0 ? "Start with a CPU, then choose the remaining components." : `Next slot: ${nextSlot.label}.`
            : "All eight slots are filled. Review compatibility before saving."}</p>
        </div>
        <div className="builder-actions">
          {nextSlot && (
            <button type="button" ref={guideTrigger} className="button button-primary" onClick={() => setPicker(nextSlot.category)}>
              <Plus aria-hidden="true" size={16} />Choose {nextSlot.label}
            </button>
          )}
          <a className="button button-secondary" href="#saved-builds">Saved builds</a>
        </div>
      </div>
      }
      <p className="builder-feedback" role="status">{notice}</p>

      {!managementOnly && <div className="builder-layout">
        <section aria-labelledby="builder-parts-heading">
          <div className="builder-section-heading">
            <h2 id="builder-parts-heading">Components</h2>
            <p>{selectedCount} of 8 slots selected</p>
          </div>
          <ol className="builder-slot-list">
            {slots.map(({ category, label }) => {
              const product = resolvePart(parts, category);
              const image = product?.images[0];
              const price = product ? availablePrice(product.slug) : null;
              const isStale = !product && !!parts[category];

              return (
                <li className="builder-slot" key={category}>
                  <div className="builder-slot__main">
                    {image && <Image className="builder-thumbnail" src={image.src} alt="" width={72} height={64} />}
                    <div className="builder-slot__description">
                      <h3>{label}</h3>
                      {product ? (
                        <>
                          <a className="builder-product-link" href={`/products/${product.slug}/`}>{product.name}</a>
                          <p className="builder-meta">{keyFacts(product).join(" · ")}</p>
                          <p className="builder-meta">{price === null ? "Excluded from estimate · No priced available offer" : `${formatBdt(price)} · Available demo offer`}</p>
                        </>
                      ) : <p className="builder-meta">{isStale ? "Saved component is no longer in the demo." : "No component selected."}</p>}
                    </div>
                    <div className="builder-actions">
                      <button
                        type="button"
                        className="button button-secondary"
                        ref={(element) => { pickerTriggers.current[category] = element; }}
                        aria-label={`${product || isStale ? "Replace" : "Choose"} ${label}`}
                        onClick={() => setPicker(category)}
                      >
                        {product || isStale ? "Replace" : "Choose"}
                      </button>
                      {(product || isStale) && (
                        <button type="button" className="text-link" aria-label={`Remove ${label}`} onClick={() => remove(category)}>Remove</button>
                      )}
                    </div>
                  </div>
                  {product && <PartOffers slug={product.slug} />}
                </li>
              );
            })}
          </ol>
        </section>

        <aside className="builder-summary" aria-labelledby="builder-summary-heading">
          <section className="builder-summary__panel">
            <h2 id="builder-summary-heading">Build summary</h2>
            <dl>
              <div>
                <dt>Estimated component total</dt>
                <dd>{estimate.total === null ? "Unavailable" : formatBdt(estimate.total)}</dd>
              </div>
              <div>
                <dt>Estimated system power</dt>
                <dd>{estimate.watts !== null ? `${estimate.watts} W` : estimate.knownWatts > 0 ? `At least ${estimate.knownWatts} W · Partial` : "Insufficient information"}</dd>
              </div>
            </dl>
            {estimate.omitted.length > 0 && <p className="builder-meta">Excluded from the estimate: {estimate.omitted.map((category) => slotNames.get(category)).join(", ")}.</p>}
            <p className="builder-meta">The total uses each part’s lowest available demo offer. Prices are sample estimates.</p>
            <p className="builder-meta">Power uses the recorded CPU and GPU loads plus a 75 W platform allowance. Verify actual system requirements independently.</p>
            {missing.length > 0 && <p className="builder-meta">Slots still to fill: {missing.map(({ label }) => label).join(", ")}.</p>}
            <div className="builder-actions">
              <button type="button" className="button button-primary" disabled={!hasSelections || invalidStorage || raw === undefined} onClick={() => setAction({ type: "save" })}>Save build</button>
              <button type="button" className="button button-secondary" disabled={!hasSelections && !activeId} onClick={() => setAction({ type: "start" })}>Start new build</button>
            </div>
          </section>

          <section className="builder-summary__panel" aria-labelledby="builder-checks-heading">
            <h2 id="builder-checks-heading">Compatibility</h2>
            <p className="builder-meta">Checks use the recorded demo specifications.</p>
            {checks.length === 0 ? <p>Choose components to check their compatibility.</p> : (
              <ul className="builder-checks">
                {checks.map((check) => (
                  <li key={check.id}>
                    <span className={`builder-severity builder-severity--${check.severity}`}>{severityLabels[check.severity]}</span>
                    <strong>{check.categories.map((category) => slotNames.get(category)).join(" and ")}</strong>
                    <p>{check.reason}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>

      }
      <section className="builder-saved" id="saved-builds" aria-labelledby="builder-saved-heading">
        <div className="builder-section-heading">
          <h2 id="builder-saved-heading" tabIndex={-1}>Saved builds</h2>
          <p>{savedBuilds.length} {savedBuilds.length === 1 ? "build" : "builds"} stored in this browser.</p>
        </div>
        {managementOnly && <a className="button button-primary" href="/builder/">Start new build</a>}
        {raw === undefined ? (
          <div className="builder-actions">
            <p role="alert">Browser storage is unavailable.</p>
            <button type="button" className="button button-secondary" onClick={() => window.dispatchEvent(new Event(savedBuildsChange))}>Retry storage</button>
          </div>
        ) : invalidStorage ? (
          <div className="builder-actions">
            <p role="alert">Saved build data could not be read.</p>
            <button type="button" className="button button-secondary" onClick={() => setAction({ type: "reset-storage" })}>Reset saved builds</button>
          </div>
        ) : savedBuilds.length === 0 ? <p>No builds saved yet.</p> : (
          <ul className="builder-saved-list">
            {savedBuilds.map((build) => (
              <li key={build.id}>
                <div>
                  <h3>{build.name}</h3>
                  <p className="builder-meta">{slots.filter(({ category }) => resolvePart(build.parts, category)).length} of 8 slots selected{build.id === activeId ? " · Current build" : ""}</p>
                  {managementOnly && <SavedBuildSummary parts={build.parts} />}
                </div>
                <div className="builder-actions">
                  {managementOnly ? <a className="button button-secondary" aria-label={`Load ${build.name}`} href={`/builder/?build=${encodeURIComponent(build.id)}`}>Load</a>
                    : <button type="button" className="button button-secondary" aria-label={`Load ${build.name}`} onClick={() => dirty ? setAction({ type: "load", build }) : load(build)}>Load</button>}
                  <button type="button" className="text-link" aria-label={`Rename ${build.name}`} onClick={() => setAction({ type: "rename", build })}>Rename</button>
                  <button type="button" className="text-link" aria-label={`Duplicate ${build.name}`} onClick={() => setAction({ type: "duplicate", build })}>Duplicate</button>
                  <button type="button" className="text-link" aria-label={`Delete ${build.name}`} onClick={() => setAction({ type: "delete", build })}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {picker && <PartPicker category={picker} selected={parts[picker]} onChange={choose} onClose={() => setPicker(undefined)} />}
      {action && <BuildActionDialog action={action} currentName={activeBuild?.name ?? ""} onClose={() => setAction(undefined)} onSubmit={execute} />}
    </div>
  );
}

function SavedBuildSummary({ parts }: { parts: BuildParts }) {
  const selected = slots.flatMap(({ category }) => {
    const product = resolvePart(parts, category);
    return product ? [product.name] : [];
  });
  const { total, omitted } = estimateBuild(parts);
  const warnings = evaluateBuild(parts).filter(({ severity }) => severity === "incompatible" || severity === "warning");
  return <div className="builder-meta">
    <p>{selected.join(" · ") || "No recognised components"}</p>
    <p>Estimated total: {total === null ? "Unavailable" : formatBdt(total)}{total !== null && omitted.length > 0 ? " · Partial estimate" : ""}</p>
    {warnings.length > 0 && <details><summary>{warnings.length} compatibility {warnings.length === 1 ? "warning" : "warnings"}</summary><ul>{warnings.map((warning) => <li key={warning.id}>{warning.reason}</li>)}</ul></details>}
  </div>;
}
