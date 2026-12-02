import { requireAdmin } from "@/backend/auth/session";
import { mongo, toEntity } from "@/backend/db/mongo";
import { CollectionForm } from "@/admin/components/collection-form";

export async function CollectionsView() {
  await requireAdmin();
  const c = await mongo();
  const docs = await c.categories.find().sort({ sortOrder: 1 }).toArray();
  // products whose main collection is this one, or that are also listed in it
  const counts = await Promise.all(docs.map((d) => c.products.countDocuments({ $or: [{ categoryId: d._id }, { collectionIds: d._id }] })));
  const categories = docs.map((d, i) => ({ ...toEntity(d), count: counts[i] }));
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
          <CollectionForm key={`${c.id}-${c.name}-${c.image}-${c.sortOrder}-${c.visible}`} category={c} />
        ))}
      </section>
    </div>
  );
}
