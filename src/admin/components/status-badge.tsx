const styles: Record<string, string> = {
  PENDING: "bg-champagne text-ink",
  CONFIRMED: "bg-ink text-ivory",
  SHIPPED: "bg-beige text-ink",
  DELIVERED: "bg-crimson text-white",
  CANCELLED: "bg-line text-muted line-through",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase ${styles[status]}`}>{status}</span>;
}
