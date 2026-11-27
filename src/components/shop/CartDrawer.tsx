"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { money, useCart } from "./cart";

export function CartLines({ compact = false }: { compact?: boolean }) {
  const cart = useCart();
  return (
    <ul className="divide-y divide-line">
      {cart.lines.map((l, i) => (
        <li key={`${l.productId}-${l.size}-${l.colour}`} className="flex gap-3 py-4">
          <Link href={`/shop/product/${l.slug}`} className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-sr-mist">
            {l.image && <Image src={l.image} alt="" fill sizes="64px" className="object-cover" />}
          </Link>
          <div className="min-w-0 flex-1">
            <Link href={`/shop/product/${l.slug}`} className="block font-semibold leading-snug text-sr-navy hover:underline">{l.name}</Link>
            <p className="text-xs text-muted">{[l.size && `Size ${l.size}`, l.colour].filter(Boolean).join(" · ")}</p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <div className="inline-flex h-9 items-center rounded-lg ring-1 ring-line">
                <button aria-label="Decrease quantity" className="grid h-9 w-8 place-items-center" onClick={() => cart.setQty(i, l.qty - 1)}><Minus className="h-3.5 w-3.5" /></button>
                <span className="w-6 text-center text-sm font-semibold">{l.qty}</span>
                <button aria-label="Increase quantity" className="grid h-9 w-8 place-items-center" onClick={() => cart.setQty(i, l.qty + 1)}><Plus className="h-3.5 w-3.5" /></button>
              </div>
              <span className="text-sm font-bold text-sr-navy">{money(l.priceCents * l.qty, l.currency)}</span>
              {!compact && <button aria-label={`Remove ${l.name}`} onClick={() => cart.remove(i)} className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-sr-mist hover:text-sr-red"><Trash2 className="h-4 w-4" /></button>}
            </div>
            {compact && <button onClick={() => cart.remove(i)} className="mt-1 text-xs font-semibold text-muted hover:text-sr-red">Remove</button>}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function CartDrawer() {
  const cart = useCart();
  useEffect(() => {
    if (!cart.open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && cart.setOpen(false);
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [cart, cart.open]);
  if (!cart.open) return null;
  return (
    <div className="fixed inset-0 z-[90]" role="dialog" aria-modal="true" aria-label="Your bag">
      <button aria-label="Close bag" className="absolute inset-0 bg-black/50" onClick={() => cart.setOpen(false)} />
      <div className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <p className="text-lg font-semibold text-sr-navy">Your bag <span className="font-normal text-muted">({cart.count})</span></p>
          <button aria-label="Close" onClick={() => cart.setOpen(false)} className="rounded-lg p-2 hover:bg-sr-mist"><X className="h-5 w-5" /></button>
        </div>
        {cart.lines.length === 0 ? (
          <div className="grid flex-1 place-items-center p-8 text-center">
            <div><ShoppingBag className="mx-auto h-10 w-10 text-sr-navy/25" /><p className="mt-3 font-semibold">Your bag is empty</p>
              <Link href="/shop" onClick={() => cart.setOpen(false)} className="btn btn-dark btn-sm mt-4">Start shopping</Link></div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5"><CartLines compact /></div>
            <div className="border-t border-line p-5">
              <div className="flex justify-between font-semibold text-sr-navy"><span>Subtotal</span><span>{money(cart.subtotalCents, cart.currency ?? "USD")}</span></div>
              <p className="mt-1 text-xs text-muted">Delivery in Harare or collect in store. Delivery fee is confirmed with your order.</p>
              <Link href="/shop/checkout" onClick={() => cart.setOpen(false)} className="btn btn-shop mt-4 w-full">Checkout</Link>
              <Link href="/shop/cart" onClick={() => cart.setOpen(false)} className="btn btn-ghost mt-2 w-full">View bag</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function CartButton({ className = "" }: { className?: string }) {
  const cart = useCart();
  return (
    <button type="button" onClick={() => cart.setOpen(true)} aria-label={`Open bag, ${cart.count} item${cart.count === 1 ? "" : "s"}`} className={`relative h-10 w-10 place-items-center rounded-full hover:bg-white/10 ${className || "grid"}`}>
      <ShoppingBag className="h-[18px] w-[18px]" aria-hidden />
      {cart.count > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-sr-red px-1 text-[0.7rem] font-bold text-white">{cart.count}</span>}
    </button>
  );
}
