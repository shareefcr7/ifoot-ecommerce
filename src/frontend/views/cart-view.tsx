"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { CheckCircle2, Loader2, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "@/frontend/components/store-provider";
import { WhatsAppIcon } from "@/frontend/components/whatsapp-icon";
import { createOrder, type OrderResult } from "@/backend/actions/store";
import { formatPrice } from "@/lib/config";

export function CartView() {
  const { ready, cart, subtotal, updateItem, removeItem, clearCart } = useStore();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<OrderResult | null>(null);

  function checkout(form: FormData) {
    startTransition(async () => {
      const res = await createOrder({
        customerName: String(form.get("customerName") ?? ""),
        phone: String(form.get("phone") ?? ""),
        address: String(form.get("address") ?? ""),
        note: String(form.get("note") ?? ""),
        items: cart.map(({ productId, size, colour, quantity }) => ({ productId, size, colour, quantity })),
      });
      setResult(res);
      if (res.ok) {
        clearCart();
        window.open(res.whatsappUrl, "_blank", "noopener");
      }
    });
  }

  if (result?.ok) {
    return (
      <div className="container-x max-w-2xl py-16 text-center md:py-24">
        <CheckCircle2 className="mx-auto size-12 text-[#1f8f4e]" strokeWidth={1.4} />
        <p className="eyebrow mt-6">Order reference #{result.number}</p>
        <h1 className="display mt-3 text-5xl">Almost there — send it on WhatsApp</h1>
        <p className="mt-4 text-muted">
          Your order summary is ready. Please <strong className="text-ink">press send in WhatsApp</strong>. The iFoot team will reply to confirm availability, delivery and
          payment. Your order is not confirmed until they do.
        </p>
        <a href={result.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn-whatsapp mt-8">
          <WhatsAppIcon className="size-5" /> Open WhatsApp
        </a>
        <pre className="mt-10 overflow-x-auto bg-cream p-6 text-left text-xs leading-relaxed whitespace-pre-wrap">{result.message}</pre>
        <Link href="/shop" className="mt-8 inline-block text-xs tracking-[0.2em] uppercase underline underline-offset-4">
          Continue shopping
        </Link>
      </div>
    );
  }

  if (!ready) return <div className="container-x py-24 text-center text-muted">Loading your bag…</div>;

  if (cart.length === 0) {
    return (
      <div className="container-x flex flex-col items-center gap-4 py-24 text-center">
        <ShoppingBag className="size-12 text-beige" strokeWidth={1.2} />
        <h1 className="display text-5xl">Your bag is empty</h1>
        <p className="text-muted">Every story begins with a first step.</p>
        <Link href="/shop" className="btn-primary mt-4">
          Shop Collection
        </Link>
      </div>
    );
  }

  const fields = result && !result.ok ? result.fields ?? {} : {};

  return (
    <div className="container-x py-12 md:py-16">
      <h1 className="display text-6xl">Your Bag</h1>
      <div className="mt-10 grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <ul className="divide-y divide-line border-y border-line">
          {cart.map((item, i) => (
            <li key={`${item.productId}-${item.size}-${item.colour}`} className="flex gap-5 py-6">
              <Link href={`/product/${item.slug}`} className="relative aspect-[5/4] w-28 shrink-0 self-start overflow-hidden bg-cream sm:w-36">
                {item.image && <Image src={item.image} alt={item.name} fill sizes="144px" className="object-cover" />}
              </Link>
              <div className="flex flex-1 flex-col gap-2">
                <div className="flex justify-between gap-4">
                  <div>
                    <Link href={`/product/${item.slug}`} className="font-serif text-2xl leading-tight hover:text-crimson">
                      {item.name}
                    </Link>
                    <p className="text-xs text-muted">
                      {item.code} · {item.colour}
                    </p>
                  </div>
                  <p className="font-semibold">{formatPrice(item.price * item.quantity)}</p>
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-2 text-xs text-muted">
                    Size
                    <select value={item.size} onChange={(e) => updateItem(i, { size: Number(e.target.value) })} className="input w-auto cursor-pointer appearance-none py-2 pr-9" aria-label={`Size for ${item.name}`}>
                      {item.sizes.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="flex items-center border border-line">
                    <button type="button" className="grid size-10 place-items-center" aria-label="Decrease quantity" onClick={() => updateItem(i, { quantity: item.quantity - 1 })}>
                      <Minus className="size-3.5" />
                    </button>
                    <span className="w-6 text-center tabular-nums">{item.quantity}</span>
                    <button type="button" className="grid size-10 place-items-center" aria-label="Increase quantity" onClick={() => updateItem(i, { quantity: item.quantity + 1 })}>
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                  <button type="button" onClick={() => removeItem(i)} className="ml-auto flex items-center gap-1.5 text-xs text-muted hover:text-crimson">
                    <Trash2 className="size-4" /> Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <form
          id="checkout"
          onSubmit={(e) => {
            e.preventDefault(); // not `action=`: React resets the form after actions, wiping details on a validation error
            checkout(new FormData(e.currentTarget));
          }}
          className="card h-fit scroll-mt-28 space-y-5 p-6 md:p-8" noValidate>
          <h2 className="display text-3xl">WhatsApp Checkout</h2>
          <dl className="space-y-2 border-b border-line pb-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Delivery</dt>
              <dd className="text-muted">Confirmed on WhatsApp</dd>
            </div>
            <div className="flex justify-between pt-2 text-lg font-semibold">
              <dt>Order total</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
          </dl>
          <Field name="customerName" label="Full name" autoComplete="name" error={fields.customerName} />
          <Field name="phone" label="Mobile number" type="tel" autoComplete="tel" inputMode="tel" error={fields.phone} />
          <Field name="address" label="Delivery address" textarea autoComplete="street-address" error={fields.address} />
          <Field name="note" label="Note (optional)" textarea error={fields.note} />
          {result && !result.ok && (
            <p role="alert" className="bg-crimson/5 px-4 py-3 text-sm text-crimson">
              {result.error}
            </p>
          )}
          <button className="btn-whatsapp w-full" disabled={pending}>
            {pending ? <Loader2 className="size-5 animate-spin" /> : <WhatsAppIcon className="size-5" />}
            {pending ? "Preparing your order…" : "Order on WhatsApp"}
          </button>
          <p className="text-center text-xs text-muted">We&apos;ll open WhatsApp with your order summary. Your order is confirmed once the iFoot team replies.</p>
        </form>
      </div>
    </div>
  );
}

function Field({ name, label, error, textarea, ...rest }: { name: string; label: string; error?: string; textarea?: boolean } & React.InputHTMLAttributes<HTMLInputElement>) {
  const common = { id: name, name, className: "input", "aria-invalid": Boolean(error), "aria-describedby": error ? `${name}-error` : undefined };
  return (
    <div>
      <label htmlFor={name} className="label">
        {label}
      </label>
      {textarea ? <textarea {...common} rows={3} autoComplete={rest.autoComplete} /> : <input {...common} {...rest} />}
      {error && (
        <p id={`${name}-error`} className="mt-1 text-xs text-crimson">
          {error}
        </p>
      )}
    </div>
  );
}
