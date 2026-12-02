"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Pause, Play } from "lucide-react";
import { useStore } from "@/frontend/components/store-provider";
import { formatPrice } from "@/lib/config";
import type { ProductSummary } from "@/backend/services/catalog";

/** "Lace Pointed Mule — Noir" -> ["Lace Pointed Mule", "Noir"] */
const splitName = (p: ProductSummary) => {
  const [base, variant] = p.name.split(" — ");
  return [base, variant ?? p.colours[0] ?? p.name] as const;
};

/**
 * Pick the style with the most colourways (products sharing a base name), so the swatches are
 * colours of one style, as in the reference. Falls back to the first three products.
 */
function pickSpotlight(products: ProductSummary[]) {
  const groups = new Map<string, ProductSummary[]>();
  for (const p of products) groups.set(splitName(p)[0], [...(groups.get(splitName(p)[0]) ?? []), p]);
  const best = [...groups.values()].sort((a, b) => b.length - a.length)[0] ?? [];
  return (best.length > 1 ? best : products).slice(0, 3);
}

const steps = ["Choose your colour", "Select your size", "Order on WhatsApp — we confirm delivery to your address"];

export function DeliverSpotlight({ catalog }: { catalog: ProductSummary[] }) {
  const [products] = useState(() => pickSpotlight(catalog));
  const root = useRef<HTMLElement>(null);
  const shoe = useRef<HTMLDivElement>(null);
  const { addToCart } = useStore();
  const [index, setIndex] = useState(0);
  const [size, setSize] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [auto, setAuto] = useState(true); // cycles colourways until the shopper picks one
  const [hovered, setHovered] = useState(false);
  const product = products[index];
  const [base, variant] = splitName(product);

  // Reference motion: the shoe glides in from the right edge, and again on every colour change.
  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(shoe.current, { xPercent: 70, opacity: 0, rotate: 4 }, { xPercent: 0, opacity: 1, rotate: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });
      });
    },
    { scope: root },
  );
  // auto-cycle only while on screen, not hovered, and not for reduced motion
  useEffect(() => {
    if (!auto || hovered || products.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(root.current!);
    const t = setInterval(() => visible && document.visibilityState === "visible" && choose((index + 1) % products.length), 4500);
    return () => {
      clearInterval(t);
      io.disconnect();
    };
  });

  function choose(i: number) {
    if (i === index) return;
    setIndex(i);
    setSize((s) => (s && products[i].sizes.includes(s) ? s : null));
    setError("");
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo(shoe.current, { xPercent: 45, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.8, ease: "power3.out" });
    }
  }

  function shop() {
    if (!size) return setError("Please select your size");
    addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      code: product.code,
      image: product.images[0] ?? "",
      price: product.price,
      sizes: product.sizes,
      size,
      colour: product.colours[0] ?? "Standard",
      quantity: 1,
      stock: product.stock,
    });
  }

  return (
    <section ref={root} aria-labelledby="deliver-title" className="overflow-hidden bg-ivory py-20 md:py-28" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div className="container-x flex flex-col items-center text-center">
        <p className="caps inline-block border border-ink px-2 py-1 text-[10px]">We Deliver</p>
        <h2 id="deliver-title" className="mt-5 text-4xl font-extrabold tracking-tight text-ink uppercase sm:text-6xl lg:text-7xl">
          {base}
        </h2>
        <p className="mt-3 text-[11px] tracking-[0.25em] text-muted uppercase sm:text-xs">Handmade in Faroke · Ordered on WhatsApp · Delivered to your door</p>

        {/* Product stage: fixed aspect box, image fully visible (contain), so nothing shifts or crops */}
        <div className="relative mt-10 aspect-[5/4] w-full max-w-lg">
          <div ref={shoe} className="absolute inset-0 flex items-center justify-center">
            {/* natural aspect inside a fixed stage: whole product, rounded corners hug the photo, no layout shift */}
            <Image
              key={product.id}
              src={product.images[0]}
              alt={`${product.name}, ${variant}`}
              width={1200}
              height={900}
              sizes="(min-width: 640px) 36rem, 90vw"
              className="h-auto max-h-full w-full object-contain shadow-2xl shadow-maroon/15"
            />
          </div>
        </div>
        <div aria-hidden className="mx-auto h-4 w-2/3 max-w-md rounded-[50%] bg-ink/10 blur-md" />

        <div className="mt-10 w-full max-w-xl space-y-6 text-left">
          <div>
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-lg text-muted" aria-live={auto ? "off" : "polite"}>
                Colour : <span className="text-ink">{variant}</span>
              </p>
              {products.length > 1 && (
                <button type="button" onClick={() => setAuto((a) => !a)} className="caps inline-flex min-h-11 items-center gap-2 text-[10px] text-muted hover:text-ink motion-reduce:hidden">
                  {auto ? <Pause className="size-3.5" /> : <Play className="size-3.5" />} {auto ? "Pause" : "Auto-play"}
                </button>
              )}
            </div>
            <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="Colour">
              {products.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={i === index}
                  aria-label={splitName(p)[1]}
                  onClick={() => {
                    setAuto(false);
                    choose(i);
                  }}
                  className="relative aspect-[5/3] overflow-hidden border border-transparent bg-cream opacity-60 transition hover:border-ink/40 hover:opacity-100 aria-checked:border-ink aria-checked:opacity-100 aria-checked:ring-1 aria-checked:ring-ink"
                >
                  {p.images[0] ? <Image src={p.images[0]} alt="" fill sizes="10rem" className="object-cover object-center" /> : <span className="absolute inset-0 grid place-items-center text-[10px] text-muted">{splitName(p)[1]}</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 text-lg text-muted">Size :</span>
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                disabled={product.stock < 1}
                aria-pressed={size === s}
                onClick={() => {
                  setAuto(false);
                  setSize(s);
                  setError("");
                }}
                className="min-h-11 min-w-11 border border-transparent bg-cream px-2 text-sm font-medium text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:text-ink/30 disabled:line-through aria-pressed:bg-ink aria-pressed:text-ivory"
              >
                {s}
              </button>
            ))}
          </div>

          <p className="text-sm text-muted">
            {formatPrice(product.price)} · <span className={product.stock > 0 ? "font-medium text-[#1f8f4e]" : "text-crimson"}>{product.stock > 0 ? "In stock" : "Out of stock"}</span>
          </p>
          {error && (
            <p role="alert" className="text-sm text-crimson">
              {error}
            </p>
          )}
          <div className="flex flex-col items-center gap-3">
            <button type="button" onClick={shop} disabled={product.stock < 1} className="btn-primary w-full max-w-sm">
              Tap to Shop
            </button>
            <Link href={`/product/${product.slug}`} className="text-xs tracking-[0.2em] uppercase underline underline-offset-4">
              View details
            </Link>
          </div>
        </div>

        <ol className="mt-14 grid w-full max-w-4xl gap-4 border-t border-line pt-10 text-left sm:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s} className="flex gap-3">
              <span className="display text-3xl text-crimson">{i + 1}</span>
              <span className="pt-2 text-sm text-muted">{s}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
