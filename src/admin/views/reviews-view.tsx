import { Star } from "lucide-react";
import { requireAdmin } from "@/backend/auth/session";
import { mongo, toEntity } from "@/backend/db/mongo";
import { deleteReview } from "@/backend/actions/admin";
import { ReviewForm } from "@/admin/components/review-form";

export async function ReviewsView() {
  await requireAdmin();
  const reviews = (await (await mongo()).reviews.find().sort({ createdAt: -1 }).toArray()).map(toEntity);
  return (
    <div className="space-y-6">
      <h1 className="display text-5xl">Customer reviews</h1>
      <p className="max-w-2xl text-sm text-muted">
        Publish only genuine reviews you have received from real customers (for example on WhatsApp or Google), with their permission. The homepage shows the latest six.
      </p>
      <ReviewForm />
      <ul className="space-y-3">
        {reviews.map((r) => (
          <li key={r.id} className="card flex items-start justify-between gap-4 bg-ivory p-5">
            <div>
              <p className="flex items-center gap-1 text-crimson" aria-label={`${r.rating} stars`}>
                {Array.from({ length: r.rating }, (_, i) => <Star key={i} className="size-3.5 fill-current" />)}
              </p>
              <p className="mt-2">{r.body}</p>
              <p className="mt-1 text-xs text-muted">{r.author}{r.location && ` · ${r.location}`}</p>
            </div>
            <form action={deleteReview}>
              <input type="hidden" name="id" value={r.id} />
              <button className="text-xs text-crimson hover:underline">Delete</button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
