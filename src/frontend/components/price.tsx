import { formatPrice } from "@/lib/config";

export function Price({ price, compareAt, large = false }: { price: number; compareAt?: number | null; large?: boolean }) {
  const discounted = compareAt && compareAt > price;
  return (
    <p className={`flex items-baseline gap-2 ${large ? "text-2xl" : "text-sm"}`}>
      <span className={`font-semibold ${discounted ? "text-crimson" : ""}`}>{formatPrice(price)}</span>
      {discounted && (
        <s className="text-muted" aria-label={`was ${formatPrice(compareAt)}`}>
          {formatPrice(compareAt)}
        </s>
      )}
    </p>
  );
}
