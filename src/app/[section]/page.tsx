import { Suspense } from "react";
import { ComparePreviewSelection } from "@/components/compare-preview-selection";
import { notFound } from "next/navigation";
import { retailers } from "@/lib/discovery";

const sections = {
  compare: { title: "Compare components", description: "Side-by-side specification comparisons are planned for Phase 7." },
  builder: { title: "PC Builder", description: "The Standard PC Builder is planned for Phase 8. It will guide you from CPU selection through compatibility checks and a component-cost estimate." },
  deals: { title: "Deals", description: "There are no demo promotions to show in the demo. Explore the sample component prices in the catalogue preview." },
  workspace: { title: "My Workspace", description: "Favourites and saved builds are planned for Phase 9 and will be stored in this browser." },
  retailers: { title: "Retailers", description: "Browse fictional retail profiles used to demonstrate ModuRig in Bangladesh." },
  about: { title: "About ModuRig", description: "ModuRig helps PC builders in Bangladesh discover components, compare listed prices and plan compatible builds." },
};

type Section = keyof typeof sections;

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(sections).map((section) => ({ section }));
}

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  return { title: Object.hasOwn(sections, section) ? sections[section as Section].title : "Page not found" };
}

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!Object.hasOwn(sections, section)) notFound();
  const content = sections[section as Section];

  return <div className="shell-container subpage">
    <h1>{content.title}</h1><p className="lede">{content.description}</p>
    {section === "compare" && <Suspense fallback={null}><ComparePreviewSelection /></Suspense>}
    {section === "retailers" && <ul className="inline-links">{retailers.map((retailer) => <li key={retailer.slug}><a href={`/retailers/${retailer.slug}/`}>{retailer.name}</a></li>)}</ul>}
    {section === "workspace" && <><section id="favourites"><h2>Favourites</h2><p>Saving favourite components is planned for Phase 9.</p></section><section id="saved-builds"><h2>Saved Builds</h2><p>Saving and reopening PC builds is planned for Phase 9.</p></section></>}
    {section === "about" && <><section><h2>Demo pricing</h2><p>Sample listings are quoted in BDT with fixture observation dates. Retailers, prices, and stock are illustrative.</p></section><section id="partnership"><h2>Retailer partnership</h2><p>ModuRig plans to identify sponsored listings explicitly. Lowest listed prices will be displayed independently of sponsorship. All profiles are fictional.</p></section></>}
    <a className="button button-secondary" href="/components/">Explore components</a>
  </div>;
}
