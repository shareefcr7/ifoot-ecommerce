import Image from "next/image";
import Link from "next/link";
import { brand } from "@/lib/config";

export function AboutView() {
  return (
    <>
      <section className="container-x grid gap-12 py-12 md:py-20 lg:grid-cols-2 lg:items-center">
        <div data-reveal-stagger>
          <p className="eyebrow">About Us</p>
          <h1 className="display mt-4 text-6xl md:text-7xl">
            Step into Comfort, <em className="text-crimson">Walk with Confidence</em>
          </h1>
          <p className="mt-8 leading-relaxed text-muted">
            Founded in {brand.founded} by {brand.founder}, iFoot (a unit of {brand.company}) has become a trusted name in Kerala&apos;s footwear industry. Based in Faroke,
            Kozhikode, we specialise in crafting handmade shoes and wedding chappals that blend comfort, style and durability.
          </p>
          <p className="mt-4 leading-relaxed text-muted">
            From the very beginning, our vision has been to offer premium-quality, long-lasting footwear that&apos;s both stylish and affordable. By embracing modern materials and
            innovative techniques, we&apos;ve evolved while staying rooted in craftsmanship. Under the leadership of Managing Director {brand.managingDirector}, iFoot continues to
            grow with a strong commitment to quality, innovation and customer satisfaction.
          </p>
        </div>
        <div className="relative aspect-[16/9] overflow-hidden" data-reveal>
          <Image src="/images/editorial/mules-black-lace-001-wide.webp" alt="A pair of black lace mules (AI-generated concept image)" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </div>
      </section>

      <section className="bg-ink py-16 text-ivory md:py-20">
        <dl className="container-x grid grid-cols-2 gap-8 lg:grid-cols-4" data-reveal-stagger>
          {brand.facts.map((f) => (
            <div key={f.label} className="border-t border-ivory/20 pt-5">
              <dd className="display text-5xl text-champagne md:text-6xl">{f.value}</dd>
              <dt className="mt-2 text-xs tracking-wider text-ivory/70 uppercase">{f.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section className="container-x py-20 text-center" data-reveal>
        <p className="eyebrow">Visit our wholesale outlet</p>
        <address className="display mt-4 text-3xl not-italic md:text-4xl">{brand.address.join(", ")}</address>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/shop" className="btn-primary">Shop the collection</Link>
          <Link href="/contact" className="btn-outline">Contact us</Link>
        </div>
      </section>
    </>
  );
}
