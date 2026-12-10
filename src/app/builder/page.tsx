import { pageMetadata } from "@/lib/metadata";
import { BuilderEntry } from "@/components/builder-workspace";
import "@/components/discovery-pages.css";

export const metadata = pageMetadata("/builder/", "PC Builder", "Plan a PC across eight component slots, check supported demo compatibility rules, and estimate costs in BDT.", false);

export default function BuilderPage() {
  return <div className="shell-container discovery-page">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">PC Builder</li></ol></nav>
    <header className="discovery-heading"><h1>PC Builder</h1><p>Start with a CPU, check how parts fit together and estimate the cost of your build.</p></header>
    <BuilderEntry />
  </div>;
}
