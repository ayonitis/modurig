import type { MetadataRoute } from "next";
import { categories, products, retailers } from "@/lib/discovery";
import { siteOrigin } from "@/lib/metadata";
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/", "/components/", "/retailers/", "/deals/", "/about/", "/faq/",
    ...categories.map(({ slug }) => `/components/${slug}/`),
    ...products.map(({ slug }) => `/products/${slug}/`),
    ...retailers.map(({ slug }) => `/retailers/${slug}/`),
  ];
  return paths.map((path) => ({ url: new URL(path, siteOrigin).href }));
}
