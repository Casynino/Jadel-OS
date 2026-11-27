"use client";
// The rail: products hang from a rod on hooks, each with its price tag, and drift slowly along it.
// Swipe or drag to move it yourself; tap a product for a quick view and add it to the bag there.
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, X } from "lucide-react";
import { AddToCart } from "./AddToCart";
import { money, useCart } from "./cart";

export type RailItem = {
  id: string; slug: string; name: string; image: string | null; category: string; optionLabel: string;
  priceCents: number; compareAtCents: number | null; currency: string; sizes: string[]; colours: string[]; outOfStock: boolean;
};

const pct = (i: RailItem) => (i.compareAtCents && i.compareAtCents > i.priceCents ? Math.round((1 - i.priceCents / i.compareAtCents) * 100) : null);

function Hanging({ item, n, big, onOpen }: { item: RailItem; n: number; big?: boolean; onOpen: () => void }) {
  const off = pct(item);
  return (
    <li className="rail-item relative shrink-0 px-3 sm:px-4" style={{ animationDelay: `${-(n % 7) * 0.9}s`, animationDuration: `${5.5 + (n % 4) * 0.7}s` }}>
      {/* the hook and its two cords */}
      <span aria-hidden className="absolute left-1/2 top-0 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white/70 border-b-transparent" />
      <span aria-hidden className="absolute left-1/2 top-2 h-10 w-px origin-top -translate-x-1/2 rotate-[24deg] bg-white/45" />
      <span aria-hidden className="absolute left-1/2 top-2 h-10 w-px origin-top -translate-x-1/2 -rotate-[24deg] bg-white/45" />
      <button type="button" onClick={onOpen} aria-label={`${item.name}, ${money(item.priceCents, item.currency)}. Open quick view`}
        className={`group relative mt-11 block text-left ${big ? "w-44 sm:w-60 lg:w-64" : "w-40 sm:w-52"}`}>
        <span className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-[#f4f5f7] shadow-[0_24px_40px_-18px_rgb(0_0_0/0.7)] ring-1 ring-white/10 transition-transform duration-300 ease-out group-hover:-translate-y-1.5">
          {item.image ? <Image src={item.image} alt="" fill sizes="(min-width:1024px) 256px, 240px" className="object-cover" /> : <span className="grid h-full place-items-center text-sm text-[#5b6272]">Photo soon</span>}
          {off && <span className="absolute left-2.5 top-2.5 rounded-md bg-sr-red px-2 py-1 text-xs font-bold tabular-nums text-white">-{off}%</span>}
        </span>
        {/* the swing tag */}
        <span className="absolute -right-3 top-[38%] -rotate-6 rounded-lg bg-ac-yellow px-2.5 py-1.5 text-sm font-bold tabular-nums text-[#06122e] shadow-lg">
          <span aria-hidden className="absolute -top-2 left-1/2 h-2 w-px bg-white/60" />
          {money(item.priceCents, item.currency)}
        </span>
        <span className="mt-3 block truncate text-sm font-medium text-white">{item.name}</span>
        <span className="mt-0.5 flex items-baseline gap-2 text-sm tabular-nums">
          <span className="font-semibold text-white">{money(item.priceCents, item.currency)}</span>
          {off && <span className="text-white/45 line-through">{money(item.compareAtCents!, item.currency)}</span>}
        </span>
      </button>
    </li>
  );
}

function QuickView({ item, onClose }: { item: RailItem; onClose: () => void }) {
  const cart = useCart();
  const off = pct(item);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [onClose]);
  useEffect(() => { if (cart.open) onClose(); }, [cart.open, onClose]);   // the bag slid in: this has done its job
  return (
    <div className="fixed inset-0 z-[95] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={item.name}>
      <button aria-label="Close" className="absolute inset-0 bg-black/65 backdrop-blur-sm" onClick={onClose} />
      <div className="quick-in relative max-h-[92dvh] w-full overflow-y-auto rounded-t-[28px] bg-[#0b1220] text-white ring-1 ring-white/10 sm:max-w-3xl sm:rounded-[28px]">
        <button type="button" aria-label="Close" onClick={onClose} className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-black/40 hover:bg-black/60"><X className="h-5 w-5" /></button>
        <div className="grid sm:grid-cols-2">
          <div className="relative aspect-square bg-[#f4f5f7] sm:aspect-auto sm:min-h-[26rem]">
            {item.image && <Image src={item.image} alt={item.name} fill sizes="(min-width:640px) 384px, 100vw" className="object-cover" />}
            {off && <span className="absolute left-4 top-4 rounded-md bg-sr-red px-2 py-1 text-sm font-bold tabular-nums">-{off}%</span>}
          </div>
          <div className="p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:p-8">
            <p className="text-sm text-white/55">{item.category}</p>
            <h3 className="ac-display ac-heavy mt-1 text-4xl leading-none">{item.name}</h3>
            <p className="mt-3 flex items-baseline gap-2.5">
              {off && <span className="text-lg tabular-nums text-white/45 line-through">{money(item.compareAtCents!, item.currency)}</span>}
              <span className={`text-3xl font-semibold tabular-nums ${off ? "text-[#ff8a8f]" : ""}`}>{money(item.priceCents, item.currency)}</span>
            </p>
            <div className="mt-6">
              <AddToCart p={{ id: item.id, slug: item.slug, name: item.name, image: item.image ?? undefined, priceCents: item.priceCents, currency: item.currency, sizes: item.sizes, colours: item.colours, outOfStock: item.outOfStock, optionLabel: item.optionLabel }} />
            </div>
            <Link href={`/shop/product/${item.slug}`} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-white/75 hover:text-white">Full details <ArrowRight className="h-4 w-4" aria-hidden /></Link>
            <p className="mt-4 text-xs text-white/50">Delivery in Harare or free collection in store. Your order is confirmed on WhatsApp.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DealsRail({ items, big }: { items: RailItem[]; big?: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<RailItem | null>(null);
  const hold = useRef(0);          // time until which the drift waits (someone is touching the rail)
  const paused = !!open;

  useEffect(() => {
    const el = track.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, last = performance.now(), x = el.scrollLeft;
    const step = (now: number) => {
      const dt = Math.min(50, now - last); last = now;
      if (!paused && now > hold.current) {
        const half = el.scrollWidth / 2;
        x = Math.abs(el.scrollLeft - x) > 2 ? el.scrollLeft : x;      // they moved it: carry on from there
        x += dt * 0.035;
        if (x >= half) x -= half;                                       // the list is there twice: wrap without a jump
        el.scrollLeft = x;
      } else x = el.scrollLeft;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [paused]);

  if (items.length === 0) return null;
  const wait = (ms: number) => { hold.current = performance.now() + ms; };
  const twice = [...items, ...items];

  return (
    <>
      <div className={`relative ${big ? "" : "[mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]"}`}>
        {/* the rod */}
        <div aria-hidden className={`absolute inset-x-0 top-6 h-1.5 ${big ? "" : "rounded-full"} bg-gradient-to-b from-white/80 to-white/35 shadow-[0_6px_14px_rgb(0_0_0/0.5)]`} />
        <div ref={track} onPointerDown={() => wait(4000)} onPointerEnter={(e) => e.pointerType === "mouse" && wait(1e9)} onPointerLeave={() => wait(600)} onTouchStart={() => wait(5000)} onWheel={() => wait(2500)}
          className={`overflow-x-auto pb-4 pt-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${big ? "" : "-mx-4 px-4 md:-mx-6 md:px-6"}`}>
          <ul className="flex w-max">
            {twice.map((it, n) => <Hanging key={`${it.id}-${n}`} item={it} n={n} big={big} onOpen={() => setOpen(it)} />)}
          </ul>
        </div>
      </div>
      {/* on the page root, not inside this section: a glass or moving ancestor would trap a fixed dialog */}
      {open && createPortal(<QuickView item={open} onClose={() => setOpen(null)} />, document.querySelector(".site") ?? document.body)}
    </>
  );
}
