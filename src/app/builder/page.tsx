import { BuilderEntry } from "@/components/builder-workspace";
import "@/components/discovery-pages.css";

export const metadata = { title: "PC Builder" };

export default function BuilderPage() {
  return <div className="shell-container discovery-page">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">PC Builder</li></ol></nav>
    <header className="discovery-heading"><h1>PC Builder</h1><p>Start with a CPU, check how parts fit together and estimate the cost of your build.</p></header>
    <BuilderEntry />
  </div>;
}
