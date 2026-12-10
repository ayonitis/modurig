import { pageMetadata } from "@/lib/metadata";
import { BuilderWorkspace } from "@/components/builder-workspace";
import { WorkspaceFavourites } from "@/components/favourites";
import "@/components/discovery-pages.css";

export const metadata = pageMetadata("/workspace/", "My Workspace", "Review favourites and saved PC builds stored locally in this browser.", false);

export default function WorkspacePage() {
  return <div className="shell-container discovery-page">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">My Workspace</li></ol></nav>
    <header className="discovery-heading" id="overview"><h1>My Workspace</h1><p>Keep track of components and PC builds in this browser.</p></header>
    <nav className="hero-actions" aria-label="Workspace sections"><a className="button button-secondary" href="#overview">Overview</a><a className="button button-secondary" href="#favourites">Favourites</a><a className="button button-secondary" href="#saved-builds">Saved builds</a></nav>
    <WorkspaceFavourites />
    <BuilderWorkspace managementOnly />
  </div>;
}
