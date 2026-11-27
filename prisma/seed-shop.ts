// Products taken from JADEL FA Sports' own Facebook posters (checked 27 Nov 2026).
// Only items and prices shown on those posters. Items without a price on the poster are "price on request".
// Safe to re-run: creates only products whose slug does not exist yet.
import { PrismaClient, type ProductCategory } from "@prisma/client";

const db = new PrismaClient();
type P = { slug: string; name: string; category: ProductCategory; price: number | null; was?: number; description: string; variations?: string[]; colours?: string[]; images: [string, string][]; featured?: boolean };

const PRODUCTS: P[] = [
  { slug: "club-replica-jerseys-clearance", name: "Club Replica Jerseys — Clearance", category: "JERSEYS_KITS", price: 1000, was: 2500, featured: true,
    description: "Clearance sale on club replica jerseys. Clubs on the poster include Chelsea, Arsenal, Manchester City, Manchester United, Liverpool, PSG and Bayern Munich. Choose the club, then tell us your size in the order notes — we’ll confirm availability on WhatsApp.",
    colours: ["Chelsea", "Arsenal", "Manchester City", "Manchester United", "Liverpool", "PSG", "Bayern Munich"], // shown as "Club"
    images: [["/images/shop/clearance-club-jerseys.jpg", "Club replica jerseys on clearance"], ["/images/shop/poster-clearance-jerseys.jpg", "Clearance sale poster: jerseys now $10"], ["/images/shop/poster-jerseys-gift.jpg", "Jerseys clearance sale gift poster"]] },
  { slug: "kids-protection-gear", name: "Kids Protection Gear Set", category: "OTHER_SPORTS", price: 500, featured: true,
    description: "Helmet with knee and elbow pads for skating, scootering and cycling. Ask us about sizes and colours.",
    images: [["/images/shop/kids-protection-gear.jpg", "Kids helmet with knee and elbow pads"], ["/images/shop/poster-kids-protection.jpg", "Kids protection gear poster"]] },
  { slug: "basketball-hoop-stand", name: "Basketball Hoop & Stand", category: "BASKETBALL", price: 30000, featured: true,
    description: "Full basketball hoop on a free-standing pole with backboard. Delivery in Harare can be arranged — we’ll confirm the delivery fee with you.",
    images: [["/images/shop/poster-basketball-hoop.jpg", "Basketball hoop and stand"]] },
  { slug: "shoe-bag", name: "Shoe Bag", category: "ACCESSORIES", price: 3000,
    description: "Zipped bag to carry your boots or trainers separately from your kit.",
    images: [["/images/shop/shoe-bag.jpg", "Black shoe bag"], ["/images/shop/poster-shoe-bags.jpg", "Shoe bags available poster"]] },
  { slug: "boxing-gym-gear", name: "Boxing & Gym Gear", category: "OTHER_SPORTS", price: null,
    description: "Gloves, head guards, shin guards, focus pads, punching bags and hand wraps. Ask us for prices and what’s in stock.",
    variations: ["Boxing gloves", "Head guard", "Shin guards", "Focus pads", "Punching bag", "Hand wraps"],
    images: [["/images/shop/boxing-gym-gear.jpg", "Boxing gloves, head guard, pads and hand wraps"], ["/images/shop/poster-boxing-gear.jpg", "Boxing gym gear poster"]] },
  { slug: "tennis-equipment", name: "Tennis Rackets, Balls & Bags", category: "TENNIS", price: null,
    description: "Tennis rackets, racket bags and tennis balls. Ask us for prices and what’s in stock.",
    variations: ["Rackets", "Racket bag", "Tennis balls"],
    images: [["/images/shop/tennis-equipment.jpg", "Tennis rackets with balls and racket bag"], ["/images/shop/poster-tennis-equipment.jpg", "Tennis equipment poster"]] },
];

(async () => {
  let created = 0;
  for (const p of PRODUCTS) {
    if (await db.product.findUnique({ where: { slug: p.slug } })) continue;
    await db.product.create({ data: {
      slug: p.slug, name: p.name, category: p.category, priceCents: p.price, compareAtCents: p.was ?? null, description: p.description,
      variations: p.variations ?? [], sizes: [], colours: p.colours ?? [], featured: !!p.featured, published: true, stockStatus: p.price ? "IN_STOCK" : "NOT_STATED",
      images: { create: p.images.map(([url, alt], i) => ({ url, alt, sortOrder: i })) },
    } });
    created++;
  }
  console.log(`Shop products created: ${created}`);
  await db.$disconnect();
})();
