"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { brand } from "@/lib/config";

const KEY = "ifoot-intro-seen";
const noop = () => () => {};

/** Runs in <head> before first paint so returning visitors never see the overlay flash. */
export const introHeadScript = `try{if(sessionStorage.getItem("${KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.introSeen="1"}catch(e){}`;

/**
 * Brand opening shown once per browser session on the homepage.
 * With NEXT_PUBLIC_INTRO_VIDEO set, desktop plays that real campaign film; mobile always gets the
 * lightweight title sequence. Without a film, the sequence uses real iFoot photography as stills.
 */
export function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const [finished, setFinished] = useState(false);
  const seen = useSyncExternalStore(noop, () => Boolean(document.documentElement.dataset.introSeen), () => false);
  const useVideo = useSyncExternalStore(noop, () => Boolean(brand.introVideo) && matchMedia("(min-width: 768px)").matches, () => false);
  const done = finished || seen;

  useEffect(() => {
    if (done) return;
    document.documentElement.style.overflow = "hidden";
    return () => void (document.documentElement.style.overflow = "");
  }, [done]);

  function finish(scrollTo?: string) {
    sessionStorage.setItem(KEY, "1");
    gsap.to(root.current, {
      yPercent: -100,
      duration: 1,
      ease: "power4.inOut",
      onComplete: () => {
        document.documentElement.dataset.introSeen = "1";
        setFinished(true);
        if (scrollTo) document.getElementById(scrollTo)?.scrollIntoView({ behavior: "smooth" });
      },
    });
  }

  useGSAP(
    () => {
      if (done || useVideo) return;
      const mobile = matchMedia("(max-width: 767px)").matches;
      const s = mobile ? 0.7 : 1; // shorter on phones
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        // Scene 1: logo + tagline
        .fromTo(".intro-light", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 1.6 * s })
        .fromTo(".intro-logo", { clipPath: "inset(0 100% 0 0)", opacity: 1 }, { clipPath: "inset(0 0% 0 0)", duration: 1.3 * s, ease: "power4.inOut" }, "<0.2")
        .from(".intro-tag span", { yPercent: 110, opacity: 0, stagger: 0.07 * s, duration: 0.8 * s }, "-=0.3")
        .to(".intro-scene-1", { opacity: 0, scale: 0.96, duration: 0.8 * s, delay: 0.7 * s })
        // Scene 2: product still, camera-style push towards the footwear
        .fromTo(".intro-photo", { clipPath: "inset(18% 30% 18% 30% round 24px)", scale: 1.25 }, { clipPath: "inset(0% 0% 0% 0% round 0px)", scale: 1.05, duration: 1.6 * s, ease: "power4.inOut", immediateRender: false }, "-=0.4")
        .to(".intro-photo img", { scale: 1.18, xPercent: -4, yPercent: 6, duration: 3 * s, ease: "none" }, "<")
        // Scene 3: enter the store
        .from(".intro-final > *", { y: 40, opacity: 0, stagger: 0.15, duration: 0.9 * s }, "-=1.6");
    },
    { scope: root, dependencies: [done, useVideo] },
  );

  if (done) return null;

  return (
    <div id="ifoot-intro" ref={root} className="fixed inset-0 z-[100] overflow-hidden bg-ink text-ivory" role="dialog" aria-label="iFoot brand introduction">
      {useVideo ? (
        <video className="absolute inset-0 size-full object-cover" src={brand.introVideo} autoPlay muted playsInline poster="/images/editorial/high-heels-001-wide.webp" onEnded={() => finish()} />
      ) : (
        <>
          <div className="intro-light absolute inset-0 bg-[radial-gradient(ellipse_at_center,#920f2b_0%,#500d20_45%,#171313_100%)] opacity-0" />

          <div className="intro-scene-1 absolute inset-0 grid place-items-center">
            <div className="flex flex-col items-center gap-6 px-6">
              <Image src="/brand/logo-light.png" alt="iFoot" width={632} height={191} priority className="intro-logo h-auto w-[min(70vw,26rem)] opacity-0" />
              <p className="intro-tag overflow-hidden font-serif text-2xl italic md:text-4xl" aria-label={brand.tagline}>
                {brand.tagline.split(" ").map((w, i) => (
                  <span key={i} className="mr-[0.25em] inline-block" aria-hidden>
                    {w}
                  </span>
                ))}
              </p>
            </div>
          </div>

          <div className="intro-photo absolute inset-0 [clip-path:inset(50%_50%_50%_50%)]">
            <Image src="/images/editorial/high-heels-001-wide.webp" alt="" fill priority sizes="100vw" className="bg-[#eae0d8] object-contain md:object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-maroon/85 via-ink/25 to-transparent" />
            <div className="intro-final absolute inset-x-0 bottom-0 flex flex-col items-center gap-6 px-6 pb-20 text-center text-ivory md:pb-28">
              <p className="eyebrow text-champagne">{brand.name} · Since {brand.founded}</p>
              <h1 className="display text-5xl md:text-8xl">
                Every Step. <em className="text-champagne">Every Story.</em> iFoot.
              </h1>
              <button type="button" onClick={() => finish("collections")} className="btn-light">
                Shop Collection
              </button>
            </div>
          </div>
        </>
      )}

      <button type="button" onClick={() => finish()} className="absolute top-5 right-5 z-10 border border-ivory/40 bg-ink/40 px-5 py-2.5 text-ivory text-[11px] font-semibold tracking-[0.2em] uppercase backdrop-blur">
        Skip Intro
      </button>
    </div>
  );
}
