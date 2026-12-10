import { pageMetadata } from "@/lib/metadata";
import { CataloguePage } from "@/components/catalogue-page";

export const metadata = pageMetadata("/components/", "Component catalogue", "Search the ModuRig demo catalogue by category, brand, specification and listed price in BDT.");

export default function ComponentsPage() {
  return <CataloguePage />;
}
