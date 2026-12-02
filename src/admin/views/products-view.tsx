import Image from "next/image";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { requireAdmin } from "@/backend/auth/session";
import { mongo, toEntity } from "@/backend/db/mongo";
import { quickUpdateProduct } from "@/backend/actions/admin";
import { ConfirmDelete } from "@/admin/components/confirm-delete";

export async function ProductsView({ searchParams }: PageProps<"/admin/products">) {
  await requireAdmin();
  const { saved } = await searchParams;
  const c = await mongo();
  const [docs, cats] = await Promise.all([c.products.find().sort({ createdAt: -1 }).toArray(), c.categories.find({}, { projection: { name: 1 } }).toArray()]);
  const names = new Map(cats.map((x) => [x._id, x.name]));
  const products = docs.map((d) => ({ ...toEntity(d), category: { name: names.get(d.categoryId) ?? "—" } }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="display text-5xl">Products</h1>
        <Link href="/admin/products/new" className="btn-primary">
          <Plus className="size-4" /> Add product
        </Link>
      </div>
      {saved && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">Product saved.</p>}

      {products.length === 0 ? (
        <p className="card bg-ivory p-10 text-center text-muted">No products yet. Add your first product.</p>
      ) : (
        <div className="card overflow-x-auto bg-ivory">
          <table className="w-full min-w-[56rem] text-sm">
            <thead className="border-b border-line text-left text-xs tracking-wider text-muted uppercase">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price / Original (₹) / Stock</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-cream">
                        {p.images[0] && <Image src={p.images[0]} alt="" fill sizes="48px" className="object-cover" />}
                      </div>
                      <div>
                        <p className="font-medium">{p.name}</p>
                        <p className="text-xs text-muted">{p.code}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">{p.category.name}</td>
                  <td className="p-4">
                    <form action={quickUpdateProduct} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={p.id} />
                      <input name="price" type="number" min={1} defaultValue={p.price} aria-label="Price" className="input w-24 py-2" required />
                      <input name="compareAtPrice" type="number" min={1} defaultValue={p.compareAtPrice ?? ""} aria-label="Original price (discount)" placeholder="—" className="input w-24 py-2" />
                      <input name="stock" type="number" min={0} defaultValue={p.stock} aria-label="Stock" className={`input w-20 py-2 ${p.stock <= 5 ? "border-crimson" : ""}`} required />
                      <button className="rounded-lg border border-line px-3 py-2 text-xs hover:border-ink">Save</button>
                    </form>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-1">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] uppercase ${p.active ? "bg-emerald-100 text-emerald-900" : "bg-stone-200"}`}>{p.active ? "Live" : "Hidden"}</span>
                      {p.sample && <span className="rounded-full bg-crimson/10 px-2 py-0.5 text-[10px] text-crimson uppercase">Sample</span>}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/products/${p.id}`} className="grid size-9 place-items-center rounded-lg border border-line hover:border-ink" aria-label={`Edit ${p.name}`}>
                        <Pencil className="size-4" />
                      </Link>
                      <ConfirmDelete id={p.id} label={p.name} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
