import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AcademyHero } from "@/components/heroes";

export const metadata: Metadata = {
  title: "The 2034 World Cup Project",
  description: "JADEL’s long-term vision: identify and develop young Zimbabwean footballers today, with structured coaching and international exposure.",
  alternates: { canonical: "/academy/2034-world-cup-project" },
};

const PILLARS = [
  { n: "01", t: "Identify", d: "Find young talent early, in communities, schools and our academy branches." },
  { n: "02", t: "Develop", d: "Give players structured, age-appropriate coaching and the discipline to keep improving." },
  { n: "03", t: "Expose", d: "Open doors to international tournaments, tours and exchange between Zimbabwe and China." },
];

export default function WorldCupProjectPage() {
  return (
    <>
      <AcademyHero eyebrow="Our vision" title={<>The <span className="text-ac-yellow">2034</span> World Cup Project</>}
        text="A long-term ambition to nurture young footballers who can contribute to Zimbabwe’s future national teams."
        image="/images/academy/international-match-lineup.jpg" imageAlt="JADEL players lined up before an international match" />

      <section className="container-x grid gap-12 py-20 lg:grid-cols-2 lg:items-center">
        <div>
          <h2 className="ac-display text-5xl text-ac-navy">Today’s kids. Tomorrow’s team.</h2>
          <div className="mt-5 grid gap-4 text-lg text-ink/80">
            <p>The players who could represent Zimbabwe in 2034 are children today. The project focuses on identifying and developing that talent now — with structured football development and international exposure.</p>
            <p>Under the project banner, JADEL also promotes positive values in the community, including messages against drugs, racism, tribalism, and abuse of women and children.</p>
          </div>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
          <Image src="/images/academy/world-cup-project-stand.jpg" alt="JADEL FA 2034 World Cup Project stand at a community event" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
        </div>
      </section>

      <section className="bg-ac-navy py-20 text-white">
        <div className="container-x grid gap-5 md:grid-cols-3">
          {PILLARS.map((p) => (
            <div key={p.n} className="rounded-lg bg-white/5 p-8 ring-1 ring-white/10">
              <span className="ac-display text-2xl text-ac-yellow">{p.n}</span>
              <h3 className="ac-display mt-2 text-5xl">{p.t}</h3>
              <p className="mt-3 text-white/80">{p.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x py-20">
        <div className="rounded-lg bg-ac-yellow p-8 text-ac-deep sm:p-12">
          <h2 className="ac-display max-w-3xl text-5xl">Be part of the journey</h2>
          <p className="mt-4 max-w-2xl text-lg text-ac-deep/80">Parents, players, sponsors and partners all have a role to play. Get in touch to find out how you can support the next generation.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/academy/register" className="ac-display inline-flex min-h-12 items-center rounded-md bg-ac-navy px-6 text-lg text-white">Register a player</Link>
            <Link href="/contact" className="inline-flex min-h-12 items-center rounded-md px-5 font-semibold ring-1 ring-ac-deep/40 hover:bg-ac-deep/5">Partner or sponsor with us</Link>
          </div>
          <p className="mt-8 text-sm text-ac-deep/70">The 2034 World Cup Project is a development vision and ambition. It is not a guarantee that any individual player will be selected for a national team or a World Cup.</p>
        </div>
      </section>
    </>
  );
}
