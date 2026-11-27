import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Globe2, MapPin } from "lucide-react";
import { AcademyLogo, ShowroomLogo } from "@/components/Logos";
import { AchievementCard, BranchCard, EmptyState, NewsCard, ProgrammeCard } from "@/components/cards";
import { CategoryGrid } from "@/components/showroom";
import { PROGRAMMES, TIMELINE } from "@/lib/content";
import { getAchievements, getBranches, getCategoryCounts, getCategoryCovers, getNews } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { WhatsAppButton } from "@/components/WhatsAppButton";

export const revalidate = 300;

export default async function HomePage() {
  const [achievements, branches, news, covers, counts, s] = await Promise.all([
    getAchievements(3), getBranches(), getNews({ take: 3 }), getCategoryCovers(), getCategoryCounts(), getSettings(),
  ]);
  const ages = PROGRAMMES.filter((p) => p.group === "age");
  const pathways = PROGRAMMES.filter((p) => p.group === "pathway");

  return (
    <>
      {/* 1 — Split hero: two identities, one JADEL */}
      <section aria-label="JADEL Football Academy and JADEL Showroom" className="grid lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[1.15fr_1fr]">
        <div data-brand="academy" className="relative isolate flex min-h-[560px] flex-col justify-end overflow-hidden bg-ac-deep text-white">
          <Image src="/images/academy/squad-photo-harare.jpg" alt="JADEL Football Academy players and coaches at a tournament in Zimbabwe" fill priority sizes="(min-width:1024px) 55vw, 100vw" className="-z-10 object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ac-deep via-ac-deep/75 to-ac-deep/25" />
          <div className="px-5 pb-10 pt-24 sm:px-10 lg:px-14 lg:pb-16">
            <AcademyLogo light size={52} />
            <h1 className="ac-display mt-6 max-w-xl text-5xl sm:text-6xl xl:text-7xl">
              Developing young footballers <span className="text-ac-yellow">from Beijing to Zimbabwe</span>
            </h1>
            <p className="mt-5 max-w-lg text-base text-white/85 sm:text-lg">
              Grassroots coaching for boys and girls, international tours and a long-term vision: the 2034 World Cup Project.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/academy" className="ac-display inline-flex min-h-12 items-center gap-2 rounded-md bg-ac-yellow px-6 text-lg text-ac-deep hover:bg-[#ffd23f]">
                Explore Football Academy <ArrowRight className="h-5 w-5" aria-hidden />
              </Link>
              <Link href="/academy/register" className="inline-flex min-h-12 items-center rounded-md px-5 text-sm font-semibold text-white ring-1 ring-white/40 hover:bg-white/10">
                Register a player
              </Link>
            </div>
          </div>
        </div>

        <div data-brand="showroom" className="relative flex min-h-[520px] flex-col justify-between overflow-hidden bg-white text-sr-navy">
          <div aria-hidden className="absolute inset-x-0 top-0 flex h-2"><span className="flex-1 bg-sr-red" /><span className="flex-1 bg-sr-blue" /><span className="flex-1 bg-sr-navy" /></div>
          <div className="px-5 pt-14 sm:px-10 lg:px-14 lg:pt-20">
            <ShowroomLogo />
            <h2 className="sr-display mt-6 max-w-md text-4xl sm:text-5xl">Kits, boots and teamwear for players and whole teams.</h2>
            <p className="mt-5 max-w-md text-base text-sr-navy/75">
              Football kits, sportswear, footwear, training equipment and custom team uniforms — for individuals, clubs, schools and organisations.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/showroom" className="sr-display inline-flex min-h-12 items-center gap-2 rounded-md bg-sr-red px-6 text-base text-white hover:bg-sr-red-dark">
                Visit JADEL Showroom <ArrowRight className="h-5 w-5" aria-hidden />
              </Link>
              <Link href="/showroom/custom-team-kits" className="inline-flex min-h-12 items-center rounded-md px-5 text-sm font-semibold text-sr-navy ring-1 ring-sr-navy/25 hover:bg-sr-mist">
                Custom team kits
              </Link>
            </div>
          </div>
          <ul className="mt-10 grid grid-cols-2 border-t border-line text-sm sm:grid-cols-4">
            {["Team kits", "Boots", "Training wear", "Custom printing"].map((t, i) => (
              <li key={t} className="border-line px-5 py-4 font-medium sm:border-r sm:last:border-r-0 [&:nth-child(odd)]:border-r">
                <span className="block text-xs text-sr-red">{String(i + 1).padStart(2, "0")}</span>{t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 2 — About JADEL */}
      <section className="container-x py-20 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-muted"><Globe2 className="h-4 w-4" aria-hidden /> China · Zimbabwe</p>
            <h2 className="mt-3 text-4xl font-extrabold tracking-[-0.035em] sm:text-5xl">One JADEL. Two ways to be part of the game.</h2>
            <p className="mt-5 text-lg text-ink/75">
              JADEL began with youth football development in Beijing and grew into Zimbabwe. Today the JADEL Football Academy develops young players, and JADEL Showroom equips players and teams.
            </p>
            <Link href="/about" className="mt-6 inline-flex items-center gap-1.5 font-semibold underline-offset-4 hover:underline">Our story <ArrowRight className="h-4 w-4" aria-hidden /></Link>
          </div>
          <ol className="grid gap-px overflow-hidden rounded-lg bg-line sm:grid-cols-2">
            {TIMELINE.map((t) => (
              <li key={t.year} className="bg-white p-6">
                <span className="text-3xl font-extrabold tracking-tight">{t.year}</span>
                <p className="mt-2 font-semibold">{t.title}</p>
                <p className="mt-1 text-sm text-muted">{t.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 3 — Explore the Academy */}
      <section data-brand="academy" className="bg-ac-navy py-20 text-white lg:py-24">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="ac-display text-lg text-ac-yellow">JADEL Football Academy</p>
              <h2 className="ac-display mt-2 max-w-2xl text-5xl sm:text-6xl">Better footballers. Confident young people.</h2>
            </div>
            <Link href="/academy/programmes" className="inline-flex items-center gap-1.5 font-semibold text-ac-yellow hover:underline">All programmes <ArrowRight className="h-4 w-4" aria-hidden /></Link>
          </div>
          <ul className="mt-10 flex flex-wrap gap-2">
            {ages.map((a) => (
              <li key={a.slug}><Link href={`/academy/programmes/${a.slug}`} className="ac-display inline-flex rounded-md bg-white/10 px-4 py-2 text-xl hover:bg-ac-yellow hover:text-ac-deep">{a.name.replace(" Football", "")}</Link></li>
            ))}
          </ul>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {pathways.map((p) => <ProgrammeCard key={p.slug} p={p} />)}
          </div>
          <Link href="/academy/2034-world-cup-project" className="group relative mt-5 flex flex-col overflow-hidden rounded-lg bg-ac-yellow text-ac-deep sm:flex-row">
            <div className="relative aspect-[16/9] sm:aspect-auto sm:w-2/5">
              <Image src="/images/academy/world-cup-project-stand.jpg" alt="JADEL FA 2034 World Cup Project stand at a community event" fill sizes="(min-width:640px) 40vw, 100vw" className="object-cover" />
            </div>
            <div className="flex-1 p-6 sm:p-8">
              <p className="ac-display text-lg">Our long-term vision</p>
              <h3 className="ac-display mt-1 text-4xl sm:text-5xl">The 2034 World Cup Project</h3>
              <p className="mt-3 max-w-xl text-ac-deep/80">Identifying and developing young talent today, so more Zimbabwean players are ready to compete at the highest level tomorrow.</p>
              <span className="mt-5 inline-flex items-center gap-1.5 font-semibold">Join the journey <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden /></span>
            </div>
          </Link>
        </div>
      </section>

      {/* 4 — Achievements */}
      <section data-brand="academy" className="bg-ac-deep py-20 text-white lg:py-24">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <h2 className="ac-display text-5xl sm:text-6xl">Trophies & milestones</h2>
            <Link href="/academy/achievements" className="inline-flex items-center gap-1.5 font-semibold text-ac-yellow hover:underline">All achievements <ArrowRight className="h-4 w-4" aria-hidden /></Link>
          </div>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {achievements.map((a) => <AchievementCard key={a.id} a={a} dark />)}
          </div>
        </div>
      </section>

      {/* 5 — Explore the Showroom */}
      <section data-brand="showroom" className="bg-white py-20 lg:py-24">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <ShowroomLogo />
              <h2 className="sr-display mt-4 max-w-2xl text-4xl text-sr-navy sm:text-5xl">Shop by category</h2>
            </div>
            <Link href="/showroom/catalogue" className="inline-flex items-center gap-1.5 font-semibold text-sr-red hover:underline">Full catalogue <ArrowRight className="h-4 w-4" aria-hidden /></Link>
          </div>
          <div className="mt-10"><CategoryGrid covers={covers} counts={counts} /></div>
          <div className="mt-5 flex flex-col items-start justify-between gap-6 rounded-md bg-sr-navy p-8 text-white md:flex-row md:items-center">
            <div>
              <p className="text-sm font-semibold text-[#ff8a8f]">For clubs, schools & organisations</p>
              <h3 className="sr-display mt-1 text-3xl">Custom team kits, names, numbers and printing</h3>
            </div>
            <Link href="/showroom/custom-team-kits#request" className="sr-display inline-flex min-h-12 shrink-0 items-center rounded-md bg-sr-red px-6 text-base hover:bg-sr-red-dark">Request a custom team kit</Link>
          </div>
        </div>
      </section>

      {/* 6 — Locations */}
      <section className="container-x py-20 lg:py-24">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-muted"><MapPin className="h-4 w-4" aria-hidden /> Where we are</p>
            <h2 className="mt-3 text-4xl font-extrabold tracking-[-0.035em] sm:text-5xl">Beijing · Harare · Bulawayo</h2>
          </div>
          <Link href="/locations" className="inline-flex items-center gap-1.5 font-semibold hover:underline">All locations <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">{branches.map((b) => <BranchCard key={b.id} b={b} />)}</div>
      </section>

      {/* 7 — News */}
      <section className="border-t border-line bg-white py-20 lg:py-24">
        <div className="container-x">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-4xl font-extrabold tracking-[-0.035em]">Latest news</h2>
            <Link href="/news" className="inline-flex items-center gap-1.5 font-semibold hover:underline">News & media <ArrowRight className="h-4 w-4" aria-hidden /></Link>
          </div>
          <div className="mt-10">
            {news.length ? (
              <div className="grid gap-5 md:grid-cols-3">{news.map((n) => <NewsCard key={n.id} n={n} />)}</div>
            ) : (
              <EmptyState title="News is on its way" text="Tournament reports, tours and Showroom announcements will appear here." />
            )}
          </div>
        </div>
      </section>

      {/* 8 — Contact */}
      <section className="container-x grid gap-5 py-20 md:grid-cols-2 lg:py-24">
        <div data-brand="academy" className="rounded-lg bg-ac-navy p-8 text-white">
          <AcademyLogo light />
          <h2 className="ac-display mt-6 text-4xl">Enrol or enquire</h2>
          <p className="mt-2 text-white/80">Parents and guardians — ask about programmes, age groups and branches.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/academy/register" className="ac-display inline-flex min-h-11 items-center rounded-md bg-ac-yellow px-5 text-lg text-ac-deep">Registration enquiry</Link>
            <WhatsAppButton number={s.academy_whatsapp} text="Hello JADEL Football Academy, I would like to enquire about registration." />
          </div>
        </div>
        <div data-brand="showroom" className="rounded-lg bg-sr-mist p-8 text-sr-navy ring-1 ring-sr-navy/10">
          <ShowroomLogo />
          <h2 className="sr-display mt-6 text-3xl">Order or get a quote</h2>
          <p className="mt-2 text-sr-navy/75">Products, team kits and bulk orders for clubs, schools and organisations.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/showroom/bulk-orders" className="sr-display inline-flex min-h-11 items-center rounded-md bg-sr-red px-5 text-base text-white">Bulk order enquiry</Link>
            <WhatsAppButton number={s.showroom_whatsapp} text="Hello JADEL Showroom, I would like to enquire about products." />
          </div>
        </div>
      </section>
    </>
  );
}
