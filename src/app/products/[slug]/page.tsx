import { pageMetadata } from "@/lib/metadata";
import { FavouriteButton } from "@/components/favourites";
import { notFound } from "next/navigation";
import { ArrowRight, GitCompareArrows } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { ProductGallery } from "@/components/product-gallery";
import { categories, products, type Product } from "@/lib/discovery";
import { keyFacts, specificationRows } from "@/lib/catalogue";
import { availabilityLabels, formatBdt, lowestListedPrice, offersForProduct, rankOffers } from "@/lib/offers";
import "@/components/discovery-pages.css";

export const dynamicParams = false;
export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}

const observationDate = new Intl.DateTimeFormat("en-BD", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka",
});

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);
  return product ? pageMetadata(`/products/${slug}/`, product.name, `${product.name} is a demo component. ${product.description}`) : {};
}

function socketChecks(product: Product) {
  if (product.category !== "cpu") return [];
  return products.flatMap((candidate) => {
    if (candidate.category !== "motherboards") return [];
    return [{ candidate, matches: candidate.specs.socket === product.specs.socket }];
  });
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();
  const category = categories.find((item) => item.slug === product.category);
  const offers = offersForProduct(slug);
  const lowest = lowestListedPrice(offers);
  const specs = specificationRows(product);
  const checks = socketChecks(product);
  const related = products.filter((item) => item.category === product.category && item.slug !== slug).slice(0, 3);

  return (
    <article className="shell-container discovery-page product-detail">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><ol>
        <li><a href="/">Home</a></li><li><a href="/components/">Components</a></li>
        <li><a href={`/components/${product.category}/`}>{category?.label}</a></li><li aria-current="page">{product.name}</li>
      </ol></nav>
      <header className="discovery-heading">
        <h1>{product.name}</h1>
        <p>Manufacturer {product.brand} · Model {product.model} · Demo product</p>
        <a className="button button-secondary" href={`/compare/?product=${slug}`}><GitCompareArrows size={16} aria-hidden="true" /> Compare</a>
        <FavouriteButton slug={slug} name={product.name} />
      </header>
      <section className="product-overview" aria-label="Product overview">
        <ProductGallery images={product.images} />
        <div className="product-overview-copy">
          <h2>Key specifications</h2>
          <ul className="detail-facts">{keyFacts(product).map((fact) => <li key={fact}>{fact}</li>)}</ul>
          <div className="detail-price">
            <h2>Lowest listed price</h2>
            <p className="detail-price-amount">{lowest ? formatBdt(lowest.price) : "Price unavailable"}</p>
            <p className="metadata">{offers.length} demo retailer {offers.length === 1 ? "offer" : "offers"}</p>
            {lowest && <ul className="lowest-retailers">{lowest.offers.map((offer) => <li key={offer.retailerSlug}>
              <a className="text-link" href={`/retailers/${offer.retailerSlug}/`}>{offer.retailer.name}</a> · {availabilityLabels[offer.availability]}
            </li>)}</ul>}
            <p>Includes all listed demo prices, including unavailable offers. Sponsored placement does not affect this result.</p>
          </div>
        </div>
      </section>
      <section className="detail-section" aria-labelledby="compatibility-title">
        <h2 id="compatibility-title">Compatibility overview</h2>
        <p><span className="state-chip state-chip--warning">Needs checking</span> Full compatibility depends on the parts selected for a build.</p>
        {checks.length > 0 && <><p>Demo motherboard socket checks</p><ul className="compatibility-checks">{checks.map(({ candidate, matches }) => <li key={candidate.slug}>
          <a className="text-link" href={`/products/${candidate.slug}/`}>{candidate.name}</a>
          <span className={`state-chip state-chip--${matches ? "success" : "error"}`}>{matches ? "Compatible" : "Incompatible"}</span>
          <span>{matches ? "CPU socket matches. BIOS support still needs checking." : "CPU socket differs."}</span>
        </li>)}</ul></>}
        <a className="text-link" href="/builder/">Check in PC Builder <ArrowRight size={16} aria-hidden="true" /></a>
      </section>
      <section className="detail-section" aria-labelledby="offers-title">
        <h2 id="offers-title">Retailer price comparison</h2>
        <p>Curated demo listings in BDT. Sponsored retailers appear first, then other retailers by lowest price.</p>
        {offers.length ? <>
          <p className="metadata offer-scroll-hint" id="offer-scroll-hint">Scroll the table horizontally to view all offer details.</p>
          <div className="offer-scroll" role="region" aria-label="Retailer offers" aria-describedby="offer-scroll-hint" tabIndex={0}>
            <table className="offer-table">
              <thead><tr><th scope="col">Retailer</th><th scope="col" className="offer-price">Demo price</th><th scope="col">Availability</th><th scope="col">Warranty</th><th scope="col">Source and sample update</th></tr></thead>
              <tbody>{rankOffers(offers).map((offer) => <tr key={offer.retailerSlug}>
                <th scope="row"><a className="text-link" href={`/retailers/${offer.retailerSlug}/`}>{offer.retailer.name}</a>{offer.retailer.sponsored && <span className="state-chip state-chip--sponsor">Sponsored</span>}</th>
                <td className="offer-price">{offer.priceBDT === null ? "Price not listed" : formatBdt(offer.priceBDT)}</td>
                <td>{availabilityLabels[offer.availability]}</td><td>{offer.warranty ?? "Not supplied"}</td>
                <td>{offer.source}<br /><time dateTime={offer.observedAt}>{observationDate.format(new Date(offer.observedAt))} (Dhaka time)</time></td>
              </tr>)}</tbody>
            </table>
          </div>
        </> : <div className="detail-empty">No retailer offers are available in the demo for this component.</div>}
      </section>
      <section className="detail-section" aria-labelledby="specifications-title">
        <h2 id="specifications-title">Specifications</h2>
        <details className="spec-group">
          <summary>{category?.label} specifications</summary>
          <dl>{specs.map((spec) => <div key={spec.key}><dt>{spec.label}</dt><dd>{spec.value}</dd></div>)}</dl>
        </details>
        <details className="spec-group">
          <summary>Product identifiers</summary>
          <dl><div><dt>Manufacturer</dt><dd>{product.brand}</dd></div><div><dt>Model</dt><dd>{product.model}</dd></div><div><dt>Demo introduction date</dt><dd><time dateTime={product.introducedAt}>{product.introducedAt}</time></dd></div></dl>
        </details>
      </section>
      <section className="detail-section" aria-labelledby="description-title"><h2 id="description-title">Description and features</h2><p>{product.description}</p></section>
      <section className="detail-section" aria-labelledby="manufacturer-title"><h2 id="manufacturer-title">Manufacturer information</h2><p>{product.brand} is a fictional manufacturer used in the ModuRig demo. {product.model} is its sample model identifier.</p></section>
      <section className="detail-section" aria-labelledby="related-title"><h2 id="related-title">Related products</h2><ul className="product-grid related-products">{related.map((item) => <ProductCard key={item.slug} product={item} />)}</ul></section>
    </article>
  );
}
