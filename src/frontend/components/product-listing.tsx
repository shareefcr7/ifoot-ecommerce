import Link from "next/link";
import { SearchX } from "lucide-react";
import { FilterForm } from "@/frontend/components/filter-form";
import { ProductCard } from "@/frontend/components/product-card";
import { getCategories, getFacets, getProducts, type ProductFilters } from "@/backend/services/catalog";

type Search = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
const num = (v: string | string[] | undefined) => {
  const n = Number(one(v));
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

export function parseFilters(sp: Search, category?: string): ProductFilters {
  const sort = one(sp.sort);
  const flag = one(sp.flag);
  const [min, max] = (one(sp.price) ?? "").split("-");
  return {
    q: one(sp.q)?.slice(0, 80),
    category: category ?? one(sp.category),
    size: num(sp.size),
    colour: one(sp.colour),
    min: num(min),
    max: num(max),
    flag: flag === "new" || flag === "best" ? flag : undefined,
    sort: sort === "price-asc" || sort === "price-desc" || sort === "name" ? sort : "new",
  };
}

export async function ProductListing({ searchParams, category }: { searchParams: Promise<Search>; category?: string }) {
  const filters = parseFilters(await searchParams, category);
  const [products, facets, categories] = await Promise.all([getProducts(filters), getFacets(), getCategories()]);

  return (
    <>
      <FilterForm filters={filters} facets={facets} categories={category ? null : categories.map((c) => ({ slug: c.slug, name: c.name }))} />
      <p className="mt-8 text-xs tracking-wider text-muted uppercase" aria-live="polite">
        {products.length} {products.length === 1 ? "style" : "styles"}
        {filters.q && <> for &ldquo;{filters.q}&rdquo;</>}
      </p>
      {products.length ? (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="mt-10 flex flex-col items-center gap-4 border border-dashed border-line py-20 text-center">
          <SearchX className="size-10 text-beige" />
          <p className="display text-3xl">No styles match yet</p>
          <p className="max-w-sm text-sm text-muted">Try removing a filter, or message us on WhatsApp — we may have it in the workshop.</p>
          <Link href={category ? `/collections/${category}` : "/shop"} className="btn-outline mt-2">
            Clear filters
          </Link>
        </div>
      )}
    </>
  );
}

export function ListingSkeleton() {
  return (
    <div className="mt-24 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4" aria-label="Loading products">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[5/4] bg-cream" />
          <div className="mt-4 h-4 w-2/3 rounded bg-cream" />
          <div className="mt-2 h-4 w-1/3 rounded bg-cream" />
        </div>
      ))}
    </div>
  );
}
