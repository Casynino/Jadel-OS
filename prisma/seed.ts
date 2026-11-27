// Seeds ONLY information confirmed in the JADEL website brief. Safe to re-run (upserts).
// Contact details, addresses, prices and products are intentionally left empty until JADEL supplies them.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function main() {
  const branches = [
    { slug: "beijing", name: "JADEL Beijing", city: "Beijing", country: "China", sortOrder: 1, imageUrl: "/images/academy/beijing-tour-group.jpg",
      summary: "Where JADEL’s football-development journey began in 2017, and home of our China–Zimbabwe football exchange." },
    { slug: "harare", name: "JADEL Harare", city: "Harare", country: "Zimbabwe", sortOrder: 2, imageUrl: null,
      summary: "JADEL’s Zimbabwe base since 2019, re-established in 2022 following COVID-19 disruptions." },
    { slug: "bulawayo", name: "JADEL Bulawayo", city: "Bulawayo", country: "Zimbabwe", sortOrder: 3, imageUrl: null,
      summary: "Academy branch established in 2025 as part of JADEL’s continued expansion in Zimbabwe." },
  ];
  for (const b of branches) {
    await db.branch.upsert({ where: { slug: b.slug }, update: {}, create: { ...b, services: [], hasAcademy: true, hasShowroom: false } });
  }

  if ((await db.achievement.count()) === 0) {
    await db.achievement.createMany({
      data: [
        { year: 2026, title: "Beijing 100 Cup champions", competition: "100 Cup", ageGroup: "Under-13", location: "Beijing, China", sortOrder: 1,
          highlights: ["Won the 100 Cup after an unbeaten tournament campaign", "Players attracted interest from scouts and international schools"] },
        { year: 2025, title: "Academy expansion", competition: null, ageGroup: null, location: "Zimbabwe", sortOrder: 1,
          highlights: ["Establishment of the Bulawayo Academy branch", "Continued expansion of football-development activities in Zimbabwe"] },
        { year: 2024, title: "Beijing 100 Cup champions", competition: "100 Cup", ageGroup: "Under-11", location: "Beijing, China", sortOrder: 1,
          highlights: ["JADEL Under-11 team won the 100 Cup tournament", "Best Managed Team award", "Walter Musanhu named Coach of the Tournament", "Liam Moyo top goalscorer with 21 goals"] },
      ],
    });
  }

  // Public details from JADEL's own Facebook pages (checked 2026-11-27). Only fills empty values,
  // so anything staff have already changed in the admin is never overwritten.
  const PUBLIC: Record<string, string> = {
    academy_phone: "+263 78 617 5049",
    academy_whatsapp: "263786175049",
    showroom_phone: "+263 78 680 8231",
    showroom_whatsapp: "263786770780", // the order number on their posters
    showroom_email: "marketingjadelfa@gmail.com",
    showroom_address: "32 Golden Stairs Road, Emerald Hill, Harare (along 2nd Street Extension — use the Kirytan Bar entrance)",
    youtube_url: "https://www.youtube.com/@JadelSports",
    facebook_url: "https://www.facebook.com/people/Jadel-Football-Academy/100086018149082/",
    facebook_shop_url: "https://www.facebook.com/people/JADEL-FA-Sports/61585391871328/",
  };
  const keys = ["academy_phone","academy_whatsapp","academy_email","showroom_phone","showroom_whatsapp","showroom_email","showroom_address","showroom_map_url","showroom_hours","delivery_fee_harare","shop_currency","facebook_url","facebook_shop_url","instagram_url","tiktok_url","youtube_url"];
  for (const key of keys) {
    const existing = await db.setting.findUnique({ where: { key } });
    if (!existing) await db.setting.create({ data: { key, value: PUBLIC[key] ?? "" } });
    else if (!existing.value && PUBLIC[key]) await db.setting.update({ where: { key }, data: { value: PUBLIC[key] } });
  }

  // Client-supplied photos. consentConfirmed stays false: JADEL must confirm guardian consent in the admin before they show in the public gallery.
  if ((await db.galleryItem.count()) === 0) {
    const photos: [string, string, string][] = [
      ["training-drills", "Training", "Players running through a training drill"],
      ["training-running", "Training", "Young players training with their coach"],
      ["girl-dribbling-training", "Training", "Girl dribbling the ball in training"],
      ["coach-and-player", "Coaches & teams", "Coach helping a young player"],
      ["team-lineup", "Matches", "Academy team line-up before a match"],
      ["international-match-lineup", "International tours", "JADEL players lined up before an international match"],
      ["beijing-tour-group", "International tours", "JADEL group on tour in Beijing"],
      ["beijing-team-red-kits", "International tours", "Team photo in Beijing"],
      ["stadium-team-medals", "Tournaments", "Team with medals at a stadium tournament"],
      ["awards-presentation", "Awards & celebrations", "Players receiving awards"],
      ["player-celebrating", "Awards & celebrations", "A smiling academy player"],
      ["players-changing-room", "Coaches & teams", "Two players giving a thumbs up"],
      ["squad-photo-harare", "Tournaments", "Large squad photo with academy banners"],
      ["girls-and-boys-group", "Coaches & teams", "Boys and girls of the academy together"],
      ["world-cup-project-stand", "Community", "The 2034 World Cup Project stand at a community event"],
      ["event-community-day", "Community", "JADEL community football day"],
    ];
    await db.galleryItem.createMany({
      data: photos.map(([f, album, alt], i) => ({ brand: "ACADEMY" as const, kind: "PHOTO" as const, url: `/images/academy/${f}.jpg`, album, alt, sortOrder: i, consentConfirmed: false })),
    });
  }

  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (email && password) {
    if (password.length < 12) throw new Error("SEED_ADMIN_PASSWORD must be at least 12 characters");
    const exists = await db.user.findUnique({ where: { email } });
    if (!exists) {
      await db.user.create({ data: { email, name: "JADEL Admin", role: "ADMIN", passwordHash: await bcrypt.hash(password, 12) } });
      console.log(`Created admin ${email}`);
    }
  } else {
    console.log("SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD not set — no admin user created.");
  }
}

main().then(() => db.$disconnect()).catch(async (e) => { console.error(e); await db.$disconnect(); process.exit(1); });
