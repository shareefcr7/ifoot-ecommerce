"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { useStore } from "@/frontend/components/store-provider";
import { WhatsAppIcon } from "@/frontend/components/whatsapp-icon";
import type { ProductSummary } from "@/backend/services/catalog";

type Props = { product: Pick<ProductSummary, "id" | "slug" | "name" | "code" | "price" | "images" | "sizes" | "colours" | "stock">; onAdded?: () => void };

export function ProductPurchase({ product, onAdded }: Props) {
  const { addToCart } = useStore();
  const router = useRouter();
  const [size, setSize] = useState<number | null>(null);
  const [colour, setColour] = useState(product.colours[0] ?? "");
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState("");
  const soldOut = product.stock < 1;

  function add() {
    if (!size) {
      setError("Please select your size");
      return false;
    }
    if (product.colours.length && !colour) {
      setError("Please select a colour");
      return false;
    }
    addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      code: product.code,
      image: product.images[0] ?? "",
      price: product.price,
      sizes: product.sizes,
      size,
      colour: colour || "Standard",
      quantity,
      stock: product.stock,
    });
    onAdded?.();
    return true;
  }

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="label">
          Size (EU) {size ? <span className="text-ink">— {size}</span> : <span className="text-crimson">required</span>}
        </legend>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Size">
          {product.sizes.map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={size === s}
              className="chip"
              onClick={() => {
                setSize(s);
                setError("");
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </fieldset>

      {product.colours.length > 0 && (
        <fieldset>
          <legend className="label">
            Colour <span className="text-ink">— {colour}</span>
          </legend>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Colour">
            {product.colours.map((c) => (
              <button key={c} type="button" role="radio" aria-checked={colour === c} className="chip px-4" onClick={() => setColour(c)}>
                {c}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex items-center gap-4">
        <span className="label mb-0">Quantity</span>
        <div className="flex items-center border border-line">
          <button type="button" className="grid size-11 place-items-center" aria-label="Decrease quantity" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>
            <Minus className="size-4" />
          </button>
          <span className="w-8 text-center tabular-nums" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            className="grid size-11 place-items-center"
            aria-label="Increase quantity"
            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
          >
            <Plus className="size-4" />
          </button>
        </div>
        <span className={`text-xs ${soldOut ? "text-crimson" : product.stock <= 5 ? "text-crimson" : "text-muted"}`}>
          {soldOut ? "Out of stock" : product.stock <= 5 ? `Only ${product.stock} left` : "In stock"}
        </span>
      </div>

      {error && (
        <p role="alert" className="text-sm text-crimson">
          {error}
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" className="btn-primary" disabled={soldOut} onClick={add}>
          <ShoppingBag className="size-4" /> Add to Cart
        </button>
        <button type="button" className="btn-whatsapp" disabled={soldOut} onClick={() => add() && router.push("/cart#checkout")}>
          <WhatsAppIcon className="size-4" /> Buy via WhatsApp
        </button>
      </div>
    </div>
  );
}
