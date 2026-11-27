import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { Rail } from "@/components/home/Rail";
import { StoryCard } from "@/components/home/StoryCard";
import { Label } from "@/components/Label";
import { CategoryTile, ProductCard } from "@/components/shop/ShopCards";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { CATEGORIES, PROGRAMMES, TIMELINE } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { getAchievements, getBranches, getCategoryCounts, getCategoryCovers, getNews, getProducts } from "@/lib/queries";
import { getSettings } from "@/lib/settings";

export const revalidate = 300;

function Head({ label, title, href, link, tone = "jadel", dark = false }: { label: string; title: string; href?: string; link?: string; tone?: "academy" | "shop" | "jadel"; dark?: boolean }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 md:pr-28">
      <div>
        <Label tone={tone} dark={dark}>{label}</Label>
        <h2 className={`ac-display mt-3 text-[2.5rem] sm:text-6xl ${dark ? "text-white" : "text-ink"}`}>{title}</h2>
      </div>
      {href && <Link href={href} className={`inline-flex items-center gap-1.5 text-sm font-semibold ${dark ? "text-white" : "text-ink"} hover:underline`}>{link} <ArrowRight className="h-4 w-4" aria-hidden /></Link>}
    </div>
  );
}

export default async function HomePage() {
  const [achievements, branches, news, products, covers, counts, s] = await Promise.all([
    getAchievements(), getBranches(), getNews({ take: 6 }), getProducts({ take: 8 }), getCategoryCovers(), getCategoryCounts(), getSettings(),
  ]);
  const ages = PROGRAMMES.filter((p) => p.group === "age");
  const latestTitle = achievements.find((a) => a.competition);

  return (
    <>
      {/* Hero — the floodlit pitch is the scene; the team photo stands on it */}
      <section className="relative -mt-16 overflow-hidden text-white">
        <div className="container-x grid min-h-[100svh] items-center gap-10 pb-16 pt-28 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          <div>
            <Label tone="academy" dark>JADEL Football Academy · Harare, Bulawayo, Beijing</Label>
            <h1 className="ac-display mt-5 text-[3.25rem] leading-[0.92] sm:text-7xl xl:text-[6.25rem]">Developing young footballers from Beijing to Zimbabwe</h1>
            <p className="mt-6 max-w-lg text-base text-white/80 sm:text-lg">Coaching, discipline and international exposure for boys and girls, from kindergarten to Under-15.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/academy" className="btn btn-academy">Explore the Academy <ArrowRight className="h-4 w-4" aria-hidden /></Link>
              <Link href="/shop" className="btn btn-ghost-light">Shop the gear</Link>
            </div>
          </div>
          <div className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[24px] shadow-[0_40px_120px_-30px_rgb(0_0_0/0.8)] ring-1 ring-white/15">
              <Image src="/images/academy/training-running.jpg" alt="JADEL Football Academy players sprinting through a training drill with their coach" fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            </div>
            {latestTitle && (
              <Link href="/academy/achievements" className="group mt-4 block rounded-2xl bg-ink/85 p-5 ring-1 ring-white/12 backdrop-blur-md sm:absolute sm:-bottom-8 sm:-left-8 sm:mt-0 sm:w-80">
                <p className="flex items-center justify-between text-sm text-white/60">Latest title <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden /></p>
                <p className="ac-display mt-2 text-3xl leading-none text-ac-yellow">{latestTitle.competition} {latestTitle.year}</p>
                <p className="mt-1 text-sm text-white/80">{latestTitle.ageGroup} champions · {latestTitle.location}</p>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Two doors */}
      <section className="container-x mt-8 grid gap-4 md:grid-cols-2">
        {[
          { href: "/academy", img: "/images/academy/squad-photo-harare.jpg", alt: "JADEL Football Academy squad with coaches", tone: "academy" as const, label: "Train with us", title: "JADEL Football Academy", text: "Programmes, trophies and registration" },
          { href: "/shop", img: "/images/academy/players-changing-room.jpg", alt: "Two players in the JADEL academy kit", tone: "shop" as const, label: "Shop with us", title: "JADEL FA Sports", text: "Kits, boots and balls, delivered in Harare" },
        ].map((d) => (
          <Link key={d.href} href={d.href} className="group relative isolate flex min-h-80 flex-col justify-end overflow-hidden rounded-[20px] bg-ink p-6 text-white sm:min-h-96 sm:p-8">
            <Image src={d.img} alt={d.alt} fill sizes="(min-width:768px) 50vw, 100vw" className="-z-10 object-cover" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/30 to-transparent transition-opacity group-hover:opacity-90" />
            <Label tone={d.tone} dark>{d.label}</Label>
            <h2 className="ac-display mt-3 text-[2.5rem] leading-none sm:text-5xl">{d.title}</h2>
            <span className="mt-3 inline-flex items-center gap-1.5 text-white/85">{d.text} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden /></span>
          </Link>
        ))}
      </section>

      {/* Latest */}
      <section className="container-x mt-24">
        <Head label="What’s happening" title={news.length ? "Latest news" : "Highlights"} href="/news" link="All news" />
        <Rail label="Latest stories">
          {news.map((n) => (
            <StoryCard key={n.id} href={`/news/${n.slug}`} image={n.coverUrl} alt={n.coverAlt ?? n.title} kicker={formatDate(n.publishedAt)} title={n.title}
              tone={n.brand === "SHOWROOM" ? "shop" : n.brand === "ACADEMY" ? "academy" : "jadel"} className="h-[25rem] w-[82%] sm:w-[46%] lg:w-[31.5%]" />
          ))}
          {achievements.map((a) => (
            <StoryCard key={a.id} href="/academy/achievements" image={a.imageUrl} big={String(a.year)} points={a.highlights} kicker={[a.ageGroup, a.location].filter(Boolean).join(" · ") || "Milestone"} title={a.title} className="h-[25rem] w-[82%] sm:w-[46%] lg:w-[31.5%]" />
          ))}
          <StoryCard href="/academy/programmes/international-tours" image="/images/academy/beijing-tour-group.jpg" kicker="International" title="Tours and exchange in Beijing" className="h-[25rem] w-[82%] sm:w-[46%] lg:w-[31.5%]" />
          <StoryCard href="/academy/programmes/girls-and-boys-football" image="/images/academy/girl-dribbling-training.jpg" kicker="For every child" title="Girls’ and boys’ football" className="h-[25rem] w-[82%] sm:w-[46%] lg:w-[31.5%]" />
        </Rail>
      </section>

      {/* Shop */}
      <section className="mt-24 py-4">
        <div className="container-x">
          <Head label="JADEL FA Sports" title={products.length ? "New in the shop" : "Shop by sport"} href="/shop" link="Go to the shop" tone="shop" />
          {products.length ? (
            <Rail label="Products">
              {products.map((p) => <div key={p.id} role="listitem" className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23.5%]"><ProductCard p={p} /></div>)}
            </Rail>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {CATEGORIES.filter((c) => ["JERSEYS_KITS", "EQUIPMENT_BALLS", "FOOTBALL_BOOTS", "BASKETBALL", "TENNIS", "TRACKSUITS_TRAINING", "SPORTS_SHOES", "ACADEMY_MERCH"].includes(c.key))
                .map((c) => <CategoryTile key={c.key} c={c} cover={covers.get(c.key)} count={counts.get(c.key)} />)}
            </div>
          )}
          <p className="mt-6 text-sm text-muted">Delivery in Harare · Free collection in store · Orders confirmed on WhatsApp</p>
        </div>
      </section>

      {/* Programmes */}
      <section className="py-20 text-white sm:py-24">
        <div className="container-x">
          <Head label="Academy programmes" title="A pathway for every player" href="/academy/programmes" link="All programmes" tone="academy" dark />
          <Rail label="Age groups" dark>
            {ages.map((p) => (
              <Link key={p.slug} href={`/academy/programmes/${p.slug}`} role="listitem" className="group relative isolate flex h-96 w-[70%] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-2xl bg-ac-navy p-5 sm:w-[40%] lg:w-[23.5%]">
                <Image src={p.image} alt={p.imageAlt} fill sizes="(min-width:1024px) 24vw, 70vw" className="-z-10 object-cover" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                <p className="text-sm font-medium text-ac-yellow">{p.ageGroup.split("(")[0].trim()}</p>
                <h3 className="ac-display mt-1 text-3xl leading-none">{p.name}</h3>
                <p className="mt-2 text-sm text-white/75">{p.short}</p>
              </Link>
            ))}
          </Rail>
          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl bg-white/10 ring-1 ring-white/10 md:grid-cols-3">
            {PROGRAMMES.filter((p) => p.group === "pathway").map((p) => (
              <Link key={p.slug} href={`/academy/programmes/${p.slug}`} className="group flex items-start justify-between gap-4 bg-ink/80 p-6 backdrop-blur-md transition-colors hover:bg-ink/60">
                <span><span className="block text-lg font-semibold">{p.name}</span><span className="mt-1 block text-sm text-white/65">{p.short}</span></span>
                <ArrowUpRight className="mt-1 h-[18px] w-[18px] shrink-0 text-white/50 transition-colors group-hover:text-white" aria-hidden />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 2034 */}
      <section className="container-x text-white">
        <div className="grid gap-10 rounded-[24px] bg-ac-navy/85 p-8 ring-1 ring-white/10 backdrop-blur-md sm:p-12 md:grid-cols-2 md:items-center">
          <div>
            <Label tone="academy" dark>Our long-term vision</Label>
            <h2 className="ac-display mt-4 text-[3rem] leading-[0.92] sm:text-7xl">The 2034 World Cup Project</h2>
            <p className="mt-5 max-w-md text-white/80">Identifying and developing young Zimbabwean talent today, with structured coaching and international experience.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/academy/2034-world-cup-project" className="btn btn-academy">Learn about the project</Link>
              <Link href="/contact" className="btn btn-ghost-light">Partner with us</Link>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[20px]">
            <Image src="/images/academy/international-match-lineup.jpg" alt="JADEL players lined up before an international match" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
          </div>
        </div>
      </section>

      {/* Story & places */}
      <section className="container-x py-24">
        <Head label="Our story" title="Built across two continents" href="/about" link="About JADEL" />
        <ol className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {TIMELINE.map((t) => (
            <li key={t.year} className="border-t border-white/30 pt-5">
              <p className="ac-display text-4xl tabular-nums">{t.year}</p>
              <p className="mt-2 font-semibold">{t.title}</p>
              <p className="mt-1 text-sm text-muted">{t.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-16 grid gap-px overflow-hidden rounded-2xl bg-ink/[0.08] md:grid-cols-3">
          {branches.map((b) => (
            <Link key={b.id} href="/locations" className="group flex items-center gap-4 bg-white p-6 transition-colors hover:bg-paper">
              <MapPin className="h-[18px] w-[18px] shrink-0 text-muted" aria-hidden />
              <span className="min-w-0 flex-1"><span className="block text-lg font-semibold">{b.city}</span><span className="text-sm text-muted">{b.country}</span></span>
              <ArrowRight className="h-4 w-4 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section className="container-x mb-24 grid gap-4 md:grid-cols-2">
        <div className="rounded-[20px] bg-ac-navy/85 p-8 text-white ring-1 ring-white/10 backdrop-blur-md sm:p-10">
          <Label tone="academy" dark>Parents and guardians</Label>
          <h2 className="ac-display mt-4 text-5xl">Join the Academy</h2>
          <p className="mt-2 text-white/75">Ask about programmes, age groups and branches.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/academy/register" className="btn btn-academy">Registration enquiry</Link>
            <WhatsAppButton number={s.academy_whatsapp} text="Hello JADEL Football Academy, I would like to enquire about registration." />
          </div>
        </div>
        <div className="rounded-[20px] bg-sr-navy/85 p-8 text-white ring-1 ring-white/10 backdrop-blur-md sm:p-10">
          <Label tone="shop" dark>Clubs, schools and organisations</Label>
          <h2 className="ac-display mt-4 text-5xl">Team and bulk orders</h2>
          <p className="mt-2 text-white/75">Custom kits, printing and large orders for whole teams.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/showroom/bulk-orders" className="btn btn-shop">Get a quote</Link>
            <WhatsAppButton number={s.showroom_whatsapp} text="Hello JADEL FA Sports, I would like a quote." />
          </div>
        </div>
      </section>
    </>
  );
}
