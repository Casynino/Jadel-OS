import type { Metadata } from "next";
import { AcademyHero } from "@/components/heroes";
import { AchievementCard, EmptyState } from "@/components/cards";
import { getAchievements } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Achievements — JADEL Football Academy",
  description: "JADEL Football Academy trophies and milestones, including the 2024 and 2026 Beijing 100 Cup titles.",
  alternates: { canonical: "/academy/achievements" },
};
export const revalidate = 300;

// Shown only until staff upload the real photo for an achievement (Admin › Achievements).
const PHOTOS = ["stadium-team-medals", "squad-photo-harare", "awards-presentation", "beijing-team-red-kits", "team-lineup", "beijing-tour-group"].map((f) => `/images/academy/${f}.jpg`);

export default async function AchievementsPage() {
  const items = await getAchievements();
  return (
    <div data-page="trophies">
      <AcademyHero eyebrow="Achievements" title="Trophies & milestones" text="Tournament wins, awards and the milestones that mark the Academy’s growth." />
      <section className="container-x pb-16 pt-4 sm:pt-6">
        {!items.length && <EmptyState title="Achievements coming soon" text="Verified results will be added here." />}
        {/* newest first, side by side; a lone card on an iPad row takes the whole row */}
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((a, i) => <AchievementCard key={a.id} a={a} dark fallback={PHOTOS[i % PHOTOS.length]} className="md:max-lg:[&:last-child:nth-child(odd)]:col-span-2" />)}
        </div>
      </section>
    </div>
  );
}
