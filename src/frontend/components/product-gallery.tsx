"use client";

import Image from "next/image";
import { useState } from "react";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");

  return (
    <div className="flex min-w-0 flex-col-reverse items-start gap-3 md:flex-row">
      {images.length > 1 && (
        <div className="flex gap-3 md:flex-col" role="tablist" aria-label="Product images">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`Image ${i + 1}`}
              onClick={() => setActive(i)}
              className="relative size-20 shrink-0 overflow-hidden border border-transparent bg-cream opacity-60 transition hover:opacity-100 aria-selected:border-ink aria-selected:opacity-100"
            >
              <Image src={src} alt="" fill sizes="80px" className="object-contain" />
            </button>
          ))}
        </div>
      )}
      <div
        className={`relative aspect-[5/4] w-full min-w-0 flex-1 overflow-hidden bg-cream ${zoom ? "cursor-zoom-out" : "cursor-zoom-in"}`}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
        }}
        onMouseLeave={() => setZoom(false)}
        onClick={() => setZoom((z) => !z)}
      >
        <Image
          src={images[active]}
          alt={`${name} — image ${active + 1} of ${images.length}`}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-contain transition-transform duration-300"
          style={{ transform: zoom ? "scale(2.2)" : "scale(1)", transformOrigin: origin }}
        />
        <span className="caps pointer-events-none absolute right-3 bottom-3 bg-ink/80 px-2.5 py-1.5 text-[9px] text-ivory">
          {zoom ? "Click to exit zoom" : "Click to zoom"}
        </span>
      </div>
    </div>
  );
}
