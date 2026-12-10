import type { Metadata } from "next";

export const siteOrigin = "https://modurig.vercel.app";
const shareImage = {
  url: `${siteOrigin}/hardware/workbench.webp`,
  width: 1280,
  height: 853,
  alt: "Illustrative graphics card on a workbench",
};

export function pageMetadata(path: string, title: string, description: string, index = true): Metadata {
  const url = new URL(path, siteOrigin).href;
  const shareTitle = path === "/" ? title : `${title} | ModuRig`;
  return {
    title, description,
    ...(index ? { alternates: { canonical: url } } : { robots: { index: false, follow: true } }),
    openGraph: { type: "website", locale: "en_BD", siteName: "ModuRig", url, title: shareTitle, description, images: [shareImage] },
    twitter: { card: "summary_large_image", title: shareTitle, description, images: [shareImage] },
  };
}
