import { pageMetadata } from "@/lib/metadata";
import Image from "next/image";
import {
  ArrowDown, ArrowRight, ArrowUpRight, Blocks, CircuitBoard, Cpu, Fan, Gamepad2, GitCompareArrows,
  HardDrive, Laptop, Layers, MemoryStick, MonitorPlay, PanelsTopLeft, Plug, Search, Store,
} from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { categories, homepageProducts, purposes, retailers } from "@/lib/discovery";

const categoryIcons = [Cpu, CircuitBoard, PanelsTopLeft, MemoryStick, HardDrive, Blocks, Fan, Plug] as const;
const purposeIcons = [Gamepad2, MonitorPlay, Laptop] as const;
const benefits = [
  { icon: Search, label: "Find the right parts", description: "Browse by component category.", href: "/components" },
  { icon: GitCompareArrows, label: "Compare your options", description: "See where specs and listed prices differ.", href: "/compare" },
  { icon: Layers, label: "Plan a complete build", description: "Start with a CPU and work through the build.", href: "/builder" },
];

export const metadata = pageMetadata("/", "ModuRig | PC components and build planning", "Explore PC components, compare demo retailer-listed prices in BDT, and plan a PC build for Bangladesh.");

export default function Home() {
  return (
    <>
      <section className="hero shell-container" aria-labelledby="hero-title">
        <div className="hero-panel">
          <div className="hero-copy">
            <h1 id="hero-title">Build better.{" "}<br />Buy smarter.</h1>
            <p>Explore PC components from different Bangladesh retailers, compare listed prices and build your next PC with confidence.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="/components/">Explore components <ArrowRight aria-hidden="true" size={17} /></a>
              <a className="button button-secondary" href="/builder/">Build a PC</a>
            </div>
          </div>
          <div className="hero-image">
            <Image src="/hardware/workbench.webp" alt="Illustrative triple-fan graphics card on a hardware workbench" fill sizes="(max-width: 767px) 95vw, 56vw" preload />
          </div>
        </div>
      </section>

      <section className="shell-container benefits" aria-label="Marketplace benefits">
        <ul>
          {benefits.map(({ icon: Icon, label, description, href }) => (
            <li key={href}>
              <a href={`${href}/`}>
                <span className="icon-tile"><Icon aria-hidden="true" size={20} /></span>
                <span><strong>{label}</strong><small>{description}</small></span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="shell-container homepage-section" aria-labelledby="category-title">
        <div className="section-heading"><h2 id="category-title">Shop by category</h2><a className="text-link" href="/components/">All components <ArrowRight size={16} aria-hidden="true" /></a></div>
        <ul className="category-grid">
          {categories.map(({ slug, label }, index) => {
            const Icon = categoryIcons[index];
            return <li key={slug}><a href={`/components/${slug}/`}><Icon size={26} aria-hidden="true" /><span>{label}</span></a></li>;
          })}
        </ul>
      </section>

      <section className="shell-container homepage-section" aria-labelledby="products-title">
        <div className="section-heading"><div><h2 id="products-title">Popular components</h2><p>Illustrative products and sample prices in BDT</p></div><a className="text-link" href="/components/">View components <ArrowRight size={16} aria-hidden="true" /></a></div>
        <ul className="product-grid">{homepageProducts.map((product) => <ProductCard key={product.slug} product={product} />)}</ul>
      </section>

      <section className="shell-container homepage-section" aria-labelledby="builder-title">
        <div className="builder-feature">
          <div>
            <h2 id="builder-title">Plan your next PC</h2>
            <p>Start with the CPU, then work through the eight component slots to plan around compatibility and estimate your component costs.</p>
            <a className="button button-primary" href="/builder/">Explore the PC Builder <ArrowRight size={17} aria-hidden="true" /></a>
          </div>
          <ol className="builder-sequence" aria-label="Build planning sequence">
            <li><Cpu size={20} aria-hidden="true" /><strong>Start with the CPU</strong></li>
            <li className="sequence-divider" aria-hidden="true"><ArrowDown size={16} /></li>
            <li><CircuitBoard size={20} aria-hidden="true" /><strong>Check the parts together</strong></li>
            <li className="sequence-divider" aria-hidden="true"><ArrowDown size={16} /></li>
            <li><Layers size={20} aria-hidden="true" /><strong>Estimate the build total</strong></li>
          </ol>
        </div>
      </section>

      <section className="shell-container homepage-section" aria-labelledby="purpose-title">
        <div className="section-heading"><h2 id="purpose-title">Shop by purpose</h2></div>
        <ul className="purpose-list">
          {purposes.map(({ slug, label, detail }, index) => {
            const Icon = purposeIcons[index];
            return <li key={slug}><a href={`/components/?purpose=${slug}`}><Icon aria-hidden="true" size={22} /><span><strong>{label}</strong><small>{detail}</small></span><ArrowUpRight aria-hidden="true" size={16} /></a></li>;
          })}
        </ul>
      </section>

      <section className="shell-container homepage-section" aria-labelledby="retailer-title">
        <div className="section-heading"><div><h2 id="retailer-title">Featured retailers</h2><p>Fictional profiles for this demo</p></div><a className="text-link" href="/retailers/">Explore retailers <ArrowRight size={16} aria-hidden="true" /></a></div>
        <ul className="retailer-list">
          {retailers.slice(0, 3).map((retailer) => (
            <li key={retailer.slug}><a href={`/retailers/${retailer.slug}/`}><span className="icon-tile"><Store size={20} aria-hidden="true" /></span><span><strong>{retailer.name}</strong>{retailer.sponsored && <span className="home-sponsor">Sponsored</span>}<small>{retailer.location} · {retailer.summary}</small></span><ArrowUpRight size={16} aria-hidden="true" /></a></li>
          ))}
        </ul>
      </section>

      <section className="shell-container homepage-section why" aria-labelledby="why-title">
        <h2 id="why-title">Why ModuRig?</h2>
        <div><p>Choosing parts means weighing compatibility, specifications and price. ModuRig brings them together for PC builders in Bangladesh.</p><p>This demo uses curated sample listings. Its prices and retailer profiles are illustrative.</p><a className="text-link" href="/about/">About the demo <ArrowRight size={16} aria-hidden="true" /></a></div>
      </section>

      <section className="shell-container homepage-section partnership" aria-labelledby="partner-title">
        <div><h2 id="partner-title">Retailer partnership</h2><p>See how retailer profiles and clearly labelled sponsored placements are designed to work.</p></div>
        <a className="button button-secondary" href="/about/#partnership">Partnership information <ArrowRight size={16} aria-hidden="true" /></a>
      </section>
    </>
  );
}
