import { Suspense } from "react";
import { categories, type Category } from "@/lib/discovery";
import { CatalogPreview } from "./catalog-preview";
import "./discovery-pages.css";

export function CataloguePage({ category }: { category?: Category }) {
  const selected = categories.find((item) => item.slug === category);
  return (
    <div className="shell-container discovery-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ol><li><a href="/">Home</a></li>{selected && <li><a href="/components/">Components</a></li>}<li aria-current="page">{selected?.label ?? "Components"}</li></ol>
      </nav>
      <header className="discovery-heading">
        <h1>{selected?.label ?? "Component catalogue"}</h1>
        <p>{selected?.description ?? "Browse eight PC component categories and compare specifications and retailer-listed prices in BDT."}</p>
      </header>
      <nav aria-label="Catalogue categories">
        <ul className="inline-links discovery-categories">
          <li><a href="/components/" aria-current={!selected ? "page" : undefined}>All components</a></li>
          {categories.map((item) => <li key={item.slug}><a href={`/components/${item.slug}/`} aria-current={category === item.slug ? "page" : undefined}>{item.label}</a></li>)}
        </ul>
      </nav>
      <Suspense fallback={<p role="status">Loading the demo catalogue…</p>}><CatalogPreview category={category} /></Suspense>
    </div>
  );
}
