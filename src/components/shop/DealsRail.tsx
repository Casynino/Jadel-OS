"use client";
// The rail: products hang from a rod on hooks, each with its price tag, and drift slowly along it.
// Swipe, drag or flick it (it glides and the hangers swing); tap a product for a quick view and add it to the bag there.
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

function Hanging({ item, n, copy, big, onOpen }: { item: RailItem; n: number; copy: boolean; big?: boolean; onOpen: () => void }) {
  const off = pct(item);
  return (
    <li aria-hidden={copy || undefined} className="relative shrink-0 px-2.5 sm:px-3.5">
      {/* the hook stays on the rod; everything under it drops in, sways and swings */}
      <span aria-hidden className="absolute left-1/2 top-0 z-10 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white/70 border-b-transparent" />
      <div className="rail-drop" style={{ animationDelay: `${(n % 9) * 70}ms` }}>
        <div className="rail-swing">
          <div className="rail-item" style={{ animationDelay: `${-(n % 7) * 0.9}s`, animationDuration: `${4.2 + (n % 4) * 0.6}s` }}>
            <span aria-hidden className="absolute left-1/2 top-1 h-9 w-px origin-top -translate-x-1/2 rotate-[26deg] bg-white/45" />
            <span aria-hidden className="absolute left-1/2 top-1 h-9 w-px origin-top -translate-x-1/2 -rotate-[26deg] bg-white/45" />
            <button type="button" onClick={onOpen} tabIndex={copy ? -1 : 0} aria-label={`${item.name}, ${money(item.priceCents, item.currency)}. Open quick view`}
              className={`group relative mt-9 block text-left ${big ? "w-36 sm:w-44 lg:w-48" : "w-32 sm:w-40 lg:w-44"}`}>
              <span className="relative block transition-transform duration-300 ease-out group-hover:-translate-y-2 group-active:scale-95">
                <span className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-[#f4f5f7] shadow-[0_22px_34px_-18px_rgb(0_0_0/0.75)] ring-1 ring-white/10 group-hover:ring-2 group-hover:ring-ac-yellow">
                  {item.image ? <Image src={item.image} alt="" fill sizes="192px" draggable={false} className="object-cover" /> : <span className="grid h-full place-items-center text-sm text-[#5b6272]">Photo soon</span>}
                  <span aria-hidden className="rail-shine" style={{ animationDelay: `${(n % 7) * 1.1}s` }} />
                  {off && <span className="absolute left-2 top-2 rounded-md bg-sr-red px-1.5 py-0.5 text-xs font-bold tabular-nums text-white">-{off}%</span>}
                </span>
                {/* the swing tag */}
                <span className="rail-tag absolute -right-2.5 top-[40%] rounded-lg bg-ac-yellow px-2 py-1 text-[13px] font-bold tabular-nums text-[#06122e] shadow-lg" style={{ animationDelay: `${-(n % 5) * 0.6}s` }}>
                  <span aria-hidden className="absolute -top-2 left-1/2 h-2 w-px bg-white/60" />
                  {money(item.priceCents, item.currency)}
                </span>
              </span>
              <span className="mt-2.5 block truncate text-[13px] font-medium text-white sm:text-sm">{item.name}</span>
              <span className="mt-0.5 flex items-baseline gap-2 text-[13px] tabular-nums sm:text-sm">
                <span className="font-semibold text-white">{money(item.priceCents, item.currency)}</span>
                {off && <span className="text-white/45 line-through">{money(item.compareAtCents!, item.currency)}</span>}
              </span>
            </button>
          </div>
        </div>
      </div>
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

const DRIFT = 0.04;   // resting speed along the rod, px per millisecond

export function DealsRail({ items, big }: { items: RailItem[]; big?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState<RailItem | null>(null);
  // Kept outside React state: these change every frame.
  const m = useRef({ x: 0, v: DRIFT, angle: 0, spin: 0, drag: false, moved: false, hover: false, focus: false, startX: 0, startPos: 0, lastX: 0, lastT: 0 });
  const paused = useRef(false);
  useEffect(() => { paused.current = !!open; }, [open]);

  useEffect(() => {
    const el = box.current, ul = list.current;
    if (!el || !ul) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = m.current;
    let raf = 0, last = performance.now(), seen = true;
    const step = (now: number) => {
      const dt = Math.min(40, now - last); last = now;
      if (seen) {
        if (!s.drag) {
          // a flick glides, then settles back to the slow drift (or to rest while somebody is looking at it)
          const rest = calm || paused.current || s.hover || s.focus ? 0 : DRIFT;
          s.v += (rest - s.v) * (1 - Math.exp(-dt / (rest ? 520 : 260)));
          s.x += s.v * dt;
        } else if (now - s.lastT > 60) s.v *= 0.8;                       // finger resting: no speed left to throw
        const half = ul.scrollWidth / 2;                                  // the list is there twice: wrap without a jump
        if (half > 0) s.x = ((s.x % half) + half) % half;
        // the hangers lag behind the movement and swing back like real ones
        const lean = calm ? 0 : Math.max(-11, Math.min(11, -s.v * 7));
        const h = dt / 1000;
        s.spin += ((lean - s.angle) * 55 - s.spin * 5) * h;
        s.angle += s.spin * h;
        ul.style.transform = `translate3d(${-s.x}px,0,0)`;
        ul.style.setProperty("--swing", `${s.angle.toFixed(2)}deg`);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    io.observe(el);
    // sideways trackpad or shift-wheel moves the rail; up and down still scrolls the page
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      s.x += e.deltaX; s.v = Math.max(-1.5, Math.min(1.5, e.deltaX / 40));
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => { cancelAnimationFrame(raf); io.disconnect(); el.removeEventListener("wheel", wheel); };
  }, [items.length]);

  if (items.length === 0) return null;
  // short lists are repeated so the rod is never half empty
  const base = Array.from({ length: Math.ceil(8 / items.length) }, () => items).flat();
  const twice = [...base, ...base];

  const down = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const s = m.current;
    Object.assign(s, { drag: true, moved: false, startX: e.clientX, startPos: s.x, lastX: e.clientX, lastT: performance.now(), v: 0 });
  };
  const move = (e: React.PointerEvent) => {
    const s = m.current;
    if (!s.drag) return;
    if (!s.moved && Math.abs(e.clientX - s.startX) < 8) return;
    if (!s.moved) { s.moved = true; e.currentTarget.setPointerCapture(e.pointerId); s.startX = e.clientX; s.startPos = s.x; }
    const now = performance.now();
    const speed = (s.lastX - e.clientX) / Math.max(8, now - s.lastT);
    s.v = s.v * 0.4 + speed * 0.6;
    const half = (list.current?.scrollWidth ?? 0) / 2;
    const to = s.startPos + (s.startX - e.clientX);
    s.x = half > 0 ? ((to % half) + half) % half : to;
    s.lastX = e.clientX; s.lastT = now;
  };
  const up = () => { const s = m.current; s.drag = false; s.v = Math.max(-3.2, Math.min(3.2, s.v)); };

  return (
    <>
      <div className={`relative ${big ? "" : "[mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]"}`}>
        {/* the rod */}
        <div aria-hidden className={`absolute inset-x-0 top-6 h-1.5 ${big ? "" : "rounded-full"} bg-gradient-to-b from-white/80 to-white/35 shadow-[0_6px_14px_rgb(0_0_0/0.5)]`} />
        <div ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
          onPointerEnter={(e) => { if (e.pointerType === "mouse") m.current.hover = true; }}
          onPointerLeave={() => { m.current.hover = false; if (!m.current.moved) m.current.drag = false; }}
          onClickCapture={(e) => { if (m.current.moved) { e.preventDefault(); e.stopPropagation(); m.current.moved = false; } }}
          onFocus={(e) => {
            if (!e.target.matches(":focus-visible")) return;           // keyboard: bring the focused item to the middle
            const li = e.target.closest("li"); if (!li) return;
            m.current.focus = true; m.current.v = 0;
            m.current.x = li.offsetLeft - (e.currentTarget.clientWidth - li.offsetWidth) / 2;
          }}
          onBlur={() => { m.current.focus = false; }}
          onDragStart={(e) => e.preventDefault()}
          className="cursor-grab touch-pan-y select-none overflow-x-clip pb-4 pt-6 active:cursor-grabbing [-webkit-touch-callout:none]">
          <ul ref={list} className="flex w-max will-change-transform">
            {twice.map((it, n) => <Hanging key={`${it.id}-${n}`} item={it} n={n} copy={n >= items.length} big={big} onOpen={() => setOpen(it)} />)}
          </ul>
        </div>
      </div>
      {/* on the page root, not inside this section: a glass or moving ancestor would trap a fixed dialog */}
      {open && createPortal(<QuickView item={open} onClose={() => setOpen(null)} />, document.querySelector(".site") ?? document.body)}
    </>
  );
}
