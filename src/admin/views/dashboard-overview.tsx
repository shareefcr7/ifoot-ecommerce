import Link from "next/link";
import { AlertTriangle, Plus } from "lucide-react";
import { requireAdmin } from "@/backend/auth/session";
import { formatPrice } from "@/lib/config";
import { mongo, toEntity } from "@/backend/db/mongo";
import { StatusBadge } from "@/admin/components/status-badge";

export async function DashboardOverview() {
  await requireAdmin();
  const c = await mongo();
  const [products, activeProducts, samples, pending, orders, revenue, lowStock, recent, collections, banners] = await Promise.all([
    c.products.countDocuments(),
    c.products.countDocuments({ active: true }),
    c.products.countDocuments({ sample: true }),
    c.orders.countDocuments({ status: "PENDING" }),
    c.orders.countDocuments(),
    c.orders
      .aggregate<{ total: number }>([{ $match: { status: { $in: ["CONFIRMED", "SHIPPED", "DELIVERED"] } } }, { $group: { _id: null, total: { $sum: "$total" } } }])
      .toArray()
      .then((r) => ({ _sum: { total: r[0]?.total ?? 0 } })),
    c.products.find({ active: true, stock: { $lte: 5 } }, { projection: { name: 1, code: 1, stock: 1 } }).sort({ stock: 1 }).limit(6).toArray().then((r) => r.map(toEntity)),
    c.orders.find({}, { projection: { items: 0 } }).sort({ createdAt: -1 }).limit(6).toArray().then((r) => r.map(toEntity)),
    c.categories.countDocuments(),
    c.heroBanners.countDocuments({ active: true }),
  ]);

  const catalog = [
    { label: "Products", value: products, href: "/admin/products", add: "/admin/products/new", addLabel: "New product" },
    { label: "Collections", value: collections, href: "/admin/categories", add: "/admin/categories", addLabel: "New collection" },
    { label: "Active hero banners", value: banners, href: "/admin/banners", add: "/admin/banners", addLabel: "New banner" },
  ];

  const stats = [
    { label: "Pending orders", value: pending, href: "/admin/orders?status=PENDING" },
    { label: "Total orders", value: orders, href: "/admin/orders" },
    { label: "Confirmed revenue", value: formatPrice(revenue._sum.total ?? 0), href: "/admin/orders" },
    { label: "Active products", value: `${activeProducts}/${products}`, href: "/admin/products" },
  ];

  return (
    <div className="space-y-10">
      <h1 className="display text-5xl">Dashboard</h1>

      {samples > 0 && (
        <p className="flex items-center gap-3 rounded-2xl border border-dashed border-crimson/40 bg-crimson/5 px-5 py-4 text-sm text-crimson">
          <AlertTriangle className="size-5 shrink-0" />
          {samples} sample listing(s) with placeholder prices are live. Edit them with real details or delete them before launch.
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {catalog.map((c) => (
          <div key={c.label} className="card flex items-end justify-between gap-4 bg-ivory p-6">
            <Link href={c.href} className="group">
              <p className="text-xs tracking-wider text-muted uppercase">{c.label}</p>
              <p className="display mt-2 text-5xl text-champagne group-hover:text-ink">{c.value}</p>
            </Link>
            <Link href={c.add} className="btn-primary min-h-10 px-4">
              <Plus className="size-4" /> {c.addLabel}
            </Link>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="card bg-ivory p-6 transition hover:border-ink">
            <p className="text-xs tracking-wider text-muted uppercase">{s.label}</p>
            <p className="display mt-2 text-4xl">{s.value}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="card bg-ivory p-6">
          <h2 className="display text-2xl">Recent orders</h2>
          {recent.length ? (
            <ul className="mt-4 divide-y divide-line">
              {recent.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span>
                    <strong>#{o.number}</strong> {o.customerName}
                  </span>
                  <span className="flex items-center gap-3">
                    {formatPrice(o.total)} <StatusBadge status={o.status} />
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted">No orders yet. Orders appear here when customers check out on WhatsApp.</p>
          )}
        </section>
        <section className="card bg-ivory p-6">
          <h2 className="display text-2xl">Low stock</h2>
          {lowStock.length ? (
            <ul className="mt-4 divide-y divide-line">
              {lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between py-3 text-sm">
                  <Link href={`/admin/products/${p.id}`} className="hover:text-crimson">
                    {p.name} <span className="text-muted">({p.code})</span>
                  </Link>
                  <span className={p.stock === 0 ? "font-semibold text-crimson" : ""}>{p.stock} left</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted">All active products have more than 5 pairs in stock.</p>
          )}
        </section>
      </div>
    </div>
  );
}
