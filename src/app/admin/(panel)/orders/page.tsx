import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice, whatsappLink } from "@/lib/format";
import { bucket, PAYMENT_LABEL, stateName } from "@/lib/order-flow";
import { orderRef, orderTotal } from "@/lib/orders";
import { when } from "@/lib/time";
import { OrderActions } from "@/components/admin/OrderActions";
import { OrderMonitor, type MonitorRow } from "@/components/admin/OrderMonitor";
import { StageBar, Timeline } from "@/components/admin/OrderTracker";
import { Flash, PageHeader } from "../../ui";

export default async function OrdersAdmin({ searchParams }: { searchParams: Promise<{ show?: string; open?: string; error?: string; saved?: string }> }) {
  await requireUser("ADMIN");
  const sp = await searchParams;
  const orders = await db.order.findMany({ orderBy: { createdAt: "desc" }, take: 300, include: { items: true, events: { orderBy: { createdAt: "asc" } } } });
  const rows: MonitorRow[] = orders.map((o) => {
    const m = (c: number) => formatPrice(c, o.currency)!;
    const total = orderTotal(o);
    const history = o.events.map((e) => ({ action: e.action, actor: e.actor, at: when(e.createdAt) }));
    return {
      id: o.id, ref: orderRef(o.number), customer: o.customerName, phone: o.phone, placed: when(o.createdAt),
      total: total == null ? `${m(o.subtotalCents)} + delivery` : m(total), payment: PAYMENT_LABEL[o.paymentStatus],
      bucket: bucket(o), state: stateName(o),
      method: o.fulfilment === "DELIVERY" ? `Delivery to ${o.area ?? "Harare"}` : "Collect in store",
      search: `${orderRef(o.number)} ${o.customerName} ${o.phone} ${o.area ?? ""}`.toLowerCase(),
      items: o.items.map((i) => ({ text: `${i.quantity} × ${i.productName}${i.size ? ` (${i.size})` : ""}${i.colour ? ` · ${i.colour}` : ""}`, total: m(i.lineTotalCents) })),
      wa: whatsappLink(o.phone, `Hello ${o.customerName}, this is JADEL FA Sports about your order ${orderRef(o.number)}.`),
      bar: <StageBar key={`bar-${o.id}`} o={o} />,
      panel: (
        <div key={`panel-${o.id}`} className="grid content-start gap-4 md:grid-cols-[1fr_1.25fr]">
          <div className="rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/10"><Timeline o={o} history={history} /></div>
          <OrderActions o={o} back={`/admin/orders?open=${o.id}`} />
        </div>
      ),
    };
  });
  return (
    <>
      <PageHeader title="Shop orders" text="New order → payment approved → packaging → ready → delivered. Money counts only after you approve it." />
      <Flash sp={sp} />
      <OrderMonitor key={`${sp.show}-${sp.open}`} rows={rows} initial={sp.show} open={sp.open} />
    </>
  );
}
