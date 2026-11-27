import Link from "next/link";
import { CARD } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { PageHeader } from "../../ui";

type Part = { title: string; href?: string; admin?: boolean; steps: string[] };

const PARTS: Part[] = [
  { title: "Orders", href: "/admin/orders", admin: true, steps: [
    "Open the order to see items, phone and address.",
    "Set the delivery fee and Save. Collection is always 0.",
    "Choose how it was paid, tick “I have received”, then Approve payment.",
    "Move to Packaging, then Ready, then In transit (deliveries only).",
    "Mark Delivered or Collected to finish.",
    "Cancel only while unpaid. A paid order is refunded, with a reason.",
  ] },
  { title: "Money", href: "/admin/finance", admin: true, steps: [
    "Overview counts only approved payments, refunds and entered expenses.",
    "Add an expense with amount, category and a short note.",
    "A wrong expense is voided with a reason. It is never deleted.",
    "Profit is not shown, because product costs are not recorded.",
  ] },
  { title: "Products", href: "/admin/products", steps: [
    "Add or edit name, photos, category, sizes, price and stock.",
    "Empty price shows as “Price on request” on the site.",
    "Confirm or remove every sample product before launch.",
  ] },
  { title: "Messages", href: "/admin/enquiries", admin: true, steps: [
    "Registrations and enquiries from the website arrive here.",
    "They can hold children’s details, so only admins see them.",
  ] },
  { title: "Trophies, branches, news, photos", href: "/admin/achievements", steps: [
    "Trophies and branches appear on the Academy pages.",
    "News posts appear when published.",
    "A photo shows publicly only after “consent confirmed” is ticked.",
  ] },
  { title: "Staff and profile", href: "/admin/profile", steps: [
    "Change your own name, email and password in My profile.",
    "Admins add, pause or remove staff, and choose Admin or Editor.",
    "Editors work on products and content only.",
  ] },
];

export default async function Guide() {
  const me = await requireUser();
  const parts = PARTS.filter((p) => !p.admin || me.role === "ADMIN");
  return (
    <>
      <PageHeader title="Guide" text="How to use the admin, in short steps." />
      <div className={`${CARD} mb-4 grid items-center gap-5 p-4 sm:grid-cols-[10rem_1fr] sm:p-5`}>
        <video controls playsInline preload="none" poster="/videos/jadel-intro.jpg" className="aspect-[9/16] w-40 rounded-xl bg-black object-cover">
          <source src="/videos/jadel-intro.mp4" type="video/mp4" />
        </video>
        <div>
          <h2 className="text-xl font-semibold">The system in one minute</h2>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-white/65">A short film of the website, the shop and this admin. Customers can watch how to order on the public guide page.</p>
          <Link href="/guide" className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[#fff] px-5 text-sm font-semibold text-[#0b1220]">Open the customer guide</Link>
        </div>
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        {parts.map((p) => (
          <section key={p.title} className={`${CARD} p-4 sm:p-5`}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold">{p.title}</h2>
              {p.href && <Link href={p.href} className="text-sm font-medium text-ac-yellow hover:underline">Open</Link>}
            </div>
            <ol className="mt-3 grid gap-2.5">
              {p.steps.map((s, i) => (
                <li key={s} className="flex gap-3 text-sm leading-relaxed text-white/75"><span className="w-4 shrink-0 tabular-nums text-white/40">{i + 1}</span>{s}</li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </>
  );
}
