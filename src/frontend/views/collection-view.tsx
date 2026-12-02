import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ListingSkeleton, ProductListing } from "@/frontend/components/product-listing";
import { getCategory } from "@/backend/services/catalog";

async function CollectionHeader({ params }: Pick<PageProps<"/collections/[slug]">, "params">) {
  const c = await getCategory((await params).slug);
  if (!c) notFound();
  return (
    <header className="mb-10">
      <nav aria-label="Breadcrumb" className="text-xs text-muted">
        <Link href="/collections" className="hover:text-ink">Collections</Link> / {c.name}
      </nav>
      <h1 className="display mt-3 text-6xl md:text-7xl">{c.name}</h1>
      {c.description && <p className="mt-3 max-w-xl text-muted">{c.description}</p>}
    </header>
  );
}

async function Listing({ params, searchParams }: PageProps<"/collections/[slug]">) {
  return <ProductListing searchParams={searchParams} category={(await params).slug} />;
}

export function CollectionView(props: PageProps<"/collections/[slug]">) {
  return (
    <div className="container-x py-12 md:py-16">
      <Suspense fallback={<div className="mb-10 h-28" />}>
        <CollectionHeader params={props.params} />
      </Suspense>
      <Suspense fallback={<ListingSkeleton />}>
        <Listing {...props} />
      </Suspense>
    </div>
  );
}
