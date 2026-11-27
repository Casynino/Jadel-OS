import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";

export const revalidate = 300;

const getPost = (slug: string) => db.newsPost.findFirst({ where: { slug, published: true, publishedAt: { lte: new Date() } } });

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getPost((await params).slug);
  if (!p) return {};
  return { title: p.title, description: p.excerpt ?? p.body.slice(0, 155), alternates: { canonical: `/news/${p.slug}` }, openGraph: { type: "article", images: p.coverUrl ? [p.coverUrl] : [] } };
}

function videoEmbed(url: string | null) {
  if (!url) return null;
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vm = url.match(/vimeo\.com\/(\d+)/);
  return vm ? `https://player.vimeo.com/video/${vm[1]}` : null;
}

const LABEL = { ACADEMY: "Football Academy", SHOWROOM: "Showroom", JADEL: "JADEL" } as const;

export default async function NewsPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPost((await params).slug);
  if (!p) notFound();
  const embed = videoEmbed(p.videoUrl);
  return (
    <article className="container-x max-w-3xl py-12 lg:py-16">
      <Link href="/news" className="text-sm text-muted hover:underline">← News & Media</Link>
      <p className="mt-6 text-sm font-semibold text-muted">{LABEL[p.brand]} · <time>{formatDate(p.publishedAt)}</time></p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl">{p.title}</h1>
      {p.excerpt && <p className="mt-4 text-xl text-ink/75">{p.excerpt}</p>}
      {p.coverUrl && <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-lg"><Image src={p.coverUrl} alt={p.coverAlt ?? p.title} fill priority sizes="(min-width:768px) 768px, 100vw" className="object-cover" /></div>}
      <div className="prose-news mt-8 text-lg text-ink/85">
        {p.body.split(/\n{2,}/).map((para, i) => <p key={i} className="whitespace-pre-line">{para}</p>)}
      </div>
      {embed && <iframe src={embed} title={p.title} className="mt-8 aspect-video w-full rounded-lg" allow="encrypted-media; picture-in-picture" allowFullScreen loading="lazy" />}
    </article>
  );
}
