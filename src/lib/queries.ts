import "server-only";
import type { Brand, ProductCategory } from "@prisma/client";
import { db } from "./db";

export const getAchievements = (take?: number) =>
  db.achievement.findMany({ where: { published: true }, orderBy: [{ year: "desc" }, { sortOrder: "asc" }], take });

export const getBranches = () => db.branch.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } });

export const getNews = (opts: { take?: number; brand?: Brand } = {}) =>
  db.newsPost.findMany({
    where: { published: true, publishedAt: { lte: new Date() }, ...(opts.brand ? { brand: opts.brand } : {}) },
    orderBy: { publishedAt: "desc" },
    take: opts.take,
  });

export type ProductSort = "featured" | "newest" | "price-asc" | "price-desc";

export const getProducts = (opts: { category?: ProductCategory; featured?: boolean; take?: number; sort?: ProductSort; q?: string } = {}) =>
  db.product.findMany({
    where: {
      published: true,
      ...(opts.category ? { category: opts.category } : {}),
      ...(opts.featured ? { featured: true } : {}),
      ...(opts.q ? { OR: [{ name: { contains: opts.q, mode: "insensitive" as const } }, { description: { contains: opts.q, mode: "insensitive" as const } }] } : {}),
    },
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
    orderBy:
      opts.sort === "newest" ? [{ createdAt: "desc" }]
      : opts.sort === "price-asc" ? [{ priceCents: { sort: "asc", nulls: "last" } }]
      : opts.sort === "price-desc" ? [{ priceCents: { sort: "desc", nulls: "last" } }]
      : [{ featured: "desc" }, { updatedAt: "desc" }],
    take: opts.take,
  });

export async function getCategoryCovers() {
  const rows = await db.productImage.findMany({
    where: { product: { published: true } },
    select: { url: true, alt: true, product: { select: { category: true } } },
    orderBy: [{ product: { featured: "desc" } }, { sortOrder: "asc" }],
  });
  const map = new Map<ProductCategory, { url: string; alt: string }>();
  for (const r of rows) if (!map.has(r.product.category)) map.set(r.product.category, { url: r.url, alt: r.alt });
  return map;
}

export async function getCategoryCounts() {
  const rows = await db.product.groupBy({ by: ["category"], where: { published: true }, _count: true });
  return new Map(rows.map((r) => [r.category, r._count]));
}

/** Academy photos only appear publicly once a guardian-consent check is confirmed in the admin. */
export const getGallery = (brand: Brand) =>
  db.galleryItem.findMany({
    where: { brand, published: true, ...(brand === "ACADEMY" ? { consentConfirmed: true } : {}) },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
