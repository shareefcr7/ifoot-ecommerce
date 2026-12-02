import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };

/**
 * Stores a product image and returns its public URL.
 * Production: Cloudinary (signed REST upload, no SDK). Development without Cloudinary: public/uploads.
 */
export async function uploadImage(file: File) {
  const ext = TYPES[file.type];
  if (!ext) throw new Error("Only JPG, PNG, WebP or AVIF images are allowed");
  if (file.size > MAX_BYTES) throw new Error("Images must be under 5 MB");

  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: apiSecret } = process.env;
  if (cloud && key && apiSecret) {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const folder = "ifoot/products";
    const signature = createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`).digest("hex");
    const body = new FormData();
    body.set("file", file);
    body.set("folder", folder);
    body.set("timestamp", timestamp);
    body.set("api_key", key);
    body.set("signature", signature);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body });
    if (!res.ok) throw new Error(`Image upload failed (${res.status})`);
    return ((await res.json()) as { secure_url: string }).secure_url;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("Image storage is not configured. Set the CLOUDINARY_* environment variables.");
  }
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const name = `${randomUUID()}.${ext}`;
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}
