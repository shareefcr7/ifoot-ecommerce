"use client";

import { Trash2 } from "lucide-react";
import { deleteProduct } from "@/backend/actions/admin";

export function ConfirmDelete({ id, label, action = deleteProduct }: { id: string; label: string; action?: (form: FormData) => Promise<void> }) {
  return (
    <form action={action} onSubmit={(e) => !confirm(`Delete "${label}"? This cannot be undone.`) && e.preventDefault()}>
      <input type="hidden" name="id" value={id} />
      <button className="grid size-9 place-items-center border border-line text-crimson hover:border-crimson" aria-label={`Delete ${label}`}>
        <Trash2 className="size-4" />
      </button>
    </form>
  );
}
