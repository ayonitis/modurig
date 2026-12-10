import { pageMetadata } from "@/lib/metadata";
import { ArrowRight } from "lucide-react";
import { products } from "@/lib/discovery";
import { availabilityLabels, formatBdt, lowestListedPrice, offersForProduct, rankOffers } from "@/lib/offers";
import "@/components/discovery-pages.css";
import "@/components/retailer-pages.css";

export const metadata = pageMetadata("/deals/", "Deals", "Compare sample BDT prices and availability across fictional retailers. The current demo contains no verified promotions.");

export default function DealsPage() {
  const comparisons = products.flatMap((product) => {
    const listings = offersForProduct(product.slug);
    const prices = new Set(listings.flatMap((offer) => offer.priceBDT === null ? [] : [offer.priceBDT]));
    if (prices.size < 2) return [];
    const lowest = lowestListedPrice(listings);
    return lowest ? [{ product, lowest, listings: rankOffers(listings) }] : [];
  });

  return (
    <div className="shell-container discovery-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ol>
          <li><a href="/">Home</a></li>
          <li aria-current="page">Deals</li>
        </ol>
      </nav>
      <header className="discovery-heading">
        <h1>Deals</h1>
        <p>The current demo has no qualifying promotions with both an original and a current price. Compare listed prices across fictional retailers below.</p>
      </header>

      <section className="detail-section" aria-labelledby="sample-price-comparisons">
        <h2 id="sample-price-comparisons">Demo price comparisons</h2>
        <p>Sponsored retailers are labelled and appear first. The lowest listed price includes unavailable offers, whose availability is shown separately.</p>
        {comparisons.length > 0 ? (
          <ul className="retailer-deals-grid">
            {comparisons.map(({ product, lowest, listings }) => (
              <li className="retailer-deal" key={product.slug}>
                <h3><a className="text-link" href={`/products/${product.slug}/`}>{product.name} <ArrowRight aria-hidden="true" size={16} /></a></h3>
                <p className="retailer-deal-lowest">Lowest listed price <strong>{formatBdt(lowest.price)}</strong></p>
                <ul className="retailer-deal-offers" aria-label={`Demo offers for ${product.name}`}>
                  {listings.map((offer) => (
                    <li key={offer.retailerSlug}>
                      <div>
                        <a href={`/retailers/${offer.retailerSlug}/`}>{offer.retailer.name}</a>
                        {offer.retailer.sponsored && <span className="state-chip state-chip--sponsor">Sponsored</span>}
                        <p className="metadata">{availabilityLabels[offer.availability]}</p>
                      </div>
                      <div className="retailer-deal-price">
                        <strong>{offer.priceBDT === null ? "Price not listed" : formatBdt(offer.priceBDT)}</strong>
                        {offer.priceBDT === lowest.price && <span className="metadata retailer-listing-lowest">Lowest listed</span>}
                      </div>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        ) : <div className="detail-empty">No demo listings have different prices to compare yet.</div>}
        <a className="text-link" href="/components/">Explore all components <ArrowRight aria-hidden="true" size={16} /></a>
      </section>
    </div>
  );
}
