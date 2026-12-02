import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Filter, Sort } from "mongodb";
import { mongo, toEntity, type Category, type Collections, type ProductDoc } from "@/backend/db/mongo";

// Storefront reads are cached and invalidated by admin mutations via updateTag("catalog" | "reviews" | "banners").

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

const summaryFields = {
  code: 1, slug: 1, name: 1, price: 1, compareAtPrice: 1, images: 1, sizes: 1, colours: 1, stock: 1, isNew: 1, bestSeller: 1, sample: 1, categoryId: 1,
} as const;

type SummaryDoc = Pick<ProductDoc, "_id" | keyof typeof summaryFields>;
export type ProductSummary = Omit<SummaryDoc, "_id" | "categoryId"> & { id: string; category: { name: string; slug: string } };

/**
 * Runs a cached storefront read. If MongoDB is unreachable (e.g. a build machine without network access to it),
 * serves `fallback` with a one-minute lifetime instead of failing the build/page; real data replaces it on the next revalidation.
 */
async function read<T>(query: (c: Collections) => Promise<T>, fallback: T): Promise<T> {
  try {
    const result = await query(await mongo());
    cacheLife("hours");
    return result;
  } catch (e) {
    console.error(`[catalog] MongoDB unavailable, serving fallback: ${(e as Error).message}`);
    cacheLife("minutes");
    return fallback;
  }
}

/** Attaches { name, slug } of each product's main collection (the old SQL join). */
async function withCategory(c: Collections, docs: SummaryDoc[]): Promise<ProductSummary[]> {
  const cats = await c.categories.find({ _id: { $in: [...new Set(docs.map((d) => d.categoryId))] } }, { projection: { name: 1, slug: 1 } }).toArray();
  const byId = new Map(cats.map((x) => [x._id, { name: x.name, slug: x.slug }]));
  return docs.map(({ _id, categoryId, ...p }) => ({ id: _id, ...p, category: byId.get(categoryId) ?? { name: "", slug: "" } }));
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function getCategories() {
  "use cache";
  cacheTag("catalog");
  return read(async (c) => {
    const rows = await c.categories.find({ visible: true }).sort({ sortOrder: 1 }).toArray();
    // count = active products whose main collection is this one, or that are also listed here
    const counts = await Promise.all(rows.map((r) => c.products.countDocuments({ active: true, $or: [{ categoryId: r._id }, { collectionIds: r._id }] })));
    return rows.map((r, i) => ({ ...toEntity(r), _count: { products: counts[i] } }));
  }, [] as (Category & { _count: { products: number } })[]);
}

export async function getCategory(slug: string) {
  "use cache";
  cacheTag("catalog");
  return read(async (c) => {
    const doc = await c.categories.findOne({ slug, visible: true });
    return doc && toEntity(doc);
  }, null);
}

export async function getProducts(f: ProductFilters = {}, take?: number) {
  "use cache";
  cacheTag("catalog");
  return read(async (c) => {
    const and: Filter<ProductDoc>[] = [{ active: true }];
    if (f.category) {
      const cat = await c.categories.findOne({ slug: f.category }, { projection: { _id: 1 } });
      if (!cat) return [];
      and.push({ $or: [{ categoryId: cat._id }, { collectionIds: cat._id }] });
    }
    if (f.size) and.push({ sizes: f.size });
    if (f.colour) and.push({ colours: f.colour });
    if (f.flag === "new") and.push({ isNew: true });
    if (f.flag === "best") and.push({ bestSeller: true });
    if (f.min || f.max) and.push({ price: { ...(f.min && { $gte: f.min }), ...(f.max && { $lte: f.max }) } });
    if (f.q) {
      const rx = { $regex: escapeRegex(f.q), $options: "i" };
      const catIds = (await c.categories.find({ name: rx }, { projection: { _id: 1 } }).toArray()).map((x) => x._id);
      and.push({ $or: [{ name: rx }, { code: rx }, { description: rx }, { categoryId: { $in: catIds } }] });
    }
    const sort: Sort =
      f.sort === "price-asc" ? { price: 1 } : f.sort === "price-desc" ? { price: -1 } : f.sort === "name" ? { name: 1 } : { createdAt: -1 };
    const cursor = c.products.find({ $and: and }, { projection: summaryFields }).sort(sort);
    if (take) cursor.limit(take);
    return withCategory(c, (await cursor.toArray()) as SummaryDoc[]);
  }, [] as ProductSummary[]);
}

export async function getFeaturedProducts() {
  "use cache";
  cacheTag("catalog");
  return read(async (c) => {
    const docs = await c.products.find({ active: true, featured: true }, { projection: summaryFields }).sort({ createdAt: -1 }).limit(8).toArray();
    return withCategory(c, docs as SummaryDoc[]);
  }, [] as ProductSummary[]);
}

export async function getProduct(slug: string) {
  "use cache";
  cacheTag("catalog");
  return read(async (c) => {
    const doc = await c.products.findOne({ slug, active: true });
    if (!doc) return null;
    const cat = await c.categories.findOne({ _id: doc.categoryId });
    return { ...toEntity(doc), category: cat ? toEntity(cat) : { id: doc.categoryId, slug: "", name: "", description: "", image: "", sortOrder: 0, visible: false } };
  }, null);
}

export async function getFacets() {
  "use cache";
  cacheTag("catalog");
  return read(
    async (c) => {
      const [sizes, colours] = await Promise.all([c.products.distinct("sizes", { active: true }), c.products.distinct("colours", { active: true })]);
      return { sizes: (sizes as number[]).sort((a, b) => a - b), colours: (colours as string[]).sort() };
    },
    { sizes: [] as number[], colours: [] as string[] },
  );
}

export async function getHeroBanners() {
  "use cache";
  cacheTag("banners");
  // empty → the hero shows its built-in slides
  return read(async (c) => (await c.heroBanners.find({ active: true }).sort({ sortOrder: 1, createdAt: 1 }).toArray()).map(toEntity), []);
}

export async function getReviews() {
  "use cache";
  cacheTag("reviews");
  return read(async (c) => (await c.reviews.find().sort({ createdAt: -1 }).limit(6).toArray()).map(toEntity), []);
}
