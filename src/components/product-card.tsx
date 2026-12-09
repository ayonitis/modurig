import { FavouriteButton } from "@/components/favourites";
import Image from "next/image";
import { ArrowUpRight, GitCompareArrows } from "lucide-react";
import { categories, type Product } from "@/lib/discovery";
import { keyFacts } from "@/lib/catalogue";
import { availabilitySummary, formatBdt, lowestListedPrice, offersForProduct } from "@/lib/offers";

export function ProductCard({ product, catalogue = false }: { product: Product; catalogue?: boolean }) {
  const offers = offersForProduct(product.slug);
  const lowest = lowestListedPrice(offers);
  const category = categories.find((item) => item.slug === product.category);
  const image = product.images[0];

  return (
    <li className={catalogue ? "product-card product-card--catalogue" : "product-card product-card--favourite"}>
      <a href={`/products/${product.slug}/`} className="product-link" aria-label={catalogue ? `View details for ${product.name}` : undefined}>
        <div className="product-image">
          <Image src={image.src} alt={image.alt} fill sizes="(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 380px" />
        </div>
        <div className="product-copy">
          <span className="metadata">{category?.label}</span>
          <h3>{product.name}{!catalogue && <ArrowUpRight aria-hidden="true" size={16} />}</h3>
          <p>{keyFacts(product).join(" · ")}</p>
          <div className="product-price">
            <span className="metadata">Lowest listed demo price</span>
            <strong>{lowest ? formatBdt(lowest.price) : "Price unavailable"}</strong>
          </div>
          {catalogue && <>
            <p className="product-offer-summary">{offers.length} {offers.length === 1 ? "offer" : "offers"} · {availabilitySummary(offers)}</p>
            <span className="text-link">View details <ArrowUpRight size={16} aria-hidden="true" /></span>
          </>}
        </div>
      </a>
      {catalogue && <div className="product-card-actions">
        <FavouriteButton slug={product.slug} name={product.name} />
        <a className="text-link" href={`/compare/?product=${product.slug}`} aria-label={`Compare ${product.name}`}><GitCompareArrows size={16} aria-hidden="true" /> Compare</a>
      </div>}
      {!catalogue && <div className="product-card-favourite"><FavouriteButton slug={product.slug} name={product.name} /></div>}
    </li>
  );
}
