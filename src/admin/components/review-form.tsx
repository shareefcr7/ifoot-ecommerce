"use client";

import { useActionState } from "react";
import { createReview } from "@/backend/actions/admin";

export function ReviewForm() {
  const [state, action, pending] = useActionState(createReview, undefined);
  return (
    <form action={action} className="card grid gap-4 bg-ivory p-5 md:grid-cols-[1fr_1fr_7rem]">
      <label className="block"><span className="label">Customer name</span><input name="author" required className="input" /></label>
      <label className="block"><span className="label">Location (optional)</span><input name="location" className="input" /></label>
      <label className="block">
        <span className="label">Rating</span>
        <select name="rating" defaultValue="5" className="input">{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select>
      </label>
      <label className="block md:col-span-3"><span className="label">Review</span><textarea name="body" required rows={3} className="input" /></label>
      <div className="flex items-center gap-4 md:col-span-3">
        <button className="btn-primary" disabled={pending}>Publish review</button>
        {(state?.error || state?.ok) && <p role="status" className={`text-sm ${state.error ? "text-crimson" : "text-emerald-800"}`}>{state.error ?? state.ok}</p>}
      </div>
    </form>
  );
}
