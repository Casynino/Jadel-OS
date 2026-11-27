import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice, whatsappLink } from "@/lib/format";
import { bucket, BUCKET_COLOR, PAYMENT_LABEL, stateName } from "@/lib/order-flow";
import { orderRef, orderTotal } from "@/lib/orders";
import { when, whenFull } from "@/lib/time";
import { OrderActions } from "@/components/admin/OrderActions";
import { StageBar, Timeline } from "@/components/admin/OrderTracker";
import { Submit } from "@/components/admin/Submit";
import { Card, Field, Flash, inputCls, PageHeader } from "../../../ui";
import { saveDelivery, saveNotes } from "../actions";

export default async function OrderDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; saved?: string }> }) {
  await requireUser("ADMIN");
  const o = await db.order.findUnique({ where: { id: (await params).id }, include: { items: true, events: { orderBy: { createdAt: "asc" } } } });
  if (!o) notFound();
  const sp = await searchParams;
  const m = (c: number) => formatPrice(c, o.currency)!;
  const total = orderTotal(o);
  const wa = whatsappLink(o.phone, `Hello ${o.customerName}, this is JADEL FA Sports about your order ${orderRef(o.number)}.`);
  const history = o.events.map((e) => ({ action: e.action, actor: e.actor, at: when(e.createdAt) }));
  const save = "inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold ring-1 ring-white/15 hover:bg-white/10";
  return (
    <>
      <Link href="/admin/orders" className="text-sm text-muted hover:underline">← Orders</Link>
      <PageHeader title={`Order ${orderRef(o.number)}`} text={`Placed ${whenFull(o.createdAt)}`}
        action={<Link href={`/admin/slip/${o.id}`} target="_blank" className={save}>Packing slip</Link>} />
      <Flash sp={sp} />
      <Card className="mb-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full px-3 py-1 text-sm font-semibold" style={{ color: BUCKET_COLOR[bucket(o)], background: `${BUCKET_COLOR[bucket(o)]}1f` }}>{stateName(o)}</span>
          <span className="text-sm text-white/65">{PAYMENT_LABEL[o.paymentStatus]}{o.paymentMethod ? ` · ${o.paymentMethod}` : ""}{o.paymentRef ? ` · ref ${o.paymentRef}` : ""}</span>
        </div>
        <StageBar o={o} labels />
        {o.paidBy && o.paidAt && <p className="mt-3 text-xs text-white/50">Payment approved by {o.paidBy} on {whenFull(o.paidAt)}</p>}
        {o.refundedAt && <p className="mt-1 text-xs text-[#ff8a8f]">Refunded {whenFull(o.refundedAt)}</p>}
      </Card>
      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <div className="grid content-start gap-5">
          <Card>
            <ul className="divide-y divide-line">
              {o.items.map((i) => (
                <li key={i.id} className="flex items-start justify-between gap-4 py-3 first:pt-0">
                  <span className="min-w-0">
                    {i.productId ? <Link href={`/admin/products/${i.productId}`} className="font-medium hover:underline">{i.productName}</Link> : <span className="font-medium">{i.productName}</span>}
                    <span className="block text-sm text-muted">{[`${i.quantity} × ${m(i.unitPriceCents)}`, i.size && `Size ${i.size}`, i.colour].filter(Boolean).join(" · ")}</span>
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums">{m(i.lineTotalCents)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-2 grid gap-1 border-t border-line pt-3 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{m(o.subtotalCents)}</dd></div>
              <div className="flex justify-between"><dt>{o.fulfilment === "PICKUP" ? "Collection" : "Delivery"}</dt><dd className="tabular-nums">{o.deliveryFeeCents == null ? "Not set" : o.deliveryFeeCents === 0 ? "Free" : m(o.deliveryFeeCents)}</dd></div>
              <div className="flex justify-between text-lg font-semibold"><dt>Total</dt><dd className="tabular-nums">{total == null ? "Set the delivery fee" : m(total)}</dd></div>
            </dl>
          </Card>
          <Card>
            <p className="font-semibold">Customer</p>
            <dl className="mt-3 grid gap-2 text-sm">
              {[["Name", o.customerName], ["Phone", o.phone], ["Email", o.email], ["Method", o.fulfilment === "DELIVERY" ? "Delivery (Harare)" : "Collect in store"], ["Address", o.address && `${o.address}, ${o.area}, ${o.city}`], ["Customer notes", o.notes]]
                .filter(([, v]) => v).map(([k, v]) => <div key={k} className="grid grid-cols-[110px_1fr] gap-2"><dt className="text-muted">{k}</dt><dd className="whitespace-pre-line break-words">{v}</dd></div>)}
            </dl>
            <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
              {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="text-emerald-700 hover:underline">WhatsApp customer</a>}
              <a href={`tel:${o.phone.replace(/\s/g, "")}`} className="hover:underline">Call</a>
              {o.email && <a href={`mailto:${o.email}`} className="hover:underline">Email</a>}
              <Link href={`/shop/order/${o.publicToken}`} target="_blank" className="hover:underline">Customer’s tracking page</Link>
            </div>
          </Card>
          {o.fulfilment === "DELIVERY" && (
            <form action={saveDelivery.bind(null, o.id)}>
              <Card className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                <Field label="Rider or courier"><input name="courier" defaultValue={o.courier ?? ""} maxLength={80} className={inputCls} /></Field>
                <Field label="Their phone or tracking number"><input name="courierRef" defaultValue={o.courierRef ?? ""} maxLength={80} className={inputCls} /></Field>
                <Submit className={`${save} h-12`}>Save</Submit>
              </Card>
            </form>
          )}
          <form action={saveNotes.bind(null, o.id)}>
            <Card className="grid gap-3">
              <Field label="Internal notes"><textarea name="internalNotes" rows={3} maxLength={2000} defaultValue={o.internalNotes ?? ""} className={inputCls} /></Field>
              <Submit className={save}>Save notes</Submit>
            </Card>
          </form>
        </div>
        <div className="grid content-start gap-5">
          <Card><p className="mb-4 font-semibold">Next step</p><OrderActions o={o} back={`/admin/orders/${o.id}`} /></Card>
          <Card><p className="mb-4 font-semibold">Journey</p><Timeline o={o} history={history} /></Card>
          <Card>
            <p className="font-semibold">History</p>
            <ol className="mt-3 grid gap-3 text-sm">
              {[...o.events].reverse().map((e) => (
                <li key={e.id} className="border-l-2 border-line pl-3">
                  <p>{e.action}</p>
                  <p className="text-xs text-muted">{e.actor} · {whenFull(e.createdAt)}</p>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </>
  );
}
