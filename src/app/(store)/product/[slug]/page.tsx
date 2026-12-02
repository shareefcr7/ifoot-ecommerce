import type { Metadata } from "next";
import { getProduct } from "@/backend/services/catalog";
import { ProductDetailView } from "@/frontend/views/product-detail-view";

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  return {
    title: p.name,
    description: p.description.slice(0, 160) || `${p.name} by iFoot — handmade in Kerala.`,
    openGraph: { title: p.name, images: p.images.slice(0, 1) },
    alternates: { canonical: `/product/${p.slug}` },
  };
}

export default ProductDetailView;
