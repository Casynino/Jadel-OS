"use client";
import Link from "next/link";
import { money, useCart } from "./cart";
import { CartLines } from "./CartDrawer";

export function CartPage() {
  const cart = useCart();
  if (!cart.ready) return <div className="h-64 rounded-2xl bg-sr-mist" />;
  if (!cart.lines.length) return (
    <div className="rounded-2xl bg-sr-mist p-10 text-center">
      <p className="text-lg font-semibold">Your bag is empty</p>
      <Link href="/shop" className="btn btn-dark btn-sm mt-4">Go to the shop</Link>
    </div>
  );
  return (
    <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
      <CartLines />
      <aside className="h-fit rounded-2xl bg-sr-mist p-6">
        <div className="flex justify-between text-lg font-bold text-sr-navy"><span>Subtotal</span><span>{money(cart.subtotalCents, cart.currency ?? "USD")}</span></div>
        <p className="mt-1 text-sm text-muted">Delivery in Harare or free collection in store.</p>
        <Link href="/shop/checkout" className="btn btn-shop mt-5 w-full">Checkout</Link>
        <Link href="/shop" className="btn btn-ghost mt-2 w-full">Continue shopping</Link>
      </aside>
    </div>
  );
}
