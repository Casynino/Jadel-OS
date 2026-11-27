import Image from "next/image";
import Link from "next/link";
import { Award, Bell, ChevronRight, ChevronsRight, Clock, Image as ImageIcon, Inbox, Newspaper, Package, PackageCheck, Receipt, RotateCcw, ShoppingBag, TrendingUp, Users, Wallet } from "lucide-react";
import { AreaChart, Bars, Donut, Split } from "@/components/admin/charts";
import { StageBar } from "@/components/admin/OrderTracker";
import { CARD, change, Empty, More, Panel, Section, Segments, Stat } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { categoryByKey } from "@/lib/content";
import { db } from "@/lib/db";
import { asRange, daily, getLedger, group, inRange, RANGES, totals } from "@/lib/finance";
import { formatPrice } from "@/lib/format";
import { bucket, BUCKET_COLOR, stateName } from "@/lib/order-flow";
import { orderRef, orderTotal } from "@/lib/orders";
import { getSettings } from "@/lib/settings";
import { dayKey, daysAgo, harareHour, monthKey, when } from "@/lib/time";
import { Flash } from "../ui";
import { STATUS_LABEL as ENQUIRY_STATUS, TYPE_LABEL } from "./enquiries/labels";

const PIPE = [["new", "New"], ["paid", "Payment approved"], ["packing", "Packaging & ready"], ["transit", "In transit"], ["done", "Completed"], ["issue", "Issues"]] as const;
const PRODUCTS = ["bball-shoes-red", "hoodie-white", "jersey-black-custom", "backpack-navy"];

