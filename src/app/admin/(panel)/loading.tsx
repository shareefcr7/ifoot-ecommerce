export default function Loading() {
  return (
    <div className="space-y-6" aria-label="Loading">
      <div className="h-12 w-64 animate-pulse rounded-xl bg-cream" />
      <div className="h-64 animate-pulse rounded-2xl bg-cream/70" />
    </div>
  );
}
