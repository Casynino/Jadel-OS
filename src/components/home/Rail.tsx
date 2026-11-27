"use client";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Horizontal, swipeable card rail (scroll-snap) with arrow buttons on larger screens. */
export function Rail({ children, label, dark = false }: { children: React.ReactNode; label: string; dark?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const by = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.85, behavior: "smooth" });
  const btn = `hidden h-11 w-11 place-items-center rounded-full ring-1 transition md:grid ${dark ? "ring-white/25 hover:bg-white/10" : "ring-line hover:bg-paper"}`;
  return (
    <div className="relative">
      <div className="absolute -top-16 right-0 flex gap-2">
        <button type="button" onClick={() => by(-1)} aria-label={`Scroll ${label} left`} className={btn}><ChevronLeft className="h-5 w-5" /></button>
        <button type="button" onClick={() => by(1)} aria-label={`Scroll ${label} right`} className={btn}><ChevronRight className="h-5 w-5" /></button>
      </div>
      <div ref={ref} role="list" aria-label={label}
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-2 [scrollbar-width:none] md:-mx-6 md:scroll-px-6 md:px-6 [&::-webkit-scrollbar]:hidden">
        {children}
      </div>
    </div>
  );
}
