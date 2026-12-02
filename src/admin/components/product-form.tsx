"use client";

import Image from "next/image";
import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import { Loader2, X } from "lucide-react";
import { saveProduct } from "@/backend/actions/admin";

type Product = {
  id: string;
  name: string;
  code: string;
  slug: string;
  description: string;
  material: string;
  categoryId: string;
  collections: { id: string }[];
  price: number;
  compareAtPrice: number | null;
  stock: number;
  sizes: number[];
  colours: string[];
  images: string[];
  featured: boolean;
  isNew: boolean;
  bestSeller: boolean;
  active: boolean;
};

export function ProductForm({ product, categories }: { product?: Product; categories: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState(saveProduct, undefined);
  const [images, setImages] = useState(product?.images ?? []);
  const [previews, setPreviews] = useState<string[]>([]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault(); // keep typed values on validation errors (form `action=` would reset them)
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="grid gap-6 xl:grid-cols-[1.4fr_1fr]"
    >
      {product && <input type="hidden" name="id" value={product.id} />}

      <div className="card space-y-5 bg-ivory p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Product name" name="name" defaultValue={product?.name} required />
          <Field label="SKU" name="code" defaultValue={product?.code} required placeholder="IF-101" />
        </div>
        <Field label="URL slug (optional)" name="slug" defaultValue={product?.slug} placeholder="generated from the name" />
        <div>
          <label htmlFor="categoryId" className="label">Main collection</label>
          <select id="categoryId" name="categoryId" defaultValue={product?.categoryId ?? ""} required className="input">
            <option value="" disabled>Choose…</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <fieldset>
          <legend className="label">Also show in</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {categories.map((c) => (
              <label key={c.id} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="collections" value={c.id} defaultChecked={product?.collections.some((x) => x.id === c.id)} className="size-4 accent-crimson" /> {c.name}
              </label>
            ))}
          </div>
          <p className="mt-1 text-xs text-muted">E.g. tick New Arrivals so a heel appears there too.</p>
        </fieldset>
        <div>
          <label htmlFor="description" className="label">Description</label>
          <textarea id="description" name="description" rows={5} defaultValue={product?.description} className="input" />
        </div>
        <div>
          <label htmlFor="material" className="label">Material &amp; craftsmanship</label>
          <textarea id="material" name="material" rows={3} defaultValue={product?.material} placeholder="Upper, lining, sole, how it is made" className="input" />
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Selling price (₹)" name="price" type="number" min={1} defaultValue={product?.price} required />
          <Field label="Original price (₹)" name="compareAtPrice" type="number" min={1} defaultValue={product?.compareAtPrice ?? ""} hint="Set to show a discount" />
          <Field label="Stock (pairs)" name="stock" type="number" min={0} defaultValue={product?.stock ?? 0} required />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Sizes (EU, comma-separated)" name="sizes" defaultValue={product?.sizes.join(", ") ?? "36, 37, 38, 39, 40, 41"} required />
          <Field label="Colours (comma-separated)" name="colours" defaultValue={product?.colours.join(", ")} placeholder="Ivory, Black" />
        </div>
      </div>

      <div className="space-y-6">
        <div className="card space-y-4 bg-ivory p-6">
          <p className="label">Images (first image is the cover)</p>
          <div className="grid grid-cols-3 gap-3">
            {images.map((src) => (
              <div key={src} className="relative aspect-square overflow-hidden rounded-xl bg-cream">
                <input type="hidden" name="images" value={src} />
                <Image src={src} alt="" fill sizes="120px" className="object-cover" />
                <button type="button" aria-label="Remove image" onClick={() => setImages((i) => i.filter((x) => x !== src))} className="absolute top-1 right-1 grid size-7 place-items-center rounded-full bg-ivory/90">
                  <X className="size-4" />
                </button>
              </div>
            ))}
            {previews.map((src) => (
              <div key={src} className="relative aspect-square overflow-hidden rounded-xl bg-cream ring-2 ring-crimson/40">
                {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                <img src={src} alt="" className="size-full object-cover" />
              </div>
            ))}
          </div>
          <input
            type="file"
            name="newImages"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={(e) => setPreviews(Array.from(e.target.files ?? []).map((f) => URL.createObjectURL(f)))}
            className="block w-full text-sm file:mr-3 file:border-0 file:bg-champagne file:px-4 file:py-2 file:text-xs file:text-[#171313]"
          />
          <p className="text-xs text-muted">JPG, PNG, WebP or AVIF, up to 5 MB each. 5:4 landscape, e.g. 1500 × 1200 px.</p>
        </div>

        <fieldset className="card grid grid-cols-2 gap-3 bg-ivory p-6">
          <legend className="sr-only">Visibility</legend>
          <Check name="active" label="Live on store" defaultChecked={product?.active ?? true} />
          <Check name="featured" label="Featured" defaultChecked={product?.featured} />
          <Check name="isNew" label="New arrival" defaultChecked={product?.isNew} />
          <Check name="inStock" label="In stock" defaultChecked={product ? product.stock > 0 : true} />
          <Check name="bestSeller" label="Best seller" defaultChecked={product?.bestSeller} />
        </fieldset>

        {state?.error && <p role="alert" className="rounded-xl bg-crimson/5 px-4 py-3 text-sm text-crimson">{state.error}</p>}
        <div className="flex gap-3">
          <button className="btn-primary flex-1" disabled={pending}>
            {pending && <Loader2 className="size-4 animate-spin" />} {product ? "Save changes" : "Create product"}
          </button>
          <Link href="/admin/products" className="btn-outline">Cancel</Link>
        </div>
      </div>
    </form>
  );
}

function Field({ label, hint, ...props }: { label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={props.name} className="label">{label}</label>
      <input id={props.name} className="input" {...props} />
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

function Check({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-4 accent-crimson" /> {label}
    </label>
  );
}
