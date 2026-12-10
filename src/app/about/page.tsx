import { pageMetadata } from "@/lib/metadata";
import "@/components/discovery-pages.css";
import "@/components/workspace.css";

export const metadata = pageMetadata("/about/", "About", "Learn how ModuRig presents PC components, fictional retailer listings, sponsorship and build planning for Bangladesh.");

export default function AboutPage() {
  return <div className="shell-container discovery-page">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">About</li></ol></nav>
    <header className="discovery-heading"><h1>About ModuRig</h1><p>Everything you need to build better. ModuRig helps people in Bangladesh explore components and plan a PC build.</p></header>
    <section className="support-section" aria-labelledby="about-use"><h2 id="about-use">From research to a build</h2>
      <ul className="workspace-list">
        <li><div><a className="text-link" href="/components/">Discover components</a><p>Search eight categories and filter by the specifications that matter to your build.</p></div></li>
        <li><div><a className="text-link" href="/compare/">Compare components</a><p>Compare two to four parts from the same category, with differences highlighted.</p></div></li>
        <li><div><a className="text-link" href="/builder/">Plan your build</a><p>Start with a CPU, check supported fixture relationships, and estimate the component cost in BDT.</p></div></li>
      </ul>
    </section>
    <section className="support-section" aria-labelledby="about-data"><h2 id="about-data">What the demo data represents</h2>
      <p>Products, retailers, availability and prices use curated demo fixtures. Retailer profiles are fictional. Offer timestamps describe the sample data, and compatibility checks cover only the fixture relationships available to the Builder.</p>
      <p>Favourites and saved builds stay in this browser. ModuRig provides planning information. Purchases take place outside the platform.</p>
      <a className="text-link" href="/retailers/">Explore demo retailers</a>
    </section>
    <section className="support-section" id="partnership" aria-labelledby="partnership-title"><h2 id="partnership-title">Retailer partnership</h2>
      <p>The demo models retailer visibility through profiles and sponsored placement. Sponsored retailers appear first in product offer comparisons and carry a Sponsored label. Other offers follow in ascending listed-price order.</p>
      <p>The lowest listed price is shown independently, including unavailable offers with a known price. Sponsorship carries no endorsement. The demo has no commercial partnership application process.</p>
      <a className="text-link" href="/contact/">Contact and support demo</a>
    </section>
    <a className="text-link" href="/faq/">Read the FAQ</a>
  </div>;
}
