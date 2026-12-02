import { notFound } from "next/navigation";
import { requireAdmin } from "@/backend/auth/session";
import { mongo, toEntity } from "@/backend/db/mongo";
import { ProductForm } from "@/admin/components/product-form";

export async function EditProductView({ params }: PageProps<"/admin/products/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const c = await mongo();
  const [doc, categories] = await Promise.all([
    c.products.findOne({ _id: id }),
    c.categories.find({}, { projection: { name: 1 } }).sort({ sortOrder: 1 }).toArray().then((r) => r.map(toEntity)),
  ]);
  if (!doc) notFound();
  const product = { ...toEntity(doc), collections: doc.collectionIds.map((cid) => ({ id: cid })) };
  return (
    <div className="space-y-6">
      <h1 className="display text-5xl">Edit product</h1>
      {product.sample && <p className="text-sm text-crimson">Sample listing — saving with real details removes the sample flag.</p>}
      <ProductForm product={product} categories={categories} />
    </div>
  );
}
