import Image from "next/image";
import Link from "next/link";
import type { Achievement, Branch, NewsPost } from "@prisma/client";
import { ArrowRight, MapPin, Trophy } from "lucide-react";
import type { Programme } from "@/lib/content";
import { formatDate } from "@/lib/format";

export function ProgrammeCard({ p }: { p: Programme }) {
  return (
    <Link href={`/academy/programmes/${p.slug}`} className="group flex flex-col overflow-hidden rounded-lg bg-white ring-1 ring-ac-navy/10 transition hover:ring-ac-navy/30">
      <div className="relative aspect-[16/10] overflow-hidden bg-ac-navy">
        <Image src={p.image} alt={p.imageAlt} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition duration-500 group-hover:scale-[1.03]" />
        <span className="ac-display absolute left-3 top-3 rounded bg-ac-yellow px-2 py-1 text-sm text-ac-deep">{p.ageGroup.split("(")[0].trim()}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="ac-display text-2xl text-ac-navy">{p.name}</h3>
        <p className="mt-2 flex-1 text-sm text-muted">{p.short}</p>
        <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-ac-navy">View programme <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden /></span>
      </div>
    </Link>
  );
}

export function AchievementCard({ a, dark = false }: { a: Achievement; dark?: boolean }) {
  return (
    <article className={`relative flex flex-col overflow-hidden rounded-lg ${dark ? "bg-white/5 ring-1 ring-white/10" : "bg-white ring-1 ring-ac-navy/10"}`}>
      {a.imageUrl && (
        <div className="relative aspect-[16/9]">
          <Image src={a.imageUrl} alt={a.title} fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover" />
        </div>
      )}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-3">
          <span className="ac-display text-4xl text-ac-yellow">{a.year}</span>
          <Trophy className={`h-5 w-5 ${dark ? "text-white/40" : "text-ac-navy/40"}`} aria-hidden />
        </div>
        <h3 className={`ac-display mt-2 text-2xl ${dark ? "text-white" : "text-ac-navy"}`}>{a.title}</h3>
        <p className={`mt-1 text-xs font-semibold uppercase tracking-wider ${dark ? "text-white/60" : "text-muted"}`}>
          {[a.competition, a.ageGroup, a.location].filter(Boolean).join(" · ")}
        </p>
        {a.highlights.length > 0 && (
          <ul className={`mt-4 grid gap-2 text-sm ${dark ? "text-white/85" : "text-ink/85"}`}>
            {a.highlights.map((h) => (
              <li key={h} className="flex gap-2"><span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ac-yellow" />{h}</li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

export function BranchCard({ b }: { b: Branch }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-lg bg-white ring-1 ring-line">
      <div className="relative aspect-[16/9] bg-ac-navy">
        {b.imageUrl ? (
          <Image src={b.imageUrl} alt={`JADEL in ${b.city}`} fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover" />
        ) : (
          <div className="ac-stripe absolute inset-0" />
        )}
        <span className="absolute bottom-3 left-3 rounded bg-white px-2 py-1 text-xs font-semibold text-ink">{b.country}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl font-bold tracking-tight">{b.name}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><MapPin className="h-4 w-4" aria-hidden />{b.address ?? `${b.city} — address to be confirmed`}</p>
        {b.summary && <p className="mt-3 text-sm text-ink/80">{b.summary}</p>}
        {b.services.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {b.services.map((s) => <li key={s} className="rounded-full bg-paper px-2.5 py-1 text-xs font-medium">{s}</li>)}
          </ul>
        )}
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-4 text-sm">
          {b.phone && <a className="font-medium underline-offset-4 hover:underline" href={`tel:${b.phone.replace(/\s/g, "")}`}>{b.phone}</a>}
          {b.email && <a className="font-medium underline-offset-4 hover:underline" href={`mailto:${b.email}`}>{b.email}</a>}
          {b.mapUrl && <a className="font-medium text-sr-blue underline-offset-4 hover:underline" href={b.mapUrl} target="_blank" rel="noopener noreferrer">Directions</a>}
        </div>
      </div>
    </article>
  );
}

const BRAND_TAG: Record<string, { label: string; cls: string }> = {
  ACADEMY: { label: "Academy", cls: "bg-ac-yellow text-ac-deep" },
  SHOWROOM: { label: "Showroom", cls: "bg-sr-red text-white" },
  JADEL: { label: "JADEL", cls: "bg-ink text-white" },
};

export function NewsCard({ n }: { n: NewsPost }) {
  const tag = BRAND_TAG[n.brand];
  return (
    <Link href={`/news/${n.slug}`} className="group flex flex-col overflow-hidden rounded-lg bg-white ring-1 ring-line hover:ring-ink/30">
      <div className="relative aspect-[16/10] bg-paper">
        {n.coverUrl && <Image src={n.coverUrl} alt={n.coverAlt ?? n.title} fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover" />}
        <span className={`absolute left-3 top-3 rounded px-2 py-0.5 text-xs font-semibold ${tag.cls}`}>{tag.label}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <time className="text-xs text-muted">{formatDate(n.publishedAt)}</time>
        <h3 className="mt-1 text-lg font-semibold leading-snug group-hover:underline">{n.title}</h3>
        {n.excerpt && <p className="mt-2 line-clamp-3 text-sm text-muted">{n.excerpt}</p>}
      </div>
    </Link>
  );
}

export function EmptyState({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-line bg-white px-6 py-12 text-center">
      <p className="font-semibold">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted">{text}</p>
      {children && <div className="mt-5 flex justify-center gap-3">{children}</div>}
    </div>
  );
}
