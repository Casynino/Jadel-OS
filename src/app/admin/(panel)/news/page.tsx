import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { Badge, Flash, LinkBtn, PageHeader } from "../../ui";

export default async function NewsAdmin({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  await requireUser();
  const sp = await searchParams;
  const posts = await db.newsPost.findMany({ orderBy: [{ publishedAt: { sort: "desc", nulls: "first" } }, { createdAt: "desc" }] });
  return (
    <>
      <PageHeader title="News & media" text="Academy news, tournament reports, tours and Shop announcements." action={<LinkBtn href="/admin/news/new">Write article</LinkBtn>} />
      <Flash sp={sp} />
      {posts.length === 0 ? <p className="rounded-2xl bg-white p-8 text-center text-sm text-muted ring-1 ring-line">No articles yet.</p> : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl bg-white ring-1 ring-line">
          {posts.map((p) => (
            <li key={p.id}><Link href={`/admin/news/${p.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-paper">
              <span className="min-w-0 flex-1"><span className="block truncate text-base font-medium">{p.title}</span><span className="text-sm text-muted">{p.brand} · {formatDate(p.publishedAt) || "No date"}</span></span>
              {p.published ? <Badge tone="green">Published</Badge> : <Badge tone="amber">Draft</Badge>}
            </Link></li>
          ))}
        </ul>
      )}
    </>
  );
}
