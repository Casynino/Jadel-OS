"use server";
// Every change to an order. Each action re-reads the order, checks the rule, writes the change only if the
// order is still as it was (no double approval), and records who did it.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Order, Prisma } from "@prisma/client";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { nextStage, PAYMENT_METHODS, stages, STATUS_LABEL } from "@/lib/order-flow";

class Rule extends Error {}
type Change = { data: Prisma.OrderUpdateManyMutationInput; log: string };

async function act(id: string, form: FormData, decide: (o: Order, actor: string) => Change | null) {
  const user = await requireUser("ADMIN");
  const asked = String(form.get("back") ?? "");
  const back = /^\/admin\/orders(\/[a-z0-9]+)?(\?[\w=&-]*)?$/i.test(asked) ? asked : `/admin/orders/${id}`;
  const to = (key: "error" | "saved", value: string) => `${back}${back.includes("?") ? "&" : "?"}${key}=${encodeURIComponent(value)}`;
  const actor = `${user.name} (${user.email})`;
  let error: string | null = null;
  try {
    await db.$transaction(async (tx) => {
      const o = await tx.order.findUnique({ where: { id } });
      if (!o) throw new Rule("Order not found.");
      const change = decide(o, actor);
      if (!change) return;
      const done = await tx.order.updateMany({ where: { id, updatedAt: o.updatedAt }, data: change.data });
      if (done.count !== 1) throw new Rule("Someone else changed this order just now. Check it and try again.");
      await tx.orderEvent.create({ data: { orderId: id, actor, action: change.log } });
    });
  } catch (e) {
    if (!(e instanceof Rule)) throw e;
    error = e.message;
  }
  revalidatePath("/admin", "layout");
  redirect(error ? to("error", error) : to("saved", "1"));
}

const text = (form: FormData, name: string, max = 200) => String(form.get(name) ?? "").trim().slice(0, max);
const need = (value: string, message: string) => { if (!value) throw new Rule(message); return value; };

export async function setDeliveryFee(id: string, form: FormData) {
  await act(id, form, (o) => {
    if (o.fulfilment !== "DELIVERY") throw new Rule("A collection order has no delivery fee.");
    if (o.paymentStatus !== "UNPAID") throw new Rule("The fee is locked once payment has been approved.");
    const raw = text(form, "deliveryFee", 12);
    if (!/^(\d{1,6}(\.\d{1,2})?)?$/.test(raw)) throw new Rule("Delivery fee must be a number like 5 or 5.50, or empty.");
    const fee = raw ? Math.round(Number(raw) * 100) : null;
    if (fee === o.deliveryFeeCents) return null;
    const show = (c: number | null) => (c == null ? "not set" : formatPrice(c, o.currency));
    return { data: { deliveryFeeCents: fee }, log: `Delivery fee: ${show(o.deliveryFeeCents)} → ${show(fee)}` };
  });
}

/** The accounting step: staff confirm the money has arrived. Only this makes an order count as revenue. */
export async function approvePayment(id: string, form: FormData) {
  await act(id, form, (o, actor) => {
    if (o.paymentStatus !== "UNPAID") throw new Rule("This order’s payment is already recorded.");
    if (o.status === "CANCELLED" || o.status === "ISSUE") throw new Rule("Reopen the order before approving payment.");
    if (o.deliveryFeeCents == null) throw new Rule("Set the delivery fee first, so the total is known.");
    const method = z.enum(PAYMENT_METHODS).safeParse(form.get("method"));
    if (!method.success) throw new Rule("Choose how the money was paid.");
    if (form.get("received") !== "on") throw new Rule("Tick the box to confirm the money has been received.");
    const ref = text(form, "reference", 80);
    const total = formatPrice(o.subtotalCents + o.deliveryFeeCents, o.currency);
    return {
      data: { paymentStatus: "PAID", paidAt: new Date(), paidBy: actor, paymentMethod: method.data, paymentRef: ref || null, status: o.status === "PENDING" ? "CONFIRMED" : o.status },
      log: `Payment approved: ${total} by ${method.data}${ref ? ` (ref ${ref})` : ""}`,
    };
  });
}

