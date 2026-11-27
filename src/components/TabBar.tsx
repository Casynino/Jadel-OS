"use client";
// Phone-only bottom navigation so the site feels like an app (also when saved to the home screen).
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Menu, ShoppingBag, Store, Trophy } from "lucide-react";
import { useCart } from "./shop/cart";

export function TabBar() {
  const pathname = usePathname();
  const cart = useCart();
  const on = (h: string) => (h === "/" ? pathname === "/" : pathname.startsWith(h));
  const item = (active: boolean) => `flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${active ? "text-white" : "text-white/55"}`;
  return (
    <nav aria-label="Quick navigation" className="fixed inset-x-0 bottom-0 z-[60] border-t border-white/10 bg-ink/95 pb-safe backdrop-blur md:hidden">
      <div className="flex h-16">
        <Link href="/" className={item(on("/"))} aria-current={on("/") ? "page" : undefined}><Home className="h-5 w-5" aria-hidden />Home</Link>
        <Link href="/academy" className={item(on("/academy"))} aria-current={on("/academy") ? "page" : undefined}><Trophy className="h-5 w-5" aria-hidden />Academy</Link>
        <Link href="/shop" className={item(on("/shop") || on("/showroom"))} aria-current={on("/shop") ? "page" : undefined}><Store className="h-5 w-5" aria-hidden />Shop</Link>
        <button type="button" onClick={() => cart.setOpen(true)} className={item(false)}>
          <span className="relative">
            <ShoppingBag className="h-5 w-5" aria-hidden />
            {cart.count > 0 && <span className="absolute -right-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-sr-red px-1 text-[10px] font-semibold tabular-nums text-white">{cart.count}</span>}
          </span>
          Bag
        </button>
        <button type="button" onClick={() => window.dispatchEvent(new Event("jadel:menu"))} className={item(false)}><Menu className="h-5 w-5" aria-hidden />Menu</button>
      </div>
    </nav>
  );
}
