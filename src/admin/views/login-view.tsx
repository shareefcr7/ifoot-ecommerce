"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { Logo } from "@/frontend/components/logo";
import { login } from "@/backend/actions/admin";

export function LoginView() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <main className="grid min-h-dvh place-items-center bg-cream px-4">
      <form action={action} className="card w-full max-w-sm space-y-5 bg-ivory p-8">
        <Logo light className="h-9 w-auto" link={false} />
        <div>
          <h1 className="display text-3xl">Admin sign in</h1>
          <p className="text-sm text-muted">Manage products, stock and orders.</p>
        </div>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" name="email" type="email" required autoComplete="username" className="input" />
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <input id="password" name="password" type="password" required autoComplete="current-password" className="input" />
        </div>
        {state?.error && <p role="alert" className="text-sm text-crimson">{state.error}</p>}
        <button className="btn-primary w-full" disabled={pending}>
          {pending && <Loader2 className="size-4 animate-spin" />} Sign in
        </button>
      </form>
    </main>
  );
}
