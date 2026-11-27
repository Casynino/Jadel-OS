import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock, Image as ImageIcon, Inbox, Newspaper, Package, ShoppingBag, Wallet } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { getSettings } from "@/lib/settings";
import { Flash } from "../ui";

function Stat({ href, label, value, note, icon: Icon, tone }: { href: string; label: string; value: string | number; note?: string; icon: typeof Package; tone: string }) {
  return (
    <Link href={href} className="group rounded-[22px] bg-white/[0.04] p-6 ring-1 ring-white/10 backdrop-blur-md transition-colors hover:bg-white/[0.07] sm:p-7">
      <div className="flex items-start justify-between">
        <p className="text-base text-white/65">{label}</p>
        <span className={`grid h-10 w-10 place-items-center rounded-full ${tone}`}><Icon className="h-5 w-5" aria-hidden /></span>
      </div>
      <p className="mt-5 break-words text-3xl font-semibold tabular-nums leading-none sm:text-[2.5rem]">{value}</p>
      {note && <p className="mt-3 text-sm text-white/50">{note}</p>}
    </Link>
  );
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const isAdmin = user.role === "ADMIN";
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const [products, drafts, posts, consentPending, newEnquiries, pendingOrders, paidThisMonth, s] = await Promise.all([
    db.product.count({ where: { published: true } }),
    db.product.count({ where: { published: false } }),
    db.newsPost.count({ where: { published: true } }),
    db.galleryItem.count({ where: { brand: "ACADEMY", consentConfirmed: false } }),
    isAdmin ? db.enquiry.count({ where: { status: "NEW" } }) : Promise.resolve(0),
    isAdmin ? db.order.count({ where: { status: "PENDING" } }) : Promise.resolve(0),
    // Money only from orders staff have marked PAID this month — never from placed or delivered orders.
    isAdmin ? db.order.findMany({ where: { paymentStatus: "PAID", paidAt: { gte: monthStart } }, select: { subtotalCents: true, deliveryFeeCents: true, currency: true } }) : Promise.resolve([]),
    getSettings(),
  ]);
  const byCurrency = new Map<string, number>();
  for (const o of paidThisMonth) byCurrency.set(o.currency, (byCurrency.get(o.currency) ?? 0) + o.subtotalCents + (o.deliveryFeeCents ?? 0));
  const paidLabel = byCurrency.size ? [...byCurrency].map(([c, v]) => formatPrice(v, c)).join(" + ") : formatPrice(0, s.shop_currency || "USD")!;
  const first = user.name.split(" ")[0];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const missing = [
    !s.academy_email && "Academy email", !s.showroom_hours && "Shop opening hours", !s.showroom_map_url && "Shop Google Maps link",
    !s.instagram_url && "Instagram link", !s.delivery_fee_harare && "Harare delivery fee (optional)",
  ].filter(Boolean) as string[];

  return (
    <>
      <section className="relative isolate mb-6 overflow-hidden rounded-[28px] bg-gradient-to-r from-[#3a1216] via-[#1a1426] to-[#0d1a3d] p-7 ring-1 ring-white/10 sm:p-12">
        <div className="absolute inset-y-0 right-0 -z-10 hidden w-1/2 sm:block">
          <Image src="/images/academy/stadium-team-medals.jpg" alt="" fill sizes="50vw" className="object-cover opacity-40 [mask-image:linear-gradient(to_right,transparent,black_60%)]" />
        </div>
        <div className="flex items-center gap-6">
          <Image src="/images/brand/jfa-crest.png" alt="" width={72} height={80} className="hidden sm:block" />
          <div>
            <h1 className="text-4xl font-light sm:text-5xl">{greeting}, <span className="font-semibold">{first}</span></h1>
            <p className="mt-2 text-lg text-white/65">{isAdmin ? "Keep the Academy and the shop moving." : "Keep the website fresh."}</p>
          </div>
        </div>
      </section>
      <Flash sp={sp} />

      {isAdmin && pendingOrders > 0 && (
        <Link href="/admin/orders?status=PENDING" className="mb-5 flex items-center justify-between rounded-2xl bg-white/[0.04] px-5 py-4 ring-1 ring-white/10 hover:bg-white/[0.07]">
          <span className="flex items-center gap-3 text-sm"><span className="h-2 w-2 rounded-full bg-ac-yellow" />{pendingOrders} shop order{pendingOrders > 1 ? "s" : ""} waiting for confirmation</span>
          <ArrowUpRight className="h-4 w-4 text-white/50" aria-hidden />
        </Link>
      )}

      {isAdmin && (
        <>
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-white/45">Business</p>
          <div className="mb-10 grid grid-cols-2 gap-4 xl:grid-cols-4">
            <Stat href="/admin/orders" label="Paid this month" value={paidLabel} note="Orders marked paid by staff" icon={Wallet} tone="bg-emerald-500/15 text-emerald-300" />
            <Stat href="/admin/orders?status=PENDING" label="Orders to confirm" value={pendingOrders} icon={Clock} tone="bg-amber-400/15 text-amber-300" />
            <Stat href="/admin/enquiries?status=NEW" label="New enquiries" value={newEnquiries} note="Registrations and quotes" icon={Inbox} tone="bg-blue-500/15 text-blue-300" />
            <Stat href="/admin/orders" label="Shop orders" value={await db.order.count()} note="All time" icon={ShoppingBag} tone="bg-red-500/15 text-red-300" />
          </div>
        </>
      )}

      <p className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-white/45">Website</p>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat href="/admin/products" label="Products live" value={products} note={`${drafts} draft${drafts === 1 ? "" : "s"}`} icon={Package} tone="bg-red-500/15 text-red-300" />
        <Stat href="/admin/news" label="News published" value={posts} icon={Newspaper} tone="bg-blue-500/15 text-blue-300" />
        <Stat href="/admin/gallery?consent=pending" label="Photos awaiting consent" value={consentPending} note="Hidden from the public gallery" icon={ImageIcon} tone="bg-amber-400/15 text-amber-300" />
      </div>

      {isAdmin && missing.length > 0 && (
        <div className="mt-8 rounded-2xl bg-white/[0.04] p-5 ring-1 ring-white/10">
          <p className="font-semibold">Still to add</p>
          <ul className="mt-2 grid gap-1 text-sm text-white/65 sm:grid-cols-2">{missing.map((m) => <li key={m}>· {m}</li>)}</ul>
          <Link href="/admin/settings" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold hover:underline">Contacts & social <ArrowUpRight className="h-4 w-4" aria-hidden /></Link>
        </div>
      )}
    </>
  );
}
