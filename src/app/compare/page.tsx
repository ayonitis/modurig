import { pageMetadata } from "@/lib/metadata";
import { ComparisonWorkspace } from "@/components/comparison-workspace";
import "@/components/discovery-pages.css";

export const metadata = pageMetadata("/compare/", "Compare components", "Compare two to four components in the same category using demo specifications and retailer-listed prices.", false);

export default function ComparePage() {
  return <div className="shell-container discovery-page">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">Compare</li></ol></nav>
    <header className="discovery-heading"><h1>Compare components</h1><p>Line up specifications and demo retailer prices for parts in the same category.</p></header>
    <ComparisonWorkspace />
  </div>;
}
