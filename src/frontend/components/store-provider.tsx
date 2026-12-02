"use client";

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  code: string;
  image: string;
  price: number;
  sizes: number[];
  size: number;
  colour: string;
  quantity: number;
  stock: number;
};

type Store = {
  ready: boolean;
  cart: CartItem[];
  wishlist: string[];
  cartCount: number;
  subtotal: number;
  addToCart: (item: CartItem) => void;
  updateItem: (index: number, patch: Partial<Pick<CartItem, "size" | "quantity">>) => void;
  removeItem: (index: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
};

const StoreContext = createContext<Store | null>(null);
const KEY = "ifoot-store-v1";
type Persisted = { cart: CartItem[]; wishlist: string[] };
const EMPTY: Persisted = { cart: [], wishlist: [] };

// localStorage-backed external store: no hydration mismatch, syncs across tabs.
let snapshot: Persisted | null = null;
const listeners = new Set<() => void>();
function getSnapshot() {
  if (!snapshot) {
    try {
      snapshot = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
    } catch {
      snapshot = EMPTY;
    }
  }
  return snapshot!;
}
function setPersisted(fn: (s: Persisted) => Persisted) {
  snapshot = fn(getSnapshot());
  localStorage.setItem(KEY, JSON.stringify(snapshot));
  listeners.forEach((l) => l());
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    snapshot = null;
    cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}
const noop = () => () => {};

const sameLine = (a: CartItem, b: CartItem) => a.productId === b.productId && a.size === b.size && a.colour === b.colour;

export function StoreProvider({ children }: { children: ReactNode }) {
  const { cart, wishlist } = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const [cartOpen, setCartOpen] = useState(false);
  const setCart = useCallback((fn: (c: CartItem[]) => CartItem[]) => setPersisted((s) => ({ ...s, cart: fn(s.cart) })), []);
  const setWishlist = useCallback((fn: (w: string[]) => string[]) => setPersisted((s) => ({ ...s, wishlist: fn(s.wishlist) })), []);

  const addToCart = useCallback((item: CartItem) => {
    setCart((c) => {
      const i = c.findIndex((x) => sameLine(x, item));
      if (i === -1) return [...c, { ...item, quantity: Math.min(item.quantity, item.stock) }];
      return c.map((x, j) => (j === i ? { ...x, quantity: Math.min(x.quantity + item.quantity, x.stock) } : x));
    });
    setCartOpen(true);
  }, [setCart]);

  const updateItem = useCallback((index: number, patch: Partial<Pick<CartItem, "size" | "quantity">>) => {
    setCart((c) => {
      const next = c.map((x, j) => (j === index ? { ...x, ...patch, quantity: Math.max(1, Math.min(patch.quantity ?? x.quantity, x.stock)) } : x));
      // changing size can collide with an existing line: merge them
      const merged: CartItem[] = [];
      for (const item of next) {
        const dup = merged.find((m) => sameLine(m, item));
        if (dup) dup.quantity = Math.min(dup.quantity + item.quantity, dup.stock);
        else merged.push({ ...item });
      }
      return merged;
    });
  }, [setCart]);

  const value = useMemo<Store>(
    () => ({
      ready,
      cart,
      wishlist,
      cartCount: cart.reduce((n, i) => n + i.quantity, 0),
      subtotal: cart.reduce((n, i) => n + i.quantity * i.price, 0),
      addToCart,
      updateItem,
      removeItem: (index) => setCart((c) => c.filter((_, j) => j !== index)),
      clearCart: () => setCart(() => []),
      toggleWishlist: (id) => setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])),
      cartOpen,
      setCartOpen,
    }),
    [ready, cart, wishlist, addToCart, updateItem, setCart, setWishlist, cartOpen],
  );

  return <StoreContext value={value}>{children}</StoreContext>;
}

export function useStore() {
  const s = useContext(StoreContext);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}
