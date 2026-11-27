"use client";
import { useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "./cart";

type P = { optionLabel?: string; id: string; slug: string; name: string; image?: string; priceCents: number; currency: string; sizes: string[]; colours: string[]; outOfStock: boolean };

function Options({ label, values, value, onChange, error }: { label: string; values: string[]; value?: string; onChange: (v: string) => void; error?: boolean }) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-sr-navy">{label}{value && <span className="font-normal text-muted"> — {value}</span>}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {values.map((v) => (
          <button key={v} type="button" onClick={() => onChange(v)} aria-pressed={value === v}
            className={`min-h-11 min-w-12 rounded-lg px-3.5 text-sm font-medium ring-1 transition-colors ${value === v ? "bg-sr-navy text-white ring-sr-navy" : `bg-white text-sr-navy hover:ring-sr-navy ${error ? "ring-red-400" : "ring-line"}`}`}>
            {v}
          </button>
        ))}
      </div>
      {error && <p className="mt-1 text-sm text-red-600">Please choose a {label.toLowerCase()}.</p>}
    </fieldset>
  );
}

export function AddToCart({ p }: { p: P }) {
  const cart = useCart();
  const [size, setSize] = useState<string>();
  const [colour, setColour] = useState<string>(p.colours.length === 1 ? p.colours[0] : undefined!);
  const [qty, setQty] = useState(1);
  const [tried, setTried] = useState(false);
  const [msg, setMsg] = useState("");

  const needSize = p.sizes.length > 0 && !size;
  const needColour = p.colours.length > 0 && !colour;

  function add() {
    setTried(true); setMsg("");
    if (needSize || needColour) return;
    if (cart.currency && cart.currency !== p.currency) { setMsg(`Your cart has items priced in ${cart.currency}. Please order this item separately.`); return; }
    cart.add({ productId: p.id, slug: p.slug, name: p.name, image: p.image, priceCents: p.priceCents, currency: p.currency, size, colour, qty });
  }

  if (p.outOfStock) return <p className="rounded-xl bg-sr-mist px-4 py-3 text-sm font-semibold text-sr-navy">Currently out of stock</p>;

  return (
    <div className="grid gap-5">
      {p.sizes.length > 0 && <Options label="Size" values={p.sizes} value={size} onChange={setSize} error={tried && needSize} />}
      {p.colours.length > 0 && <Options label={p.optionLabel ?? "Colour"} values={p.colours} value={colour} onChange={setColour} error={tried && needColour} />}
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex h-12 items-center rounded-[10px] ring-1 ring-ink/15">
          <button type="button" aria-label="Decrease quantity" className="grid h-12 w-11 place-items-center" onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus className="h-4 w-4" /></button>
          <span className="w-8 text-center font-semibold" aria-live="polite">{qty}</span>
          <button type="button" aria-label="Increase quantity" className="grid h-12 w-11 place-items-center" onClick={() => setQty((q) => Math.min(50, q + 1))}><Plus className="h-4 w-4" /></button>
        </div>
        <button type="button" onClick={add} className="btn btn-shop flex-1 sm:flex-none sm:px-10">
          <ShoppingBag className="h-[18px] w-[18px]" aria-hidden /> Add to bag
        </button>
      </div>
      {msg && <p role="alert" className="text-sm text-red-600">{msg}</p>}
    </div>
  );
}
