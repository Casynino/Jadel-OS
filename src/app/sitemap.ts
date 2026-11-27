import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { CATEGORIES, PROGRAMMES, SITE } from "@/lib/content";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const u = (p: string) => `${SITE.url}${p}`;
  const fixed = ["/", "/academy", "/academy/programmes", "/academy/achievements", "/academy/2034-world-cup-project", "/academy/gallery", "/academy/register",
    "/showroom", "/showroom/catalogue", "/showroom/custom-team-kits", "/showroom/bulk-orders", "/showroom/gallery", "/about", "/locations", "/news", "/contact", "/privacy"];
  const [products, posts] = await Promise.all([
    db.product.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    db.newsPost.findMany({ where: { published: true, publishedAt: { lte: new Date() } }, select: { slug: true, updatedAt: true } }),
  ]);
  return [
    ...fixed.map((p) => ({ url: u(p) })),
    ...PROGRAMMES.map((p) => ({ url: u(`/academy/programmes/${p.slug}`) })),
    ...CATEGORIES.map((c) => ({ url: u(`/showroom/catalogue/${c.slug}`) })),
    ...products.map((p) => ({ url: u(`/showroom/products/${p.slug}`), lastModified: p.updatedAt })),
    ...posts.map((p) => ({ url: u(`/news/${p.slug}`), lastModified: p.updatedAt })),
  ];
}
