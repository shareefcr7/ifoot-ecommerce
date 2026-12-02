// Seeds collections, sample listings and the admin user. Idempotent: existing records are left as they are
// (the admin password is reset to ADMIN_PASSWORD). Run: npm run db:seed
import { randomBytes, scryptSync } from "node:crypto";
import { MongoClient } from "mongodb";
import { collections, dbName, ensureIndexes, newId } from "../src/backend/db/schema";

try {
  process.loadEnvFile();
} catch {}

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is not set");
const client = new MongoClient(uri);

const categories = [
  { slug: "ladies-casual-shoes", name: "Ladies Casual Shoes", description: "Everyday comfort, crafted by hand.", image: "/images/products/mules-champagne-lace-001.webp" },
  { slug: "high-heel-sandals", name: "High Heel Sandals", description: "Elevated silhouettes for every occasion.", image: "/images/products/high-heels-001.webp" },
  { slug: "fashionable-footwear", name: "Fashionable Footwear", description: "Trend-led designs with lasting quality.", image: "/images/products/mules-black-lace-001.webp" },
  { slug: "wedding-chappals", name: "Wedding Chappals", description: "Celebration footwear for your special day.", image: "/images/mule-ivory-lace.jpg" },
  { slug: "handmade-shoes", name: "Handmade Shoes", description: "Made in our Faroke workshop.", image: "" }, // TODO: needs a single-pair image
  // no products or copy yet: hidden until the client fills them in from /admin/categories
  { slug: "new-arrivals", name: "New Arrivals", description: "", image: "", visible: false },
  { slug: "womens-flats", name: "Women's Flats", description: "", image: "", visible: false },
  { slug: "everyday-sandals", name: "Everyday Sandals", description: "", image: "", visible: false },
  { slug: "womens-mules", name: "Women's Mules", description: "", image: "", visible: false },
];

// SAMPLE LISTINGS for development only: placeholder prices/stock. SAMPLE-002..004 use AI-generated concept images
// (public/images/products); SAMPLE-001 still uses the client's own photo until its AI image is generated.
// Replace or delete from the admin dashboard once the real catalogue is entered.
const samples = [
  {
    code: "SAMPLE-001",
    slug: "lace-pointed-mule-ivory",
    name: "Lace Pointed Mule — Ivory",
    category: "wedding-chappals",
    images: ["/images/mule-ivory-lace.jpg"], // TODO: AI image not generated yet (provider limit)
    colours: ["Ivory"],
    featured: true,
    isNew: true,
  },
  {
    code: "SAMPLE-002",
    slug: "lace-pointed-mule-noir",
    name: "Lace Pointed Mule — Noir",
    category: "fashionable-footwear",
    images: ["/images/products/mules-black-lace-001.webp", "/images/products/mules-black-lace-001-detail.webp"],
    colours: ["Black"],
    featured: true,
    bestSeller: true,
  },
  {
    code: "SAMPLE-003",
    slug: "lace-pointed-mule-champagne",
    name: "Lace Pointed Mule — Champagne",
    category: "ladies-casual-shoes",
    images: ["/images/products/mules-champagne-lace-001.webp", "/images/products/mules-champagne-lace-001-detail.webp"],
    colours: ["Champagne"],
    featured: true,
    isNew: true,
  },
  {
    code: "SAMPLE-004",
    slug: "patent-slingback-crimson",
    name: "Patent Slingback — Crimson",
    category: "high-heel-sandals",
    images: ["/images/products/high-heels-001.webp", "/images/products/high-heels-001-detail.webp"],
    colours: ["Crimson"],
    featured: true,
    bestSeller: true,
  },
];

async function main() {
  const c = collections(client.db(dbName(uri!)));
  await ensureIndexes(c);

  for (const [i, { visible = true, ...cat }] of categories.entries()) {
    await c.categories.updateOne({ slug: cat.slug }, { $setOnInsert: { _id: newId(), ...cat, visible, sortOrder: i } }, { upsert: true });
  }

  for (const { category, featured = false, isNew = false, bestSeller = false, ...p } of samples) {
    const cat = await c.categories.findOne({ slug: category });
    if (!cat) throw new Error(`Missing category ${category}`);
    const now = new Date();
    await c.products.updateOne(
      { code: p.code },
      {
        $setOnInsert: {
          _id: newId(),
          ...p,
          description: p.images[0].startsWith("/images/products/")
            ? "Sample listing with an AI-generated concept image (not a photo of an actual iFoot product). Price, sizes and stock are placeholders until the real catalogue is entered."
            : "Sample listing using iFoot product photography. Price, sizes and stock are placeholders until the real catalogue is entered.",
          material: "",
          price: 999,
          compareAtPrice: null,
          sizes: [36, 37, 38, 39, 40, 41],
          stock: 10,
          featured,
          isNew,
          bestSeller,
          active: true,
          sample: true,
          categoryId: cat._id,
          collectionIds: [],
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true },
    );
  }

  const { ADMIN_EMAIL, ADMIN_PASSWORD: password } = process.env;
  const email = ADMIN_EMAIL?.toLowerCase(); // login lower-cases the typed email
  if (email && password) {
    const salt = randomBytes(16);
    const passwordHash = `${salt.toString("hex")}:${scryptSync(password, salt, 64).toString("hex")}`;
    await c.admins.updateOne({ email }, { $set: { passwordHash }, $setOnInsert: { _id: newId() } }, { upsert: true });
    console.log(`Admin ready: ${email}`);
  } else {
    console.log("ADMIN_EMAIL / ADMIN_PASSWORD not set: no admin created");
  }
}

main().finally(() => client.close());
