import Link from "next/link";
import { AlertTriangle, Plus } from "lucide-react";
import { requireAdmin } from "@/backend/auth/session";
import { formatPrice } from "@/lib/config";
import { db } from "@/backend/db/prisma";
import { StatusBadge } from "@/admin/components/status-badge";

export async function DashboardOverview() {
  await requireAdmin();
  const [products, activeProducts, samples, pending, orders, revenue, lowStock, recent, collections, banners] = await Promise.all([
    db.product.count(),
    db.product.count({ where: { active: true } }),
    db.product.count({ where: { sample: true } }),
    db.order.count({ where: { status: "PENDING" } }),
    db.order.count(),
    db.order.aggregate({ _sum: { total: true }, where: { status: { in: ["CONFIRMED", "SHIPPED", "DELIVERED"] } } }),
    db.product.findMany({ where: { active: true, stock: { lte: 5 } }, orderBy: { stock: "asc" }, take: 6, select: { id: true, name: true, code: true, stock: true } }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 6, select: { id: true, number: true, customerName: true, total: true, status: true, createdAt: true } }),
    db.category.count(),
    db.heroBanner.count({ where: { active: true } }),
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
