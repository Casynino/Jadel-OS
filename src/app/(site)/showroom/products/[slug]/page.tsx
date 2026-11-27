import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Shirt } from "lucide-react";
import { db } from "@/lib/db";
import { categoryByKey } from "@/lib/content";
import { formatPrice, STOCK_LABEL } from "@/lib/format";
import { getSettings } from "@/lib/settings";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { EnquiryForm } from "@/components/EnquiryForm";

export const revalidate = 300;

const getProduct = (slug: string) =>
  db.product.findFirst({ where: { slug, published: true }, include: { images: { orderBy: { sortOrder: "asc" } } } });

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  return { title: `${p.name} — JADEL Showroom`, description: p.description?.slice(0, 155) ?? `${p.name} from JADEL Showroom.`, alternates: { canonical: `/showroom/products/${p.slug}` }, openGraph: { images: p.images[0] ? [p.images[0].url] : [] } };
}

function Chips({ label, values }: { label: string; values: string[] }) {
  if (!values.length) return null;
  return (
    <div>
      <p className="text-sm font-semibold text-sr-navy">{label}</p>
      <ul className="mt-2 flex flex-wrap gap-2">{values.map((v) => <li key={v} className="rounded-md border border-line px-3 py-1.5 text-sm">{v}</li>)}</ul>
    </div>
  );
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const s = await getSettings();
  const cat = categoryByKey(p.category);
  const price = formatPrice(p.priceCents, p.currency);
  const stock = STOCK_LABEL[p.stockStatus];

  return (
    <section className="container-x py-10 lg:py-14">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/showroom/catalogue" className="hover:underline">Catalogue</Link> / <Link href={`/showroom/catalogue/${cat.slug}`} className="hover:underline">{cat.name}</Link>
      </nav>
      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="grid gap-3">
          <div className="relative aspect-square overflow-hidden rounded-md bg-sr-mist">
            {p.images[0] ? <Image src={p.images[0].url} alt={p.images[0].alt} fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
              : <div className="grid h-full place-items-center text-sr-navy/25"><Shirt className="h-20 w-20" aria-hidden /><span className="sr-only">Photo coming soon</span></div>}
          </div>
          {p.images.length > 1 && (
            <ul className="grid grid-cols-4 gap-3">
              {p.images.slice(1).map((im) => <li key={im.id} className="relative aspect-square overflow-hidden rounded-md bg-sr-mist"><Image src={im.url} alt={im.alt} fill sizes="12vw" className="object-cover" /></li>)}
            </ul>
          )}
        </div>
        <div>
          <p className="text-sm font-semibold text-sr-red">{cat.name}</p>
          <h1 className="sr-display mt-1 text-4xl text-sr-navy">{p.name}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <p className="text-2xl font-bold text-sr-navy">{price ?? <span className="text-lg font-medium text-muted">Price on request</span>}</p>
            {stock && <span className="rounded bg-sr-mist px-2 py-1 text-xs font-semibold text-sr-navy">{stock}</span>}
          </div>
          {p.description && <p className="mt-6 whitespace-pre-line text-ink/80">{p.description}</p>}
          <div className="mt-6 grid gap-5">
            <Chips label="Sizes" values={p.sizes} />
            <Chips label="Colours" values={p.colours} />
            <Chips label="Options" values={p.variations} />
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <WhatsAppButton number={s.showroom_whatsapp} label="Order on WhatsApp" text={`Hello JADEL Showroom, I’m interested in: ${p.name}. Size: ___ Colour: ___ Quantity: ___`} />
          </div>
          <div className="mt-10 rounded-md bg-sr-mist p-6">
            <h2 className="sr-display text-xl text-sr-navy">Enquire about this product</h2>
            <div className="mt-4">
              <EnquiryForm type="SHOWROOM_PRODUCT" tone="showroom" submitLabel="Send enquiry"
                fields={[
                  { name: "productRef", label: "Product", defaultValue: p.name, full: true },
                  { name: "name", label: "Your name", required: true },
                  { name: "phone", label: "Phone / WhatsApp", type: "tel", hint: "Phone or email is required" },
                  { name: "email", label: "Email", type: "email" },
                  { name: "quantity", label: "Quantity" },
                  { name: "message", label: "Size, colour and any questions", type: "textarea" },
                ]} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
