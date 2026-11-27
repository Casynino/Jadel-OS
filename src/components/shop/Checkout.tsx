"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Lock, MapPin, Store, Truck } from "lucide-react";
import { placeOrder } from "@/app/actions/order";
import { money, useCart } from "./cart";
import { CartLines } from "./CartDrawer";

export function Checkout({ deliveryFeeCents }: { deliveryFeeCents: number | null }) {
  const cart = useCart();
  const router = useRouter();
  const [fulfilment, setFulfilment] = useState<"DELIVERY" | "PICKUP">("DELIVERY");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();

  if (!cart.ready) return <div className="h-96 rounded-2xl bg-sr-mist" />;
  if (!cart.lines.length) return (
    <div className="rounded-2xl bg-sr-mist p-10 text-center">
      <p className="text-lg font-semibold">Your bag is empty</p>
      <Link href="/shop" className="btn btn-dark btn-sm mt-4">Go to the shop</Link>
    </div>
  );

  const currency = cart.currency ?? "USD";
  const fee = fulfilment === "PICKUP" ? 0 : deliveryFeeCents;
  const total = fee == null ? null : cart.subtotalCents + fee;
  const input = "mt-1.5 w-full rounded-[10px] border border-ink/15 bg-white px-3.5 py-3 text-[0.95rem] focus:border-sr-navy focus:outline-none aria-[invalid=true]:border-red-500";

  function submit(form: FormData) {
    setMessage(""); setErrors({});
    const customer = Object.fromEntries(["customerName", "phone", "email", "address", "area", "notes"].map((k) => [k, String(form.get(k) ?? "").trim()]));
    start(async () => {
      const res = await placeOrder({
        lines: cart.lines.map((l) => ({ productId: l.productId, qty: l.qty, size: l.size, colour: l.colour })),
        customer: { ...customer, fulfilment },
      });
      if (res.ok) { cart.clear(); router.push(`/shop/order/${res.token}?sent=1`); return; }
      setErrors(res.errors ?? {}); setMessage(res.message);
      if (res.removed?.length) setMessage(`${res.message} (${res.removed.join(", ")})`);
    });
  }

  const field = ({ name, label, type = "text", auto, full, area }: { name: string; label: string; type?: string; auto?: string; full?: boolean; area?: boolean }) => (
    <label className={`block text-sm font-semibold text-sr-navy ${full ? "sm:col-span-2" : ""}`}>
      {label}
      {area ? <textarea name={name} rows={3} className={input} aria-invalid={!!errors[name]} /> : <input name={name} type={type} autoComplete={auto} className={input} aria-invalid={!!errors[name]} />}
      {errors[name] && <span className="mt-1 block text-sm font-normal text-red-600">{errors[name]}</span>}
    </label>
  );

  return (
    <form action={submit} className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
      <div className="grid content-start gap-8">
        <section>
          <h2 className="text-xl font-semibold text-sr-navy">Your details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {field({ name: "customerName", label: "Full name *", auto: "name", full: true })}
            {field({ name: "phone", label: "Phone / WhatsApp *", type: "tel", auto: "tel" })}
            {field({ name: "email", label: "Email (optional)", type: "email", auto: "email" })}
          </div>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-sr-navy">Delivery or collection</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2" role="radiogroup">
            {([["DELIVERY", Truck, "Deliver to me", "Harare only"], ["PICKUP", Store, "Collect in store", "From the JADEL shop"]] as const).map(([v, Icon, t, d]) => (
              <button key={v} type="button" role="radio" aria-checked={fulfilment === v} onClick={() => setFulfilment(v)}
                className={`flex items-center gap-3 rounded-[12px] p-4 text-left ring-1 transition-colors ${fulfilment === v ? "bg-sr-navy text-white ring-sr-navy" : "bg-white ring-ink/15 hover:ring-sr-navy/40"}`}>
                <Icon className="h-5 w-5 shrink-0" aria-hidden /><span><span className="block font-semibold">{t}</span><span className={`text-sm ${fulfilment === v ? "text-white/75" : "text-muted"}`}>{d}</span></span>
              </button>
            ))}
          </div>
          {fulfilment === "DELIVERY" ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {field({ name: "address", label: "Street address *", auto: "street-address", full: true })}
              {field({ name: "area", label: "Suburb / area *", auto: "address-level3" })}
              <div className="text-sm font-semibold text-sr-navy">City<p className="mt-1.5 flex items-center gap-2 rounded-[10px] bg-sr-mist px-3.5 py-3 font-normal"><MapPin className="h-4 w-4" aria-hidden />Harare</p></div>
              <p className="text-xs text-muted sm:col-span-2">We currently deliver in Harare only. Outside Harare? Choose “Collect in store” or message us on WhatsApp.</p>
            </div>
          ) : <p className="mt-4 rounded-xl bg-sr-mist p-4 text-sm text-sr-navy">We’ll confirm the shop address and when your order is ready on WhatsApp.</p>}
        </section>
        <section>
          <h2 className="text-xl font-semibold text-sr-navy">Notes</h2>
          <div className="mt-4">{field({ name: "notes", label: "Anything we should know? (optional)", area: true, full: true })}</div>
        </section>
      </div>

      <aside className="h-fit rounded-2xl bg-sr-mist p-6 lg:sticky lg:top-28">
        <h2 className="text-xl font-semibold text-sr-navy">Order summary</h2>
        <div className="mt-2"><CartLines compact /></div>
        <dl className="mt-4 grid gap-2 border-t border-sr-navy/10 pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd className="font-semibold">{money(cart.subtotalCents, currency)}</dd></div>
          <div className="flex justify-between"><dt>{fulfilment === "PICKUP" ? "Collection" : "Delivery (Harare)"}</dt><dd className="font-semibold">{fee == null ? "Confirmed on WhatsApp" : fee === 0 ? "Free" : money(fee, currency)}</dd></div>
          <div className="flex justify-between border-t border-sr-navy/10 pt-3 text-base font-bold text-sr-navy"><dt>Total</dt><dd>{total == null ? `${money(cart.subtotalCents, currency)} + delivery` : money(total, currency)}</dd></div>
        </dl>
        {message && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{message}</p>}
        <button disabled={pending} className="btn btn-whatsapp mt-5 w-full disabled:opacity-60">
          {pending ? "Placing order…" : "Place order on WhatsApp"}
        </button>
        <p className="mt-3 flex items-start gap-2 text-xs text-muted"><Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />No online payment. Your order is sent to the JADEL team on WhatsApp to confirm stock, delivery and payment.</p>
      </aside>
    </form>
  );
}
