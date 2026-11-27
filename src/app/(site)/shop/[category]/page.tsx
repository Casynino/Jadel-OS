import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { categoryBySlug } from "@/lib/content";
import { ShopBrowser } from "@/components/shop/ShopBrowser";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const c = categoryBySlug((await params).category);
  if (!c) return {};
  return { title: `${c.name} — JADEL FA Sports`, description: `${c.text} Delivery in Harare, order on WhatsApp.`, alternates: { canonical: `/shop/${c.slug}` } };
}

export default async function CategoryPage({ params, searchParams }: { params: Promise<{ category: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { category } = await params;
  const sp = await searchParams;
  if (category === "all") redirect(sp.q ? `/shop?q=${encodeURIComponent(String(sp.q))}` : "/shop");
  const c = categoryBySlug(category);
  if (!c) notFound();
  return <ShopBrowser sp={sp} category={c.key} title={c.name} intro={c.text} />;
}
