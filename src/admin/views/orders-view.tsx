import Link from "next/link";
import { requireAdmin } from "@/backend/auth/session";
import { formatPrice } from "@/lib/config";
import { db } from "@/backend/db/prisma";
import { OrderStatus } from "@/generated/prisma/enums";
import { updateOrderStatus } from "@/backend/actions/admin";
import { StatusBadge } from "@/admin/components/status-badge";

const statuses = Object.values(OrderStatus);
const dateFmt = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

export async function OrdersView({ searchParams }: PageProps<"/admin/orders">) {
  await requireAdmin();
  const s = (await searchParams).status;
  const status = statuses.find((x) => x === s);
  const orders = await db.order.findMany({ where: status ? { status } : {}, orderBy: { createdAt: "desc" }, take: 200, include: { items: true } });

  return (
    <div className="space-y-6">
      <h1 className="display text-5xl">Orders</h1>
      <p className="max-w-2xl text-sm text-muted">
        Orders are recorded when a customer opens WhatsApp checkout. Check the WhatsApp chat for the matching order reference, then update the status here.
      </p>
      <nav className="flex flex-wrap gap-2" aria-label="Filter by status">
        <Link href="/admin/orders" className="chip" data-active={!status}>All</Link>
        {statuses.map((x) => (
          <Link key={x} href={`/admin/orders?status=${x}`} className="chip text-xs" data-active={status === x}>{x}</Link>
        ))}
      </nav>

      {orders.length === 0 ? (
        <p className="card bg-ivory p-10 text-center text-muted">No orders{status ? ` with status ${status}` : ""} yet.</p>
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => (
            <li key={o.id}>
              <details className="card group bg-ivory">
                <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-6 gap-y-2 p-5">
                  <strong className="text-lg">#{o.number}</strong>
                  <span className="flex-1">{o.customerName} · <span className="text-muted">{o.phone}</span></span>
                  <span className="text-xs text-muted">{dateFmt.format(o.createdAt)}</span>
                  <span className="font-semibold">{formatPrice(o.total)}</span>
                  <StatusBadge status={o.status} />
                </summary>
                <div className="grid gap-6 border-t border-line p-5 md:grid-cols-[2fr_1fr]">
                  <table className="w-full text-sm">
                    <thead className="text-left text-xs text-muted uppercase">
                      <tr><th className="pb-2">Item</th><th>Size</th><th>Colour</th><th>Qty</th><th className="text-right">Amount</th></tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {o.items.map((i) => (
                        <tr key={i.id}>
                          <td className="py-2">{i.name} <span className="text-xs text-muted">({i.code})</span></td>
                          <td>{i.size}</td>
                          <td>{i.colour}</td>
                          <td>{i.quantity}</td>
                          <td className="text-right">{formatPrice(i.unitPrice * i.quantity)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="space-y-4 text-sm">
                    <div>
                      <p className="label">Delivery address</p>
                      <p className="whitespace-pre-line">{o.address}</p>
                      {o.note && <p className="mt-2 text-muted">Note: {o.note}</p>}
                    </div>
                    <a href={`https://wa.me/91${o.phone}`} target="_blank" rel="noopener noreferrer" className="inline-block text-xs underline underline-offset-4">Message customer on WhatsApp</a>
                    <form action={updateOrderStatus} className="flex gap-2">
                      <input type="hidden" name="id" value={o.id} />
                      <select name="status" defaultValue={o.status} className="input py-2" aria-label="Order status">
                        {statuses.map((x) => <option key={x}>{x}</option>)}
                      </select>
                      <button className="btn-primary min-h-10 px-4">Update</button>
                    </form>
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
