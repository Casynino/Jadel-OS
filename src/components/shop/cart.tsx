"use client";
// Cart lives in the browser (localStorage). Prices here are for display only —
// the server re-reads every price from the database when the order is placed.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartLine = {
  productId: string; slug: string; name: string; image?: string;
  priceCents: number; currency: string; size?: string; colour?: string; qty: number;
};
type Cart = {
  lines: CartLine[]; count: number; subtotalCents: number; currency: string | null; ready: boolean;
  add: (l: CartLine) => void; setQty: (i: number, qty: number) => void; remove: (i: number) => void; clear: () => void;
  open: boolean; setOpen: (v: boolean) => void;
};

const KEY = "jadel_cart_v1";
const Ctx = createContext<Cart | null>(null);
const same = (a: CartLine, b: CartLine) => a.productId === b.productId && a.size === b.size && a.colour === b.colour;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setLines(JSON.parse(raw)); } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {} }, [lines, ready]);

  const add = useCallback((l: CartLine) => {
    setLines((cur) => {
      const i = cur.findIndex((c) => same(c, l));
      if (i >= 0) return cur.map((c, j) => (j === i ? { ...c, qty: Math.min(50, c.qty + l.qty) } : c));
      return [...cur, l];
    });
    setOpen(true);
  }, []);
  const setQty = useCallback((i: number, qty: number) => setLines((cur) => cur.map((c, j) => (j === i ? { ...c, qty: Math.max(1, Math.min(50, qty)) } : c))), []);
  const remove = useCallback((i: number) => setLines((cur) => cur.filter((_, j) => j !== i)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<Cart>(() => ({
    lines, ready, open, setOpen, add, setQty, remove, clear,
    count: lines.reduce((a, l) => a + l.qty, 0),
    subtotalCents: lines.reduce((a, l) => a + l.priceCents * l.qty, 0),
    currency: lines[0]?.currency ?? null,
  }), [lines, ready, open, add, setQty, remove, clear]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}

export const money = (cents: number, currency = "USD") => new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
