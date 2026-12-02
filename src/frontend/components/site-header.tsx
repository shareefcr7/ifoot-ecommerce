"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Heart, Menu, Minus, Plus, Search, ShoppingBag, Trash2, X } from "lucide-react";
import { Logo } from "@/frontend/components/logo";
import { useStore } from "@/frontend/components/store-provider";
import { formatPrice } from "@/lib/config";

const nav = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/collections", label: "Collections" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

// facts already stated elsewhere on the site; no invented offers
const ticker = ["Handmade in Faroke, Kerala", "Order easily on WhatsApp", "Crafted since 2010", "Wholesale outlet · Cherootty Road, Calicut"];

// usePathname is request data on dynamic routes, so it streams inside Suspense; the fallback is the same header without an active link.
export function SiteHeader() {
  return (
    <Suspense fallback={<Header pathname="" />}>
      <HeaderWithPath />
    </Suspense>
  );
}

function HeaderWithPath() {
  return <Header pathname={usePathname()} />;
}

function Header({ pathname }: { pathname: string }) {
  const { cartCount, wishlist, ready, setCartOpen } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const search = useRef<HTMLDialogElement>(null);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      {/* continuous ticker: the second copy is decorative, so screen readers hear the line once */}
      <div className="overflow-hidden bg-maroon py-2 text-[10px] font-semibold tracking-[0.22em] text-ivory/90 uppercase sm:text-[11px]">
        <div className="marquee flex w-max motion-reduce:mx-auto">
          {[0, 1].map((copy) => (
            <p key={copy} aria-hidden={copy === 1} className={`flex shrink-0 ${copy ? "motion-reduce:hidden" : ""}`}>
              {ticker.map((t) => (
                <span key={t} className="flex items-center gap-8 pr-8 whitespace-nowrap">
                  {t} <span className="text-crimson">✦</span>
                </span>
              ))}
            </p>
          ))}
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-ivory/10 bg-ink text-ivory">
        <div className="container-x flex h-16 items-center justify-between gap-4 md:h-20">
          <button type="button" className="grid size-11 place-items-center lg:hidden" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
            <Menu className="size-5" />
          </button>

          <Logo light className="h-8 w-auto md:h-10" />

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex gap-9">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={isActive(n.href) ? "page" : undefined}
                    className="relative py-2 text-[11px] font-semibold tracking-[0.22em] uppercase after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-crimson after:transition after:duration-500 hover:text-ivory hover:after:scale-x-100 text-ivory/75 aria-[current=page]:text-ivory aria-[current=page]:after:scale-x-100"
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center">
            <button type="button" aria-label="Search" className="grid size-11 place-items-center transition-colors hover:text-champagne" onClick={() => search.current?.showModal()}>
              <Search className="size-5" />
            </button>
            <Link href="/wishlist" aria-label={`Wishlist (${wishlist.length})`} className="relative hidden size-11 place-items-center transition-colors hover:text-champagne sm:grid">
              <Heart className="size-5" />
              {ready && wishlist.length > 0 && <Badge n={wishlist.length} />}
            </Link>
            <button type="button" aria-label={`Shopping bag (${cartCount} items)`} className="relative grid size-11 place-items-center transition-colors hover:text-champagne" onClick={() => setCartOpen(true)}>
              <ShoppingBag className="size-5" />
              {ready && cartCount > 0 && <Badge n={cartCount} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation */}
      <div className={`fixed inset-0 z-50 lg:hidden ${menuOpen ? "" : "pointer-events-none"}`} aria-hidden={!menuOpen}>
        <div className={`absolute inset-0 bg-ink/50 transition-opacity duration-500 ${menuOpen ? "opacity-100" : "opacity-0"}`} onClick={() => setMenuOpen(false)} />
        <nav
          aria-label="Mobile"
          inert={!menuOpen}
          className={`absolute inset-y-0 left-0 flex w-[min(22rem,85vw)] flex-col bg-maroon p-6 text-ivory transition-transform duration-500 ease-luxe ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="flex items-center justify-between">
            <Logo light className="h-8 w-auto" />
            <button type="button" aria-label="Close menu" className="grid size-11 place-items-center" onClick={() => setMenuOpen(false)}>
              <X className="size-5" />
            </button>
          </div>
          <ul className="mt-10 space-y-1" onClick={(e) => (e.target as HTMLElement).closest("a") && setMenuOpen(false)}>
            {[...nav, { href: "/wishlist", label: "Wishlist" }].map((n) => (
              <li key={n.href}>
                <Link href={n.href} aria-current={isActive(n.href) ? "page" : undefined} className="display block border-b border-ivory/10 py-3 text-4xl aria-[current=page]:text-champagne aria-[current=page]:italic">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-auto font-serif text-lg text-ivory/60 italic">Where Every Step Tells a Story</p>
        </nav>
      </div>

      <dialog ref={search} className="mx-auto mt-24 w-[min(40rem,calc(100%-2rem))] bg-ivory p-0" aria-label="Search products" onClick={(e) => e.target === search.current && search.current.close()}>
        <form action="/shop" className="flex items-center gap-3 p-4" onSubmit={() => search.current?.close()}>
          <Search className="ml-2 size-5 shrink-0 text-muted" />
          <input name="q" type="search" autoFocus placeholder="Search mules, sandals, wedding chappals…" className="h-12 flex-1 bg-transparent text-lg outline-none" aria-label="Search" />
          <button className="btn-primary min-h-11 px-5">Search</button>
        </form>
      </dialog>

      <CartDrawer />
    </>
  );
}

function Badge({ n }: { n: number }) {
  return <span className="absolute top-1.5 right-1 grid min-w-4.5 place-items-center rounded-full bg-crimson ring-2 ring-ink px-1 text-[10px] leading-4.5 font-bold text-ivory">{n}</span>;
}

function CartDrawer() {
  const { cart, cartOpen, setCartOpen, subtotal, updateItem, removeItem } = useStore();
  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCartOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cartOpen, setCartOpen]);

  return (
    <div className={`fixed inset-0 z-50 ${cartOpen ? "" : "pointer-events-none"}`} aria-hidden={!cartOpen}>
      <div className={`absolute inset-0 bg-ink/50 transition-opacity duration-500 ${cartOpen ? "opacity-100" : "opacity-0"}`} onClick={() => setCartOpen(false)} />
      <aside
        role="dialog"
        aria-label="Shopping bag"
        inert={!cartOpen}
        onClick={(e) => (e.target as HTMLElement).closest("a") && setCartOpen(false)}
        className={`absolute inset-y-0 right-0 flex w-[min(28rem,100vw)] flex-col bg-ivory transition-transform duration-500 ease-luxe ${cartOpen ? "translate-x-0 shadow-2xl" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="display text-3xl">Your Bag</h2>
          <button type="button" aria-label="Close bag" className="grid size-11 place-items-center" onClick={() => setCartOpen(false)}>
            <X className="size-5" />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <ShoppingBag className="size-10 text-beige" />
            <p className="display text-2xl">Your bag is empty</p>
            <p className="text-sm text-muted">Every story begins with a first step.</p>
            <Link href="/shop" className="btn-primary mt-2">
              Shop Collection
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
              {cart.map((item, i) => (
                <li key={`${item.productId}-${item.size}-${item.colour}`} className="flex gap-4 py-5">
                  <div className="relative aspect-[5/4] w-28 shrink-0 self-start overflow-hidden bg-cream">
                    {item.image && <Image src={item.image} alt={item.name} fill sizes="112px" className="object-cover" />}
                  </div>
                  <div className="flex flex-1 flex-col gap-1 text-sm">
                    <p className="font-serif text-lg leading-tight">{item.name}</p>
                    <p className="text-xs text-muted">
                      Size {item.size} · {item.colour}
                    </p>
                    <p className="font-semibold">{formatPrice(item.price)}</p>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center border border-line">
                        <button type="button" className="grid size-9 place-items-center" aria-label="Decrease" onClick={() => updateItem(i, { quantity: item.quantity - 1 })}>
                          <Minus className="size-3" />
                        </button>
                        <span className="w-6 text-center tabular-nums">{item.quantity}</span>
                        <button type="button" className="grid size-9 place-items-center" aria-label="Increase" onClick={() => updateItem(i, { quantity: item.quantity + 1 })}>
                          <Plus className="size-3" />
                        </button>
                      </div>
                      <button type="button" aria-label={`Remove ${item.name}`} className="grid size-9 place-items-center text-muted hover:text-crimson" onClick={() => removeItem(i)}>
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-3 border-t border-line p-6">
              <div className="flex justify-between text-sm">
                <span className="text-muted">Subtotal</span>
                <span className="font-semibold">{formatPrice(subtotal)}</span>
              </div>
              <Link href="/cart" className="btn-primary w-full">
                View Bag & Checkout
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
