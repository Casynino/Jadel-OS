// A white sheet for the parcel. It carries the address and the items, and says plainly whether it is paid.
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { PAYMENT_LABEL } from "@/lib/order-flow";
import { orderRef, orderTotal } from "@/lib/orders";
import { whenFull } from "@/lib/time";
import { PrintButton } from "./PrintButton";

export const metadata = { title: "Packing slip", robots: { index: false, follow: false } };

export default async function Slip({ params }: { params: Promise<{ id: string }> }) {
  await requireUser("ADMIN");
  const o = await db.order.findUnique({ where: { id: (await params).id }, include: { items: true } });
  if (!o) notFound();
  const m = (c: number) => formatPrice(c, o.currency)!;
  const total = orderTotal(o);
  return (
    <main className="min-h-dvh bg-[#fff] p-6 text-[#111] sm:p-10">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-black/20 pb-5">
          <div><p className="text-2xl font-bold">JADEL FA Sports</p><p className="text-sm text-black/60">Packing slip</p></div>
          <div className="text-right"><p className="text-xl font-bold tabular-nums">{orderRef(o.number)}</p><p className="text-sm text-black/60">{whenFull(o.createdAt)}</p></div>
        </div>
        <div className="mt-5 grid gap-5 text-sm sm:grid-cols-2">
          <div><p className="text-black/55">{o.fulfilment === "DELIVERY" ? "Deliver to" : "Collection by"}</p><p className="mt-1 font-semibold">{o.customerName}</p>{o.address && <p>{o.address}, {o.area}, {o.city}</p>}<p>{o.phone}</p>{o.notes && <p className="mt-2">Note: {o.notes}</p>}</div>
          <div className="sm:text-right"><p className="text-black/55">Payment</p><p className="mt-1 text-lg font-bold uppercase">{PAYMENT_LABEL[o.paymentStatus]}</p>{o.paymentMethod && <p>{o.paymentMethod}</p>}{o.courier && <p className="mt-2">Courier: {o.courier} {o.courierRef}</p>}</div>
        </div>
        <table className="mt-6 w-full text-sm">
          <thead><tr className="border-b border-black/30 text-left"><th className="py-2">Item</th><th className="py-2">Size</th><th className="py-2 text-right">Qty</th><th className="py-2 text-right">Total</th></tr></thead>
          <tbody>{o.items.map((i) => <tr key={i.id} className="border-b border-black/10"><td className="py-2">{i.productName}{i.colour ? ` · ${i.colour}` : ""}</td><td className="py-2">{i.size ?? ""}</td><td className="py-2 text-right tabular-nums">{i.quantity}</td><td className="py-2 text-right tabular-nums">{m(i.lineTotalCents)}</td></tr>)}</tbody>
        </table>
        <div className="mt-4 text-right text-sm"><p>Subtotal {m(o.subtotalCents)}</p><p>Delivery {o.deliveryFeeCents == null ? "to be confirmed" : m(o.deliveryFeeCents)}</p><p className="mt-1 text-lg font-bold">Total {total == null ? "to be confirmed" : m(total)}</p></div>
        <PrintButton />
      </div>
    </main>
  );
}
