import { requireAdmin } from "@/backend/auth/session";
import { mongo, toEntity } from "@/backend/db/mongo";
import { ProductForm } from "@/admin/components/product-form";

export async function NewProductView() {
  await requireAdmin();
  const categories = (await (await mongo()).categories.find({}, { projection: { name: 1 } }).sort({ sortOrder: 1 }).toArray()).map(toEntity);
  return (
    <div className="space-y-6">
      <h1 className="display text-5xl">New product</h1>
      <ProductForm categories={categories} />
    </div>
  );
}
