import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { Intro } from "@/frontend/components/intro";
import { CollectionIndex } from "@/frontend/components/home/collection-index";
import { CollectionWheel } from "@/frontend/components/home/collection-wheel";
import { DeliverSpotlight } from "@/frontend/components/home/deliver-spotlight";
import { Hero } from "@/frontend/components/home/hero";
import { ProductCard } from "@/frontend/components/product-card";
import { Price } from "@/frontend/components/price";
import { brand } from "@/lib/config";
import { getCategories, getFeaturedProducts, getHeroBanners, getProducts, getReviews, type ProductSummary } from "@/backend/services/catalog";

export async function HomeView() {
  const [categories, featured, arrivals, reviews, catalog, banners] = await Promise.all([
    getCategories(),
    getFeaturedProducts(),
    getProducts({ flag: "new" }, 4),
    getReviews(),
    getProducts(),
    getHeroBanners(),
  ]);

  return (
    <>
      <Intro />

      {/* B — CINEMATIC HERO */}
      <Hero slides={banners.map((b) => ({ src: b.desktopImage, mobileSrc: b.mobileImage || undefined, alt: b.alt || b.title, label: b.title, href: b.href || "/collections" }))} />

      {/* C — SHOP BY COLLECTION: editorial index */}
      <section id="collections" className="container-x scroll-mt-28 py-20 md:py-28">
        <SectionHeading label="Shop by collection" title={<>Find your <em>story</em></>} href="/collections" cta="All collections" />
        <div className="mt-12">
          <CollectionIndex
            items={[
              ...categories.map((c) => ({ href: `/collections/${c.slug}`, title: c.name, subtitle: c.description, image: c.image, count: c._count.products })),
              { href: "/shop?flag=new", title: "New Arrivals", subtitle: "Fresh from the workshop", image: "/images/products/mules-champagne-lace-001-detail.webp" },
            ]}
          />
        </div>
      </section>

      {/* D — FEATURED FOOTWEAR: two-up on phones (nothing runs off the edge), four-up on desktop */}
      {featured.length > 0 && (
        <section aria-labelledby="featured-title" className="border-y border-ink/10 bg-white py-16 md:py-24">
          <div className="container-x">
            <SectionHeading id="featured-title" label="Featured footwear" title={<>The <em>edit</em></>} href="/shop" cta="Shop all" />
            <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4 lg:gap-6">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* E — VIEW COLLECTION (Reference 2 wheel, now on deep maroon) */}
      <CollectionWheel
        items={[
          ...categories.filter((c) => c.image).map((c) => ({ href: `/collections/${c.slug}`, label: c.name, image: c.image })),
          { href: "/shop?flag=new", label: "New Arrivals", image: "/images/products/mules-champagne-lace-001.webp" },
        ]}
      />

      {/* F — WE DELIVER (Reference 1) */}
      {catalog.length > 0 && <DeliverSpotlight catalog={catalog} />}

      {/* NEW ARRIVALS (Reference 3): one calm colour field, products floating two by two with the line between rows */}
      {arrivals.length > 0 && (
        <section aria-labelledby="arrivals-title" className="bg-champagne py-20 md:py-28">
          <div className="container-x max-w-5xl text-center">
            <p className="caps tracking-[0.7em] text-crimson" data-reveal>
              iFoot
            </p>
            <h2 id="arrivals-title" className="display mt-4 text-6xl text-ink md:text-8xl" data-reveal>
              New Arrivals
            </h2>
            <p className="mt-1 text-2xl font-light text-ink/80 md:text-3xl" data-reveal>
              Collection
            </p>
            <ArrivalRow products={arrivals.slice(0, 2)} />
            <p className="mx-auto mt-14 max-w-md font-serif text-3xl leading-snug text-burgundy italic md:text-4xl" data-reveal>
              {brand.tagline}
            </p>
            {arrivals.length > 2 && <ArrivalRow products={arrivals.slice(2, 4)} />}
            <Link href="/shop?flag=new" className="btn-accent mt-10" data-reveal>
              Out Now — Shop New
            </Link>
          </div>
        </section>
      )}

      {/* G — BRAND STORY */}
      <section className="container-x grid gap-12 py-20 md:py-28 lg:grid-cols-2 lg:gap-20">
        <div className="relative aspect-[12/7] self-center overflow-hidden" data-reveal>
          <div className="absolute -inset-y-[6%] inset-x-0" data-parallax="0.12">
            <Image src="/images/editorial/mules-champagne-lace-001-wide.webp" alt="A pair of champagne lace mules (AI-generated concept image)" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-center" />
          </div>
        </div>
        <div className="flex flex-col justify-center" data-reveal-stagger>
          <p className="eyebrow">Our Story</p>
          <h2 className="display mt-4 text-5xl md:text-6xl">
            Step into Comfort. <em className="text-crimson">Walk with Confidence.</em>
          </h2>
          <p className="mt-6 leading-relaxed text-muted">
            Founded in {brand.founded} by {brand.founder}, iFoot — a unit of {brand.company} — has become a trusted name in Kerala&apos;s footwear industry. From
            Faroke, Kozhikode, we craft handmade shoes and wedding chappals that blend comfort, style and durability.
          </p>
          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
            {brand.facts.map((f) => (
              <div key={f.label} className="flex flex-col-reverse justify-end gap-2 border-t border-ink/20 pt-4">
                <dt className="text-[11px] leading-snug tracking-wider text-muted uppercase">{f.label}</dt>
                <dd className="display text-4xl text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* CRAFTSMANSHIP + WHY IFOOT */}
      {/* footer follows directly when there are no reviews: no light gap between two dark blocks */}
      <section className={`bg-ink py-20 text-ivory md:py-28 ${reviews.length ? "" : "-mb-24"}`}>
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div data-reveal-stagger>
            <p className="eyebrow text-champagne">Craftsmanship</p>
            <h2 className="display mt-4 text-5xl md:text-6xl">
              Made by hand, <em className="text-champagne">in Faroke.</em>
            </h2>
            <p className="mt-6 max-w-lg leading-relaxed text-ivory/75">
              Every pair is made in our own manufacturing unit by a team of over 25 skilled craftspeople. We embrace modern materials and innovative techniques while
              staying rooted in the handwork that has defined iFoot since {brand.founded}.
            </p>
            <ul className="mt-8 space-y-3 text-sm text-ivory/85">
              <li>— In-house manufacturing unit in Faroke</li>
              <li>— Daily production capacity of 500 pairs</li>
              <li>— Wholesale outlet on Cherootty Road, Calicut</li>
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-4 md:gap-6">
            <div className="relative mt-10 aspect-[5/4] overflow-hidden" data-reveal>
              <Image src="/images/products/mules-black-lace-001-detail.webp" alt="Close-up of black floral lace on a pointed mule (AI-generated concept image)" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover object-center" />
            </div>
            <div className="relative mb-10 aspect-[5/4] overflow-hidden" data-reveal>
              <Image src="/images/products/high-heels-001-detail.webp" alt="Close-up of a crimson patent slingback (AI-generated concept image)" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover object-center" />
            </div>
          </div>
        </div>

        <ul className="container-x mt-20 grid divide-y divide-ivory/10 border-t border-ivory/10 md:grid-cols-3 md:divide-x md:divide-y-0" data-reveal-stagger>
          {[
            { title: "Best Quality", text: "Premium, long-lasting footwear crafted by skilled hands." },
            { title: "Affordable Price", text: "Stylish footwear made to be worn every day, at fair prices." },
            { title: "Trendy Collections", text: "Modern designs, from casual flats to wedding chappals." },
          ].map(({ title, text }, i) => (
            <li key={title} className="py-8 md:px-8 md:first:pl-0">
              <p className="caps text-[10px] text-crimson">0{i + 1}</p>
              <h3 className="display mt-3 text-3xl">{title}</h3>
              <p className="mt-2 text-sm text-ivory/65">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* GENUINE REVIEWS (only when the admin has published some) */}
      {reviews.length > 0 && (
        <section className="container-x pt-20 md:pt-24">
          <SectionHeading label="Customer words" title={<>Trusted, <em>step after step</em></>} href="/shop" cta="Shop the collection" />
          <div className="mt-12 grid gap-px bg-ink/10 md:grid-cols-3" data-reveal-stagger>
            {reviews.map((r) => (
              <figure key={r.id} className="flex flex-col bg-ivory p-8">
                <div className="flex gap-0.5 text-crimson" aria-label={`${r.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} className={`size-4 ${i < r.rating ? "fill-current" : "opacity-25"}`} />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 font-serif text-xl leading-snug italic">&ldquo;{r.body}&rdquo;</blockquote>
                <figcaption className="caps mt-6 text-[10px] text-muted">
                  {r.author}
                  {r.location && ` · ${r.location}`}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function SectionHeading({ id, label, title, href, cta }: { id?: string; label: string; title: React.ReactNode; href: string; cta: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4" data-reveal>
      <div>
        {/* boxed label, as in the reference's "NEW IN : FW24" tag */}
        <p className="caps inline-block border border-ink px-2 py-1 text-[10px]">{label}</p>
        <h2 id={id} className="display mt-4 text-5xl md:text-6xl [&_em]:text-crimson">
          {title}
        </h2>
      </div>
      <Link href={href} className="caps group inline-flex items-center gap-2 py-2 text-[11px] hover:text-crimson">
        {cta} <ArrowRight className="size-4 transition group-hover:translate-x-1" />
      </Link>
    </div>
  );
}

function ArrivalRow({ products }: { products: ProductSummary[] }) {
  return (
    <div className="mt-12 grid grid-cols-2 gap-6 md:gap-16" data-reveal-stagger>
      {products.map((p, i) => (
        <Link key={p.id} href={`/product/${p.slug}`} className="group block">
          <div className={`flex aspect-square items-center justify-center transition-transform duration-700 ease-luxe group-hover:-translate-y-2 ${i % 2 ? "md:mt-10" : ""}`}>
            <Image src={p.images[0]} alt={p.name} width={1000} height={1000} sizes="(min-width: 768px) 24rem, 45vw" className="h-auto max-h-full w-full object-contain shadow-xl shadow-maroon/10" />
          </div>
          <div aria-hidden className="mx-auto mt-3 h-3 w-3/4 rounded-[50%] bg-ink/10 blur-sm transition-transform duration-700 group-hover:scale-90" />
          <p className="caps mt-4 text-[11px] leading-snug text-ink group-hover:text-crimson">{p.name}</p>
          <div className="mt-1 flex justify-center">
            <Price price={p.price} compareAt={p.compareAtPrice} />
          </div>
        </Link>
      ))}
    </div>
  );
}
