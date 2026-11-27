import type { Order, OrderItem } from "@prisma/client";
import { formatPrice, whatsappLink } from "./format";

export const orderRef = (n: number) => `JDL-${String(n).padStart(5, "0")}`;

export function orderTotal(o: Pick<Order, "subtotalCents" | "deliveryFeeCents">) {
  return o.deliveryFeeCents == null ? null : o.subtotalCents + o.deliveryFeeCents;
}

export function orderWhatsappText(o: Order & { items: OrderItem[] }, siteUrl: string) {
  const m = (c: number) => formatPrice(c, o.currency)!;
  const lines = o.items.map((i) => `• ${i.quantity} × ${i.productName}${i.size ? ` (Size ${i.size})` : ""}${i.colour ? ` (${i.colour})` : ""} — ${m(i.lineTotalCents)}`);
  const total = orderTotal(o);
  return [
    `Hello JADEL Sports Shop, I’d like to confirm my order ${orderRef(o.number)}.`,
    "",
    ...lines,
    "",
    `Subtotal: ${m(o.subtotalCents)}`,
    o.fulfilment === "PICKUP" ? "Collection: I will collect from the shop" : `Delivery: ${o.deliveryFeeCents == null ? "fee to be confirmed" : m(o.deliveryFeeCents)}`,
    total != null ? `Total: ${m(total)}` : "Total: to be confirmed with delivery fee",
    "",
    `Name: ${o.customerName}`,
    o.fulfilment === "DELIVERY" ? `Deliver to: ${o.address}, ${o.area}, Harare` : "",
    o.notes ? `Notes: ${o.notes}` : "",
    `Order link: ${siteUrl}/shop/order/${o.publicToken}`,
  ].filter((x, i, a) => x !== "" || a[i - 1] !== "").join("\n");
}

export const orderWhatsappUrl = (number: string | undefined, o: Order & { items: OrderItem[] }, siteUrl: string) =>
  whatsappLink(number, orderWhatsappText(o, siteUrl));

export const STATUS_LABEL = { PENDING: "Awaiting confirmation", CONFIRMED: "Confirmed", OUT_FOR_DELIVERY: "Out for delivery", READY_FOR_PICKUP: "Ready for pickup", COMPLETED: "Completed", CANCELLED: "Cancelled" } as const;
export const PAYMENT_LABEL = { UNPAID: "Unpaid", PAID: "Paid", REFUNDED: "Refunded" } as const;
