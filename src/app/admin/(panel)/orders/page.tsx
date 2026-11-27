import Link from "next/link";
import type { OrderStatus } from "@prisma/client";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { orderRef, orderTotal, PAYMENT_LABEL, STATUS_LABEL } from "@/lib/orders";
import { Badge, Flash, PageHeader } from "../../ui";

export default async function OrdersAdmin({ searchParams }: { searchParams: Promise<{ status?: string; error?: string; saved?: string }> }) {
  await requireUser("ADMIN");
  const sp = await searchParams;
  const status = sp.status && sp.status in STATUS_LABEL ? (sp.status as OrderStatus) : undefined;
  const orders = await db.order.findMany({
    where: status ? { status } : {}, orderBy: { createdAt: "desc" }, take: 200,
    include: { _count: { select: { items: true } } },
  });
  const chip = (href: string, label: string, on: boolean) => <Link key={label} href={href} className={`rounded-lg px-3 py-1.5 ${on ? "bg-[#fff] text-[#0b1220]" : "bg-white ring-1 ring-line"}`}>{label}</Link>;
  return (
    <>
      <PageHeader title="Shop orders" text="Orders placed on the website. Payment is never marked automatically — set it when money is received." />
      <Flash sp={sp} />
      <div className="mb-4 flex flex-wrap gap-1.5 text-sm">
        {chip("/admin/orders", "All", !status)}
        {Object.entries(STATUS_LABEL).map(([k, l]) => chip(`/admin/orders?status=${k}`, l, status === k))}
      </div>
      {orders.length === 0 ? <p className="rounded-2xl bg-white p-8 text-center text-sm text-muted ring-1 ring-line">No orders yet.</p> : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl bg-white ring-1 ring-line">
          {orders.map((o) => {
            const total = orderTotal(o);
            return (
              <li key={o.id}><Link href={`/admin/orders/${o.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-4 hover:bg-paper">
                <span className="w-24 font-mono text-sm tabular-nums">{orderRef(o.number)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-medium">{o.customerName}</span>
                  <span className="text-sm text-muted">{o._count.items} item{o._count.items === 1 ? "" : "s"} · {o.fulfilment === "DELIVERY" ? `Delivery · ${o.area}` : "Collection"} · {o.createdAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
                </span>
                <span className="text-sm font-semibold tabular-nums">{total == null ? `${formatPrice(o.subtotalCents, o.currency)} + delivery` : formatPrice(total, o.currency)}</span>
                <Badge tone={o.status === "PENDING" ? "blue" : o.status === "CANCELLED" ? "red" : o.status === "COMPLETED" ? "neutral" : "amber"}>{STATUS_LABEL[o.status]}</Badge>
                <Badge tone={o.paymentStatus === "PAID" ? "green" : o.paymentStatus === "REFUNDED" ? "neutral" : "amber"}>{PAYMENT_LABEL[o.paymentStatus]}</Badge>
              </Link></li>
            );
          })}
        </ul>
      )}
    </>
  );
}
