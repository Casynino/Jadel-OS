"use server";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";

export type OrderResult =
  | { ok: true; token: string }
  | { ok: false; message: string; errors?: Record<string, string>; removed?: string[] };

const lineSchema = z.object({
  productId: z.string().min(1).max(40),
  qty: z.number().int().min(1).max(50),
  size: z.string().max(40).optional(),
  colour: z.string().max(40).optional(),
});

const customerSchema = z.object({
  customerName: z.string().trim().min(2, "Enter your full name").max(120),
  phone: z.string().trim().min(7, "Enter a phone number we can WhatsApp").max(30).regex(/^[+\d][\d\s()-]{6,}$/, "Enter a valid phone number"),
  email: z.string().trim().max(160).email("Enter a valid email").optional().or(z.literal("")),
  fulfilment: z.enum(["DELIVERY", "PICKUP"]),
  address: z.string().trim().max(300).optional(),
  area: z.string().trim().max(120).optional(),
  notes: z.string().trim().max(1000).optional(),
});

const RATE_LIMIT = 5;
const WINDOW_MIN = 10;

export async function placeOrder(input: { lines: unknown; customer: unknown }): Promise<OrderResult> {
  const c = customerSchema.safeParse(input.customer);
  const errors: Record<string, string> = {};
  if (!c.success) for (const i of c.error.issues) errors[String(i.path[0])] ??= i.message;
  const raw = (input.customer ?? {}) as Record<string, unknown>;
  if (raw.fulfilment === "DELIVERY") {
    if (!String(raw.address ?? "").trim()) errors.address ??= "Enter your delivery address";
    if (!String(raw.area ?? "").trim()) errors.area ??= "Enter your suburb / area in Harare";
  }
  if (!c.success || Object.keys(errors).length) return { ok: false, message: "Please check your details.", errors };

  const lines = z.array(lineSchema).min(1, "Your cart is empty").max(30).safeParse(input.lines);
  if (!lines.success) return { ok: false, message: "Your cart could not be read. Please refresh and try again." };

  // Re-read every product and price from the database. Never trust prices sent by the browser.
  const ids = [...new Set(lines.data.map((l) => l.productId))];
  const products = await db.product.findMany({ where: { id: { in: ids } } });
  const byId = new Map(products.map((p) => [p.id, p]));

  const removed: string[] = [];
  const items: { productId: string; productName: string; unitPriceCents: number; quantity: number; size: string | null; colour: string | null; lineTotalCents: number }[] = [];
  let currency: string | null = null;
  for (const l of lines.data) {
    const p = byId.get(l.productId);
    if (!p || !p.published || p.priceCents == null || p.stockStatus === "OUT_OF_STOCK") { removed.push(p?.name ?? "An item"); continue; }
    if (p.sizes.length && (!l.size || !p.sizes.includes(l.size))) return { ok: false, message: `Choose a size for ${p.name}.` };
    if (p.colours.length && (!l.colour || !p.colours.includes(l.colour))) return { ok: false, message: `Choose a colour for ${p.name}.` };
    if (currency && currency !== p.currency) return { ok: false, message: "Items in different currencies can’t be ordered together. Please order them separately." };
    currency = p.currency;
    items.push({
      productId: p.id, productName: p.name, unitPriceCents: p.priceCents, quantity: l.qty,
      size: p.sizes.length ? l.size! : null, colour: p.colours.length ? l.colour! : null, lineTotalCents: p.priceCents * l.qty,
    });
  }
  if (removed.length) return { ok: false, message: "Some items are no longer available and were removed from your order. Please review your cart.", removed };
  if (!items.length || !currency) return { ok: false, message: "Your cart is empty." };

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  const ipHash = createHash("sha256").update(`${ip}:${process.env.SESSION_SECRET ?? ""}`).digest("hex").slice(0, 32);
  const recent = await db.order.count({ where: { ipHash, createdAt: { gte: new Date(Date.now() - WINDOW_MIN * 60_000) } } });
  if (recent >= RATE_LIMIT) return { ok: false, message: "Too many orders in a short time. Please wait a few minutes or contact us on WhatsApp." };

  const s = await getSettings();
  const d = c.data;
  const flatFee = s.delivery_fee_harare && /^\d+(\.\d{1,2})?$/.test(s.delivery_fee_harare) ? Math.round(Number(s.delivery_fee_harare) * 100) : null;
  const subtotalCents = items.reduce((a, i) => a + i.lineTotalCents, 0);

  const order = await db.order.create({
    data: {
      fulfilment: d.fulfilment, customerName: d.customerName, phone: d.phone, email: d.email || null,
      address: d.fulfilment === "DELIVERY" ? d.address : null, area: d.fulfilment === "DELIVERY" ? d.area : null,
      city: d.fulfilment === "DELIVERY" ? "Harare" : null, notes: d.notes || null,
      currency, subtotalCents,
      // Pickup has no delivery charge. Delivery fee stays null ("to be confirmed") unless a flat fee is configured.
      deliveryFeeCents: d.fulfilment === "PICKUP" ? 0 : flatFee,
      ipHash,
      items: { create: items },
      events: { create: { actor: "Customer (website)", action: "Order placed" } },
    },
    select: { publicToken: true },
  });
  return { ok: true, token: order.publicToken };
}
