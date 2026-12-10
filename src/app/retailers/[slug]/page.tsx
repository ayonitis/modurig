import { pageMetadata } from "@/lib/metadata";
import { Store } from "lucide-react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { categories, products, retailerBySlug, retailers } from "@/lib/discovery";
import { availabilityLabels, formatBdt, lowestListedPrice, offersForProduct, rankOffers } from "@/lib/offers";
import "@/components/discovery-pages.css";
import "@/components/retailer-pages.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return retailers.map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

const observationDate = new Intl.DateTimeFormat("en-BD", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Dhaka",
});

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const retailer = retailerBySlug.get(slug);
  return retailer ? pageMetadata(`/retailers/${slug}/`, retailer.name, `${retailer.name} is a fictional demo retailer. ${retailer.summary}.`) : {};
}

export default async function RetailerPage({ params }: Props) {
  const { slug } = await params;
  const retailer = retailerBySlug.get(slug);
  if (!retailer) notFound();

  const profileProducts = new Map(products.map((product) => [product.slug, product]));
  const listedOffers = rankOffers(products.flatMap((product) =>
    offersForProduct(product.slug).filter((offer) => offer.retailerSlug === slug),
  ));
  const listedCategories = new Set(listedOffers.map((offer) => profileProducts.get(offer.productSlug)?.category));

  return (
    <article className="shell-container discovery-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ol>
          <li><a href="/">Home</a></li>
          <li><a href="/retailers/">Retailers</a></li>
          <li aria-current="page">{retailer.name}</li>
        </ol>
      </nav>
      <header className="retailer-profile-header">
        <span className="icon-tile"><Store aria-hidden="true" size={24} /></span>
        <div className="discovery-heading">
          <h1>{retailer.name}</h1>
          <p>{retailer.summary}</p>
          <div className="retailer-profile-flags">
            <span className="state-chip retailer-demo-chip">Fictional demo retailer</span>
            {retailer.sponsored && <span className="state-chip state-chip--sponsor">Sponsored</span>}
          </div>
        </div>
      </header>

      <section className="detail-section" aria-labelledby="retailer-profile-title">
        <h2 id="retailer-profile-title">Retailer profile</h2>
        <dl className="retailer-profile-meta">
          <div><dt>Demo location</dt><dd>{retailer.location}</dd></div>
          <div>
            <dt>Listed categories</dt>
            <dd>
              {listedCategories.size > 0 ? (
                <ul aria-label="Listed categories">
                  {categories.filter((category) => listedCategories.has(category.slug)).map((category) => (
                    <li key={category.slug}><a className="text-link" href={`/components/${category.slug}/?retailer=${slug}`}>{category.label}</a></li>
                  ))}
                </ul>
              ) : "No listed categories"}
            </dd>
          </div>
        </dl>
      </section>

      <section className="detail-section" aria-labelledby="retailer-listed-offers">
        <h2 id="retailer-listed-offers">Listed demo offers</h2>
        <p>Prices at {retailer.name} appear beside the lowest listed price across demo retailers for each product. Open a product for the full comparison.</p>
        {listedOffers.length > 0 ? (
          <ul className="retailer-profile-offers">
            {listedOffers.map((offer) => {
              const product = profileProducts.get(offer.productSlug);
              if (!product) return null;
              const image = product.images[0];
              const lowest = lowestListedPrice(offersForProduct(product.slug));
              return (
                <li className="retailer-profile-offer" key={offer.productSlug}>
                  <div className="retailer-offer-product">
                    <Image className="retailer-offer-image" src={image.src} width={76} height={60} alt="" />
                    <div>
                      <h3><a className="text-link" href={`/products/${product.slug}/`}>{product.name}</a></h3>
                      <p className="metadata">{categories.find((category) => category.slug === product.category)?.label}</p>
                    </div>
                  </div>
                  <dl className="retailer-listing-values">
                    <div>
                      <dt>Retailer price</dt>
                      <dd><strong>{offer.priceBDT === null ? "Price not listed" : formatBdt(offer.priceBDT)}</strong></dd>
                      <dd>{availabilityLabels[offer.availability]}</dd>
                    </div>
                    <div>
                      <dt>Lowest listed price</dt>
                      <dd className="retailer-listing-lowest"><strong>{lowest ? formatBdt(lowest.price) : "Price not listed"}</strong></dd>
                      {lowest && <dd>{lowest.offers.map((row) => `${row.retailer.name} (${availabilityLabels[row.availability]})`).join(", ")}</dd>}
                    </div>
                  </dl>
                  <div className="retailer-offer-source metadata">
                    <span>{offer.source} · <time dateTime={offer.observedAt}>{observationDate.format(new Date(offer.observedAt))}</time> (Dhaka time)</span>
                    {offer.warranty && <span>Listed warranty: {offer.warranty}</span>}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : <div className="detail-empty">This retailer has no listings in the demo. <a className="text-link" href="/components/">Explore components</a></div>}
      </section>
    </article>
  );
}
