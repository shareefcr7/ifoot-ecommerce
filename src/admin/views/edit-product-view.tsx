import { notFound } from "next/navigation";
import { requireAdmin } from "@/backend/auth/session";
import { db } from "@/backend/db/prisma";
import { ProductForm } from "@/admin/components/product-form";

export async function EditProductView({ params }: PageProps<"/admin/products/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const [product, categories] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { collections: { select: { id: true } } } }),
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!product) notFound();
  return (
    <div className="space-y-6">
      <h1 className="display text-5xl">Edit product</h1>
      {product.sample && <p className="text-sm text-crimson">Sample listing — saving with real details removes the sample flag.</p>}
      <ProductForm product={product} categories={categories} />
    </div>
  );
}
