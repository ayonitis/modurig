import { notFound } from "next/navigation";
import { retailers } from "@/lib/discovery";

export const dynamicParams = false;
export function generateStaticParams() {
  return retailers.map(({ slug }) => ({ slug }));
}

export default async function RetailerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const retailer = retailers.find((item) => item.slug === slug);
  if (!retailer) notFound();

  return <div className="shell-container subpage"><a className="text-link" href="/retailers/">Retailers</a><h1>{retailer.name}</h1><p className="lede">{retailer.location} · {retailer.summary}</p><p>{retailer.sponsored && <strong>Sponsored · </strong>}Fictional demo retailer. Details illustrate the planned informational profiles.</p></div>;
}
