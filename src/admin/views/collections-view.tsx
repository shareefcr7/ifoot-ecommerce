import { requireAdmin } from "@/backend/auth/session";
import { db } from "@/backend/db/prisma";
import { CollectionForm } from "@/admin/components/collection-form";

export async function CollectionsView() {
  await requireAdmin();
  const categories = await db.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: true, listed: true } } } });
  return (
    <div className="space-y-6">
      <h1 className="display text-5xl">Collections</h1>
      <p className="text-sm text-muted">Cover image: 4:5 portrait, e.g. 1200 × 1500 px. Hidden collections disappear from the store menu and pages. Lower order shows first.</p>
      <section className="space-y-3">
        <h2 className="label">Add collection</h2>
        <CollectionForm />
      </section>
      <section className="space-y-3">
        <h2 className="label">Existing</h2>
        {categories.map((c) => (
          <CollectionForm key={`${c.id}-${c.name}-${c.image}-${c.sortOrder}-${c.visible}`} category={{ ...c, count: c._count.products + c._count.listed }} />
        ))}
      </section>
    </div>
  );
}
