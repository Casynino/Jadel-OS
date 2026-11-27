// The cards of the admin: one panel, one stat, one row of tabs. Server-safe.
import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight, type LucideIcon } from "lucide-react";

export const CARD = "rounded-2xl bg-[#0d2054]/55 ring-1 ring-[#8fb0ff]/[0.16]";

export function Panel({ title, text, href, link, children, className = "" }: { title: string; text?: string; href?: string; link?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`${CARD} flex min-w-0 flex-col ${className}`}>
      <div className="flex items-start justify-between gap-3 border-b border-white/[0.07] px-4 py-3.5 sm:px-5">
        <div className="min-w-0"><h2 className="text-base font-semibold">{title}</h2>{text && <p className="mt-0.5 text-[13px] text-white/50">{text}</p>}</div>
        {href && <Link href={href} className="shrink-0 rounded-lg px-3 py-1.5 text-[13px] font-semibold text-white/80 ring-1 ring-white/12 hover:bg-white/10">{link}</Link>}
      </div>
      <div className="min-w-0 flex-1 p-4 sm:p-5">{children}</div>
    </section>
  );
}

export const TONES = {
  green: "bg-emerald-400/15 text-emerald-300", blue: "bg-sky-400/15 text-sky-300", amber: "bg-amber-400/15 text-amber-300",
  red: "bg-rose-500/15 text-rose-300", violet: "bg-violet-400/15 text-violet-300", grey: "bg-white/10 text-white/70",
} as const;

/** One number: what it is, how much, and what it compares to. */
export function Stat({ label, value, note, icon: Icon, tone = "grey", href, change, goodWhenDown, accent }: {
  label: string; value: string | number; note?: string; icon?: LucideIcon; tone?: keyof typeof TONES; href?: string; change?: number | null; goodWhenDown?: boolean; accent?: string;
}) {
  const good = change != null && (goodWhenDown ? change <= 0 : change >= 0);
  const body = (
    <>
      <span className="flex items-start justify-between gap-2">
        <span className="text-[13px] leading-snug text-white/60">{label}</span>
        {Icon && <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${TONES[tone]}`}><Icon className="h-4 w-4" aria-hidden /></span>}
      </span>
      <span className={`mt-3 block break-words text-[1.35rem] font-semibold leading-tight tabular-nums sm:text-2xl ${accent ?? ""}`}>{value}</span>
      {(note || change != null) && (
        <span className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-white/50">
          {change != null && <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold tabular-nums ${good ? TONES.green : TONES.red}`}>{change >= 0 ? <ArrowUpRight className="h-3 w-3" aria-hidden /> : <ArrowDownRight className="h-3 w-3" aria-hidden />}{Math.abs(change)}%</span>}
          {note}
        </span>
      )}
    </>
  );
  const cls = `${CARD} flex min-w-0 flex-col p-4 sm:p-5`;
  return href ? <Link href={href} className={`${cls} transition-colors hover:bg-white/[0.07]`}>{body}</Link> : <div className={cls}>{body}</div>;
}

export function Section({ title, text, action, children }: { title: string; text?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="mt-7">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div><h2 className="text-lg font-semibold">{title}</h2>{text && <p className="text-[13px] text-white/50">{text}</p>}</div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Segments({ items, value, href, label }: { items: readonly (readonly [string, string])[]; value: string; href: (key: string) => string; label: string }) {
  return (
    <nav aria-label={label} className="flex max-w-full gap-1 overflow-x-auto rounded-full bg-white/[0.04] p-1 ring-1 ring-white/10 [scrollbar-width:none]">
      {items.map(([k, l]) => <Link key={k} href={href(k)} scroll={false} aria-current={k === value ? "true" : undefined} className={`shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-semibold ${k === value ? "bg-white/[0.14] text-white" : "text-white/60 hover:text-white"}`}>{l}</Link>)}
    </nav>
  );
}

export function More({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="inline-flex items-center gap-1 text-[13px] font-semibold text-ac-yellow hover:text-white">{children} <ArrowRight className="h-3.5 w-3.5" aria-hidden /></Link>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="py-6 text-center text-sm text-white/45">{children}</p>;
}

/** Percentage change against the previous period; null when there is nothing to compare with. */
export const change = (now: number, before: number) => (before > 0 ? Math.round(((now - before) / before) * 100) : null);
