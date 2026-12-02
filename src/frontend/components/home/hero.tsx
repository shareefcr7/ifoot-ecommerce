"use client";

import { getImageProps } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Pause, Play } from "lucide-react";
import { brand } from "@/lib/config";

export type HeroSlide = { src: string; mobileSrc?: string; alt: string; label: string; href: string };

// Fallback when no active banners exist in /admin/banners.
// AI-generated concept images (one pair each), composed portrait so cover never cuts the shoes
const builtInSlides: HeroSlide[] = [
  { src: "/images/hero/hero-high-heels-001.webp", alt: "A pair of crimson patent slingbacks (AI-generated concept image)", label: "High Heel Sandals", href: "/collections/high-heel-sandals" },
  { src: "/images/hero/hero-mules-black-lace-001.webp", alt: "A pair of black lace pointed mules (AI-generated concept image)", label: "Fashionable Footwear", href: "/collections/fashionable-footwear" },
  { src: "/images/hero/hero-mules-champagne-lace-001.webp", alt: "A pair of champagne lace pointed mules (AI-generated concept image)", label: "Ladies Casual Shoes", href: "/collections/ladies-casual-shoes" },
];
const INTERVAL = 6000;

/**
 * Campaign hero: deep-maroon type panel beside a full-height footwear photograph.
 * The portrait photo fills a half-width column, so it stays sharp instead of being blown up to full width.
 */
export function Hero({ slides: fromDb = [] }: { slides?: HeroSlide[] }) {
  const slides = fromDb.length ? fromDb : builtInSlides;
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false); // user's pause button
  const [hovered, setHovered] = useState(false);

  // auto-advance; off for reduced motion (the dots still work)
  useEffect(() => {
    if (paused || hovered || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % slides.length), INTERVAL);
    return () => clearTimeout(t);
  }, [active, paused, hovered, slides.length]);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ defaults: { ease: "power4.out" } })
          .fromTo(".hero-photo", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "power4.inOut" })
          .fromTo(".hero-line > span", { yPercent: 110 }, { yPercent: 0, duration: 1.2, stagger: 0.12 }, 0.3)
          .fromTo(".hero-fade", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.1 }, 1);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="grid bg-maroon text-ivory lg:min-h-[calc(100svh-6.5rem)] lg:grid-cols-[1.05fr_1fr]">
      {/* auto-advancing slides: crossfade + slow push-in; pauses on hover/focus and with the pause button */}
      <div
        className="hero-photo relative order-1 aspect-[16/10] overflow-hidden bg-[#ece2db] lg:order-2 lg:aspect-auto"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        aria-roledescription="carousel"
        aria-label="Featured footwear"
      >
        {slides.map((s, i) => (
          <div key={`${s.src}-${i}`} aria-hidden={i !== active} className={`absolute inset-0 transition-opacity duration-[1400ms] ease-in-out ${i === active ? "opacity-100" : "opacity-0"}`}>
            <SlideImage slide={s} priority={i === 0} className={`absolute inset-0 size-full object-cover object-center ${i === active ? "kenburns animate-[kenburns_7s_ease-out_both]" : ""}`} />
          </div>
        ))}
        {/* scrim keeps the caption and dots legible on the light backdrop */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/55 to-transparent" />
        <div data-overlay className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-1 p-3 md:p-5">
          <Link href={slides[active].href} className="caps group inline-flex min-h-8 items-center gap-2 text-[10px] text-ivory" aria-live={paused ? "polite" : "off"}>
            <span className="text-champagne">{String(active + 1).padStart(2, "0")}</span> {slides[active].label}
            <ArrowRight className="size-3.5 transition group-hover:translate-x-1" />
          </Link>
          <div className="-ml-2 flex items-center">
            {slides.map((s, i) => (
              <button
                key={`${s.src}-${i}`}
                type="button"
                aria-label={`Show slide ${i + 1}: ${s.label}`}
                aria-current={i === active}
                onClick={() => setActive(i)}
                className="group grid h-11 w-8 place-items-center"
              >
                <span className={`block h-0.5 transition-all duration-500 ${i === active ? "w-7 bg-ivory" : "w-4 bg-ivory/45 group-hover:bg-ivory/80"}`} />
              </button>
            ))}
            <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play slideshow" : "Pause slideshow"} className="grid size-11 place-items-center text-ivory">
              {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
            </button>
          </div>
        </div>
      </div>

      <div className="relative order-2 flex flex-col justify-center overflow-hidden px-5 py-14 md:px-10 lg:order-1 lg:py-20 xl:px-16">
        <div aria-hidden className="pointer-events-none absolute -top-1/3 -left-1/4 size-[70vmax] rounded-full bg-[radial-gradient(closest-side,rgb(167_25_48/0.35),transparent)]" />
        <p className="hero-fade caps relative text-champagne">
          {brand.name} · Handmade in Kerala since {brand.founded}
        </p>
        <h1 className="relative mt-6 font-serif text-[clamp(2.6rem,6.4vw,6.2rem)] leading-[0.98] font-medium tracking-[-0.01em] uppercase">
          <span className="hero-line block overflow-hidden pb-[0.06em]">
            <span className="block">Where every</span>
          </span>
          <span className="hero-line block overflow-hidden pb-[0.06em]">
            <span className="block">
              <em className="text-champagne normal-case">step</em> tells
            </span>
          </span>
          <span className="hero-line block overflow-hidden pb-[0.06em]">
            <span className="block">a story.</span>
          </span>
        </h1>
        <p className="hero-fade relative mt-7 max-w-md text-base leading-relaxed text-ivory/75">Discover footwear crafted for comfort, confidence and timeless style.</p>
        <div className="hero-fade relative mt-9 flex flex-wrap gap-3">
          <Link href="/collections" className="btn-light">
            Explore Collection <ArrowRight className="size-4" />
          </Link>
          <Link href="/shop" className="btn-ghost-light">
            Shop Now
          </Link>
        </div>
        <dl className="hero-fade relative mt-12 grid max-w-md grid-cols-3 gap-4 border-t border-ivory/15 pt-6">
          {brand.facts.slice(0, 3).map((f) => (
            <div key={f.label}>
              <dd className="display text-3xl text-ivory">{f.value}</dd>
              <dt className="mt-1 text-[10px] leading-snug tracking-wider text-ivory/60 uppercase">{f.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

// next/image only optimises local files and Cloudinary (next.config remotePatterns); other pasted URLs are served as-is
const optimisable = (src: string) => src.startsWith("/") || src.startsWith("https://res.cloudinary.com/");

/** Desktop image from lg (the two-column layout) up, mobile image below; one <img> so the slider is unchanged. */
function SlideImage({ slide, priority, className }: { slide: HeroSlide; priority: boolean; className: string }) {
  const common = { alt: slide.alt, fill: true, priority, sizes: "(min-width: 1024px) 48vw, 100vw" };
  const {
    props: { srcSet: desktop, src: desktopSrc, ...rest },
  } = getImageProps({ ...common, src: slide.src, unoptimized: !optimisable(slide.src) });
  const mobile = slide.mobileSrc ? getImageProps({ ...common, src: slide.mobileSrc, unoptimized: !optimisable(slide.mobileSrc) }).props : null;
  return (
    <picture>
      {mobile && <source media="(max-width: 1023px)" srcSet={mobile.srcSet ?? mobile.src} sizes={mobile.sizes} />}
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps */}
      <img {...rest} src={desktopSrc} srcSet={desktop} className={className} />
    </picture>
  );
}
