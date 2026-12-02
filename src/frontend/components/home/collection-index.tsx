"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";

type Item = { href: string; title: string; subtitle: string; image: string; count?: number };

/**
 * Editorial collection index: large collection names on the left; the photograph on the right
 * crossfades to whichever name is hovered or focused. On phones each row carries its own photo.
 */
export function CollectionIndex({ items }: { items: Item[] }) {
  const [active, setActive] = useState(0);

  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
      <ol className="border-t border-ink/15">
        {items.map((c, i) => (
          <li key={c.href} className="border-b border-ink/15">
            <Link
              href={c.href}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className="group grid grid-cols-[4.5rem_1fr_auto] items-center gap-4 py-4 sm:grid-cols-[6rem_1fr_auto] lg:grid-cols-[3rem_1fr_auto] lg:py-6"
            >
              <span className="relative aspect-square overflow-hidden bg-cream lg:hidden">
                {c.image ? <Image src={c.image} alt="" fill sizes="6rem" className="object-cover object-center" /> : <NoPhoto />}
              </span>
              <span className="caps hidden text-[10px] text-muted lg:block">{String(i + 1).padStart(2, "0")}</span>
              <span className="min-w-0">
                <span className={`display block text-3xl transition-colors duration-300 sm:text-4xl xl:text-5xl ${active === i ? "lg:text-crimson" : ""} group-hover:text-crimson`}>{c.title}</span>
                <span className="mt-1 block text-sm text-muted">
                  {c.subtitle}
                  {!!c.count && ` · ${c.count} ${c.count === 1 ? "style" : "styles"}`}
                </span>
              </span>
              <ArrowUpRight className="size-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-crimson" />
            </Link>
          </li>
        ))}
      </ol>

      <div aria-hidden className="relative hidden aspect-square self-start overflow-hidden bg-cream lg:sticky lg:top-28 lg:block">
        {items.map((c, i) => (
          <div key={c.href} className={`absolute inset-0 transition-[opacity,scale] duration-[900ms] ease-luxe ${active === i ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"}`}>
            {c.image ? <Image src={c.image} alt="" fill sizes="45vw" className="object-cover object-center" /> : <NoPhoto large />}
          </div>
        ))}
        <p className="caps absolute bottom-0 left-0 bg-ink px-3 py-2 text-[10px] text-ivory">{items[active]?.title}</p>
      </div>
    </div>
  );
}

/** Collection without a photo yet (e.g. Handmade Shoes): branded tile rather than an empty grey box. Add a real photo in Admin → Categories. */
export function NoPhoto({ large = false }: { large?: boolean }) {
  return (
    <span className="absolute inset-0 grid place-items-center bg-maroon">
      <Image src="/brand/logo-light.png" alt="" width={632} height={191} className={large ? "w-1/3" : "w-3/4"} />
    </span>
  );
}
