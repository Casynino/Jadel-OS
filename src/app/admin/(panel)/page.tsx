import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { Card, Flash, PageHeader } from "../ui";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const isAdmin = user.role === "ADMIN";
  const [products, drafts, posts, consentPending, newEnquiries, pendingOrders, s] = await Promise.all([
    db.product.count({ where: { published: true } }),
    db.product.count({ where: { published: false } }),
    db.newsPost.count({ where: { published: true } }),
    db.galleryItem.count({ where: { brand: "ACADEMY", consentConfirmed: false } }),
    isAdmin ? db.enquiry.count({ where: { status: "NEW" } }) : Promise.resolve(0),
    isAdmin ? db.order.count({ where: { status: "PENDING" } }) : Promise.resolve(0),
    getSettings(),
  ]);
  const missing = [
    !s.academy_whatsapp && "Academy WhatsApp number", !s.academy_email && "Academy email",
    !s.showroom_whatsapp && "Shop WhatsApp number", !s.showroom_address && "Shop address",
    !s.facebook_url && !s.instagram_url && !s.tiktok_url && !s.youtube_url && "Social media links",
  ].filter(Boolean) as string[];

  const stats = [
    { label: "Published products", value: products, href: "/admin/products" },
    { label: "Draft products", value: drafts, href: "/admin/products" },
    { label: "Published news", value: posts, href: "/admin/news" },
    ...(isAdmin ? [{ label: "Orders to confirm", value: pendingOrders, href: "/admin/orders?status=PENDING" }, { label: "New enquiries", value: newEnquiries, href: "/admin/enquiries?status=NEW" }] : []),
  ];

  return (
    <>
      <PageHeader title="Dashboard" text={`Signed in as ${user.name}`} />
      <Flash sp={sp} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((x) => (
          <Link key={x.label} href={x.href} className="rounded-lg bg-white p-5 ring-1 ring-line hover:ring-ink/30">
            <p className="text-3xl font-bold">{x.value}</p><p className="mt-1 text-sm text-muted">{x.label}</p>
          </Link>
        ))}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {consentPending > 0 && (
          <Card className="ring-amber-200">
            <p className="font-semibold">{consentPending} Academy photo{consentPending > 1 ? "s" : ""} waiting for consent confirmation</p>
            <p className="mt-1 text-sm text-muted">Academy photos only appear in the public gallery after you confirm a parent or guardian has given consent.</p>
            <Link href="/admin/gallery?consent=pending" className="mt-3 inline-block text-sm font-semibold hover:underline">Review photos →</Link>
          </Card>
        )}
        {isAdmin && missing.length > 0 && (
          <Card>
            <p className="font-semibold">Contact details still missing</p>
            <ul className="mt-2 list-inside list-disc text-sm text-muted">{missing.map((m) => <li key={m}>{m}</li>)}</ul>
            <Link href="/admin/settings" className="mt-3 inline-block text-sm font-semibold hover:underline">Add contact details →</Link>
          </Card>
        )}
      </div>
    </>
  );
}
