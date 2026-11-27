"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { EXPENSE_CATEGORIES } from "@/lib/finance";
import { PAYMENT_METHODS } from "@/lib/order-flow";
import { getSettings } from "@/lib/settings";
import { dayKey } from "@/lib/time";

const BACK = "/admin/finance?tab=expenses";
const fail = (m: string) => redirect(`${BACK}&error=${encodeURIComponent(m)}`);

const schema = z.object({
  spentOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose the date"),
  category: z.enum(EXPENSE_CATEGORIES, { message: "Choose a category" }),
  description: z.string().trim().min(3, "Say what the money was for").max(200),
  amount: z.string().trim().regex(/^\d{1,7}(\.\d{1,2})?$/, "Amount must be a number like 25 or 25.50"),
  method: z.enum(PAYMENT_METHODS, { message: "Choose which account paid" }),
  reference: z.string().trim().max(80),
});

export async function addExpense(form: FormData) {
  const user = await requireUser("ADMIN");
  const p = schema.safeParse(Object.fromEntries(["spentOn", "category", "description", "amount", "method", "reference"].map((k) => [k, form.get(k) ?? ""])));
  if (!p.success) fail(p.error.issues[0].message);
  const d = p.data!;
  const cents = Math.round(Number(d.amount) * 100);
  if (!cents) fail("Amount must be more than zero");
  const at = new Date(`${d.spentOn}T10:00:00Z`); // midday in Harare
  if (Number.isNaN(at.getTime()) || d.spentOn > dayKey(new Date())) fail("The date can’t be in the future");
  const s = await getSettings();
  await db.expense.create({ data: { spentOn: at, category: d.category, description: d.description, amountCents: cents, currency: s.shop_currency || "USD", method: d.method, reference: d.reference || null, createdBy: `${user.name} (${user.email})` } });
  revalidatePath("/admin", "layout");
  redirect(`${BACK}&saved=1`);
}

export async function voidExpense(id: string, form: FormData) {
  const user = await requireUser("ADMIN");
  const reason = String(form.get("reason") ?? "").trim().slice(0, 200);
  if (!reason) fail("Say why the expense is being voided");
  const done = await db.expense.updateMany({ where: { id, voidedAt: null }, data: { voidedAt: new Date(), voidedBy: `${user.name} (${user.email})`, voidReason: reason } });
  if (!done.count) fail("That expense is already voided");
  revalidatePath("/admin", "layout");
  redirect(`${BACK}&saved=1`);
}
