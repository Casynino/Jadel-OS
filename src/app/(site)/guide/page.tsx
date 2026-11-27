import type { Metadata } from "next";
import Link from "next/link";
import { Label } from "@/components/Label";

export const metadata: Metadata = {
  title: "How to order",
  description: "How to order from JADEL FA Sports in four steps, and what happens after you order.",
  alternates: { canonical: "/guide" },
};

const PANEL = "overflow-hidden rounded-2xl bg-[#0b1220]/90 ring-1 ring-white/10";

const STEPS = [
  ["Pick your gear", "Open the shop. Swipe the deals rail or browse all products, then tap what you like."],
  ["Add it to your bag", "Choose your size and tap Add to bag. Open the bag and tap Checkout."],
  ["Tell us where", "Enter your name and phone. Choose delivery (Harare only) or collect in store."],
  ["Send it on WhatsApp", "Tap Place order. WhatsApp opens with your order ready to send to the shop."],
];
const AFTER = [
  ["We confirm", "The shop checks stock and tells you the delivery fee."],
  ["You pay", "There is no online payment. You pay the shop directly and we confirm it."],
  ["We pack", "Your order is packed and marked ready."],
  ["Delivered or collected", "We deliver in Harare, or you collect from the shop."],
];
const FILMS = [
  { src: "/videos/jadel-how-to-order.mp4", poster: "/videos/jadel-how-to-order.jpg", title: "How to order", text: "The four steps, in 46 seconds." },
  { src: "/videos/jadel-intro.mp4", poster: "/videos/jadel-intro.jpg", title: "The new JADEL website", text: "A one-minute tour of the Academy, the shop and more." },
];

export default function GuidePage() {
  return (
    <div data-page="guide" className="container-x pb-20 text-white">
      <header className="pb-8 pt-8 sm:pt-12">
        <Label dark tone="shop">Guide</Label>
        <h1 className="ac-display ac-heavy mt-3 text-[3.25rem] leading-[0.92] sm:text-7xl">How to order</h1>
        <p className="mt-4 max-w-xl text-base text-white/80 sm:text-lg">Four easy steps. No online payment: your order goes to the shop on WhatsApp.</p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <section className={`${PANEL} p-5 sm:p-8`}>
          <h2 className="ac-display text-4xl">The four steps</h2>
          <ol className="mt-5 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="flex gap-4">
                <span className="ac-display grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-ac-yellow text-2xl text-ac-deep">{i + 1}</span>
                <div><h3 className="text-base font-semibold">{title}</h3><p className="mt-1 text-[15px] leading-relaxed text-white/70">{text}</p></div>
              </li>
            ))}
          </ol>
          <div className="mt-8"><Link href="/shop" className="btn btn-shop">Go to the shop</Link></div>
        </section>

        <section className={`${PANEL} p-5 sm:p-8`}>
          <h2 className="ac-display text-4xl">After you order</h2>
          <ol className="mt-5 grid gap-4">
            {AFTER.map(([title, text], i) => (
              <li key={title} className="flex gap-3 border-b border-white/[0.08] pb-4 last:border-0 last:pb-0">
                <span className="mt-0.5 text-sm font-semibold tabular-nums text-white/45">{i + 1}</span>
                <div><h3 className="text-[15px] font-semibold">{title}</h3><p className="mt-0.5 text-sm leading-relaxed text-white/65">{text}</p></div>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-sm text-white/60">Your order has a number and its own page, so you can follow each step.</p>
        </section>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        {FILMS.map((f) => (
          <section key={f.src} className={`${PANEL} grid grid-cols-[9rem_1fr] items-center gap-5 p-4 sm:grid-cols-[11rem_1fr] sm:p-5`}>
            <video controls playsInline preload="none" poster={f.poster} className="aspect-[9/16] w-full rounded-xl bg-black object-cover">
              <source src={f.src} type="video/mp4" />
            </video>
            <div><h2 className="ac-display text-3xl sm:text-4xl">{f.title}</h2><p className="mt-2 text-[15px] text-white/70">{f.text}</p></div>
          </section>
        ))}
      </div>
    </div>
  );
}
