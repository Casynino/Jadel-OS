import type { Metadata } from "next";
import { Checkout } from "@/components/shop/Checkout";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const s = await getSettings();
  const fee = s.delivery_fee_harare && /^\d+(\.\d{1,2})?$/.test(s.delivery_fee_harare) ? Math.round(Number(s.delivery_fee_harare) * 100) : null;
  return (
    <section className="container-x py-10 lg:py-14">
      <h1 className="ac-display text-5xl text-sr-navy sm:text-6xl">Checkout</h1>
      <div className="mt-8"><Checkout deliveryFeeCents={fee} /></div>
    </section>
  );
}
