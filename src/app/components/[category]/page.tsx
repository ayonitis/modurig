import { pageMetadata } from "@/lib/metadata";
import { notFound } from "next/navigation";
import { CataloguePage } from "@/components/catalogue-page";
import { categories } from "@/lib/discovery";

export const dynamicParams = false;
export function generateStaticParams() {
  return categories.map((category) => ({ category: category.slug }));
}

type Props = { params: Promise<{ category: string }> };

export async function generateMetadata({ params }: Props) {
  const { category: slug } = await params;
  const category = categories.find((item) => item.slug === slug);
  return category ? pageMetadata(`/components/${slug}/`, `${category.label} components`, `${category.description} ModuRig demo catalogue.`) : {};
}

export default async function CategoryPage({ params }: Props) {
  const { category: slug } = await params;
  const category = categories.find((item) => item.slug === slug);
  if (!category) notFound();
  return <CataloguePage category={category.slug} />;
}
