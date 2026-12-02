import Image from "next/image";
import { NoPhoto } from "@/frontend/components/home/collection-index";
import Link from "next/link";
import { getCategories } from "@/backend/services/catalog";

export async function CollectionsView() {
  const categories = await getCategories();
  return (
    <div className="container-x py-12 md:py-16">
      <header className="mb-12" data-reveal>
        <p className="eyebrow">Collections</p>
        <h1 className="display mt-3 text-6xl md:text-7xl">
          Every step, <em className="text-crimson">a story</em>
        </h1>
      </header>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-reveal-stagger>
        {categories.map((c) => (
          <Link key={c.id} href={`/collections/${c.slug}`} className="group block">
            <div className="relative aspect-[4/5] overflow-hidden bg-cream">
              {c.image ? <Image src={c.image} alt="" fill sizes="(min-width: 1024px) 33vw, 50vw" className="object-cover transition duration-[1.2s] ease-luxe group-hover:scale-105" /> : <NoPhoto large />}
            </div>
            <h2 className="display mt-4 text-3xl group-hover:text-crimson">{c.name}</h2>
            <p className="text-sm text-muted">
              {c.description} · {c._count.products} {c._count.products === 1 ? "style" : "styles"}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
