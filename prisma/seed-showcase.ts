// SHOWCASE PRODUCTS — stock photos (Unsplash licence) with SAMPLE names and prices, so the shop can be
// designed and reviewed full. Every one is flagged `sample: true`. Before launch, JADEL staff must either
// confirm each (real stock, real price, own photo) or remove them: Admin › Products › "Remove sample products".
// Refuses to run in production unless ALLOW_SAMPLE_PRODUCTS=1 is set on purpose.
import { PrismaClient, type ProductCategory } from "@prisma/client";

const db = new PrismaClient();
const CLOTHES = ["S", "M", "L", "XL"], SHOES = ["38", "39", "40", "41", "42", "43", "44"], KIDS = ["Kids", "S", "M", "L"];
type P = [slug: string, name: string, cat: ProductCategory, price: number, img: string, opts?: { was?: number; sizes?: string[]; colours?: string[]; featured?: boolean; desc?: string }];

const P: P[] = [
  ["fg-boots-black-blue", "Firm Ground Boots — Black/Blue", "FOOTBALL_BOOTS", 55, "boots-black-blue", { sizes: SHOES, featured: true }],
  ["classic-leather-boots", "Classic Leather Boots", "FOOTBALL_BOOTS", 60, "boots-predator", { sizes: SHOES }],
  ["speed-boots-cream", "Speed Boots — Cream", "FOOTBALL_BOOTS", 48, "boots-cream", { sizes: SHOES, was: 60 }],
  ["junior-boots-blue", "Junior Boots — Blue", "FOOTBALL_BOOTS", 35, "boots-blue", { sizes: ["32", "33", "34", "35", "36", "37"] }],
  ["classic-match-football", "Classic Match Football", "EQUIPMENT_BALLS", 18, "ball-classic", { sizes: ["Size 4", "Size 5"], featured: true }],
  ["training-football", "Training Football", "EQUIPMENT_BALLS", 12, "ball-closeup", { sizes: ["Size 3", "Size 4", "Size 5"] }],
  ["pro-match-ball", "Pro Match Ball", "EQUIPMENT_BALLS", 25, "ball-match", { sizes: ["Size 5"] }],
  ["league-football", "League Football", "EQUIPMENT_BALLS", 20, "ball-boot", { sizes: ["Size 5"] }],
  ["disc-marker-cones", "Disc Marker Cones (Set of 20)", "EQUIPMENT_BALLS", 12, "cones-disc"],
  ["training-cones-pair", "Training Cones (Pair)", "EQUIPMENT_BALLS", 8, "cones-orange"],
  ["custom-printed-jersey", "Custom Printed Team Jersey", "CUSTOM_UNIFORMS", 20, "jersey-black-custom", { sizes: KIDS.concat(["XL"]), featured: true, desc: "Your team name, badge and numbers printed to order. Bulk prices for clubs and schools." }],
  ["striped-team-kit", "Striped Team Kit (Shirt & Shorts)", "JERSEYS_KITS", 22, "kit-striped", { sizes: KIDS.concat(["XL"]) }],
  ["classic-white-jersey", "Classic White Jersey", "JERSEYS_KITS", 18, "jersey-white", { sizes: CLOTHES }],
  ["goalkeeper-gloves-pro", "Goalkeeper Gloves — Pro Grip", "ACCESSORIES", 25, "gk-gloves-blue", { sizes: ["7", "8", "9", "10"] }],
  ["goalkeeper-gloves-match", "Goalkeeper Gloves — Match", "ACCESSORIES", 18, "gk-gloves-pitch", { sizes: ["6", "7", "8", "9", "10"] }],
  ["shin-guards-with-socks", "Shin Guards with Socks", "SOCKS_SHIN_GUARDS", 10, "shin-guards-socks", { sizes: ["S", "M", "L"] }],
  ["patterned-sports-socks", "Patterned Sports Socks", "SOCKS_SHIN_GUARDS", 5, "socks-pattern"],
  ["team-socks-red", "Team Socks — Red/White", "SOCKS_SHIN_GUARDS", 6, "socks-red", { sizes: ["Junior", "Senior"] }],
  ["indoor-basketball", "Indoor Basketball — Size 7", "BASKETBALL", 22, "basketball-indoor", { featured: true }],
  ["street-basketball", "Street Basketball", "BASKETBALL", 18, "basketball-outdoor", { sizes: ["Size 5", "Size 6", "Size 7"] }],
  ["composite-basketball", "Composite Leather Basketball", "BASKETBALL", 25, "basketball-dark"],
  ["basketball-shoes-black", "Basketball Shoes — Black", "BASKETBALL", 65, "bball-shoes-black", { sizes: SHOES }],
  ["high-top-basketball-shoes", "High-Top Basketball Shoes — Red", "BASKETBALL", 56, "bball-shoes-red", { sizes: SHOES, was: 70 }],
  ["tennis-racket", "Tennis Racket", "TENNIS", 35, "tennis-racket", { featured: true }],
  ["tennis-starter-set", "Tennis Starter Set (Racket & Balls)", "TENNIS", 45, "tennis-racket-set"],
  ["tennis-balls", "Tennis Balls (Tube of 3)", "TENNIS", 6, "tennis-balls"],
  ["match-volleyball", "Match Volleyball", "OTHER_SPORTS", 20, "volleyball-pro"],
  ["indoor-volleyball", "Indoor Volleyball", "OTHER_SPORTS", 18, "volleyball-court"],
  ["table-tennis-set", "Table Tennis Set (2 Bats & Ball)", "OTHER_SPORTS", 12, "table-tennis-set"],
  ["hex-dumbbells", "Hex Dumbbells (Pair)", "OTHER_SPORTS", 30, "dumbbells-hex", { sizes: ["5 kg", "8 kg", "10 kg"] }],
  ["adjustable-dumbbell", "Adjustable Dumbbell Set", "OTHER_SPORTS", 40, "dumbbell-adjustable"],
  ["speed-skipping-rope", "Speed Skipping Rope", "OTHER_SPORTS", 5, "jump-rope"],
  ["boxing-gloves-black", "Boxing Gloves — Black", "OTHER_SPORTS", 28, "boxing-gloves-black", { sizes: ["10 oz", "12 oz", "14 oz"] }],
  ["classic-tracksuit-black", "Classic Tracksuit — Black", "TRACKSUITS_TRAINING", 38, "tracksuit-black", { sizes: CLOTHES, featured: true }],
  ["retro-tracksuit-green", "Retro Tracksuit — Green", "TRACKSUITS_TRAINING", 40, "tracksuit-green", { sizes: CLOTHES }],
  ["tracksuit-red", "Tracksuit — Red", "TRACKSUITS_TRAINING", 28, "tracksuit-red", { sizes: CLOTHES, was: 38 }],
  ["training-shorts-blue", "Training Shorts — Blue", "TRACKSUITS_TRAINING", 10, "shorts-blue", { sizes: CLOTHES }],
  ["training-vest-shorts-set", "Training Vest & Shorts Set", "TRACKSUITS_TRAINING", 18, "shorts-black-set", { sizes: CLOTHES }],
  ["hoodie-white", "Pullover Hoodie — White", "LIFESTYLE_CLOTHING", 25, "hoodie-white", { sizes: CLOTHES }],
  ["hoodie-brown", "Heavyweight Hoodie — Brown", "LIFESTYLE_CLOTHING", 28, "hoodie-brown", { sizes: CLOTHES }],
  ["hoodie-taupe", "Fleece Hoodie — Taupe", "LIFESTYLE_CLOTHING", 28, "hoodie-taupe", { sizes: CLOTHES }],
  ["essential-tee-white", "Essential Tee — White", "LIFESTYLE_CLOTHING", 8, "tee-white", { sizes: CLOTHES }],
  ["sneakers-white-orange", "Air Sneakers — White/Orange", "SPORTS_SHOES", 55, "sneakers-white-orange", { sizes: SHOES, featured: true }],
  ["court-sneakers-white", "Court Sneakers — White", "SPORTS_SHOES", 45, "sneakers-white", { sizes: SHOES }],
  ["skate-sneakers-maroon", "Skate Sneakers — Maroon", "SPORTS_SHOES", 40, "sneakers-maroon", { sizes: SHOES }],
  ["high-top-sneakers-white", "High-Top Sneakers — White", "SPORTS_SHOES", 50, "sneakers-hightop", { sizes: SHOES }],
  ["retro-runners", "Retro Runners", "SPORTS_SHOES", 48, "sneakers-retro", { sizes: SHOES }],
  ["running-shoes-red", "Running Shoes — Red", "SPORTS_SHOES", 44, "running-red", { sizes: SHOES, was: 55 }],
  ["running-shoes-neon", "Running Shoes — Neon", "SPORTS_SHOES", 52, "running-neon", { sizes: SHOES }],
  ["duffel-bag-green", "Sports Duffel Bag — Green", "ACCESSORIES", 25, "duffel-green"],
  ["weekend-duffel-tan", "Weekend Duffel — Tan", "ACCESSORIES", 22, "duffel-tan"],
  ["backpack-navy", "Team Backpack — Navy", "ACCESSORIES", 22, "backpack-navy"],
  ["backpack-black", "Everyday Backpack — Black", "ACCESSORIES", 20, "backpack-black"],
  ["steel-water-bottle", "Steel Water Bottle 750 ml", "ACCESSORIES", 8, "bottle-steel"],
  ["insulated-bottle-green", "Insulated Bottle — Green", "ACCESSORIES", 9, "bottle-green"],
  ["trucker-cap-white", "Trucker Cap — White", "ACCESSORIES", 8, "cap-white"],
  ["cap-yellow", "Classic Cap — Yellow", "ACCESSORIES", 7, "cap-yellow"],
  ["washed-cap-grey", "Washed Cap — Grey", "ACCESSORIES", 9, "cap-grey"],
];

(async () => {
  if (process.argv[2] === "remove") {
    const r = await db.product.deleteMany({ where: { sample: true } });
    console.log(`Sample products removed: ${r.count}`);
  } else {
    if (process.env.NODE_ENV === "production" && process.env.ALLOW_SAMPLE_PRODUCTS !== "1") throw new Error("Refusing to add sample products in production. Set ALLOW_SAMPLE_PRODUCTS=1 only if JADEL has agreed.");
    let n = 0;
    for (const [slug, name, category, price, img, o = {}] of P) {
      if (await db.product.findUnique({ where: { slug } })) continue;
      await db.product.create({ data: {
        slug, name, category, priceCents: price * 100, compareAtCents: o.was ? o.was * 100 : null, sample: true, published: true, featured: !!o.featured,
        description: o.desc ?? null, sizes: o.sizes ?? [], colours: o.colours ?? [], variations: [], stockStatus: "IN_STOCK",
        images: { create: [{ url: `/images/stock/${img}.jpg`, alt: name, sortOrder: 0 }] },
      } });
      n++;
    }
    console.log(`Sample products added: ${n}`);
  }
  await db.$disconnect();
})();
