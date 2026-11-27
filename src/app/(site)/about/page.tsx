import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { JadelHero } from "@/components/heroes";
import { AcademyLogo, ShowroomLogo } from "@/components/Logos";
import { OWNER, TIMELINE } from "@/lib/content";

export const metadata: Metadata = {
  title: "About JADEL — From Beijing to Zimbabwe",
  description: "The story of JADEL: youth football development that began in Beijing in 2017, expanded to Zimbabwe, and grew into JADEL Football Academy and JADEL Showroom.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <JadelHero eyebrow="About JADEL" title="From Beijing to Zimbabwe"
        text="JADEL works in two complementary areas: developing young footballers through JADEL Football Academy, and equipping players and teams through JADEL Showroom." />

      <section className="container-x grid gap-12 py-20 lg:grid-cols-[1fr_1.3fr] lg:items-center">
        <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-lg bg-ac-navy">
          <div className="ac-stripe absolute inset-0" />
          <div className="relative text-center text-white">
            <span className="ac-display block text-8xl text-ac-yellow">WM</span>
            <span className="mt-2 block text-sm text-white/70">Walter Musanhu</span>
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold text-muted">The person behind JADEL</p>
          <h2 className="mt-2 text-4xl font-extrabold tracking-[-0.035em] sm:text-5xl">{OWNER.publicName}</h2>
          <div className="mt-6 grid gap-4 text-lg text-ink/80">
            <p>Walter Musanhu, known publicly as Walter “Ringers” Musanhu, is the owner of JADEL. His vision is to develop young football talent through structured grassroots football and international opportunities.</p>
            <p>Drawing on his own background in football and his experience in youth development, Walter built JADEL around a simple belief: that with good coaching, discipline and exposure to competitive football, young players can grow into better footballers and confident, responsible people.</p>
            <p>In 2024, Walter was named Coach of the Tournament at the Beijing 100 Cup, where JADEL’s Under-11 team won the title.</p>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-white py-20">
        <div className="container-x">
          <h2 className="text-4xl font-extrabold tracking-[-0.035em]">Our journey</h2>
          <ol className="relative mt-12 grid gap-10 before:absolute before:bottom-0 before:left-[7px] before:top-0 before:w-px before:bg-line md:grid-cols-4 md:gap-6 md:before:hidden">
            {TIMELINE.map((t) => (
              <li key={t.year} className="relative pl-8 md:pl-0">
                <span aria-hidden className="absolute left-0 top-2 h-[15px] w-[15px] rounded-full border-4 border-white bg-ink ring-1 ring-line md:static md:mb-4 md:block" />
                <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-sr-navy">
                  {t.image ? <Image src={t.image} alt={t.title} fill sizes="(min-width:768px) 25vw, 100vw" className="object-cover" />
                    : <div className="grid h-full place-items-center"><ShowroomLogo light /></div>}
                </div>
                <p className="mt-4 text-3xl font-extrabold tracking-tight">{t.year}</p>
                <h3 className="mt-1 font-semibold">{t.title}</h3>
                <p className="mt-1 text-sm text-muted">{t.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-x grid gap-5 py-20 md:grid-cols-2">
        <Link href="/academy" className="rounded-lg bg-ac-navy p-8 text-white">
          <AcademyLogo light />
          <p className="mt-5 text-white/80">Grassroots football development, age-group coaching, girls’ and boys’ football, international tours and the 2034 World Cup Project.</p>
          <span className="ac-display mt-6 inline-block text-lg text-ac-yellow">Explore Football Academy →</span>
        </Link>
        <Link href="/showroom" className="rounded-lg bg-white p-8 ring-1 ring-line">
          <ShowroomLogo />
          <p className="mt-5 text-ink/75">Football kits, sportswear, footwear, training equipment, accessories and custom team uniforms for individuals and organisations.</p>
          <span className="sr-display mt-6 inline-block text-sr-red">Visit JADEL Showroom →</span>
        </Link>
      </section>
    </>
  );
}
