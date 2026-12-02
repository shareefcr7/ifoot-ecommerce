"use client";

import Form from "next/form";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import type { ProductFilters } from "@/backend/services/catalog";

type Props = {
  filters: ProductFilters;
  facets: { sizes: number[]; colours: string[] };
  categories: { slug: string; name: string }[] | null;
};

const priceRanges = [
  ["", "Any price"],
  ["0-999", "Under ₹1,000"],
  ["1000-1999", "₹1,000 – ₹1,999"],
  ["2000-2999", "₹2,000 – ₹2,999"],
  ["3000-", "₹3,000 & above"],
];

/** Plain GET form: filters live in the URL, so results are shareable and work without JS. */
export function FilterForm({ filters, facets, categories }: Props) {
  const pathname = usePathname();
  const price = filters.min || filters.max ? `${filters.min ?? 0}-${filters.max ?? ""}` : "";
  const [open, setOpen] = useState(false);
  const active = [filters.category && categories, price, filters.size, filters.colour].filter(Boolean).length;

  return (
    <Form
      action={pathname}
      key={JSON.stringify(filters)}
      onChange={(e) => (e.target as HTMLElement).tagName === "SELECT" && e.currentTarget.requestSubmit()}
      onSubmit={(e) => {
        // drop empty fields so URLs stay clean
        const els = Array.from(e.currentTarget.elements) as HTMLInputElement[];
        for (const el of els) if (!el.value) el.disabled = true;
        setTimeout(() => els.forEach((el) => (el.disabled = false)));
      }}
      className="sticky top-16 z-30 -mx-5 flex flex-wrap items-end gap-3 border-y border-ink/10 bg-ivory/95 px-5 py-4 backdrop-blur md:top-20 md:-mx-10 md:px-10"
    >
      <input type="search" name="q" defaultValue={filters.q} placeholder="Search footwear…" aria-label="Search products" className="input min-w-0 flex-1 lg:w-56 lg:flex-none" />
      <button type="button" aria-expanded={open} aria-controls="filter-fields" onClick={() => setOpen((o) => !o)} className="caps flex h-[46px] items-center gap-2 border border-ink px-4 text-[10px] lg:hidden">
        <SlidersHorizontal className="size-4" /> Filters{active > 0 && ` (${active})`}
      </button>
      <div id="filter-fields" className={`${open ? "grid" : "hidden"} w-full grid-cols-2 gap-3 lg:flex lg:w-auto lg:flex-1 lg:items-end`}>
      {filters.flag && <input type="hidden" name="flag" value={filters.flag} />}
      {categories && (
        <Select name="category" label="Category" value={filters.category}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </Select>
      )}
      <Select name="price" label="Price" value={price}>
        {priceRanges.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </Select>
      <Select name="size" label="Size" value={filters.size?.toString()}>
        <option value="">All sizes</option>
        {facets.sizes.map((s) => (
          <option key={s} value={s}>
            EU {s}
          </option>
        ))}
      </Select>
      <Select name="colour" label="Colour" value={filters.colour}>
        <option value="">All colours</option>
        {facets.colours.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </Select>
      <Select name="sort" label="Sort" value={filters.sort} className="lg:ml-auto">
        <option value="new">Newest</option>
        <option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option>
        <option value="name">Name</option>
      </Select>
      </div>
      <noscript>
        <button className="btn-primary">Apply</button>
      </noscript>
    </Form>
  );
}

function Select({ name, label, value, children, className = "" }: { name: string; label: string; value?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`min-w-0 lg:flex-none ${className}`}>
      <span className="label">{label}</span>
      <select name={name} defaultValue={value ?? ""} className="input cursor-pointer appearance-none pr-9 lg:min-w-36">
        {children}
      </select>
    </label>
  );
}
