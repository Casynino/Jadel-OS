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

export default async function AchievementsPage() {
  const items = await getAchievements();
  const years = [...new Set(items.map((a) => a.year))];
  return (
    <>
      <AcademyHero eyebrow="Achievements" title="Trophies & milestones" text="Tournament wins, awards and the milestones that mark the Academy’s growth." image="/images/academy/stadium-team-medals.jpg" imageAlt="JADEL team with their medals" />
      <section className="container-x py-16">
        {!items.length && <EmptyState title="Achievements coming soon" text="Verified results will be added here." />}
        <div className="grid gap-14">
          {years.map((y) => (
            <div key={y} className="grid gap-6 lg:grid-cols-[160px_1fr]">
              <h2 className="ac-display text-6xl text-ac-navy lg:sticky lg:top-24 lg:self-start">{y}</h2>
              <div className="grid gap-5 md:grid-cols-2">
                {items.filter((a) => a.year === y).map((a) => <AchievementCard key={a.id} a={a} />)}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
