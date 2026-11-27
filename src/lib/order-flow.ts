// The order pipeline, shared by the shop admin, the customer's order page and the server rules.
// New order → Payment confirmed → Packaging → Ready → In transit → Delivered (collections skip transit).
import type { Fulfilment, OrderStatus, PaymentStatus } from "@prisma/client";

export type FlowOrder = { status: OrderStatus; paymentStatus: PaymentStatus; fulfilment: Fulfilment; issueFrom?: OrderStatus | null };

export const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "New order", CONFIRMED: "Payment confirmed", PACKING: "Packaging", READY_FOR_PICKUP: "Ready",
  OUT_FOR_DELIVERY: "In transit", COMPLETED: "Completed", ISSUE: "Issue", CANCELLED: "Cancelled",
};
export const PAYMENT_LABEL = { UNPAID: "Unpaid", PAID: "Paid", REFUNDED: "Refunded" } as const;
export const PAYMENT_METHODS = ["Cash", "EcoCash", "Bank transfer", "Card / swipe", "Other"] as const;

export const STATUS_COLOR: Record<OrderStatus, string> = {
  PENDING: "#38bdf8", CONFIRMED: "#60a5fa", PACKING: "#fbbf24", READY_FOR_PICKUP: "#facc15",
  OUT_FOR_DELIVERY: "#a78bfa", COMPLETED: "#34d399", ISSUE: "#fb7185", CANCELLED: "#8b93a7",
};

export type Stage = { key: OrderStatus; label: string; short: string };

export function stages(fulfilment: Fulfilment): Stage[] {
  const delivery = fulfilment === "DELIVERY";
  return [
    { key: "PENDING", label: "New order", short: "Ordered" },
    { key: "CONFIRMED", label: "Payment confirmed", short: "Paid" },
    { key: "PACKING", label: "Packaging", short: "Packing" },
    { key: "READY_FOR_PICKUP", label: delivery ? "Ready to send" : "Ready to collect", short: "Ready" },
    ...(delivery ? [{ key: "OUT_FOR_DELIVERY" as const, label: "In transit", short: "On the way" }] : []),
    { key: "COMPLETED", label: delivery ? "Delivered" : "Collected", short: delivery ? "Delivered" : "Collected" },
  ];
}

/** Where an order stands on its pipeline; -1 when cancelled. An unpaid order never reads as "payment confirmed". */
export function stageIndex(o: FlowOrder): number {
  const status = o.status === "ISSUE" ? (o.issueFrom ?? "PENDING") : o.status;
  if (status === "CANCELLED") return -1;
  if (status === "PENDING" || status === "CONFIRMED") return o.paymentStatus === "PAID" ? 1 : 0;
  return stages(o.fulfilment).findIndex((s) => s.key === status);
}

/** The one step staff can move to next. Payment is its own approval, so there is no "next" until it is paid. */
export function nextStage(o: FlowOrder): Stage | null {
  if (o.status === "ISSUE" || o.status === "CANCELLED" || o.status === "COMPLETED" || o.paymentStatus !== "PAID") return null;
  const i = stageIndex(o);
  return i >= 1 ? (stages(o.fulfilment)[i + 1] ?? null) : null;
}

export function stateName(o: FlowOrder): string {
  if (o.status === "ISSUE" || o.status === "CANCELLED") return STATUS_LABEL[o.status];
  return stages(o.fulfilment)[stageIndex(o)]?.label ?? STATUS_LABEL[o.status];
}

/** The colour and filter bucket an order belongs to. */
export function bucket(o: FlowOrder): "new" | "paid" | "packing" | "transit" | "done" | "issue" | "cancelled" {
  if (o.status === "ISSUE") return "issue";
  if (o.status === "CANCELLED") return "cancelled";
  if (o.status === "COMPLETED") return "done";
  if (o.status === "OUT_FOR_DELIVERY") return "transit";
  if (o.status === "PACKING" || o.status === "READY_FOR_PICKUP") return "packing";
  return o.paymentStatus === "PAID" ? "paid" : "new";
}
export const BUCKET_COLOR = { new: "#38bdf8", paid: "#60a5fa", packing: "#fbbf24", transit: "#a78bfa", done: "#34d399", issue: "#fb7185", cancelled: "#8b93a7" } as const;
