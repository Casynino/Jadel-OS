import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Label } from "@/components/Label";
import { AcademyLogo, ShowroomLogo } from "@/components/Logos";
import { Reveal } from "@/components/motion";
import { OWNER, TIMELINE } from "@/lib/content";

export const metadata: Metadata = {
  title: "About JADEL — From Beijing to Zimbabwe",
  description: "The story of JADEL: youth football development that began in Beijing in 2017, expanded to Zimbabwe, and grew into JADEL Football Academy and JADEL FA Sports.",
  alternates: { canonical: "/about" },
};

const A = "/images/academy/";
const PANEL = "overflow-hidden rounded-2xl bg-[#0b1220]/90 ring-1 ring-white/10";
const FACTS = [
  ["2017", "Started in Beijing"],
  ["3", "Branches: Beijing, Harare, Bulawayo"],
  ["2", "Beijing 100 Cup titles, 2024 and 2026"],
  ["2034", "World Cup Project, our long-term ambition"],
] as const;

function Photo({ file, alt, className = "", priority }: { file: string; alt: string; className?: string; priority?: boolean }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-[#0b1220] ${className}`}>
      <Image src={A + file} alt={alt} fill priority={priority} sizes="(min-width:1024px) 640px, 100vw" className="object-cover" />
    </div>
  );
}

export default function AboutPage() {
  return (
    <div data-page="about" className="container-x pb-20 text-white">
      {/* Opening: the story beside three photos */}
      <section className="grid gap-8 pt-8 sm:pt-12 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-12">
        <div>
          <Label dark>About JADEL</Label>
          <h1 className="ac-display ac-heavy mt-3 text-[3.25rem] leading-[0.92] sm:text-7xl">From Beijing to Zimbabwe</h1>
          <p className="mt-5 max-w-xl text-base text-white/85 sm:text-lg">JADEL works in two complementary areas: developing young footballers through JADEL Football Academy, and equipping players and teams through JADEL FA Sports.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/academy" className="btn btn-academy">The Academy</Link>
            <Link href="/shop" className="btn btn-ghost">The shop</Link>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Photo priority file="stadium-team-medals.jpg" alt="JADEL players with medals at a stadium tournament" className="col-span-2 aspect-[16/9]" />
          <Photo priority file="training-running.jpg" alt="Young players training with a coach" className="aspect-[4/3]" />
          <Photo priority file="beijing-team-red-kits.jpg" alt="JADEL team photo in Beijing" className="aspect-[4/3]" />
        </div>
      </section>

      {/* Facts */}
      <dl className={`${PANEL} mt-10 grid grid-cols-2 gap-px !bg-white/10 lg:grid-cols-4`}>
        {FACTS.map(([n, text]) => (
          <div key={text} className="flex flex-col bg-[#0b1220] p-5 sm:p-6">
            <dt className="order-2 mt-2 text-sm leading-snug text-white/65">{text}</dt>
            <dd className="ac-display ac-heavy text-5xl leading-none tabular-nums text-ac-yellow">{n}</dd>
          </div>
        ))}
      </dl>

      {/* The owner */}
      <Reveal as="section" className={`${PANEL} mt-16 grid lg:grid-cols-[1fr_1.35fr]`}>
        <div className="relative min-h-72 sm:min-h-96">
          <Image src={A + "girls-and-boys-group.jpg"} alt="Boys and girls of the academy together" fill sizes="(min-width:1024px) 540px, 100vw" className="object-cover object-[50%_70%]" />
        </div>
        <div className="p-6 sm:p-10 lg:p-12">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Label dark>The person behind JADEL</Label>
              <h2 className="ac-display mt-3 text-4xl sm:text-5xl">{OWNER.publicName}</h2>
            </div>
            <Image src="/images/brand/jfa-crest.png" alt="JADEL Football Academy crest" width={64} height={71} className="hidden shrink-0 sm:block" />
          </div>
          <div className="mt-6 grid gap-4 text-base leading-relaxed text-white/85">
            <p>Walter Musanhu, known publicly as Walter “Ringers” Musanhu, is the owner of JADEL. His vision is to develop young football talent through structured grassroots football and international opportunities.</p>
            <p>Drawing on his own background in football and his experience in youth development, Walter built JADEL around a simple belief: that with good coaching, discipline and exposure to competitive football, young players can grow into better footballers and confident, responsible people.</p>
            <p>In 2024, Walter was named Coach of the Tournament at the Beijing 100 Cup, where JADEL’s Under-11 team won the title.</p>
          </div>
        </div>
      </Reveal>

      {/* Journey */}
      <section className="pt-16">
        <Label dark>Since 2017</Label>
        <h2 className="ac-display ac-heavy mt-3 text-4xl sm:text-5xl">Our journey</h2>
        <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TIMELINE.map((t, i) => (
            <Reveal as="li" key={t.year} delay={i * 80} className={`${PANEL} flex flex-col`}>
              <div className="relative aspect-[4/3] bg-sr-navy">
                <Image src={t.image ?? "/images/shop/storefront.jpg"} alt={t.image ? t.title : "The JADEL FA Sports shop in Harare"} fill sizes="(min-width:1024px) 300px, (min-width:640px) 50vw, 100vw" className={`object-cover ${t.image ? "" : "object-[50%_72%]"}`} />
                <span className="ac-display ac-heavy absolute bottom-3 left-3 rounded-lg bg-ac-yellow px-3 py-1.5 text-2xl leading-none tabular-nums text-ac-deep">{t.year}</span>
              </div>
              <div className="p-5">
                <h3 className="text-lg font-semibold leading-snug">{t.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{t.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* Two brands */}
      <section className="grid gap-5 pt-16 md:grid-cols-2">
        {[
          { href: "/academy", logo: <AcademyLogo light />, image: A + "training-drills.jpg", alt: "Players running a training drill", text: "Grassroots football development, age-group coaching, girls’ and boys’ football, international tours and the 2034 World Cup Project.", link: "Explore Football Academy", cls: "text-ac-yellow" },
          { href: "/shop", logo: <ShowroomLogo light />, image: "/images/stock/col-football.jpg", alt: "Footballer in a blue and white kit jumping for the ball", text: "Football kits, sportswear, footwear, training equipment, accessories and custom team uniforms for individuals and organisations.", link: "Visit JADEL FA Sports", cls: "text-[#ff8a8f]" },
        ].map((b) => (
          <Link key={b.href} href={b.href} className={`${PANEL} group flex flex-col`}>
            <div className="relative aspect-[16/8]">
              <Image src={b.image} alt={b.alt} fill sizes="(min-width:768px) 620px, 100vw" className="object-cover" />
            </div>
            <div className="flex flex-1 flex-col p-6 sm:p-8">
              {b.logo}
              <p className="mt-4 flex-1 text-white/80">{b.text}</p>
              <span className={`mt-6 inline-flex items-center gap-1.5 font-semibold ${b.cls}`}>{b.link} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden /></span>
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}
