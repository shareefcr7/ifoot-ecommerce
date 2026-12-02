"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-[60dvh] place-items-center px-6 text-center">
      <div className="space-y-5">
        <p className="eyebrow">Something went wrong</p>
        <h1 className="display text-5xl">We stumbled on that step</h1>
        <p className="text-muted">Please try again. If it keeps happening, message us on WhatsApp.</p>
        <button type="button" onClick={reset} className="btn-primary">Try again</button>
      </div>
    </main>
  );
}
