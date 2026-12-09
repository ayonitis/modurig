"use client";

import { Heart } from "lucide-react";
import { useRef, useState, useSyncExternalStore } from "react";
import { categories, products } from "@/lib/discovery";
import { favouriteChange, favouriteSnapshot, parseFavourites, resetFavourites, subscribeFavourites, toggleFavourite, writeFavourites } from "@/lib/favourites";
import "./workspace.css";

function useFavourites() {
  const raw = useSyncExternalStore(subscribeFavourites, favouriteSnapshot, () => null);
  try {
    return { slugs: raw === undefined ? [] : parseFavourites(raw), blocked: raw === undefined, invalid: false };
  } catch {
    return { slugs: [], blocked: false, invalid: true };
  }
}

export function FavouriteButton({ slug, name }: { slug: string; name: string }) {
  const { slugs } = useFavourites();
  const [error, setError] = useState(false);
  const selected = slugs.includes(slug);
  return <div className="favourite-control">
    <button type="button" className="text-link" aria-label={`Favourite ${name}`} aria-pressed={selected}
      onClick={() => {
        try { writeFavourites((current) => toggleFavourite(current, slug)); setError(false); }
        catch { setError(true); }
      }}><Heart size={17} aria-hidden="true" /> Favourite</button>
    {error && <p role="alert">Favourites could not be saved. <a className="text-link" href="/workspace/#favourites">Manage storage</a></p>}
  </div>;
}

export function WorkspaceFavourites() {
  const { slugs, blocked, invalid } = useFavourites();
  const [notice, setNotice] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  function remove(slug: string) {
    try {
      writeFavourites((current) => current.filter((item) => item !== slug));
      heading.current?.focus({ preventScroll: true });
      setNotice("Favourite removed.");
    } catch { setNotice("Could not remove favourite. Check browser storage and retry."); }
  }

  function clear() {
    try {
      if (invalid) resetFavourites();
      else writeFavourites(() => []);
      dialog.current?.close();
      requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
      setNotice(invalid ? "Favourite storage reset." : "Favourites cleared.");
    } catch {
      dialog.current?.close();
      setNotice("Could not clear favourites. Check browser storage and retry.");
    }
  }

  return <section className="workspace-section" id="favourites" aria-labelledby="favourites-heading">
    <div className="section-heading"><div><h2 id="favourites-heading" ref={heading} tabIndex={-1}>Favourites</h2><p>{slugs.length} saved {slugs.length === 1 ? "product" : "products"}</p></div>
    {(invalid || slugs.length > 0) && <button className="button button-secondary" type="button" onClick={() => dialog.current?.showModal()}>{invalid ? "Reset favourites" : "Clear all favourites"}</button>}</div>
    <p role="status">{notice}</p>
    {blocked ? <p role="alert">Browser storage is unavailable. <button className="text-link" onClick={() => window.dispatchEvent(new Event(favouriteChange))}>Retry storage</button></p>
    : invalid ? <p role="alert">Saved favourites could not be read. Reset only if you want to remove that data.</p>
    : slugs.length === 0 ? <div className="workspace-empty"><p>Save components as favourites while browsing.</p><a className="text-link" href="/components/">Browse components</a></div>
    : <ul className="workspace-list">{slugs.map((slug) => {
      const product = products.find((item) => item.slug === slug);
      return <li key={slug}><div>{product ? <><a className="text-link" href={`/products/${slug}/`}>{product.name}</a><p><a className="text-link" href={`/components/${product.category}/`}>{categories.find((category) => category.slug === product.category)?.label}</a></p></> : <p>This saved component is no longer in the demo.</p>}</div>
        <button type="button" className="button button-secondary" onClick={() => remove(slug)} aria-label={product ? `Remove ${product.name} from favourites` : "Remove unavailable favourite"}>Remove</button></li>;
    })}</ul>}
    <dialog ref={dialog} className="workspace-dialog" aria-labelledby="favourite-confirm-title">
      <h2 id="favourite-confirm-title">{invalid ? "Reset unreadable favourites?" : "Clear all favourites?"}</h2>
      <p>This removes the favourites stored in this browser.</p>
      <div className="hero-actions"><button type="button" className="button button-secondary" autoFocus onClick={() => dialog.current?.close()}>Cancel</button>
      <button type="button" className="button button-primary" onClick={clear}>{invalid ? "Reset favourites" : "Clear favourites"}</button></div>
    </dialog>
  </section>;
}
