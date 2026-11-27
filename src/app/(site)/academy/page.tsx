import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProgrammeCard } from "@/components/cards";
import { Label } from "@/components/Label";
import { Reveal, RevealWords } from "@/components/motion";
import { PROGRAMMES } from "@/lib/content";

export const metadata: Metadata = {
  title: "JADEL Football Academy — Youth Football in Zimbabwe & Beijing",
  description: "Grassroots football development for boys and girls in Harare, Bulawayo and Beijing. Age-group coaching from kindergarten to Under-15, international tours and the 2034 World Cup Project.",
  alternates: { canonical: "/academy" },
};

const A = "/images/academy/";
const PANEL = "overflow-hidden rounded-2xl bg-[#0b1220]/90 ring-1 ring-white/10";
const VALUES = [
  { t: "Coaching", d: "Structured sessions that build technique, understanding and a love of the game.", img: "coach-and-player.jpg", alt: "Coach helping a young player" },
  { t: "Discipline", d: "Respect, punctuality and hard work, on the pitch and away from it.", img: "team-lineup.jpg", alt: "Academy team lined up before a match" },
  { t: "Teamwork", d: "Players learn to win, lose and improve together.", img: "players-changing-room.jpg", alt: "Two players giving a thumbs up" },
  { t: "Competition", d: "Matches, tournaments and international exposure that test and grow players.", img: "international-match-lineup.jpg", alt: "JADEL players lined up before an international match" },
];
const FACTS = [["2017", "Started in Beijing"], ["2019", "Came home to Zimbabwe"], ["3", "Branches: Beijing, Harare, Bulawayo"], ["2", "Beijing 100 Cup titles"]] as const;

function Head({ label, title, href, link }: { label: string; title: string; href?: string; link?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div>
        <Label tone="academy" dark>{label}</Label>
        <RevealWords text={title} className="ac-display ac-heavy mt-3 text-4xl sm:text-6xl" />
      </div>
      {href && <Link href={href} className="inline-flex items-center gap-1.5 pb-1 text-sm font-semibold hover:underline">{link} <ArrowRight className="h-4 w-4" aria-hidden /></Link>}
    </div>
  );
}

