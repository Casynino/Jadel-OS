"use client";
import { Check, Plus } from "lucide-react";
import { useState } from "react";
import { useCart } from "./cart";

/** One-tap add for products with no size or colour to choose. */
export function QuickAdd({ p }: { p: { id: string; slug: string; name: string; image?: string; priceCents: number; currency: string } }) {
  const cart = useCart();
  const [done, setDone] = useState(false);
  return (
    <button type="button" aria-label={`Add ${p.name} to bag`}
      onClick={(e) => {
        e.preventDefault(); e.stopPropagation();
        if (cart.currency && cart.currency !== p.currency) { cart.setOpen(true); return; }
        cart.add({ productId: p.id, slug: p.slug, name: p.name, image: p.image, priceCents: p.priceCents, currency: p.currency, qty: 1 });
        setDone(true); setTimeout(() => setDone(false), 1500);
      }}
      className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-[#fff] text-[#0b1220] shadow-lg transition-transform active:scale-95">
      {done ? <Check className="h-[18px] w-[18px]" /> : <Plus className="h-[18px] w-[18px]" />}
    </button>
  );
}
