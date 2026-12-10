import { pageMetadata } from "@/lib/metadata";
import { ArrowRight, Store } from "lucide-react";
import { retailers } from "@/lib/discovery";
import { offers } from "@/lib/offers";
import "@/components/discovery-pages.css";
import "@/components/retailer-pages.css";

export const metadata = pageMetadata("/retailers/", "Retailers", "Browse fictional Bangladesh retailer profiles and see their associated demo component listings.");

export default function RetailersPage() {
  const directory = [...retailers].sort((a, b) => Number(b.sponsored) - Number(a.sponsored) || a.name.localeCompare(b.name));

  return (
    <div className="shell-container discovery-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ol>
          <li><a href="/">Home</a></li>
          <li aria-current="page">Retailers</li>
        </ol>
      </nav>
      <header className="discovery-heading">
        <h1>Retailers</h1>
        <p>Explore fictional retailer profiles and see which demo components each one lists.</p>
      </header>

      <ul className="retailer-directory" aria-label="Demo retailer profiles">
        {directory.map((retailer) => {
          const count = offers.filter((offer) => offer.retailerSlug === retailer.slug).length;
          return (
            <li key={retailer.slug}>
              <a className="retailer-directory__card" href={`/retailers/${retailer.slug}/`}>
                <span className="icon-tile"><Store aria-hidden="true" size={22} /></span>
                <div className="retailer-directory__copy">
                  <div className="retailer-directory__title">
                    <h2>{retailer.name}</h2>
                    {retailer.sponsored && <span className="state-chip state-chip--sponsor">Sponsored</span>}
                  </div>
                  <p>{retailer.summary}</p>
                  <p className="metadata">{retailer.location} in the demo · {count} listed {count === 1 ? "offer" : "offers"}</p>
                </div>
                <ArrowRight className="retailer-directory__arrow" aria-hidden="true" size={18} />
              </a>
            </li>
          );
        })}
      </ul>

      <section className="detail-section" aria-labelledby="retailer-placement-title">
        <h2 id="retailer-placement-title">How retailer placement works</h2>
        <p>Sponsored placements are labelled. Each product page shows its lowest listed price independently and gives availability for every offer.</p>
        <a className="text-link" href="/about/#partnership">About retailer partnerships <ArrowRight aria-hidden="true" size={16} /></a>
      </section>
    </div>
  );
}