export default function AcademyPage() {
  return (
    <div className="text-white">
      {/* Opening: the photo runs the full width and melts into the page */}
      <section className="relative isolate flex min-h-[78svh] items-end overflow-hidden">
        <Image src={A + "training-drills.jpg"} alt="Academy coach leading young players through a training drill" fill priority sizes="100vw" className="hero-drift -z-10 object-cover object-[60%_35%]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#050a18]/90 via-[#050a18]/45 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-3/5 bg-gradient-to-t from-[#050a18] to-transparent" />
        <div className="container-x pb-10 pt-24 sm:pb-16">
          <Label tone="academy" dark>JADEL Football Academy</Label>
          <h1 className="ac-display ac-heavy mt-3 max-w-4xl text-[3.25rem] leading-[0.9] sm:text-7xl lg:text-[5.75rem]">Grassroots football, <span className="text-ac-yellow">global outlook.</span></h1>
          <p className="mt-5 max-w-xl text-base text-white/85 sm:text-lg">We help children grow through coaching, discipline, teamwork and competitive football, into better players and confident young people.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/academy/programmes" className="btn btn-academy">Our programmes</Link>
            <Link href="/academy/register" className="btn btn-ghost-light">Registration enquiry</Link>
          </div>
        </div>
      </section>

      <div className="container-x pb-20">
        <dl className={`${PANEL} grid grid-cols-2 gap-px !bg-white/10 lg:grid-cols-4`}>
          {FACTS.map(([n, text]) => (
            <div key={text} className="flex flex-col bg-[#0b1220] p-5 sm:p-6">
              <dt className="order-2 mt-2 text-sm leading-snug text-white/65">{text}</dt>
              <dd className="ac-display ac-heavy text-5xl leading-none tabular-nums text-ac-yellow">{n}</dd>
            </div>
          ))}
        </dl>

        {/* Story: text and photos share one height */}
        <section className="grid gap-5 pt-16 lg:grid-cols-2">
          <Reveal className={`${PANEL} flex flex-col justify-center p-6 sm:p-10`}>
            <Label tone="academy" dark>Our story</Label>
            <h2 className="ac-display ac-heavy mt-3 text-4xl sm:text-5xl">Born in Beijing, built in Zimbabwe</h2>
            <div className="mt-5 grid gap-4 leading-relaxed text-white/85">
              <p>JADEL’s football-development work started in Beijing, China in 2017 and expanded into Zimbabwe in 2019. After COVID-19 disruptions, our Harare operations were re-established in 2022, and in 2025 we opened our Bulawayo branch.</p>
              <p>That China–Zimbabwe connection is at the heart of the Academy. Our players train at home and gain international experience through tours, tournaments and exchange.</p>
            </div>
            <Link href="/about" className="mt-7 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-ac-yellow">The JADEL story <ArrowRight className="h-4 w-4" aria-hidden /></Link>
          </Reveal>
          <Reveal delay={100} className="grid grid-cols-2 grid-rows-[1.4fr_1fr] gap-3">
            <div className="relative col-span-2 min-h-52 overflow-hidden rounded-2xl sm:min-h-72"><Image src={A + "beijing-tour-group.jpg"} alt="JADEL players on tour in Beijing" fill sizes="(min-width:1024px) 620px, 100vw" className="object-cover object-[50%_70%]" /></div>
            <div className="relative min-h-40 overflow-hidden rounded-2xl sm:min-h-52"><Image src={A + "girl-dribbling-training.jpg"} alt="Girl dribbling in training" fill sizes="(min-width:1024px) 310px, 50vw" className="object-cover" /></div>
            <div className="relative min-h-40 overflow-hidden rounded-2xl sm:min-h-52"><Image src={A + "player-celebrating.jpg"} alt="Smiling academy player" fill sizes="(min-width:1024px) 310px, 50vw" className="object-cover object-[50%_25%]" /></div>
          </Reveal>
        </section>

        <section className="pt-16">
          <Head label="How we coach" title="Our philosophy" />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v, i) => (
              <Reveal as="li" key={v.t} delay={i * 80} className="relative isolate flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-2xl p-5 sm:aspect-[3/4]">
                <Image src={A + v.img} alt={v.alt} fill sizes="(min-width:1024px) 300px, (min-width:640px) 50vw, 100vw" className="-z-10 object-cover" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#050a18] via-[#050a18]/60 to-transparent" />
                <h3 className="ac-display ac-heavy text-3xl">{v.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/85">{v.d}</p>
              </Reveal>
            ))}
          </ul>
        </section>

        <section className="pt-16">
          <Head label="Age groups and pathways" title="Programmes" href="/academy/programmes" link="View all" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PROGRAMMES.slice(0, 6).map((p, i) => <Reveal key={p.slug} delay={(i % 3) * 80} className="grid"><ProgrammeCard p={p} /></Reveal>)}
          </div>
        </section>

        <section className="grid gap-5 pt-16 md:grid-cols-2">
          {[
            { href: "/academy/achievements", label: "Achievements", title: "Two 100 Cup titles in Beijing", link: "See trophies", img: "stadium-team-medals.jpg", alt: "JADEL team with their medals" },
            { href: "/academy/2034-world-cup-project", label: "Our vision", title: "The 2034 World Cup Project", link: "Learn more", img: "world-cup-project-stand.jpg", alt: "The 2034 World Cup Project stand at a community event" },
          ].map((d) => (
            <Link key={d.href} href={d.href} className="group relative isolate flex min-h-72 flex-col justify-end overflow-hidden rounded-2xl p-6 sm:min-h-96 sm:p-8">
              <Image src={A + d.img} alt={d.alt} fill sizes="(min-width:768px) 620px, 100vw" className="-z-10 object-cover" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#050a18] via-[#050a18]/55 to-transparent" />
              <Label tone="academy" dark>{d.label}</Label>
              <h3 className="ac-display ac-heavy mt-3 text-4xl sm:text-5xl">{d.title}</h3>
              <span className="mt-4 inline-flex items-center gap-1.5 font-semibold text-ac-yellow">{d.link} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden /></span>
            </Link>
          ))}
        </section>
      </div>
    </div>
  );
}
