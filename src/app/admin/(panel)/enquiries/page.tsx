import Link from "next/link";
import type { EnquiryStatus, EnquiryType } from "@prisma/client";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Badge, Flash, PageHeader } from "../../ui";
import { STATUS_LABEL, TYPE_LABEL } from "./labels";

export default async function EnquiriesAdmin({ searchParams }: { searchParams: Promise<{ type?: string; status?: string; error?: string; saved?: string }> }) {
  await requireUser("ADMIN");
  const sp = await searchParams;
  const type = sp.type && sp.type in TYPE_LABEL ? (sp.type as EnquiryType) : undefined;
  const status = sp.status && sp.status in STATUS_LABEL ? (sp.status as EnquiryStatus) : undefined;
  const rows = await db.enquiry.findMany({
    where: { ...(type ? { type } : {}), ...(status ? { status } : {}) },
    orderBy: { createdAt: "desc" }, take: 200,
    select: { id: true, type: true, status: true, name: true, organisation: true, playerName: true, branch: true, createdAt: true },
  });
  const link = (k: "type" | "status", v?: string) => {
    const q = new URLSearchParams({ ...(type ? { type } : {}), ...(status ? { status } : {}) });
    if (v) q.set(k, v); else q.delete(k);
    return `/admin/enquiries${q.size ? `?${q}` : ""}`;
  };
  const chip = (href: string, label: string, on: boolean) => <Link key={href + label} href={href} className={`rounded-full px-3 py-1 ${on ? "bg-[#fff] text-[#0b1220]" : "bg-white ring-1 ring-line"}`}>{label}</Link>;
  return (
    <>
      <PageHeader title="Enquiries" text="Registrations and orders from the website. Contains children’s details — administrators only." />
      <Flash sp={sp} />
      <div className="mb-2 flex flex-wrap gap-1.5 text-sm">{chip(link("type"), "All types", !type)}{Object.entries(TYPE_LABEL).map(([k, l]) => chip(link("type", k), l, type === k))}</div>
      <div className="mb-4 flex flex-wrap gap-1.5 text-sm">{chip(link("status"), "Any status", !status)}{Object.entries(STATUS_LABEL).map(([k, l]) => chip(link("status", k), l, status === k))}</div>
      {rows.length === 0 ? <p className="rounded-2xl bg-white p-8 text-center text-sm text-muted ring-1 ring-line">No enquiries.</p> : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl bg-white ring-1 ring-line">
          {rows.map((r) => (
            <li key={r.id}><Link href={`/admin/enquiries/${r.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-4 hover:bg-paper">
              <span className="min-w-0 flex-1">
                <span className="block text-base font-medium">{r.name}{r.organisation && <span className="text-muted"> · {r.organisation}</span>}</span>
                <span className="text-sm text-muted">{TYPE_LABEL[r.type]}{r.playerName && ` · Player: ${r.playerName}`}{r.branch && ` · ${r.branch}`} · {r.createdAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
              </span>
              <Badge tone={r.status === "NEW" ? "blue" : r.status === "IN_PROGRESS" ? "amber" : "neutral"}>{STATUS_LABEL[r.status]}</Badge>
            </Link></li>
          ))}
        </ul>
      )}
    </>
  );
}