/** For an approval entered by mistake, before packing starts. The history keeps both entries. */
export async function reverseApproval(id: string, form: FormData) {
  await act(id, form, (o) => {
    if (o.paymentStatus !== "PAID" || (o.status !== "CONFIRMED" && o.status !== "PENDING")) throw new Rule("An approval can only be reversed before packing starts. Use a refund instead.");
    const why = need(text(form, "reason"), "Say why the approval is being reversed.");
    return { data: { paymentStatus: "UNPAID", paidAt: null, paidBy: null, paymentMethod: null, paymentRef: null, status: "PENDING" }, log: `Payment approval reversed: ${why}` };
  });
}

export async function advanceOrder(id: string, form: FormData) {
  await act(id, form, (o) => {
    const next = nextStage(o);
    // `to` is what the button said; if the order has moved since, do nothing rather than skip a step
    if (!next || next.key !== form.get("to")) throw new Rule(o.paymentStatus === "PAID" ? "This order has already moved on." : "Approve the payment first.");
    return { data: { status: next.key }, log: `Status: ${next.label}` };
  });
}

export async function flagIssue(id: string, form: FormData) {
  await act(id, form, (o) => {
    if (o.status === "ISSUE" || o.status === "CANCELLED") throw new Rule("This order can’t be flagged.");
    const why = need(text(form, "reason"), "Describe the problem.");
    return { data: { status: "ISSUE", issueFrom: o.status }, log: `Issue flagged: ${why}` };
  });
}

export async function reopenOrder(id: string, form: FormData) {
  await act(id, form, (o) => {
    if (o.status !== "ISSUE" && o.status !== "CANCELLED") throw new Rule("Only an issue or cancelled order can be reopened.");
    if (o.paymentStatus === "REFUNDED") throw new Rule("A refunded order stays closed. Place a new order instead.");
    const to = o.status === "ISSUE" ? (o.issueFrom ?? "PENDING") : "PENDING";
    return { data: { status: to, issueFrom: null }, log: `Reopened at ${stages(o.fulfilment).find((s) => s.key === to)?.label ?? STATUS_LABEL[to]}` };
  });
}

export async function cancelOrder(id: string, form: FormData) {
  await act(id, form, (o) => {
    if (o.status === "CANCELLED" || o.status === "COMPLETED") throw new Rule("This order can’t be cancelled.");
    if (o.paymentStatus === "PAID") throw new Rule("This order is paid. Record the refund first.");
    const why = need(text(form, "reason"), "Say why the order is cancelled.");
    return { data: { status: "CANCELLED", issueFrom: null }, log: `Cancelled: ${why}` };
  });
}

export async function refundOrder(id: string, form: FormData) {
  await act(id, form, (o) => {
    if (o.paymentStatus !== "PAID") throw new Rule("Only a paid order can be refunded.");
    const why = need(text(form, "reason"), "Say why the money was returned.");
    if (form.get("returned") !== "on") throw new Rule("Tick the box to confirm the money has been returned.");
    return {
      data: { paymentStatus: "REFUNDED", refundedAt: new Date(), status: o.status === "COMPLETED" ? "COMPLETED" : "CANCELLED", issueFrom: null },
      log: `Refunded: ${why}`,
    };
  });
}

export async function saveDelivery(id: string, form: FormData) {
  await act(id, form, (o) => {
    const courier = text(form, "courier", 80) || null;
    const courierRef = text(form, "courierRef", 80) || null;
    if (courier === o.courier && courierRef === o.courierRef) return null;
    return { data: { courier, courierRef }, log: `Delivery by ${courier ?? "not set"}${courierRef ? ` (${courierRef})` : ""}` };
  });
}

export async function saveNotes(id: string, form: FormData) {
  await act(id, form, (o) => {
    const notes = text(form, "internalNotes", 2000) || null;
    return notes === o.internalNotes ? null : { data: { internalNotes: notes }, log: "Internal notes updated" };
  });
}
