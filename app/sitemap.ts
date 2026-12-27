import type { MetadataRoute } from "next";
import { FAMILIES, PRODUCTS } from "@/lib/products";
const site = process.env.NEXT_PUBLIC_SITE_URL || "https://velora-next-gamma.vercel.app";
export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/shop", "/collections", "/scent-journey", "/atelier", "/scent-finder", "/story", "/contact", "/faq", "/shipping", "/returns", "/privacy", "/terms"];
  return [
    ...routes.map((r) => ({ url: `${site}${r}`, changeFrequency: "weekly" as const, priority: r === "" ? 1 : 0.7 })),
    ...FAMILIES.map((f) => ({ url: `${site}/collections/${f.slug}`, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...PRODUCTS.map((p) => ({ url: `${site}/product/${p.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
