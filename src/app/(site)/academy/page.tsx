import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AcademyHero } from "@/components/heroes";
import { ProgrammeCard } from "@/components/cards";
import { PROGRAMMES } from "@/lib/content";
import { Label } from "@/components/Label";

export const metadata: Metadata = {
  title: "JADEL Football Academy — Youth Football in Zimbabwe & Beijing",
  description: "Grassroots football development for boys and girls in Harare, Bulawayo and Beijing. Age-group coaching from kindergarten to Under-15, international tours and the 2034 World Cup Project.",
  alternates: { canonical: "/academy" },
};

const VALUES = [
  { t: "Coaching", d: "Structured sessions that build technique, understanding and a love of the game." },
  { t: "Discipline", d: "Respect, punctuality and hard work — on the pitch and away from it." },
  { t: "Teamwork", d: "Players learn to win, lose and improve together." },
  { t: "Competition", d: "Matches, tournaments and international exposure that test and grow players." },
];

export default function AcademyPage() {
  return (
    <>
      <AcademyHero eyebrow="JADEL Football Academy" title="Grassroots football with an international outlook"
        text="We help children develop their abilities through coaching, discipline, teamwork and exposure to competitive football — building better footballers and confident, responsible young people."
        image="/images/academy/training-drills.jpg" imageAlt="Academy coach leading young players through a training drill">
        <Link href="/academy/programmes" className="btn btn-academy">Our programmes</Link>
        <Link href="/academy/register" className="btn btn-ghost-light">Registration enquiry</Link>
      </AcademyHero>

      <section className="container-x grid gap-12 py-20 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div>
          <Label tone="academy">Our story</Label>
          <h2 className="ac-display mt-3 text-5xl text-ac-navy">Born in Beijing, built in Zimbabwe</h2>
          <div className="mt-5 grid gap-4 text-lg text-ink/80">
            <p>JADEL’s football-development work started in Beijing, China in 2017 and expanded into Zimbabwe in 2019. After COVID-19 disruptions, our Harare operations were re-established in 2022, and in 2025 we opened our Bulawayo branch.</p>
            <p>That China–Zimbabwe connection is at the heart of the Academy. Our players train at home and gain international experience through tours, tournaments and exchange.</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="relative col-span-2 aspect-[16/9] overflow-hidden rounded-lg">
            <Image src="/images/academy/beijing-tour-group.jpg" alt="JADEL players on tour in Beijing" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="relative aspect-square overflow-hidden rounded-lg">
            <Image src="/images/academy/girl-dribbling-training.jpg" alt="Girl dribbling in training" fill sizes="25vw" className="object-cover" />
          </div>
          <div className="relative aspect-square overflow-hidden rounded-lg">
            <Image src="/images/academy/player-celebrating.jpg" alt="Smiling academy player" fill sizes="25vw" className="object-cover" />
          </div>
        </div>
      </section>

      <section className="bg-ac-navy py-20 text-white">
        <div className="container-x">
          <Label tone="academy" dark>How we coach</Label>
          <h2 className="ac-display mt-3 text-5xl">Our philosophy</h2>
          <div className="mt-10 grid gap-px overflow-hidden rounded-lg bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v) => (
              <div key={v.t} className="bg-ac-navy p-6">
                <h3 className="ac-display text-3xl">{v.t}</h3>
                <p className="mt-2 text-sm text-white/75">{v.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-20">
        <div className="flex items-end justify-between gap-4">
          <div><Label tone="academy">Age groups and pathways</Label><h2 className="ac-display mt-3 text-5xl text-ac-navy">Programmes</h2></div>
          <Link href="/academy/programmes" className="inline-flex items-center gap-1 font-semibold text-ac-navy hover:underline">View all <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PROGRAMMES.slice(0, 6).map((p) => <ProgrammeCard key={p.slug} p={p} />)}
        </div>
      </section>

      <section className="container-x pb-20">
        <div className="grid gap-5 md:grid-cols-2">
          <Link href="/academy/achievements" className="group rounded-[20px] bg-ac-deep p-8 text-white">
            <Label tone="academy" dark>Achievements</Label>
            <h3 className="ac-display mt-3 text-4xl">Two 100 Cup titles in Beijing</h3>
            <span className="mt-4 inline-flex items-center gap-1 font-semibold">See trophies <ArrowRight className="h-4 w-4" aria-hidden /></span>
          </Link>
          <Link href="/academy/2034-world-cup-project" className="group rounded-[20px] bg-ac-yellow p-8 text-ac-deep">
            <p className="text-sm font-medium">Our vision</p>
            <h3 className="ac-display mt-3 text-4xl">The 2034 World Cup Project</h3>
            <span className="mt-4 inline-flex items-center gap-1 font-semibold">Learn more <ArrowRight className="h-4 w-4" aria-hidden /></span>
          </Link>
        </div>
      </section>
    </>
  );
}
