"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
import { useGSAP } from "@gsap/react";
import { ArrowRight } from "lucide-react";

type Item = { href: string; label: string; image: string };

// items repeat around the full wheel so it never looks empty while turning; 10 wedges leave each photo its own arc
const SEGMENTS = 10;
const STEP = 360 / SEGMENTS;
const tones = ["#6F102A", "#5E0E25"]; // burgundy / maroon wedges

/**
 * Reference 2: a large wheel anchored on the right edge, half visible, with footwear on each wedge.
 * It turns slowly and continuously (shoes counter-rotate to stay upright), pauses on hover/focus, and stays still for reduced motion.
 */
export function CollectionWheel({ items }: { items: Item[] }) {
  const root = useRef<HTMLElement>(null);
  const wheel = useRef<HTMLDivElement>(null);
  const ring = Array.from({ length: SEGMENTS }, (_, i) => items[i % items.length]);
  // wedge i is centred on the item at rotate(i*STEP), which sits at 9 o'clock (270deg in conic terms)
  const wedges = ring.map((_, i) => `${tones[i % tones.length]} ${i * STEP}deg ${(i + 1) * STEP}deg`).join(", ");

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        // one turn per 80s; only runs while the section is on screen
        const spin = gsap.fromTo(wheel.current, { "--spin": "0deg" }, { "--spin": "-360deg", duration: 80, ease: "none", repeat: -1, paused: true });
        const st = ScrollTrigger.create({ trigger: root.current, onToggle: (self) => (self.isActive ? spin.play() : spin.pause()) });
        const stage = wheel.current!.parentElement!;
        const stop = () => spin.pause();
        const go = () => st.isActive && spin.play();
        stage.addEventListener("mouseenter", stop);
        stage.addEventListener("mouseleave", go);
        stage.addEventListener("focusin", stop);
        stage.addEventListener("focusout", go);
        return () => {
          stage.removeEventListener("mouseenter", stop);
          stage.removeEventListener("mouseleave", go);
          stage.removeEventListener("focusin", stop);
          stage.removeEventListener("focusout", go);
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="view-collection-title" className="relative overflow-hidden bg-maroon text-ivory">
      <div className="container-x grid items-center gap-8 pt-16 lg:min-h-[40rem] lg:py-0">
        <div className="relative z-10 lg:max-w-[42%] lg:py-28" data-reveal-stagger>
          <p className="eyebrow text-champagne">iFoot · Handmade since 2010</p>
          <h2 id="view-collection-title" className="display mt-4 text-5xl md:text-7xl">
            View <em className="text-champagne">Collection</em>
          </h2>
          <p className="mt-5 max-w-sm leading-relaxed text-ivory/70">Casual shoes, heels, wedding chappals and handmade styles — crafted in our Faroke workshop.</p>
          <p className="mt-8 text-xs tracking-[0.2em] text-ivory/55 uppercase">Available on WhatsApp &amp; at our Calicut outlet</p>
          <Link href="/collections" className="btn-light mt-6">
            View Collection <ArrowRight className="size-4" />
          </Link>
        </div>

        {/* Stage: the wheel is centred on the screen's right edge so its left half shows; phones see the whole half circle, desktop bleeds it off the top and bottom */}
        <div className="relative -mx-5 h-[30rem] overflow-hidden sm:h-[36rem] md:-mx-10 lg:absolute lg:inset-y-0 lg:right-0 lg:mx-0 lg:h-auto lg:w-[55%]" aria-label="Collections">
          <div
            ref={wheel}
            className="absolute top-1/2 right-0 aspect-square h-full translate-x-1/2 -translate-y-1/2 rounded-full lg:h-[160%]"
            style={{ background: `conic-gradient(from ${270 - STEP / 2}deg, ${wedges})`, rotate: "var(--spin)", "--spin": "0deg" } as React.CSSProperties}
          >
            {ring.map((item, i) => (
              <div key={i} className="pointer-events-none absolute inset-0" style={{ transform: `rotate(${i * STEP}deg)` }}>
                <Link
                  href={item.href}
                  aria-label={item.label}
                  tabIndex={i < items.length ? 0 : -1}
                  aria-hidden={i >= items.length}
                  className="group pointer-events-auto absolute top-1/2 left-[5%] flex aspect-square w-[20%] -translate-y-1/2 items-center justify-center"
                  style={{ rotate: `calc(${-i * STEP}deg - var(--spin))` }}
                >
                  <Image src={item.image} alt="" width={800} height={600} sizes="(min-width: 1024px) 16rem, 30vw" className="h-auto max-h-full w-full object-contain shadow-2xl shadow-black/40 transition-transform duration-500 group-hover:scale-110" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
