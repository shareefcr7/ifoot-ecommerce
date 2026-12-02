import Link from "next/link";
import { Logo } from "@/frontend/components/logo";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-ivory px-6 text-center">
      <div className="space-y-5">
        <Logo className="mx-auto h-10 w-auto" />
        <p className="eyebrow">404</p>
        <h1 className="display text-6xl">This path has no story yet</h1>
        <p className="text-muted">The page you are looking for has moved or no longer exists.</p>
        <Link href="/shop" className="btn-primary">Shop the collection</Link>
      </div>
    </main>
  );
}
