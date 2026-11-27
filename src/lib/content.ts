// Fixed site copy taken from the approved JADEL brief.
// Do not add schedules, fees, staff names or partner names here until JADEL supplies them.
import type { ProductCategory } from "@prisma/client";

export const SITE = {
  name: "JADEL",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.jadelfa.com",
  tagline: "Two distinct identities. One JADEL platform.",
};

export const OWNER = {
  name: "Walter Musanhu",
  publicName: "Walter “Ringers” Musanhu",
};

export const TIMELINE = [
  { year: 2017, title: "Beginnings in Beijing", text: "JADEL’s early football-development activities began in Beijing, China.", image: "/images/academy/beijing-tour-group.jpg" },
  { year: 2019, title: "Expansion into Zimbabwe", text: "JADEL brought its grassroots football work home to Zimbabwe.", image: "/images/academy/squad-photo-harare.jpg" },
  { year: 2022, title: "Harare re-established", text: "Harare operations were re-established following COVID-19 disruptions.", image: "/images/academy/training-drills.jpg" },
  { year: 2025, title: "JADEL FA Sports opens", text: "JADEL FA Sports officially opened, supplying kits, sportswear and equipment.", image: null },
] as const;

export type Programme = {
  slug: string;
  name: string;
  short: string;
  ageGroup: string;
  description: string;
  objectives: string[];
  image: string;
  imageAlt: string;
  group: "age" | "pathway";
};

export const PROGRAMMES: Programme[] = [
  {
    slug: "kindergarten",
    name: "Kindergarten Football",
    short: "A first, fun introduction to the ball, movement and playing together.",
    ageGroup: "Kindergarten age (confirm age band on enquiry)",
    description:
      "Our youngest players learn through play. Sessions build balance, coordination and confidence with the ball while introducing listening, sharing and teamwork.",
    objectives: ["Basic movement, balance and coordination", "Comfort and confidence with the ball", "Listening, sharing and taking turns", "Enjoying football in a safe environment"],
    image: "/images/academy/girls-and-boys-group.jpg",
    imageAlt: "Young JADEL players together at an academy event",
    group: "age",
  },
  {
    slug: "under-7",
    name: "Under-7",
    short: "Foundation skills: dribbling, passing and small-sided games.",
    ageGroup: "Under 7",
    description:
      "Players develop core ball skills in small-sided games, learning to dribble, pass and shoot while building good habits on and off the pitch.",
    objectives: ["Dribbling, passing and first touch", "Small-sided game understanding", "Discipline and respect for coaches and teammates", "Fitness through fun, active play"],
    image: "/images/academy/training-running.jpg",
    imageAlt: "Young players running through a training drill",
    group: "age",
  },
  {
    slug: "under-9",
    name: "Under-9",
    short: "Technique under pressure and the first ideas of team shape.",
    ageGroup: "Under 9",
    description:
      "Players refine technique at speed and begin to understand positions, space and working as a unit.",
    objectives: ["Technique at speed", "Introduction to positions and space", "Decision-making in games", "Teamwork and communication"],
    image: "/images/academy/player-celebrating.jpg",
    imageAlt: "A smiling young academy player",
    group: "age",
  },
  {
    slug: "under-11",
    name: "Under-11",
    short: "Competitive football, tactical awareness and tournament experience.",
    ageGroup: "Under 11",
    description:
      "Players take on competitive matches and tournaments, building tactical awareness, resilience and leadership. Our Under-11 team won the 2024 Beijing 100 Cup.",
    objectives: ["Tactical awareness in and out of possession", "Competitive match and tournament experience", "Resilience and leadership", "Position-specific skills"],
    image: "/images/academy/stadium-team-medals.jpg",
    imageAlt: "JADEL team with medals at a stadium tournament",
    group: "age",
  },
  {
    slug: "under-13",
    name: "Under-13",
    short: "Structured development for players stepping up to bigger competition.",
    ageGroup: "Under 13",
    description:
      "Players train with greater structure and intensity, preparing for higher-level competition. Our Under-13 team won the 2026 Beijing 100 Cup unbeaten.",
    objectives: ["Advanced technical and tactical work", "Physical development and fitness", "Game analysis and decision-making", "Exposure to international competition"],
    image: "/images/academy/international-match-lineup.jpg",
    imageAlt: "JADEL players lined up before an international match",
    group: "age",
  },
  {
    slug: "under-15",
    name: "Under-15",
    short: "Preparing older players for the next stage of the game.",
    ageGroup: "Under 15",
    description:
      "Older players build on their foundations with performance-focused training, match preparation and the personal discipline the next level demands.",
    objectives: ["Performance-focused training", "Match preparation and game management", "Strength, speed and fitness", "Personal discipline and responsibility"],
    image: "/images/academy/team-lineup.jpg",
    imageAlt: "Academy team line-up on the pitch",
    group: "age",
  },
  {
    slug: "girls-and-boys-football",
    name: "Girls’ & Boys’ Football",
    short: "Opportunities for both girls and boys to train, compete and grow.",
    ageGroup: "All age groups",
    description:
      "JADEL Football Academy provides opportunities for both boys and girls. Every player gets the same quality of coaching, encouragement and chances to compete.",
    objectives: ["Equal opportunity to train and compete", "Confidence and self-belief", "Teamwork and respect", "A clear path to keep developing"],
    image: "/images/academy/girl-dribbling-training.jpg",
    imageAlt: "Girl dribbling the ball during academy training",
    group: "pathway",
  },
  {
    slug: "international-tours",
    name: "International Tours & Exchange",
    short: "Tournaments, tours and exchange between China and Zimbabwe.",
    ageGroup: "Selected players and teams",
    description:
      "Our China–Zimbabwe connection gives players international exposure: tours, tournaments and the chance to meet and play with young footballers from other countries.",
    objectives: ["International tournament experience", "Cultural exchange and new friendships", "Independence and maturity", "Playing against different styles of football"],
    image: "/images/academy/beijing-tour-group.jpg",
    imageAlt: "JADEL players on tour in Beijing",
    group: "pathway",
  },
  {
    slug: "player-development",
    name: "Professional Player Development",
    short: "Technical, tactical, physical and mental development for committed players.",
    ageGroup: "Committed players across age groups",
    description:
      "Our development approach builds the complete player: technical ability, tactical understanding, fitness, confidence and overall football performance.",
    objectives: ["Technical ability", "Tactical understanding", "Fitness and athletic development", "Confidence and mental strength"],
    image: "/images/academy/coach-and-player.jpg",
    imageAlt: "Coach supporting a young player during a session",
    group: "pathway",
  },
];

