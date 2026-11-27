"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { PAYMENT_LABEL, STATUS_LABEL } from "@/lib/orders";

const schema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "OUT_FOR_DELIVERY", "READY_FOR_PICKUP", "COMPLETED", "CANCELLED"]),
  paymentStatus: z.enum(["UNPAID", "PAID", "REFUNDED"]),
  deliveryFee: z.string().trim().regex(/^(\d{1,6}(\.\d{1,2})?)?$/, "Delivery fee must be a number like 5 or 5.50, or empty"),
  internalNotes: z.string().trim().max(2000),
});

export async function updateOrder(id: string, form: FormData) {
  const user = await requireUser("ADMIN");
  const back = `/admin/orders/${id}`;
  const p = schema.safeParse({
    status: form.get("status"), paymentStatus: form.get("paymentStatus"),
    deliveryFee: form.get("deliveryFee") ?? "", internalNotes: form.get("internalNotes") ?? "",
  });
  if (!p.success) redirect(`${back}?error=${encodeURIComponent(p.error.issues[0].message)}`);
  const d = p.data;

  const o = await db.order.findUnique({ where: { id } });
  if (!o) redirect("/admin/orders?error=Order+not+found");
  if (d.paymentStatus === "REFUNDED" && o.paymentStatus !== "PAID" && o.paymentStatus !== "REFUNDED") redirect(`${back}?error=${encodeURIComponent("Only a paid order can be marked refunded")}`);
  if (o.fulfilment === "PICKUP" && d.status === "OUT_FOR_DELIVERY") redirect(`${back}?error=${encodeURIComponent("A collection order can’t be out for delivery")}`);
  if (o.fulfilment === "DELIVERY" && d.status === "READY_FOR_PICKUP") redirect(`${back}?error=${encodeURIComponent("A delivery order can’t be ready for pickup")}`);

  const fee = o.fulfilment === "PICKUP" ? 0 : d.deliveryFee ? Math.round(Number(d.deliveryFee) * 100) : null;
  const actor = `${user.name} (${user.email})`;
  const events: string[] = [];
  if (d.status !== o.status) events.push(`Status: ${STATUS_LABEL[o.status]} → ${STATUS_LABEL[d.status]}`);
  if (d.paymentStatus !== o.paymentStatus) events.push(`Payment: ${PAYMENT_LABEL[o.paymentStatus]} → ${PAYMENT_LABEL[d.paymentStatus]}`);
  if (fee !== o.deliveryFeeCents) events.push(`Delivery fee: ${o.deliveryFeeCents == null ? "not set" : formatPrice(o.deliveryFeeCents, o.currency)} → ${fee == null ? "not set" : formatPrice(fee, o.currency)}`);
  if ((o.internalNotes ?? "") !== d.internalNotes) events.push("Internal notes updated");

  if (events.length) {
    await db.$transaction([
      db.order.update({
        where: { id },
        data: {
          status: d.status, paymentStatus: d.paymentStatus, deliveryFeeCents: fee, internalNotes: d.internalNotes || null,
          paidAt: d.paymentStatus === "PAID" ? (o.paidAt ?? new Date()) : d.paymentStatus === "UNPAID" ? null : o.paidAt,
        },
      }),
      db.orderEvent.createMany({ data: events.map((action) => ({ orderId: id, actor, action })) }),
    ]);
  }
  revalidatePath("/admin/orders");
  redirect(`${back}?saved=1`);
}
