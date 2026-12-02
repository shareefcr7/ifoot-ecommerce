"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { Eye, Heart, X } from "lucide-react";
import { useStore } from "@/frontend/components/store-provider";
import { ProductPurchase } from "@/frontend/components/product-purchase";
import { Price } from "@/frontend/components/price";
import type { ProductSummary } from "@/backend/services/catalog";

export function ProductCard({ product, className = "" }: { product: ProductSummary; className?: string }) {
  const { wishlist, toggleWishlist } = useStore();
  const dialog = useRef<HTMLDialogElement>(null);
  const [view, setView] = useState(0);
  const wished = wishlist.includes(product.id);
  const [main, hover] = product.images;
  const discount = product.compareAtPrice && product.compareAtPrice > product.price ? Math.round((1 - product.price / product.compareAtPrice) * 100) : 0;
  const badge = discount > 0 ? `-${discount}%` : product.isNew ? "New" : product.bestSeller ? "Best seller" : "";
  const open = () => {
    setView(0);
    dialog.current?.showModal();
  };

  return (
    <article className={`group relative ${className}`} data-reveal>
      {/* one fixed 5:4 frame for every product; the photos are styled shots (not cut-outs), so they fill the frame, centred */}
      <div className="relative aspect-[5/4] overflow-hidden bg-cream">
        <Link href={`/product/${product.slug}`} aria-label={product.name} className="absolute inset-0">
          {main && (
            <Image
              src={main}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 40vw, 70vw"
              className="object-cover object-center transition duration-700 ease-luxe group-hover:scale-[1.04]"
            />
          )}
          {hover && (
            <Image
              src={hover}
              alt=""
              fill
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="object-cover opacity-0 transition duration-700 ease-luxe group-hover:opacity-100"
            />
          )}
        </Link>

        {badge && <span className="caps pointer-events-none absolute top-3 left-3 bg-ink px-2 py-1 text-[9px] text-ivory">{badge}</span>}

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-pressed={wished}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-2 right-2 grid size-10 place-items-center transition-colors hover:text-crimson"
        >
          <Heart className={`size-[18px] ${wished ? "fill-crimson text-crimson" : ""}`} strokeWidth={1.6} />
        </button>

        {/* reference: a round black disc appears over the shoe on hover (pointer devices only; the View button below covers touch and keyboard) */}
        <button
          type="button"
          onClick={open}
          tabIndex={-1}
          aria-hidden
          className="caps absolute top-1/2 left-1/2 hidden size-24 -translate-1/2 scale-75 place-items-center rounded-full bg-ink text-[10px] text-ivory opacity-0 transition duration-500 ease-luxe group-hover:scale-100 group-hover:opacity-100 hover:bg-crimson [@media(hover:hover)]:grid"
        >
          Quick view
        </button>
      </div>

      <div className="mt-3 space-y-1.5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
          <h3 className="caps min-w-0 text-[11px] leading-snug">
            <Link href={`/product/${product.slug}`} className="hover:text-crimson">
              {product.name}
            </Link>
          </h3>
          <div className="shrink-0 sm:text-right">
            <Price price={product.price} compareAt={product.compareAtPrice} />
          </div>
        </div>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted">
          <span className="truncate">{product.category.name}</span>
          {product.sample && <span className="border border-dashed border-crimson/50 px-1 text-[9px] leading-4 tracking-wider text-crimson uppercase">Sample</span>}
        </p>
        <p className="text-[11px] text-muted">
          EU {product.sizes[0]}–{product.sizes.at(-1)} · {product.colours.join(", ") || "1 colour"}
        </p>
        <div className="flex gap-2 pt-1.5">
          <button type="button" onClick={open} className="btn-primary h-10 min-h-10 min-w-0 flex-1 px-2 text-[10px] tracking-[0.08em] whitespace-nowrap sm:tracking-[0.2em]">
            Add to Cart
          </button>
          <button type="button" onClick={open} className="grid size-10 shrink-0 place-items-center border border-ink/25 transition-colors hover:border-ink hover:bg-ink hover:text-ivory" aria-label={`Quick view ${product.name}`} title="Quick view">
            <Eye className="size-4" strokeWidth={1.6} />
          </button>
        </div>
      </div>

      <dialog
        ref={dialog}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
        className="m-auto max-h-[92dvh] w-[min(58rem,calc(100%-1.5rem))] bg-ivory p-0 text-ink"
        aria-label={`${product.name} quick view`}
      >
        <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="absolute top-3 right-3 z-10 grid size-11 place-items-center hover:text-crimson">
          <X className="size-5" />
        </button>
        <div className="grid gap-6 p-5 md:grid-cols-2 md:gap-10 md:p-8">
          <div>
            <div className="relative aspect-[5/4] bg-cream">
              {product.images[view] && <Image src={product.images[view]} alt={`${product.name}, view ${view + 1}`} fill sizes="(min-width: 768px) 26rem, 90vw" className="object-contain" />}
              {badge && <span className="caps absolute top-3 left-3 bg-ink px-2 py-1 text-[9px] text-ivory">{badge}</span>}
            </div>
            {product.images.length > 1 && (
              <div className="caps mt-2 flex items-center justify-between text-[10px]">
                <p>
                  <button type="button" disabled={view === 0} onClick={() => setView((v) => v - 1)} className="py-2 hover:text-crimson disabled:text-ink/30">
                    Back
                  </button>
                  {" / "}
                  <button type="button" disabled={view >= product.images.length - 1} onClick={() => setView((v) => v + 1)} className="py-2 hover:text-crimson disabled:text-ink/30">
                    Next
                  </button>
                </p>
                <p aria-live="polite">
                  {view + 1} / {product.images.length}
                </p>
              </div>
            )}
          </div>
          <div className="space-y-5 md:pt-2">
            <div className="pr-10">
              <h2 className="caps text-base">{product.name}</h2>
              <div className="mt-2">
                <Price price={product.price} compareAt={product.compareAtPrice} large />
              </div>
              <p className="mt-1 text-xs text-muted">Code: {product.code}</p>
            </div>
            <ProductPurchase product={product} onAdded={() => dialog.current?.close()} />
            <Link href={`/product/${product.slug}`} className="caps relative inline-block text-[10px] underline-offset-4 hover:underline">
              View details
              <span aria-hidden className="absolute -top-0.5 -right-2 size-1.5 rounded-full bg-crimson" />
            </Link>
          </div>
        </div>
      </dialog>
    </article>
  );
}
