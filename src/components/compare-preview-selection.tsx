"use client";

import { useSearchParams } from "next/navigation";
import { products } from "@/lib/discovery";

export function ComparePreviewSelection() {
  const slug = useSearchParams().get("product");
  const product = products.find((item) => item.slug === slug);
  return product ? <p>Product selected for this preview: <a className="text-link" href={`/products/${product.slug}/`}>{product.name}</a></p> : null;
}