export type Category = { key: ProductCategory; slug: string; name: string; text: string; group: "Football" | "Other sports" | "Training & lifestyle" | "Teams & clubs"; image?: string };

export const CATEGORIES: Category[] = [
  { key: "JERSEYS_KITS", slug: "jerseys-and-team-kits", name: "Jerseys & Team Kits", text: "Football jerseys and complete matchday kits.", group: "Football", image: "/images/academy/international-match-lineup.jpg" },
  { key: "FOOTBALL_BOOTS", slug: "football-boots", name: "Football Boots", text: "Boots for grass, turf and indoor play.", group: "Football" },
  { key: "EQUIPMENT_BALLS", slug: "footballs-and-training-equipment", name: "Footballs & Training Gear", text: "Footballs, cones, bibs, goals and training equipment.", group: "Football", image: "/images/academy/training-drills.jpg" },
  { key: "SOCKS_SHIN_GUARDS", slug: "socks-and-shin-guards", name: "Socks & Shin Guards", text: "Football socks and protective shin guards.", group: "Football" },
  { key: "BASKETBALL", slug: "basketball", name: "Basketball", text: "Basketballs, kit and equipment.", group: "Other sports" },
  { key: "TENNIS", slug: "tennis", name: "Tennis", text: "Rackets, balls and tennis equipment.", group: "Other sports" },
  { key: "OTHER_SPORTS", slug: "other-sports", name: "Other Sports", text: "Equipment for more sports and fitness.", group: "Other sports" },
  { key: "TRACKSUITS_TRAINING", slug: "tracksuits-and-training-wear", name: "Tracksuits & Training Wear", text: "Tracksuits, training tops and warm-up wear.", group: "Training & lifestyle" },
  { key: "SPORTS_SHOES", slug: "sports-shoes-and-sneakers", name: "Sports Shoes & Sneakers", text: "Everyday sports shoes and sneakers.", group: "Training & lifestyle" },
  { key: "LIFESTYLE_CLOTHING", slug: "lifestyle-clothing", name: "Lifestyle & Clothing", text: "Casual and luxury clothing for off the pitch.", group: "Training & lifestyle" },
  { key: "ACCESSORIES", slug: "sports-accessories", name: "Accessories", text: "Bags, bottles, gloves and more.", group: "Training & lifestyle" },
  { key: "ACADEMY_MERCH", slug: "jadel-academy-merchandise", name: "JADEL Academy Merchandise", text: "Official JADEL Football Academy kit and fan wear.", group: "Teams & clubs", image: "/images/academy/players-changing-room.jpg" },
  { key: "CUSTOM_UNIFORMS", slug: "custom-uniforms-and-printing", name: "Custom Uniforms & Printing", text: "Team names, numbers, badges and printing.", group: "Teams & clubs", image: "/images/academy/team-lineup.jpg" },
];

export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
export const categoryByKey = (key: ProductCategory) => CATEGORIES.find((c) => c.key === key)!;

export const CUSTOMER_GROUPS = [
  { name: "Individual customers", text: "Boots, kits, training wear and accessories for players of every level." },
  { name: "Football academies & clubs", text: "Complete team kits, training wear and equipment, with club branding." },
  { name: "Schools & institutions", text: "Sports uniforms and PE kit, team kits and equipment for school teams." },
  { name: "Sports teams & associations", text: "Matchday kits with names, numbers and badges for whole squads." },
  { name: "Wholesale & bulk buyers", text: "Larger quantities and regular supply arrangements." },
  { name: "Corporate organisations", text: "Branded sportswear for staff teams, events and promotions." },
];

export const BRANCH_OPTIONS = ["Harare", "Bulawayo", "Beijing"];
