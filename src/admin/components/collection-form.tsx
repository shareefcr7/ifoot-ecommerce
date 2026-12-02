"use client";

import Image from "next/image";
import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { deleteCategory, saveCategory } from "@/backend/actions/admin";

type Category = { id: string; name: string; slug: string; description: string; image: string; sortOrder: number; visible: boolean; count: number };

export function CollectionForm({ category }: { category?: Category }) {
  const [state, action, pending] = useActionState(saveCategory, undefined);
  const [delState, del, deleting] = useActionState(deleteCategory, undefined);
  const msg = delState ?? state;

  return (
    <div className="card bg-ivory p-5">
      <form action={action} className="grid items-end gap-4 md:grid-cols-[5rem_1fr_1fr_2fr_5rem_auto_auto]">
        {category && <input type="hidden" name="id" value={category.id} />}
        <input type="hidden" name="image" value={category?.image ?? ""} />
        <label className="relative block aspect-square cursor-pointer overflow-hidden rounded-xl bg-cream" title="Upload cover image">
          {category?.image && <Image src={category.image} alt="" fill sizes="80px" className="object-cover" />}
          <span className="absolute inset-x-0 bottom-0 bg-black/60 py-0.5 text-center text-[9px] text-white uppercase">Cover</span>
          <input type="file" name="newImage" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" />
        </label>
        <label className="block">
          <span className="label">Name</span>
          <input name="name" defaultValue={category?.name} required className="input" />
        </label>
        <label className="block">
          <span className="label">Slug</span>
          <input name="slug" defaultValue={category?.slug} placeholder="auto" className="input" />
        </label>
        <label className="block">
          <span className="label">Subtitle</span>
          <input name="description" defaultValue={category?.description} className="input" />
        </label>
        <label className="block">
          <span className="label">Order</span>
          <input name="sortOrder" type="number" defaultValue={category?.sortOrder ?? 0} className="input" />
        </label>
        <label className="flex min-h-12 items-center gap-2 text-sm">
          <input type="checkbox" name="visible" defaultChecked={category?.visible ?? true} className="size-4 accent-crimson" /> Visible
        </label>
        <button className="btn-primary min-h-11 px-5" disabled={pending}>
          {pending && <Loader2 className="size-4 animate-spin" />} {category ? "Save" : "Add"}
        </button>
      </form>
      <div className="mt-3 flex items-center justify-between text-xs">
        <span className={msg?.error ? "text-crimson" : "text-emerald-400"} role="status">{msg?.error ?? msg?.ok ?? (category ? `${category.count} product(s) · ${category.visible ? "visible" : "hidden"} on store` : "")}</span>
        {category && (
          <form action={del} onSubmit={(e) => !confirm(`Delete collection "${category.name}"?`) && e.preventDefault()}>
            <input type="hidden" name="id" value={category.id} />
            <button className="text-crimson underline-offset-4 hover:underline" disabled={deleting}>Delete</button>
          </form>
        )}
      </div>
    </div>
  );
}
