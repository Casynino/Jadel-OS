import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AcademyHero } from "@/components/heroes";
import { ProgrammeCard } from "@/components/cards";
import { PROGRAMMES } from "@/lib/content";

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
      <AcademyHero eyebrow="JADEL Football Academy" title={<>Grassroots football. <span className="text-ac-yellow">International outlook.</span></>}
        text="We help children develop their abilities through coaching, discipline, teamwork and exposure to competitive football — building better footballers and confident, responsible young people."
        image="/images/academy/training-drills.jpg" imageAlt="Academy coach leading young players through a training drill">
        <Link href="/academy/programmes" className="ac-display inline-flex min-h-12 items-center rounded-md bg-ac-yellow px-6 text-lg text-ac-deep">Our programmes</Link>
        <Link href="/academy/register" className="inline-flex min-h-12 items-center rounded-md px-5 text-sm font-semibold ring-1 ring-white/40 hover:bg-white/10">Registration enquiry</Link>
      </AcademyHero>

      <section className="container-x grid gap-12 py-20 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div>
          <p className="ac-display text-lg text-ac-navy/60">Our story</p>
          <h2 className="ac-display mt-1 text-5xl text-ac-navy">Born in Beijing. Built in Zimbabwe.</h2>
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
          <h2 className="ac-display text-5xl">Our philosophy</h2>
          <div className="mt-10 grid gap-px overflow-hidden rounded-lg bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v, i) => (
              <div key={v.t} className="bg-ac-navy p-6">
                <span className="ac-display text-ac-yellow">0{i + 1}</span>
                <h3 className="ac-display mt-2 text-3xl">{v.t}</h3>
                <p className="mt-2 text-sm text-white/75">{v.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-20">
        <div className="flex items-end justify-between gap-4">
          <h2 className="ac-display text-5xl text-ac-navy">Programmes</h2>
          <Link href="/academy/programmes" className="inline-flex items-center gap-1 font-semibold text-ac-navy hover:underline">View all <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PROGRAMMES.slice(0, 6).map((p) => <ProgrammeCard key={p.slug} p={p} />)}
        </div>
      </section>

      <section className="container-x pb-20">
        <div className="grid gap-5 md:grid-cols-2">
          <Link href="/academy/achievements" className="group rounded-lg bg-ac-deep p-8 text-white">
            <p className="ac-display text-ac-yellow">Achievements</p>
            <h3 className="ac-display mt-1 text-4xl">Two 100 Cup titles in Beijing</h3>
            <span className="mt-4 inline-flex items-center gap-1 font-semibold">See trophies <ArrowRight className="h-4 w-4" aria-hidden /></span>
          </Link>
          <Link href="/academy/2034-world-cup-project" className="group rounded-lg bg-ac-yellow p-8 text-ac-deep">
            <p className="ac-display">Our vision</p>
            <h3 className="ac-display mt-1 text-4xl">The 2034 World Cup Project</h3>
            <span className="mt-4 inline-flex items-center gap-1 font-semibold">Learn more <ArrowRight className="h-4 w-4" aria-hidden /></span>
          </Link>
        </div>
      </section>
    </>
  );
}
