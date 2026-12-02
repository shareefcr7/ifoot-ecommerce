"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSession, destroySession, requireAdmin, verifyPassword } from "@/backend/auth/session";
import { isDuplicateKey, mongo, newId, OrderStatus } from "@/backend/db/mongo";
import { uploadImage } from "@/backend/storage/upload";

export type FormState = { error?: string; ok?: string } | undefined;

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const firstIssue = (e: z.ZodError) => e.issues[0]?.message ?? "Invalid input";

// ---------- Auth ----------

// ponytail: in-memory throttle per email, resets on restart and isn't shared across instances; move to Redis/DB if scaled out
const failures = new Map<string, { count: number; until: number }>();

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = str(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  const f = failures.get(email);
  if (f && f.count >= 5 && Date.now() < f.until) return { error: "Too many attempts. Try again in 15 minutes." };

  const admin = email ? await (await mongo()).admins.findOne({ email }) : null;
  if (!admin || !(await verifyPassword(password, admin.passwordHash))) {
    const count = (f && Date.now() < f.until ? f.count : 0) + 1;
    failures.set(email, { count, until: Date.now() + 15 * 60_000 });
    return { error: "Incorrect email or password" };
  }
  failures.delete(email);
  await createSession(admin._id);
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

// ---------- Products ----------

const productSchema = z
  .object({
    name: z.string().min(2, "Name is required").max(120),
    code: z.string().min(2, "Product code is required").max(40),
    slug: z.string().max(140),
    description: z.string().max(4000),
    material: z.string().max(2000),
    categoryId: z.string().min(1, "Choose a category"),
    price: z.coerce.number().int("Price must be whole rupees").positive("Price must be above 0"),
    compareAtPrice: z.coerce.number().int().positive().nullable(),
    stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
    sizes: z.array(z.number().int().min(1).max(60)).min(1, "Add at least one size"),
    colours: z.array(z.string().min(1).max(40)),
    featured: z.boolean(),
    isNew: z.boolean(),
    bestSeller: z.boolean(),
    active: z.boolean(),
  })
  .refine((p) => !p.compareAtPrice || p.compareAtPrice > p.price, { message: "Original price must be higher than the selling price" });

export async function saveProduct(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(form, "id");
  const list = (k: string) =>
    str(form, k)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  const parsed = productSchema.safeParse({
    name: str(form, "name"),
    code: str(form, "code").toUpperCase(),
    slug: slugify(str(form, "slug") || str(form, "name")),
    description: str(form, "description"),
    material: str(form, "material"),
    categoryId: str(form, "categoryId"),
    price: str(form, "price"),
    compareAtPrice: str(form, "compareAtPrice") || null,
    stock: str(form, "stock") || 0,
    sizes: [...new Set(list("sizes").map(Number))].sort((a, b) => a - b),
    colours: [...new Set(list("colours"))],
    featured: form.has("featured"),
    isNew: form.has("isNew"),
    bestSeller: form.has("bestSeller"),
    active: form.has("active"),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  // "In stock" off = sold out; on requires a pair count
  if (!form.has("inStock")) parsed.data.stock = 0;
  else if (parsed.data.stock === 0) return { error: "Enter the stock count, or untick In stock" };
  const collections = [...new Set(form.getAll("collections").map(String))].filter((c) => c && c !== parsed.data.categoryId);

  let images = form.getAll("images").map(String).filter(Boolean);
  try {
    const files = form.getAll("newImages").filter((f): f is File => f instanceof File && f.size > 0);
    images = [...images, ...(await Promise.all(files.map(uploadImage)))];
  } catch (e) {
    return { error: (e as Error).message };
  }
  if (!images.length) return { error: "Add at least one product image" };

  const c = await mongo();
  if (!(await c.categories.countDocuments({ _id: parsed.data.categoryId }))) return { error: "Choose a category" };
  const data = { ...parsed.data, images, sample: false, collectionIds: collections, updatedAt: new Date() };
  try {
    if (id) await c.products.updateOne({ _id: id }, { $set: data });
    else await c.products.insertOne({ _id: newId(), ...data, createdAt: data.updatedAt });
  } catch (e) {
    if (isDuplicateKey(e)) return { error: "Another product already uses this SKU or URL slug" };
    throw e;
  }
  updateTag("catalog");
  redirect("/admin/products?saved=1");
}

const quickSchema = z.object({
  id: z.string().min(1),
  price: z.coerce.number().int().positive(),
  compareAtPrice: z.coerce.number().int().positive().nullable(),
  stock: z.coerce.number().int().min(0),
});

export async function quickUpdateProduct(form: FormData) {
  await requireAdmin();
  const p = quickSchema.safeParse({ id: str(form, "id"), price: str(form, "price"), compareAtPrice: str(form, "compareAtPrice") || null, stock: str(form, "stock") });
  if (!p.success) return;
  const { id, ...data } = p.data;
  if (data.compareAtPrice && data.compareAtPrice <= data.price) data.compareAtPrice = null;
  await (await mongo()).products.updateOne({ _id: id }, { $set: { ...data, updatedAt: new Date() } });
  updateTag("catalog");
  refresh();
}

export async function deleteProduct(form: FormData) {
  await requireAdmin();
  const id = str(form, "id");
  const c = await mongo();
  await c.products.deleteOne({ _id: id });
  // order history keeps its snapshot; only the link to the product goes
  await c.orders.updateMany({ "items.productId": id }, { $set: { "items.$[i].productId": null } }, { arrayFilters: [{ "i.productId": id }] });
  updateTag("catalog");
  refresh();
}

// ---------- Categories ----------

const categorySchema = z.object({
  name: z.string().min(2, "Name is required").max(80),
  slug: z.string().min(2).max(100),
  description: z.string().max(300),
  sortOrder: z.coerce.number().int(),
  visible: z.boolean(),
});

export async function saveCategory(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(form, "id");
  const parsed = categorySchema.safeParse({
    name: str(form, "name"),
    slug: slugify(str(form, "slug") || str(form, "name")),
    description: str(form, "description"),
    sortOrder: str(form, "sortOrder") || 0,
    visible: form.has("visible"),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  let image = str(form, "image");
  const file = form.get("newImage");
  if (file instanceof File && file.size > 0) {
    try {
      image = await uploadImage(file);
    } catch (e) {
      return { error: (e as Error).message };
    }
  }
  try {
    const c = await mongo();
    if (id) await c.categories.updateOne({ _id: id }, { $set: { ...parsed.data, image } });
    else await c.categories.insertOne({ _id: newId(), ...parsed.data, image });
  } catch (e) {
    if (isDuplicateKey(e)) return { error: "Another collection already uses this URL slug" };
    throw e;
  }
  updateTag("catalog");
  refresh();
  return { ok: id ? "Collection updated" : "Collection created" };
}

export async function deleteCategory(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(form, "id");
  const c = await mongo();
  const count = await c.products.countDocuments({ categoryId: id });
  if (count) return { error: `${count} product(s) use this as their main collection. Move or delete them first` };
  await c.categories.deleteOne({ _id: id });
  await c.products.updateMany({ collectionIds: id }, { $pull: { collectionIds: id } });
  updateTag("catalog");
  refresh();
  return { ok: "Collection deleted" };
}

// ---------- Hero banners ----------

const bannerSchema = z.object({
  title: z.string().min(2, "Title is required").max(80),
  subtitle: z.string().max(160),
  href: z.string().max(200).refine((h) => !h || h.startsWith("/") || /^https:\/\//.test(h), "Link must start with / or https://"),
  alt: z.string().max(200),
  sortOrder: z.coerce.number().int(),
  active: z.boolean(),
});

/** Uploaded file wins over the URL field; empty when neither is given. */
async function imageField(form: FormData, key: string) {
  const file = form.get(`${key}File`);
  if (file instanceof File && file.size > 0) return uploadImage(file);
  return str(form, key);
}

export async function saveBanner(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(form, "id");
  const parsed = bannerSchema.safeParse({
    title: str(form, "title"),
    subtitle: str(form, "subtitle"),
    href: str(form, "href"),
    alt: str(form, "alt"),
    sortOrder: str(form, "sortOrder") || 0,
    active: form.has("active"),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  let desktopImage: string, mobileImage: string;
  try {
    [desktopImage, mobileImage] = await Promise.all([imageField(form, "desktopImage"), imageField(form, "mobileImage")]);
  } catch (e) {
    return { error: (e as Error).message };
  }
  if (!desktopImage) return { error: "Add a desktop image (upload or URL)" };

  const data = { ...parsed.data, alt: parsed.data.alt || parsed.data.title, desktopImage, mobileImage };
  const c = await mongo();
  if (id) await c.heroBanners.updateOne({ _id: id }, { $set: data });
  else await c.heroBanners.insertOne({ _id: newId(), ...data, createdAt: new Date() });
  updateTag("banners");
  refresh();
  return { ok: id ? "Banner updated" : "Banner created" };
}

export async function toggleBanner(form: FormData) {
  await requireAdmin();
  const id = str(form, "id");
  // pipeline update flips the flag atomically
  await (await mongo()).heroBanners.updateOne({ _id: id }, [{ $set: { active: { $not: "$active" } } }]);
  updateTag("banners");
  refresh();
}

/** Swaps sortOrder with the neighbour above/below. */
export async function moveBanner(form: FormData) {
  await requireAdmin();
  const id = str(form, "id");
  const dir = str(form, "dir") === "up" ? -1 : 1;
  const c = await mongo();
  const all = (await c.heroBanners.find({}, { projection: { _id: 1 } }).sort({ sortOrder: 1, createdAt: 1 }).toArray()).map((b) => ({ id: b._id }));
  const i = all.findIndex((b) => b.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= all.length) return;
  [all[i], all[j]] = [all[j], all[i]];
  // renumber everything so duplicate sortOrders can't make a swap a no-op
  await c.heroBanners.bulkWrite(all.map((b, n) => ({ updateOne: { filter: { _id: b.id }, update: { $set: { sortOrder: n } } } })));
  updateTag("banners");
  refresh();
}

export async function deleteBanner(form: FormData) {
  await requireAdmin();
  await (await mongo()).heroBanners.deleteOne({ _id: str(form, "id") });
  updateTag("banners");
  refresh();
}

// ---------- Orders ----------

export async function updateOrderStatus(form: FormData) {
  await requireAdmin();
  const status = z.enum(OrderStatus).safeParse(str(form, "status"));
  if (!status.success) return;
  await (await mongo()).orders.updateOne({ _id: str(form, "id") }, { $set: { status: status.data } });
  refresh();
}

// ---------- Reviews (genuine customer reviews entered by the team) ----------

const reviewSchema = z.object({
  author: z.string().min(2, "Customer name is required").max(80),
  location: z.string().max(80),
  rating: z.coerce.number().int().min(1).max(5),
  body: z.string().min(5, "Review text is required").max(600),
});

export async function createReview(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = reviewSchema.safeParse({ author: str(form, "author"), location: str(form, "location"), rating: str(form, "rating"), body: str(form, "body") });
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  await (await mongo()).reviews.insertOne({ _id: newId(), ...parsed.data, createdAt: new Date() });
  updateTag("reviews");
  refresh();
  return { ok: "Review published" };
}

export async function deleteReview(form: FormData) {
  await requireAdmin();
  await (await mongo()).reviews.deleteOne({ _id: str(form, "id") });
  updateTag("reviews");
  refresh();
}
