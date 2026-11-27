import type { Metadata } from "next";
import Link from "next/link";
import type { Brand } from "@prisma/client";
import { JadelHero } from "@/components/heroes";
import { EmptyState, NewsCard } from "@/components/cards";
import { getNews } from "@/lib/queries";

export const metadata: Metadata = {
  title: "News & Media",
  description: "JADEL Football Academy news, tournament reports, international tours and JADEL Sports Shop announcements.",
  alternates: { canonical: "/news" },
};

const FILTERS: { key?: Brand; q: string; label: string }[] = [
  { q: "", label: "All" }, { key: "ACADEMY", q: "academy", label: "Academy" }, { key: "SHOWROOM", q: "showroom", label: "Shop" }, { key: "JADEL", q: "jadel", label: "JADEL" },
];

export default async function NewsPage({ searchParams }: { searchParams: Promise<{ brand?: string }> }) {
  const q = (await searchParams).brand ?? "";
  const active = FILTERS.find((f) => f.q === q) ?? FILTERS[0];
  const posts = await getNews({ brand: active.key });
  return (
    <>
      <JadelHero eyebrow="News & Media" title="Latest from JADEL" />
      <section className="container-x py-12">
        <nav aria-label="Filter news" className="mb-8 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <Link key={f.label} href={f.q ? `/news?brand=${f.q}` : "/news"} aria-current={f === active ? "page" : undefined}
              className={`rounded-full px-4 py-1.5 text-sm font-medium ${f === active ? "bg-ink text-white" : "bg-white ring-1 ring-ink/[0.08] hover:ring-ink/30"}`}>{f.label}</Link>
          ))}
        </nav>
        {posts.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{posts.map((n) => <NewsCard key={n.id} n={n} />)}</div>
          : <EmptyState title="No news yet" text="Tournament reports, tours and Shop announcements will appear here." />}
      </section>
    </>
  );
}
