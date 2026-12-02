import type { Metadata } from "next";
import { getCategory } from "@/backend/services/catalog";
import { CollectionView } from "@/frontend/views/collection-view";

export async function generateMetadata({ params }: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const c = await getCategory((await params).slug);
  return c ? { title: c.name, description: `${c.name} by iFoot. ${c.description}` } : {};
}

export default CollectionView;
