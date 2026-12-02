import { Suspense } from "react";
import { ListingSkeleton, ProductListing } from "@/frontend/components/product-listing";

export function ShopView({ searchParams }: PageProps<"/shop">) {
  return (
    <div className="container-x py-12 md:py-16">
      <header className="mb-10" data-reveal>
        <p className="eyebrow">The Collection</p>
        <h1 className="display mt-3 text-6xl md:text-7xl">
          Shop <em className="text-crimson">iFoot</em>
        </h1>
      </header>
      <Suspense fallback={<ListingSkeleton />}>
        <ProductListing searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
