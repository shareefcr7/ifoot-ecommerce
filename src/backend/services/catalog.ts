import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/backend/db/prisma";
import type { Prisma } from "@/generated/prisma/client";

// Storefront reads are cached and invalidated by admin mutations via updateTag("catalog" | "reviews").

export type ProductFilters = {
  q?: string;
  category?: string;
  size?: number;
  colour?: string;
  min?: number;
  max?: number;
  flag?: "new" | "best";
  sort?: "new" | "price-asc" | "price-desc" | "name";
};

const productSelect = {
  id: true,
  code: true,
  slug: true,
  name: true,
  price: true,
  compareAtPrice: true,
  images: true,
  sizes: true,
  colours: true,
  stock: true,
  isNew: true,
  bestSeller: true,
  sample: true,
  category: { select: { name: true, slug: true } },
} satisfies Prisma.ProductSelect;

export type ProductSummary = Prisma.ProductGetPayload<{ select: typeof productSelect }>;

export async function getCategories() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const rows = await db.category.findMany({
    where: { visible: true },
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: { where: { active: true } }, listed: { where: { active: true } } } } },
  });
  // count = main-collection products + products also listed here
  return rows.map(({ _count, ...c }) => ({ ...c, _count: { products: _count.products + _count.listed } }));
}

export async function getCategory(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return db.category.findFirst({ where: { slug, visible: true } });
}

export async function getProducts(f: ProductFilters = {}, take?: number) {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const where: Prisma.ProductWhereInput = {
    active: true,
    ...(f.category && { AND: [{ OR: [{ category: { slug: f.category } }, { collections: { some: { slug: f.category } } }] }] }),
    ...(f.size && { sizes: { has: f.size } }),
    ...(f.colour && { colours: { has: f.colour } }),
    ...(f.flag === "new" && { isNew: true }),
    ...(f.flag === "best" && { bestSeller: true }),
    ...((f.min || f.max) && { price: { gte: f.min || undefined, lte: f.max || undefined } }),
    ...(f.q && {
      OR: [
        { name: { contains: f.q, mode: "insensitive" } },
        { code: { contains: f.q, mode: "insensitive" } },
        { description: { contains: f.q, mode: "insensitive" } },
        { category: { name: { contains: f.q, mode: "insensitive" } } },
      ],
    }),
  };
  const orderBy: Prisma.ProductOrderByWithRelationInput =
    f.sort === "price-asc" ? { price: "asc" } : f.sort === "price-desc" ? { price: "desc" } : f.sort === "name" ? { name: "asc" } : { createdAt: "desc" };
  return db.product.findMany({ where, orderBy, take, select: productSelect });
}

export async function getFeaturedProducts() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return db.product.findMany({ where: { active: true, featured: true }, orderBy: { createdAt: "desc" }, take: 8, select: productSelect });
}

export async function getProduct(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return db.product.findFirst({ where: { slug, active: true }, include: { category: true } });
}

export async function getFacets() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const rows = await db.product.findMany({ where: { active: true }, select: { sizes: true, colours: true } });
  return {
    sizes: [...new Set(rows.flatMap((r) => r.sizes))].sort((a, b) => a - b),
    colours: [...new Set(rows.flatMap((r) => r.colours))].sort(),
  };
}

export async function getHeroBanners() {
  "use cache";
  cacheLife("hours");
  cacheTag("banners");
  return db.heroBanner.findMany({ where: { active: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
}

export async function getReviews() {
  "use cache";
  cacheLife("hours");
  cacheTag("reviews");
  return db.review.findMany({ orderBy: { createdAt: "desc" }, take: 6 });
}
