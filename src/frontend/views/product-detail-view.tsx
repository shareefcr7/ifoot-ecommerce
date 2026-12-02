import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Hand, RotateCcw, Truck } from "lucide-react";
import { Price } from "@/frontend/components/price";
import { ProductCard } from "@/frontend/components/product-card";
import { ProductGallery } from "@/frontend/components/product-gallery";
import { ProductPurchase } from "@/frontend/components/product-purchase";
import { getProduct, getProducts } from "@/backend/services/catalog";
import { brand } from "@/lib/config";

async function ProductDetails({ params }: Pick<PageProps<"/product/[slug]">, "params">) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const related = (await getProducts({ category: product.category.slug }, 5)).filter((p) => p.id !== product.id).slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.code,
    image: product.images.map((i) => new URL(i, brand.siteUrl).toString()),
    description: product.description,
    brand: { "@type": "Brand", name: brand.name },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: new URL(`/product/${product.slug}`, brand.siteUrl).toString(),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-muted">
        <Link href="/shop" className="hover:text-ink">Shop</Link> /{" "}
        <Link href={`/collections/${product.category.slug}`} className="hover:text-ink">{product.category.name}</Link> / <span className="text-ink">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
        <ProductGallery images={product.images} name={product.name} />

        <div className="lg:sticky lg:top-28 lg:self-start">
          {product.sample && (
            <p className="mb-4 border border-dashed border-crimson/40 bg-crimson/5 px-4 py-3 text-xs text-crimson">
              Sample listing for development only: placeholder price and stock. The image may be an AI-generated concept, not a photo of an actual iFoot product.
            </p>
          )}
          <p className="eyebrow">{product.category.name}</p>
          <h1 className="display mt-3 text-5xl md:text-6xl">{product.name}</h1>
          <p className="mt-2 text-xs tracking-wider text-muted uppercase">Product code: {product.code}</p>
          <div className="mt-5">
            <Price price={product.price} compareAt={product.compareAtPrice} large />
            <p className="mt-1 text-xs text-muted">Inclusive of all taxes</p>
          </div>
          {product.description && <p className="mt-6 leading-relaxed text-muted">{product.description}</p>}
          {product.material && (
            <section aria-labelledby="material-heading" className="mt-8 border-l-2 border-champagne bg-champagne/25 px-5 py-4">
              <h2 id="material-heading" className="caps text-maroon">Material &amp; craftsmanship</h2>
              <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-ink/80">{product.material}</p>
            </section>
          )}
          <div className="mt-8 border-t border-line pt-8">
            <ProductPurchase product={product} />
          </div>
          <ul className="mt-8 grid gap-3 border-t border-line pt-6 text-sm text-muted">
            <li className="flex items-center gap-3"><Hand className="size-4 text-crimson" /> Handmade in Faroke, Kozhikode</li>
            <li className="flex items-center gap-3"><Truck className="size-4 text-crimson" /> Delivery details confirmed on WhatsApp</li>
            <li className="flex items-center gap-3"><RotateCcw className="size-4 text-crimson" /> <Link href="/policies/returns" className="underline underline-offset-4">Return policy</Link></li>
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="display text-4xl md:text-5xl">You may also <em className="text-crimson">love</em></h2>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export function ProductDetailView({ params }: PageProps<"/product/[slug]">) {
  return (
    <div className="container-x py-8 md:py-12">
      <Suspense fallback={<div className="grid gap-10 lg:grid-cols-2"><div className="aspect-[5/4] animate-pulse bg-cream" /><div className="h-96 animate-pulse bg-cream/60" /></div>}>
        <ProductDetails params={params} />
      </Suspense>
    </div>
  );
}
