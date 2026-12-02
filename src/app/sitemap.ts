import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/backend/services/catalog";
import { brand } from "@/lib/config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  const url = (p: string) => new URL(p, brand.siteUrl).toString();
  return [
    ...["/", "/shop", "/collections", "/about", "/contact", "/policies/shipping", "/policies/returns", "/policies/privacy"].map((p) => ({ url: url(p) })),
    ...categories.map((c) => ({ url: url(`/collections/${c.slug}`) })),
    ...products.map((p) => ({ url: url(`/product/${p.slug}`), images: p.images.slice(0, 1).map(url) })),
  ];
}
