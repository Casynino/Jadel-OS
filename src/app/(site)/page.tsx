import { TypeWords } from "@/components/TypeWords";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Rail } from "@/components/home/Rail";
import { CountUp, Reveal, RevealWords, ScrollProgress, Tilt } from "@/components/motion";
import { DealsRail } from "@/components/shop/DealsRail";
import { railItems } from "@/lib/rail";
import { PROGRAMMES } from "@/lib/content";
import { getAchievements } from "@/lib/queries";

export const revalidate = 300;

const TITLE = "ac-display ac-heavy text-[2rem] leading-[0.95] sm:text-6xl";
const MORE = "inline-flex items-center gap-1.5 text-sm font-semibold text-white/85 hover:text-white";

const JOURNEY = [
  { year: "2017", place: "Beijing", line: "Where it started", img: "/images/academy/beijing-tour-group.jpg" },
  { year: "2019", place: "Zimbabwe", line: "The academy comes home", img: "/images/academy/squad-photo-harare.jpg" },
  { year: "2022", place: "Harare", line: "Back on the pitch", img: "/images/academy/training-drills.jpg" },
  { year: "2025", place: "Bulawayo", line: "A new branch, and the shop opens", img: "/images/shop/storefront.jpg" },
];


export default async function HomePage() {
  const [achievements, picks] = await Promise.all([getAchievements(), railItems()]);
  const cups = achievements.filter((a) => a.competition);
  const ages = PROGRAMMES.filter((p) => p.group === "age");

  return (
    <>
      {/* ---- Hero: words only, on the stadium. The ball and the pitch are the picture. ---- */}
      <section className="relative -mt-16 flex min-h-[100svh] flex-col text-white">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/55 via-black/15 to-transparent" />
        <div className="container-x relative flex flex-1 flex-col justify-center pb-28 pt-28 max-sm:justify-start max-sm:pt-32">
          {/* Where we are from sits over the words, like a dateline; one clear sentence sits under them. */}
          <p className="rise flex flex-wrap items-center gap-x-3 gap-y-1">
            <span aria-hidden className="h-0.5 w-6 shrink-0 bg-ac-yellow" />
            <span className="poster flex items-center gap-2 text-[1.35rem] sm:text-[1.9rem]">Beijing <ArrowRight aria-hidden className="size-[0.8em] text-ac-yellow" strokeWidth={3.2} /> Zimbabwe</span>
            <span className="text-sm font-medium text-white/70">Since 2017</span>
          </p>
          <TypeWords className="poster rise rise-1 mt-5 text-[clamp(3.2rem,18.5vw,5.4rem)] leading-[0.9] sm:mt-6 sm:text-[6.5rem] xl:text-[9rem]"
            phrases={[["Small feet.", "Big dreams."], ["From Beijing", "to Zimbabwe."], ["Take", "your shot."]]} />
          <p className="rise rise-3 mt-6 max-w-[26rem] text-lg leading-relaxed text-white/85 sm:text-xl">
            Zimbabwe’s young footballers, coached to take on the world.
          </p>
        </div>
        <p aria-hidden className="rise rise-4 absolute inset-x-0 bottom-24 flex flex-col items-center gap-1 text-xs font-semibold uppercase tracking-[0.22em] text-white/70 md:bottom-8">
          Scroll to dribble <ChevronDown className="nudge h-4 w-4" />
        </p>
      </section>

      {/* ---- Two doors, straight under the scene ---- */}
      <section className="container-x grid gap-3 pt-8 md:grid-cols-2 md:gap-4 md:pt-14">
        {[
          { href: "/academy", img: "/images/academy/squad-photo-harare.jpg", alt: "JADEL Football Academy squad with coaches", kicker: "Train", title: "Football Academy", tone: "text-ac-yellow" },
          { href: "/shop", img: "/images/stock/col-football.jpg", alt: "Footballer in kit jumping for the ball", kicker: "Shop", title: "JADEL FA Sports", tone: "text-[#ff8a8f]" },
        ].map((d, i) => (
          <Reveal key={d.href} delay={i * 90}>
            <Tilt>
              <Link href={d.href} className="group relative isolate flex aspect-[2/1] flex-col justify-end overflow-hidden rounded-[22px] p-4 text-white ring-1 ring-white/10 sm:aspect-[16/10] sm:p-8">
                <Image src={d.img} alt={d.alt} fill sizes="(min-width:768px) 50vw, 100vw" className="-z-10 object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
                <p className={`text-sm font-semibold ${d.tone}`}>{d.kicker}</p>
                <p className="poster mt-1 flex items-end justify-between gap-4 text-[1.9rem] sm:text-6xl">{d.title}<ArrowRight aria-hidden className="mb-1 size-7 shrink-0 transition-transform group-hover:translate-x-1" /></p>
              </Link>
            </Tilt>
          </Reveal>
        ))}
      </section>

      {/* ---- What the academy has done, counted ---- */}
      <section className="container-x pt-12 md:pt-28">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[22px] bg-white/10 ring-1 ring-white/10 lg:grid-cols-4">
          {[
            { n: 2, label: "Beijing 100 Cup titles" },
            { n: 3, label: "Branches on two continents" },
            { n: 6, label: "Age groups, kindergarten to U15" },
            { n: 21, label: "Goals by our 2024 top scorer" },
          ].map((s, i) => (
            <Reveal key={s.label} delay={i * 70} className="bg-[#0b1220]/75 p-4 backdrop-blur-md sm:p-8">
              <dd className="poster text-[2.6rem] text-ac-yellow sm:text-7xl"><CountUp to={s.n} /></dd>
              <dt className="mt-1 text-xs text-white/75 sm:mt-2 sm:text-sm">{s.label}</dt>
            </Reveal>
          ))}
        </dl>
      </section>

      {/* ---- The journey: one line, and a ball that rides it as the page is scrolled ---- */}
      <section className="container-x pt-12 md:pt-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <RevealWords text="From Beijing to Zimbabwe." className={TITLE} accentFrom={2} />
          <Link href="/about" className={MORE}>Our story <ArrowRight className="size-4" /></Link>
        </div>
        <ScrollProgress className="journey relative mt-5 md:mt-14">
          <div aria-hidden className="absolute bottom-0 left-[9px] top-0 w-0.5 bg-white/15 max-md:hidden md:bottom-auto md:left-0 md:right-0 md:top-[9px] md:h-0.5 md:w-auto">
            <div className="journey-fill absolute inset-0 bg-ac-yellow" />
            <span className="journey-ball absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white ring-4 ring-ac-yellow/50 md:top-1/2" />
          </div>
          {/* on a phone the years swipe sideways; on a wide screen they stand on the line */}
          <ol className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 [scrollbar-width:none] md:grid md:grid-cols-4 md:gap-5 md:overflow-visible md:pt-10">
            {JOURNEY.map((j, i) => (
              <Reveal as="li" key={j.year} delay={i * 90} className="w-[64%] shrink-0 snap-start md:w-auto">
                <Tilt className="overflow-hidden rounded-2xl bg-[#0b1220]/75 ring-1 ring-white/10 backdrop-blur-md">
                  <div className="relative aspect-[16/10]"><Image src={j.img} alt="" fill sizes="(min-width:768px) 25vw, 90vw" className="object-cover" /></div>
                  <div className="p-4 sm:p-5">
                    <p className="poster text-3xl text-ac-yellow sm:text-4xl">{j.year}</p>
                    <p className="mt-1 text-lg font-semibold">{j.place}</p>
                    <p className="text-sm text-white/70">{j.line}</p>
                  </div>
                </Tilt>
              </Reveal>
            ))}
          </ol>
        </ScrollProgress>
      </section>

      {/* ---- Programmes ---- */}
      <section className="container-x pt-12 md:pt-28">
        <div className="mb-5 flex flex-wrap sm:mb-8 items-end justify-between gap-4 md:pr-28">
          <RevealWords text="A pathway for every player." className={TITLE} />
          <Link href="/academy/programmes" className={MORE}>All programmes <ArrowRight className="size-4" /></Link>
        </div>
        <Rail label="Age groups" dark>
          {ages.map((p) => (
            <Link key={p.slug} href={`/academy/programmes/${p.slug}`} role="listitem" className="group relative isolate flex aspect-[3/4] w-[42%] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-2xl p-3.5 sm:p-5 text-white ring-1 ring-white/10 sm:w-[36%] lg:w-[23.6%]">
              <Image src={p.image} alt={p.imageAlt} fill sizes="(min-width:1024px) 24vw, 62vw" className="-z-10 object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
              <p className="poster text-3xl sm:text-5xl">{p.slug === "kindergarten" ? "Kinder" : p.slug.replace("under-", "U")}</p>
              <p className="mt-1 text-sm text-white/80">{p.name}</p>
            </Link>
          ))}
        </Rail>
      </section>

      {/* ---- Trophy cabinet ---- */}
      {cups.length > 0 && (
        <section className="container-x pt-12 md:pt-28">
          <div className="mb-5 flex flex-wrap sm:mb-8 items-end justify-between gap-4">
            <RevealWords text="Champions in Beijing." className={TITLE} accentFrom={2} />
            <Link href="/academy/achievements" className={MORE}>All trophies <ArrowRight className="size-4" /></Link>
          </div>
          <div className="grid gap-3 md:grid-cols-2 md:gap-4">
            {cups.slice(0, 2).map((a, i) => (
              <Reveal key={a.id} delay={i * 90}>
                <Tilt className="flex h-full items-center gap-4 rounded-[22px] bg-[#0b1220]/75 p-4 sm:gap-6 ring-1 ring-white/10 backdrop-blur-md sm:p-8">
                  <p className="poster text-5xl text-ac-yellow sm:text-8xl">{String(a.year).slice(2)}<span className="sr-only"> ({a.year})</span></p>
                  <div>
                    <p className="text-sm font-semibold text-ac-yellow">{a.competition} {a.year} · {a.ageGroup}</p>
                    <p className="mt-1 text-[15px] font-semibold leading-snug sm:text-xl">{a.highlights[0]}</p>
                    {a.highlights[1] && <p className="mt-1 text-sm text-white/70 max-sm:hidden">{a.highlights[1]}</p>}
                  </div>
                </Tilt>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* ---- Shop ---- */}
      {picks.length > 0 && (
        <section className="container-x pt-12 md:pt-28">
          <div className="mb-5 flex flex-wrap sm:mb-8 items-end justify-between gap-4">
            <RevealWords text="Deals on the rail." className={TITLE} accentFrom={3} />
            <Link href="/shop" className={MORE}>Visit the shop <ArrowRight className="size-4" /></Link>
          </div>
          <DealsRail items={picks} />
        </section>
      )}

      {/* ---- 2034 ---- */}
      <section className="container-x pt-12 md:pt-28">
        <Reveal>
          <Link href="/academy/2034-world-cup-project" className="group relative isolate block overflow-hidden rounded-[22px] p-5 text-white ring-1 ring-white/10 sm:p-14">
            <Image src="/images/academy/international-match-lineup.jpg" alt="JADEL players lined up before an international match" fill sizes="(min-width:1280px) 1240px, 100vw" className="-z-10 object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#06122e] via-[#06122e]/80 to-[#06122e]/20" />
            <p className="poster text-[4.5rem] leading-[0.8] text-ac-yellow sm:text-[11rem]">2034</p>
            <p className="poster mt-2 text-2xl sm:mt-3 sm:text-6xl">World Cup Project</p>
            <p className="mt-4 max-w-md text-white/85">Finding and developing young Zimbabwean talent today, for the national teams of tomorrow.</p>
            <span className="mt-6 inline-flex items-center gap-2 font-semibold">Read the vision <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></span>
          </Link>
        </Reveal>
      </section>

      {/* ---- The last yard: the page ends where the pitch does, and the ball goes in ---- */}
      <section className="container-x flex min-h-[85svh] flex-col items-center justify-end pb-16 pt-24 text-center text-white">
        <RevealWords text="Take your shot." className="poster text-[min(4.4rem,16vw)] sm:text-[6rem]" accentFrom={2} />
        <Reveal delay={150} className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/academy/register" className="btn btn-academy">Register a player <ArrowRight className="size-4" /></Link>
          <Link href="/shop" className="btn btn-ghost-light">Shop the gear</Link>
        </Reveal>
      </section>
    </>
  );
}
