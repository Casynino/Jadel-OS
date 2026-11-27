import type { Metadata } from "next";
import { CartPage } from "@/components/shop/CartPage";

export const metadata: Metadata = { title: "Your bag", robots: { index: false } };

export default function Cart() {
  return (
    <section className="container-x py-10 lg:py-14">
      <h1 className="ac-display text-5xl text-sr-navy">Your bag</h1>
      <div className="mt-8"><CartPage /></div>
    </section>
  );
}
