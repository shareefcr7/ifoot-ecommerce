import { PrismaPg } from "@prisma/adapter-pg";
import { randomBytes, scryptSync } from "node:crypto";
import { PrismaClient } from "../src/generated/prisma/client";

try {
  process.loadEnvFile();
} catch {}

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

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
  for (const [i, c] of categories.entries()) {
    await db.category.upsert({ where: { slug: c.slug }, update: {}, create: { ...c, sortOrder: i } });
  }

  for (const { category, ...p } of samples) {
    const cat = await db.category.findUniqueOrThrow({ where: { slug: category } });
    await db.product.upsert({
      where: { code: p.code },
      update: {},
      create: {
        ...p,
        description: p.images[0].startsWith("/images/products/")
          ? "Sample listing with an AI-generated concept image (not a photo of an actual iFoot product). Price, sizes and stock are placeholders until the real catalogue is entered."
          : "Sample listing using iFoot product photography. Price, sizes and stock are placeholders until the real catalogue is entered.",
        price: 999,
        sizes: [36, 37, 38, 39, 40, 41],
        stock: 10,
        sample: true,
        categoryId: cat.id,
      },
    });
  }

  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
  if (email && password) {
    const salt = randomBytes(16);
    const passwordHash = `${salt.toString("hex")}:${scryptSync(password, salt, 64).toString("hex")}`;
    await db.admin.upsert({ where: { email }, update: { passwordHash }, create: { email, passwordHash } });
    console.log(`Admin ready: ${email}`);
  } else {
    console.log("ADMIN_EMAIL / ADMIN_PASSWORD not set: no admin created");
  }
}

main().finally(() => db.$disconnect());