function Hero({ name, text, waiting }: { name: string; text: string; waiting?: number }) {
  const h = harareHour();
  return (
    <section className="relative isolate flex min-h-[7.5rem] items-center overflow-hidden rounded-2xl bg-[#0b1530] px-5 py-6 ring-1 ring-white/[0.09] sm:px-8">
      {/* the crest's blue and red, as light behind the goods */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(34rem_14rem_at_74%_60%,rgb(30_79_216/0.55),transparent_70%),radial-gradient(18rem_12rem_at_96%_0%,rgb(213_43_50/0.42),transparent_70%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-16 -z-10 hidden items-center md:flex">
        {PRODUCTS.map((p, i) => (
          <span key={p} className="relative -ml-2 block" style={{ width: [78, 92, 118, 100][i], height: [84, 104, 124, 110][i], opacity: [0.4, 0.8, 1, 0.95][i], transform: `translateY(${[-14, -6, 6, 0][i]}px) rotate(${[-12, -5, 5, 9][i]}deg)` }}>
            <Image src={`/images/cutout/${p}.webp`} alt="" fill sizes="130px" className="object-contain drop-shadow-[0_14px_14px_rgb(0_0_0/0.55)]" />
          </span>
        ))}
      </div>
      <div className="min-w-0 pr-12">
        <h1 className="text-2xl font-light tracking-tight sm:text-[2rem]"><span className="text-white/75">{h < 12 ? "Good morning," : h < 17 ? "Good afternoon," : "Good evening,"}</span> <span className="font-semibold">{name}</span></h1>
        <p className="mt-1.5 text-sm text-white/65">{text}</p>
      </div>
      {waiting != null && (
        <Link href="/admin/orders?show=new" aria-label={`${waiting} new orders`} className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-black/25 ring-1 ring-white/15 hover:bg-black/40">
          <Bell className="h-[17px] w-[17px]" aria-hidden />{waiting > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-ac-yellow px-1 text-[10px] font-bold text-ac-deep">{waiting}</span>}
        </Link>
      )}
    </section>
  );
}

/** Everything that wants doing, on one bar: no stack of boxes. */
function Alerts({ items }: { items: { href: string; color: string; text: string }[] }) {
  if (!items.length) return null;
  return (
    <div className={`${CARD} mt-3 flex flex-col divide-y divide-white/[0.07] overflow-hidden md:flex-row md:divide-x md:divide-y-0`}>
      {items.map((a) => (
        <Link key={a.text} href={a.href} className="flex min-h-11 flex-1 items-center gap-2.5 px-4 py-2.5 text-[13px] leading-snug hover:bg-white/[0.05]">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: a.color }} /><span className="flex-1">{a.text}</span><ChevronRight className="h-3.5 w-3.5 shrink-0 text-white/35" aria-hidden />
        </Link>
      ))}
    </div>
  );
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string; range?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const isAdmin = user.role === "ADMIN";
  const first = user.name.split(" ")[0];

  const [productsLive, drafts, samples, posts, galleryTotal, consentPending, trophies, branches] = await Promise.all([
    db.product.count({ where: { published: true } }), db.product.count({ where: { published: false } }), db.product.count({ where: { sample: true } }),
    db.newsPost.count({ where: { published: true } }), db.galleryItem.count(), db.galleryItem.count({ where: { brand: "ACADEMY", consentConfirmed: false } }),
    db.achievement.count({ where: { published: true } }), db.branch.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  const website = (
    <Section title="Website" text="What visitors can see">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat href="/admin/products" label="Products live" value={productsLive} note={`${drafts} draft${drafts === 1 ? "" : "s"}`} icon={Package} tone="red" />
        <Stat href="/admin/news" label="News published" value={posts} icon={Newspaper} tone="blue" />
        <Stat href="/admin/achievements" label="Trophies listed" value={trophies} icon={Award} tone="amber" />
        <Stat href="/admin/gallery?consent=pending" label="Photos awaiting consent" value={consentPending} note={`of ${galleryTotal} in the gallery`} icon={ImageIcon} tone="violet" />
      </div>
    </Section>
  );

  if (!isAdmin) {
    return (<><Hero name={first} text="Keep the website fresh." /><div className="mt-4"><Flash sp={sp} /></div>{website}</>);
  }

  const range = asRange(sp.range, "week");
  const [{ entries, currency }, orders, enquiries, events, s] = await Promise.all([
    getLedger(),
    db.order.findMany({ orderBy: { createdAt: "desc" }, include: { items: { include: { product: { select: { category: true } } } } } }),
    db.enquiry.findMany({ orderBy: { createdAt: "desc" }, select: { id: true, type: true, status: true, name: true, branch: true, playerAge: true, createdAt: true } }),
    db.orderEvent.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { order: { select: { number: true } } } }),
    getSettings(),
  ]);
  const money = (c: number) => formatPrice(c, currency)!;
  const now = new Date();
  const lastMonthKey = monthKey(new Date(Date.UTC(Number(monthKey(now).slice(0, 4)), Number(monthKey(now).slice(5)) - 2, 15)));

  const all = totals(entries);
  const today = totals(entries.filter((e) => inRange(e.at, "today")));
  const inPeriod = totals(entries.filter((e) => inRange(e.at, range)));
  const thisMonth = totals(entries.filter((e) => monthKey(e.at) === monthKey(now)));
  const lastMonth = totals(entries.filter((e) => monthKey(e.at) === lastMonthKey));

  const mine = orders.filter((o) => o.currency === currency);
  const value = (o: (typeof orders)[number]) => orderTotal(o) ?? o.subtotalCents;
  const units = (list: typeof orders) => list.reduce((a, o) => a + o.items.reduce((b, i) => b + i.quantity, 0), 0);
  const paid = mine.filter((o) => o.paymentStatus === "PAID" && o.paidAt);
  const open = mine.filter((o) => o.paymentStatus === "UNPAID" && o.status !== "CANCELLED");
  const placedToday = orders.filter((o) => dayKey(o.createdAt) === dayKey(now));
  const placed = (key: string) => orders.filter((o) => monthKey(o.createdAt) === key);
  const buckets = orders.reduce<Record<string, number>>((a, o) => ((a[bucket(o)] = (a[bucket(o)] ?? 0) + 1), a), {});
  const periodOrders = orders.filter((o) => inRange(o.createdAt, range));
  const periodPaid = paid.filter((o) => inRange(o.paidAt!, range));

  const accounts = group(entries, (e) => e.method, (e) => e.cents).filter((g) => g.value > 0);
  const topProducts = group(paid.flatMap((o) => o.items), (i) => i.productName, (i) => i.lineTotalCents).slice(0, 6);
  const categories = group(paid.flatMap((o) => o.items), (i) => (i.product ? categoryByKey(i.product.category).name : "Other"), (i) => i.lineTotalCents);
  const catShown = categories.length > 6 ? [...categories.slice(0, 5), { name: "Everything else", value: categories.slice(5).reduce((a, c) => a + c.value, 0), count: 0 }] : categories;
  const customers = group(paid, (o) => `${o.customerName}`, value).slice(0, 5);
  const lowStock = await db.product.count({ where: { published: true, stockStatus: { in: ["LOW_STOCK", "OUT_OF_STOCK"] } } });

  const newEnq = enquiries.filter((e) => e.status === "NEW").length;
  const regs = enquiries.filter((e) => e.type === "ACADEMY_REGISTRATION");
  const ages: [string, number, number][] = [["Under 7", 0, 6], ["7 to 8", 7, 8], ["9 to 10", 9, 10], ["11 to 12", 11, 12], ["13 to 14", 13, 14], ["15 and over", 15, 99]];

  const activity = [
    ...events.map((e) => ({ at: e.createdAt, title: `${orderRef(e.order.number)} · ${e.action}`, who: e.actor.split(" (")[0], href: `/admin/orders/${e.orderId}`, color: "#38bdf8" })),
    ...enquiries.slice(0, 6).map((e) => ({ at: e.createdAt, title: `${TYPE_LABEL[e.type]} from ${e.name}`, who: "Website", href: `/admin/enquiries/${e.id}`, color: "#fbbf24" })),
  ].sort((a, b) => b.at.getTime() - a.at.getTime()).slice(0, 9);

  const missing = [!s.academy_email && "Academy email", !s.showroom_hours && "Shop opening hours", !s.showroom_map_url && "Shop Google Maps link", !s.instagram_url && "Instagram link", !s.delivery_fee_harare && "Harare delivery fee (optional)"].filter(Boolean) as string[];
  const testData = orders.filter((o) => o.ipHash === "test-data").length;

  const toPack = (buckets.paid ?? 0) + (buckets.packing ?? 0);
  const average = Math.round(totals(entries.filter((e) => e.at >= daysAgo(30, now))).received / 30);
  const vsAverage = average > 0 ? Math.round(((today.received - average) / average) * 100) : null;
  const alerts = [
    buckets.new ? { href: "/admin/orders?show=new", color: "#38bdf8", text: `${buckets.new} order${buckets.new > 1 ? "s" : ""} to approve` } : null,
    toPack ? { href: "/admin/orders?show=paid", color: "#fbbf24", text: `${toPack} paid order${toPack > 1 ? "s" : ""} to pack or send` } : null,
    newEnq ? { href: "/admin/enquiries?status=NEW", color: "#fb7185", text: `${newEnq} new enquir${newEnq > 1 ? "ies" : "y"}` } : null,
    lowStock ? { href: "/admin/products", color: "#a78bfa", text: `${lowStock} low or out of stock` } : null,
    samples ? { href: "/admin/products", color: "#94a3b8", text: `${samples} sample products to confirm` } : null,
  ].filter((a) => a !== null);

  return (
    <>
      <Hero name={first} text="Keep the Academy and the shop moving." waiting={buckets.new ?? 0} />
      <Flash sp={sp} />
      <Alerts items={alerts} />

      <Link href="/admin/finance?tab=accounts" className={`${CARD} mt-3 grid gap-4 p-5 hover:bg-white/[0.055] md:grid-cols-[auto_1fr_auto] md:items-center md:gap-0 sm:px-6`}>
        <span className="md:border-r md:border-white/[0.09] md:pr-10"><span className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-white/45">In the accounts</span><span className="mt-1.5 block text-3xl font-semibold tracking-tight tabular-nums sm:text-[2.1rem]">{money(all.net)}</span><span className={`mt-1 flex items-center gap-1.5 text-[13px] ${today.net < 0 ? "text-rose-300" : "text-emerald-300"}`}><TrendingUp className="h-3.5 w-3.5" aria-hidden />{today.net >= 0 ? "+" : "−"}{money(Math.abs(today.net))} today</span></span>
        <span className="min-w-0 md:px-8">{accounts.length ? <Split data={accounts} format={money} spread /> : <span className="text-sm text-white/45">Approve a payment and it appears here, by account.</span>}</span>
        <ChevronsRight className="hidden h-5 w-5 text-white/35 md:block" aria-hidden />
      </Link>

      <Section title="Today" text="Since midnight" action={<>
        {vsAverage != null && <span className={`rounded-full px-3 py-1 text-xs font-semibold ${vsAverage >= 0 ? "bg-emerald-400/15 text-emerald-300" : "bg-rose-500/15 text-rose-300"}`}>{vsAverage >= 0 ? "▲" : "▼"} {Math.abs(vsAverage)}% vs the {money(average)} daily average</span>}
        <More href="/admin/finance">Open Money</More></>}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          <Stat label="Money received" value={money(today.received)} icon={Wallet} tone="green" href="/admin/finance?tab=ledger&range=today" />
          <Stat label="Expenses" value={money(today.expenses)} icon={Receipt} tone="amber" href="/admin/finance?tab=expenses&range=today" />
          <Stat label="Net today" value={money(today.net)} icon={TrendingUp} tone="blue" accent={today.net < 0 ? "text-rose-300" : undefined} />
          <Stat label="Orders placed" value={placedToday.length} icon={ShoppingBag} tone="red" href="/admin/orders" />
          <Stat label="Items paid for" value={units(paid.filter((o) => dayKey(o.paidAt!) === dayKey(now)))} icon={PackageCheck} tone="violet" />
          <Stat label="Waiting for payment" value={money(open.reduce((a, o) => a + value(o), 0))} note={`${open.length} order${open.length === 1 ? "" : "s"}`} icon={Clock} tone="amber" href="/admin/orders?show=new" />
        </div>
      </Section>

      <Section title="Orders" text="Where each one is" action={<More href="/admin/orders">All orders</More>}>
        <div className="grid grid-cols-3 gap-2 sm:gap-3 xl:grid-cols-6">
          {PIPE.map(([k, label]) => (
            <Link key={k} href={`/admin/orders?show=${k}`} className={`${CARD} p-3 hover:bg-white/[0.07] sm:p-4`}>
              <span className="flex items-center justify-between"><span className="text-2xl font-semibold tabular-nums leading-none sm:text-3xl">{buckets[k] ?? 0}</span><span className="h-2.5 w-2.5 rounded-full" style={{ background: BUCKET_COLOR[k] }} /></span>
              <span className="mt-2 block text-xs leading-snug text-white/60 sm:text-[13px]">{label}</span>
            </Link>
          ))}
        </div>
      </Section>

      <Section title={range === "week" ? "Last 7 days" : RANGES.find(([k]) => k === range)![1]} text="Approved money only" action={<Segments label="Period" items={RANGES} value={range} href={(k) => `/admin?range=${k}`} />}>
        <div className={`${CARD} grid divide-y divide-white/[0.07] sm:grid-cols-2 sm:divide-y-0 xl:grid-cols-4 xl:divide-x`}>
          {[["Money received", money(inPeriod.received), `${periodPaid.length} paid order${periodPaid.length === 1 ? "" : "s"}`, "text-emerald-300"], ["Average paid order", money(periodPaid.length ? Math.round(periodPaid.reduce((a, o) => a + value(o), 0) / periodPaid.length) : 0), `${units(periodPaid)} items`, ""], ["Expenses", money(inPeriod.expenses), `${money(inPeriod.net)} left`, ""], ["Orders placed", String(periodOrders.length), `${periodOrders.filter((o) => o.status === "CANCELLED").length} cancelled`, ""]].map(([l, v, n, c]) => (
            <div key={l} className="flex min-w-0 items-center justify-between gap-3 px-4 py-3.5"><span className="min-w-0"><span className="block text-[11px] font-semibold uppercase tracking-[0.07em] text-white/55">{l}</span><span className="mt-0.5 block text-xs text-white/40">{n}</span></span><span className={`shrink-0 text-lg font-semibold tabular-nums ${c}`}>{v}</span></div>
          ))}
        </div>
      </Section>

      <Section title="This month · against last month" action={<More href="/admin/finance?tab=cashflow">Cash flow</More>}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          <Stat chip label="Money received" value={money(thisMonth.received)} change={change(thisMonth.received, lastMonth.received)} note={`last ${money(lastMonth.received)}`} icon={Wallet} tone="green" />
          <Stat chip label="Expenses" value={money(thisMonth.expenses)} change={change(thisMonth.expenses, lastMonth.expenses)} goodWhenDown note={`last ${money(lastMonth.expenses)}`} icon={Receipt} tone="amber" />
          <Stat chip label="What is left" value={money(thisMonth.net)} note={`last ${money(lastMonth.net)}`} icon={TrendingUp} tone="blue" accent={thisMonth.net < 0 ? "text-rose-300" : undefined} />
          <Stat chip label="Orders" value={placed(monthKey(now)).length} change={change(placed(monthKey(now)).length, placed(lastMonthKey).length)} note={`last ${placed(lastMonthKey).length}`} icon={ShoppingBag} tone="red" />
          <Stat chip label="Items paid for" value={units(paid.filter((o) => monthKey(o.paidAt!) === monthKey(now)))} change={change(units(paid.filter((o) => monthKey(o.paidAt!) === monthKey(now))), units(paid.filter((o) => monthKey(o.paidAt!) === lastMonthKey)))} icon={PackageCheck} tone="violet" />
          <Stat chip label="Refunds" value={money(thisMonth.refunds)} change={change(thisMonth.refunds, lastMonth.refunds)} goodWhenDown note={`last ${money(lastMonth.refunds)}`} icon={RotateCcw} tone="red" />
        </div>
      </Section>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.9fr_1fr]">
        <Panel title="Money in and out" text="Last 30 days" href="/admin/finance?tab=cashflow" link="Cash flow"><AreaChart data={daily(entries)} money={money} /></Panel>
        <Panel title="Shop health" text="The shop right now">
          <dl className="divide-y divide-white/[0.07] text-sm">
            {([["Orders paid", `${orders.length ? Math.round((paid.length / orders.length) * 100) : 0}%`], ["Delivery orders", `${orders.length ? Math.round((orders.filter((o) => o.fulfilment === "DELIVERY").length / orders.length) * 100) : 0}%`], ["Open issues", String(buckets.issue ?? 0)], ["Products live", String(productsLive)], ["Low or out of stock", String(lowStock)], ["Sample products left", String(samples)]] as const).map(([k, v]) => <div key={k} className="flex justify-between py-2.5 first:pt-0 last:pb-0"><dt className="text-white/65">{k}</dt><dd className="font-semibold tabular-nums">{v}</dd></div>)}
          </dl>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Panel title="Sales by category" text="Paid orders"><Donut data={catShown} center={money(categories.reduce((a, c) => a + c.value, 0))} caption="sold" format={money} /></Panel>
        <Panel title="Top products" text="By money received"><Bars rows={topProducts.map((p) => ({ name: p.name, value: p.value }))} format={money} color="#fbbf24" empty="No paid orders yet." /></Panel>
        <Panel title="Top customers" text="By money received" className="md:max-xl:col-span-2"><Bars rows={customers.map((c) => ({ name: c.name, value: c.value, note: `${c.count} order${c.count > 1 ? "s" : ""}` }))} format={money} empty="No paid orders yet." /></Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel title="Latest orders" href="/admin/orders" link="All">
          {!orders.length ? <Empty>No orders yet.</Empty> : (
            <ul className="divide-y divide-white/[0.07]">{orders.slice(0, 6).map((o) => (
              <li key={o.id}><Link href={`/admin/orders/${o.id}`} className="block py-3 hover:bg-white/[0.03]">
                <span className="flex items-center justify-between gap-3"><span className="min-w-0"><span className="block truncate text-sm font-medium">{o.customerName}</span><span className="block text-xs text-white/45">{orderRef(o.number)} · {when(o.createdAt)}</span></span>
                  <span className="shrink-0 text-right"><span className="block text-sm font-semibold tabular-nums">{formatPrice(value(o), o.currency)}</span><span className="block text-xs font-semibold" style={{ color: BUCKET_COLOR[bucket(o)] }}>{stateName(o)}</span></span></span>
                <span className="mt-2 block"><StageBar o={o} /></span>
              </Link></li>
            ))}</ul>
          )}
        </Panel>
        <Panel title="Activity" text="Everything that happened, newest first">
          {!activity.length ? <Empty>Nothing yet.</Empty> : (
            <ol className="grid gap-1">{activity.map((a, i) => (
              <li key={i}><Link href={a.href} className="flex gap-3 rounded-lg py-2 hover:bg-white/[0.03]"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: a.color }} /><span className="min-w-0"><span className="block break-words text-sm">{a.title}</span><span className="block text-xs text-white/45">{a.who} · {when(a.at)}</span></span></Link></li>
            ))}</ol>
          )}
        </Panel>
      </div>

      <Section title="Academy" text="Sign-ups and messages" action={<More href="/admin/enquiries">All messages</More>}>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Player registrations" value={regs.length} note={`${regs.filter((r) => monthKey(r.createdAt) === monthKey(now)).length} this month`} icon={Users} tone="amber" href="/admin/enquiries" />
          <Stat label="New, not yet answered" value={newEnq} icon={Inbox} tone="red" href="/admin/enquiries?status=NEW" />
          <Stat label="In progress" value={enquiries.filter((e) => e.status === "IN_PROGRESS").length} icon={Clock} tone="blue" href="/admin/enquiries?status=IN_PROGRESS" />
          <Stat label="Closed" value={enquiries.filter((e) => e.status === "CLOSED").length} icon={PackageCheck} tone="green" href="/admin/enquiries?status=CLOSED" />
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Panel title="Registrations by branch" text={`${branches.length} branches`}><Bars rows={group(regs, (r) => r.branch || "Not chosen", () => 1).map((g) => ({ name: g.name, value: g.value }))} format={String} color="#fbbf24" empty="No registrations yet." /></Panel>
          <Panel title="Players by age" text="From registrations"><Bars rows={ages.map(([name, a, b]) => ({ name, value: regs.filter((r) => r.playerAge != null && r.playerAge >= a && r.playerAge <= b).length })).filter((r) => r.value)} format={String} color="#a78bfa" empty="No registrations yet." /></Panel>
          <Panel title="Latest messages" href="/admin/enquiries" link="All" className="md:max-xl:col-span-2">
            {!enquiries.length ? <Empty>No enquiries yet.</Empty> : (
              <ul className="divide-y divide-white/[0.07]">{enquiries.slice(0, 5).map((e) => <li key={e.id}><Link href={`/admin/enquiries/${e.id}`} className="flex items-center justify-between gap-3 py-2.5 hover:bg-white/[0.03]"><span className="min-w-0"><span className="block truncate text-sm font-medium">{e.name}</span><span className="block text-xs text-white/45">{TYPE_LABEL[e.type]} · {when(e.createdAt)}</span></span><span className="shrink-0 text-xs font-semibold text-white/65">{ENQUIRY_STATUS[e.status]}</span></Link></li>)}</ul>
            )}
          </Panel>
        </div>
      </Section>

      {website}

      {missing.length > 0 && (
        <Panel title="Still to add" href="/admin/settings" link="Contacts & social" className="mt-4"><ul className="grid gap-1 text-sm text-white/65 sm:grid-cols-2 lg:grid-cols-3">{missing.map((m) => <li key={m}>· {m}</li>)}</ul></Panel>
      )}
      {testData > 0 && <p className="mt-6 text-center text-xs text-amber-200/70">{testData} of these orders are TEST data. {process.env.VERCEL ? <>To clear them, set <code className="font-semibold">TEST_DATA</code> to <code className="font-semibold">remove</code> in Vercel and redeploy.</> : <>Remove them with <code className="font-semibold">npm run db:remove:testorders</code></>}</p>}
    </>
  );
}
