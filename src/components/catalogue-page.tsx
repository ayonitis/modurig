import { Suspense } from "react";
import { categories, products, type Category } from "@/lib/discovery";
import { CatalogPreview } from "./catalog-preview";
import "./discovery-pages.css";
import "./catalogue-loading.css";

function CatalogueLoading({ category }: { category?: Category }) {
  const count = category ? products.filter((product) => product.category === category).length : products.length;

  return (
    <section className="catalog-results catalogue catalogue-loading" aria-labelledby="results-title">
      <div className="catalogue__toolbar" aria-hidden="true">
        <div className="catalogue__search">
          <div className="catalogue__field">
            <span>Search catalogue</span>
            <span className="catalogue-loading__control" />
          </div>
          <span className="catalogue-loading__control catalogue-loading__search-button" />
        </div>
        <div className="catalogue__sort-controls">
          <span className="catalogue__filter-trigger catalogue-loading__control catalogue-loading__filter-button" />
          <div className="catalogue__field">
            <span>Sort by</span>
            <span className="catalogue-loading__control catalogue-loading__sort-field" />
          </div>
        </div>
      </div>
      <div className="catalogue__desktop" aria-hidden="true">
        <div className="catalogue__desktop-filters">
          {["Brand", "Price", "Availability", "Retailer"].map((label) => (
            <div className="catalogue__field" key={label}>
              <span>{label}</span>
              <span className="catalogue-loading__control" />
            </div>
          ))}
        </div>
        {category && <p className="catalogue__advanced catalogue-loading__advanced">More filters</p>}
      </div>
      <h2 id="results-title">Results</h2>
      <p className="catalogue__status" role="status">Loading the demo catalogue…</p>
      <ul className="product-grid" aria-hidden="true">
        {Array.from({ length: Math.min(3, count) }, (_, index) => (
          <li className="product-card product-card--catalogue catalogue-loading__card" key={index}>
            <div className="product-link">
              <div className="product-image" />
              <div className="product-copy">
                <span className="catalogue-loading__line catalogue-loading__line--short" />
                <span className="catalogue-loading__line catalogue-loading__line--title" />
                <span className="catalogue-loading__line" />
                <div className="product-price">
                  <span className="catalogue-loading__line" />
                  <span className="catalogue-loading__line catalogue-loading__line--short" />
                </div>
                <span className="catalogue-loading__line catalogue-loading__line--offer" />
                <span className="catalogue-loading__action">
                  <span className="catalogue-loading__line catalogue-loading__line--short" />
                </span>
              </div>
            </div>
            <div className="product-card-actions">
              <span className="catalogue-loading__action"><span className="catalogue-loading__line catalogue-loading__line--short" /></span>
              <span className="catalogue-loading__action"><span className="catalogue-loading__line catalogue-loading__line--short" /></span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CataloguePage({ category }: { category?: Category }) {
  const selected = categories.find((item) => item.slug === category);
  return (
    <div className="shell-container discovery-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ol><li><a href="/">Home</a></li>{selected && <li><a href="/components/">Components</a></li>}<li aria-current="page">{selected?.label ?? "Components"}</li></ol>
      </nav>
      <header className="discovery-heading">
        <h1>{selected?.label ?? "Component catalogue"}</h1>
        <p className={selected ? undefined : "catalogue-intro"}>{selected?.description ?? "Browse eight PC component categories and compare specifications and retailer-listed prices in BDT."}</p>
      </header>
      <nav aria-label="Catalogue categories">
        <ul className="inline-links discovery-categories">
          <li><a href="/components/" aria-current={!selected ? "page" : undefined}>All components</a></li>
          {categories.map((item) => <li key={item.slug}><a href={`/components/${item.slug}/`} aria-current={category === item.slug ? "page" : undefined}>{item.label}</a></li>)}
        </ul>
      </nav>
      <div className="catalogue-results-shell">
        <Suspense fallback={<CatalogueLoading category={category} />}>
          <CatalogPreview category={category} />
        </Suspense>
      </div>
    </div>
  );
}
