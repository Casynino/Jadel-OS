"use client";
// Motion for the public site. Three rules, as on every site of this studio:
//  1. Content is visible before JavaScript runs — the hidden state is applied by the effect.
//  2. Things reveal once, then the observer disconnects.
//  3. prefers-reduced-motion switches all of it off.
import { useEffect, useRef, useState } from "react";

const calm = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function useInView<T extends HTMLElement>(margin = "0px 0px -12% 0px") {
  const ref = useRef<T>(null);
  const [armed, setArmed] = useState(false);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (calm()) { setShown(true); return; }
    setArmed(true);
    if (node.getBoundingClientRect().top < innerHeight * 0.9) { requestAnimationFrame(() => setShown(true)); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setShown(true); io.disconnect(); } }, { rootMargin: margin });
    io.observe(node);
    return () => io.disconnect();
  }, [margin]);
  return { ref, armed, shown };
}

export function Reveal({ children, delay = 0, className = "", as: Tag = "div" }: { children: React.ReactNode; delay?: number; className?: string; as?: "div" | "section" | "li" | "article" }) {
  const { ref, armed, shown } = useInView<HTMLElement>();
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} className={className} style={armed ? { opacity: shown ? 1 : 0, transform: shown ? "none" : "translateY(22px)", transition: `opacity .6s cubic-bezier(.22,1,.36,1) ${delay}ms, transform .6s cubic-bezier(.22,1,.36,1) ${delay}ms` } : undefined}>
      {children}
    </Tag>
  );
}

/** A title whose words rise in one after another. */
export function RevealWords({ text, className = "", as: Tag = "h2", accentFrom }: { text: string; className?: string; as?: "h1" | "h2" | "h3" | "span" | "p"; accentFrom?: number }) {
  const { ref, armed, shown } = useInView<HTMLElement>();
  const words = text.split(" ");
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden align-bottom">
          <span className={`inline-block ${accentFrom != null && i >= accentFrom ? "text-ac-yellow" : ""}`}
            style={armed ? { transform: shown ? "none" : "translateY(105%)", transition: `transform .7s cubic-bezier(.22,1,.36,1) ${i * 55}ms` } : undefined}>
            {w}{i < words.length - 1 ? " " : ""}
          </span>
        </span>
      ))}
    </Tag>
  );
}

/** A card that leans toward the pointer. Mouse only; touch screens get a plain card. */
export function Tilt({ children, className = "", max = 5 }: { children: React.ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} className={className} style={{ transition: "transform .25s ease-out", willChange: "transform" }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || calm() || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        ref.current.style.transform = `perspective(900px) rotateX(${-y * max}deg) rotateY(${x * max}deg) translateZ(0)`;
      }}
      onPointerLeave={() => { if (ref.current) ref.current.style.transform = "none"; }}>
      {children}
    </div>
  );
}

/** Counts up to a number the first time it is seen. */
export function CountUp({ to, className = "", suffix = "" }: { to: number; className?: string; suffix?: string }) {
  const { ref, shown } = useInView<HTMLSpanElement>();
  const [n, setN] = useState(to);
  useEffect(() => {
    if (!shown || calm()) { setN(to); return; }
    let raf = 0; const t0 = performance.now(), dur = 1100;
    const step = (t: number) => { const k = Math.min(1, (t - t0) / dur); setN(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(step); };
    setN(0); raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [shown, to]);
  return <span ref={ref} className={`tabular-nums ${className}`}>{n}{suffix}</span>;
}

/** Sets --p (0..1) on its element as it travels through the viewport, for scroll-linked drawing. */
export function ScrollProgress({ children, className = "", as: Tag = "div" }: { children: React.ReactNode; className?: string; as?: "div" | "ol" | "section" }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = node.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.82 - r.top) / (r.height + innerHeight * 0.25)));
      node.style.setProperty("--p", calm() ? "1" : p.toFixed(4));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <Tag ref={ref as any} className={className}>{children}</Tag>;
}
