"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { ProductCard } from "@/frontend/components/product-card";
import { useStore } from "@/frontend/components/store-provider";
import { getWishlistProducts } from "@/backend/actions/store";
import type { ProductSummary } from "@/backend/services/catalog";

export function WishlistView() {
  const { ready, wishlist } = useStore();
  const [products, setProducts] = useState<ProductSummary[] | null>(null);

  useEffect(() => {
    if (ready) getWishlistProducts(wishlist).then(setProducts);
  }, [ready, wishlist]);

  return (
    <div className="container-x py-12 md:py-16">
      <p className="eyebrow">Saved for later</p>
      <h1 className="display mt-3 text-6xl">Wishlist</h1>
      {products === null ? (
        <p className="mt-10 text-muted">Loading your wishlist…</p>
      ) : products.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-4 border border-dashed border-line py-20 text-center">
          <Heart className="size-10 text-beige" />
          <p className="display text-3xl">Nothing saved yet</p>
          <p className="text-sm text-muted">Tap the heart on any style to keep it here.</p>
          <Link href="/shop" className="btn-primary mt-2">Explore the collection</Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
