import { requireAdmin } from "@/backend/auth/session";
import { db } from "@/backend/db/prisma";
import { ProductForm } from "@/admin/components/product-form";

export async function NewProductView() {
  await requireAdmin();
  const categories = await db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } });
  return (
    <div className="space-y-6">
      <h1 className="display text-5xl">New product</h1>
      <ProductForm categories={categories} />
    </div>
  );
}
