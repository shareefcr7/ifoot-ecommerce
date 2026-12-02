"use client";

import { useActionState, useState } from "react";
import { Loader2 } from "lucide-react";
import { saveBanner } from "@/backend/actions/admin";

type Banner = { id: string; title: string; subtitle: string; href: string; alt: string; desktopImage: string; mobileImage: string; sortOrder: number; active: boolean };

const ACCEPT = "image/jpeg,image/png,image/webp,image/avif";

export function BannerForm({ banner, nextOrder = 0 }: { banner?: Banner; nextOrder?: number }) {
  const [state, action, pending] = useActionState(saveBanner, undefined);
  return (
    <form action={action} className="card space-y-5 bg-ivory p-6">
      {banner && <input type="hidden" name="id" value={banner.id} />}
      <div className="grid gap-5 md:grid-cols-2">
        <ImageInput name="desktopImage" label="Desktop image" spec="1200 × 1500 px · 4:5 portrait" value={banner?.desktopImage} required />
        <ImageInput name="mobileImage" label="Mobile image" spec="1080 × 1350 px · 4:5 portrait (optional, desktop image is used if empty)" value={banner?.mobileImage} />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <Text label="Title" name="title" defaultValue={banner?.title} required placeholder="High Heel Sandals" />
        <Text label="Subtitle" name="subtitle" defaultValue={banner?.subtitle} />
        <Text label="Link" name="href" defaultValue={banner?.href} placeholder="/collections/high-heel-sandals" />
        <Text label="Image description (alt text)" name="alt" defaultValue={banner?.alt} placeholder="A pair of crimson patent slingbacks" />
      </div>
      <div className="flex flex-wrap items-end gap-5">
        <div className="w-28">
          <Text label="Order" name="sortOrder" type="number" defaultValue={banner?.sortOrder ?? nextOrder} />
        </div>
        <label className="flex min-h-12 items-center gap-2 text-sm">
          <input type="checkbox" name="active" defaultChecked={banner?.active ?? true} className="size-4 accent-crimson" /> Active (shown in slider)
        </label>
        <button className="btn-primary ml-auto" disabled={pending}>
          {pending && <Loader2 className="size-4 animate-spin" />} {banner ? "Save banner" : "Add banner"}
        </button>
      </div>
      {(state?.error || state?.ok) && (
        <p role="status" className={`text-sm ${state.error ? "text-crimson" : "text-emerald-400"}`}>{state.error ?? state.ok}</p>
      )}
    </form>
  );
}

function ImageInput({ name, label, spec, value, required }: { name: string; label: string; spec: string; value?: string; required?: boolean }) {
  const [preview, setPreview] = useState(value ?? "");
  return (
    <fieldset className="space-y-3">
      <legend className="label">{label}{required && " *"}</legend>
      <p className="text-xs text-champagne">Recommended: {spec}</p>
      <div className="relative aspect-[4/5] w-40 overflow-hidden border border-line bg-cream">
        {/* eslint-disable-next-line @next/next/no-img-element -- previews blob: and arbitrary pasted URLs */}
        {preview ? <img src={preview} alt="" className="size-full object-cover" /> : <span className="grid size-full place-items-center text-xs text-muted">No image</span>}
      </div>
      <input
        type="file"
        name={`${name}File`}
        accept={ACCEPT}
        aria-label={`Upload ${label.toLowerCase()}`}
        onChange={(e) => e.target.files?.[0] && setPreview(URL.createObjectURL(e.target.files[0]))}
        className="block w-full text-sm file:mr-3 file:border-0 file:bg-champagne file:px-4 file:py-2 file:text-xs file:text-[#171313]"
      />
      <input name={name} defaultValue={value} placeholder="…or paste an image URL" aria-label={`${label} URL`} className="input" onChange={(e) => setPreview(e.target.value)} />
    </fieldset>
  );
}

function Text({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input className="input" {...props} />
    </label>
  );
}
