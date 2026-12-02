// MongoDB document shapes + indexes. No "server-only" import so scripts/seed.ts can share it.
// Ids are strings (ObjectId hex) stored in `_id`; the app sees them as `id` via toEntity().
import { ObjectId, type Db } from "mongodb";

export const OrderStatus = {
  PENDING: "PENDING",
  CONFIRMED: "CONFIRMED",
  SHIPPED: "SHIPPED",
  DELIVERED: "DELIVERED",
  CANCELLED: "CANCELLED",
} as const;
export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

export type CategoryDoc = {
  _id: string;
  slug: string;
  name: string;
  description: string; // shown as the collection subtitle
  image: string;
  sortOrder: number;
  visible: boolean;
};

export type ProductDoc = {
  _id: string;
  code: string; // SKU
  slug: string;
  name: string;
  description: string;
  material: string;
  price: number; // rupees, selling price
  compareAtPrice: number | null; // rupees, original price when discounted
  images: string[];
  sizes: number[];
  colours: string[];
  // ponytail: stock is per product, not per size/colour; add per-variant stock when sizes sell out independently
  stock: number;
  featured: boolean;
  isNew: boolean;
  bestSeller: boolean;
  active: boolean;
  sample: boolean; // development sample listing, not a real catalogue item
  categoryId: string; // main collection
  collectionIds: string[]; // extra collections it also appears in
  createdAt: Date;
  updatedAt: Date;
};

// snapshot at order time so later product edits don't rewrite history
export type OrderItem = {
  id: string;
  productId: string | null; // null once the product is deleted
  name: string;
  code: string;
  size: number;
  colour: string;
  quantity: number;
  unitPrice: number;
};

export type OrderDoc = {
  _id: string;
  number: number;
  customerName: string;
  phone: string;
  address: string;
  note: string;
  total: number;
  status: OrderStatus;
  items: OrderItem[];
  createdAt: Date;
};

export type ReviewDoc = { _id: string; author: string; location: string; rating: number; body: string; createdAt: Date };

export type AdminDoc = { _id: string; email: string; passwordHash: string };

export type HeroBannerDoc = {
  _id: string;
  title: string;
  subtitle: string;
  href: string;
  alt: string;
  desktopImage: string; // 1200 x 1500 (4:5 portrait)
  mobileImage: string; // 1080 x 1350; falls back to desktopImage
  sortOrder: number;
  active: boolean;
  createdAt: Date;
};

export type CounterDoc = { _id: string; seq: number };

type Entity<T extends { _id: string }> = Omit<T, "_id"> & { id: string };
export type Category = Entity<CategoryDoc>;
export type Product = Entity<ProductDoc>;
export type Order = Entity<OrderDoc>;
export type Review = Entity<ReviewDoc>;
export type Admin = Entity<AdminDoc>;
export type HeroBanner = Entity<HeroBannerDoc>;

export const newId = () => new ObjectId().toHexString();

export function toEntity<T extends { _id: string }>({ _id, ...rest }: T): Entity<T> {
  return { id: _id, ...rest } as Entity<T>;
}

export function collections(db: Db) {
  return {
    categories: db.collection<CategoryDoc>("categories"),
    products: db.collection<ProductDoc>("products"),
    orders: db.collection<OrderDoc>("orders"),
    reviews: db.collection<ReviewDoc>("reviews"),
    admins: db.collection<AdminDoc>("admins"),
    heroBanners: db.collection<HeroBannerDoc>("heroBanners"),
    counters: db.collection<CounterDoc>("counters"),
  };
}
export type Collections = ReturnType<typeof collections>;

/** Idempotent: unique constraints the app relies on (duplicate key → error code 11000). */
export async function ensureIndexes(c: Collections) {
  await Promise.all([
    c.categories.createIndex({ slug: 1 }, { unique: true }),
    c.categories.createIndex({ sortOrder: 1 }),
    c.products.createIndex({ slug: 1 }, { unique: true }),
    c.products.createIndex({ code: 1 }, { unique: true }),
    c.products.createIndex({ categoryId: 1 }),
    c.products.createIndex({ collectionIds: 1 }),
    c.products.createIndex({ active: 1, createdAt: -1 }),
    c.orders.createIndex({ number: 1 }, { unique: true }),
    c.orders.createIndex({ status: 1, createdAt: -1 }),
    c.orders.createIndex({ "items.productId": 1 }),
    c.reviews.createIndex({ createdAt: -1 }),
    c.admins.createIndex({ email: 1 }, { unique: true }),
    c.heroBanners.createIndex({ sortOrder: 1, createdAt: 1 }),
  ]);
}

/** Database name: MONGODB_DB_NAME, else the one in the URI path, else "ifoot". */
export const dbName = (uri: string) =>
  process.env.MONGODB_DB_NAME || decodeURIComponent(uri.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]*)/)?.[1] ?? "") || "ifoot";
