import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice, whatsappLink } from "@/lib/format";
import { orderRef, orderTotal, PAYMENT_LABEL, STATUS_LABEL } from "@/lib/orders";
import { Btn, Card, Field, Flash, inputCls, PageHeader } from "../../../ui";
import { updateOrder } from "../actions";

export default async function OrderDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; saved?: string }> }) {
  await requireUser("ADMIN");
  const o = await db.order.findUnique({ where: { id: (await params).id }, include: { items: true, events: { orderBy: { createdAt: "desc" } } } });
  if (!o) notFound();
  const sp = await searchParams;
  const m = (c: number) => formatPrice(c, o.currency)!;
  const total = orderTotal(o);
  const wa = whatsappLink(o.phone, `Hello ${o.customerName}, this is JADEL Sports Shop about your order ${orderRef(o.number)}.`);
  return (
    <>
      <Link href="/admin/orders" className="text-sm text-muted hover:underline">← Orders</Link>
      <PageHeader title={`Order ${orderRef(o.number)}`} text={`Placed ${o.createdAt.toLocaleString("en-GB", { dateStyle: "full", timeStyle: "short" })}`} />
      <Flash sp={sp} />
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="grid content-start gap-5">
          <Card>
            <table className="w-full text-sm">
              <thead><tr className="text-left text-muted"><th className="pb-2 font-medium">Item</th><th className="pb-2 text-right font-medium">Qty</th><th className="pb-2 text-right font-medium">Price</th><th className="pb-2 text-right font-medium">Total</th></tr></thead>
              <tbody className="divide-y divide-line">
                {o.items.map((i) => (
                  <tr key={i.id}>
                    <td className="py-2">{i.productId ? <Link href={`/admin/products/${i.productId}`} className="font-medium hover:underline">{i.productName}</Link> : <span className="font-medium">{i.productName}</span>}
                      <span className="block text-xs text-muted">{[i.size && `Size ${i.size}`, i.colour].filter(Boolean).join(" · ")}</span></td>
                    <td className="py-2 text-right tabular-nums">{i.quantity}</td>
                    <td className="py-2 text-right tabular-nums">{m(i.unitPriceCents)}</td>
                    <td className="py-2 text-right font-medium tabular-nums">{m(i.lineTotalCents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="mt-4 grid gap-1 border-t border-line pt-3 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{m(o.subtotalCents)}</dd></div>
              <div className="flex justify-between"><dt>{o.fulfilment === "PICKUP" ? "Collection" : "Delivery"}</dt><dd className="tabular-nums">{o.deliveryFeeCents == null ? "Not set" : o.deliveryFeeCents === 0 ? "Free" : m(o.deliveryFeeCents)}</dd></div>
              <div className="flex justify-between font-semibold"><dt>Total</dt><dd className="tabular-nums">{total == null ? "Set the delivery fee" : m(total)}</dd></div>
            </dl>
          </Card>
          <Card>
            <p className="font-semibold">Customer</p>
            <dl className="mt-3 grid gap-2 text-sm">
              {[["Name", o.customerName], ["Phone", o.phone], ["Email", o.email], ["Method", o.fulfilment === "DELIVERY" ? "Delivery (Harare)" : "Collect in store"], ["Address", o.address && `${o.address}, ${o.area}, ${o.city}`], ["Customer notes", o.notes]]
                .filter(([, v]) => v).map(([k, v]) => <div key={k} className="grid grid-cols-[120px_1fr] gap-2"><dt className="text-muted">{k}</dt><dd className="whitespace-pre-line">{v}</dd></div>)}
            </dl>
            <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
              {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="text-emerald-700 hover:underline">WhatsApp customer</a>}
              <a href={`tel:${o.phone.replace(/\s/g, "")}`} className="hover:underline">Call</a>
              {o.email && <a href={`mailto:${o.email}`} className="hover:underline">Email</a>}
            </div>
          </Card>
        </div>
        <div className="grid content-start gap-5">
          <form action={updateOrder.bind(null, o.id)}>
            <Card className="grid gap-3">
              <Field label="Order status"><select name="status" defaultValue={o.status} className={inputCls}>{Object.entries(STATUS_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>
              <Field label="Payment" hint="Mark paid only after the money has been received."><select name="paymentStatus" defaultValue={o.paymentStatus} className={inputCls}>{Object.entries(PAYMENT_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>
              {o.fulfilment === "DELIVERY" && (
                <Field label={`Delivery fee (${o.currency})`} hint="Leave empty until agreed with the customer.">
                  <input name="deliveryFee" inputMode="decimal" defaultValue={o.deliveryFeeCents != null ? (o.deliveryFeeCents / 100).toFixed(2) : ""} className={inputCls} />
                </Field>
              )}
              <Field label="Internal notes"><textarea name="internalNotes" rows={3} defaultValue={o.internalNotes ?? ""} className={inputCls} /></Field>
              <Btn type="submit">Save changes</Btn>
              {o.paidAt && <p className="text-xs text-muted">Marked paid {o.paidAt.toLocaleString("en-GB")}</p>}
            </Card>
          </form>
          <Card>
            <p className="font-semibold">History</p>
            <ol className="mt-3 grid gap-3 text-sm">
              {o.events.map((e) => (
                <li key={e.id} className="border-l-2 border-line pl-3">
                  <p>{e.action}</p>
                  <p className="text-xs text-muted">{e.actor} · {e.createdAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</p>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </>
  );
}
