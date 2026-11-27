import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShowroomHero } from "@/components/heroes";
import { Catalogue } from "@/components/Catalogue";
import { CATEGORIES, categoryBySlug } from "@/lib/content";

export const revalidate = 300;
export function generateStaticParams() { return CATEGORIES.map((c) => ({ category: c.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const c = categoryBySlug((await params).category);
  if (!c) return {};
  return { title: `${c.name} — JADEL Showroom`, description: c.text, alternates: { canonical: `/showroom/catalogue/${c.slug}` } };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const c = categoryBySlug((await params).category);
  if (!c) notFound();
  return (
    <>
      <ShowroomHero eyebrow="Product catalogue" title={c.name} text={c.text} />
      <Catalogue category={c.key} />
    </>
  );
}
