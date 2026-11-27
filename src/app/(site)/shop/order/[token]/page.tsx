import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { db } from "@/lib/db";
import { SITE } from "@/lib/content";
import { formatPrice } from "@/lib/format";
import { orderRef, orderTotal, orderWhatsappUrl, PAYMENT_LABEL } from "@/lib/orders";
import { getSettings } from "@/lib/settings";
import { SendOnWhatsApp } from "@/components/shop/SendOnWhatsApp";
import { StageBar } from "@/components/admin/OrderTracker";
import { stateName } from "@/lib/order-flow";

export const metadata: Metadata = { title: "Your order", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function OrderPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ sent?: string }> }) {
  const { token } = await params;
  if (!/^c[a-z0-9]{20,30}$/.test(token)) notFound();
  const o = await db.order.findUnique({ where: { publicToken: token }, include: { items: true } });
  if (!o) notFound();
  const s = await getSettings();
  const wa = orderWhatsappUrl(s.showroom_whatsapp, o, SITE.url);
  const m = (c: number) => formatPrice(c, o.currency)!;
  const total = orderTotal(o);
  const fresh = (await searchParams).sent === "1";

  return (
    <section className="container-x max-w-3xl py-12 lg:py-16">
      <div className="rounded-[20px] bg-sr-navy p-8 text-white sm:p-10">
        <CheckCircle2 className="h-8 w-8 text-[#4ade80]" aria-hidden />
        <p className="mt-4 text-sm text-white/60">Order <span className="tabular-nums">{orderRef(o.number)}</span></p>
        <h1 className="ac-display mt-1 text-5xl">{fresh ? "Order placed" : "Your order"}</h1>
        <p className="mt-3 text-white/80">
          {wa ? "Last step: send your order to the JADEL team on WhatsApp so we can confirm stock, delivery and payment." : "Thank you. The JADEL team will contact you on the number you gave us to confirm stock, delivery and payment."}
        </p>
        {wa && <div className="mt-6"><SendOnWhatsApp href={wa} auto={fresh} /></div>}
        {wa && fresh && <p className="mt-3 text-xs text-white/60">Opening WhatsApp… If it doesn’t open, tap the button above.</p>}
      </div>

      {o.status !== "CANCELLED" && (
        <div className="mt-6 rounded-2xl bg-[#0b1220]/90 p-5 ring-1 ring-white/10 sm:p-6"><StageBar o={o} labels /></div>
      )}

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl bg-white p-6 ring-1 ring-ink/[0.08]">
          <p className="text-sm text-muted">Status</p>
          <p className="mt-1 font-semibold">{stateName(o)} · {PAYMENT_LABEL[o.paymentStatus]}</p>
          <p className="mt-4 text-sm text-muted">{o.fulfilment === "DELIVERY" ? "Delivery to" : "Collection"}</p>
          <p className="mt-1">{o.fulfilment === "DELIVERY" ? `${o.address}, ${o.area}, Harare` : "Collect from the JADEL shop"}</p>
        </div>
        <div className="rounded-2xl bg-white p-6 ring-1 ring-ink/[0.08]">
          <ul className="grid gap-2 text-sm">
            {o.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-3"><span>{i.quantity} × {i.productName}{i.size && ` (${i.size})`}{i.colour && ` · ${i.colour}`}</span><span className="font-semibold">{m(i.lineTotalCents)}</span></li>
            ))}
          </ul>
          <dl className="mt-4 grid gap-1 border-t border-line pt-3 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{m(o.subtotalCents)}</dd></div>
            <div className="flex justify-between"><dt>{o.fulfilment === "PICKUP" ? "Collection" : "Delivery"}</dt><dd>{o.deliveryFeeCents == null ? "To be confirmed" : o.deliveryFeeCents === 0 ? "Free" : m(o.deliveryFeeCents)}</dd></div>
            <div className="flex justify-between font-bold"><dt>Total</dt><dd>{total == null ? `${m(o.subtotalCents)} + delivery` : m(total)}</dd></div>
          </dl>
        </div>
      </div>
      <Link href="/shop" className="mt-8 inline-block font-semibold text-sr-navy hover:underline">← Continue shopping</Link>
    </section>
  );
}
