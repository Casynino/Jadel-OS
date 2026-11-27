// The shop's books, worked out from two real records only: payments staff approved on orders (and their refunds),
// and expenses staff entered. Nothing here is estimated.
import "server-only";
import { db } from "./db";
import { orderRef, orderTotal } from "./orders";
import { getSettings } from "./settings";
import { dayKey, monthKey } from "./time";

export const EXPENSE_CATEGORIES = ["Stock purchase", "Delivery and transport", "Rent", "Salaries and allowances", "Marketing", "Utilities and airtime", "Equipment", "Academy costs", "Other"] as const;

export type Entry = {
  id: string; at: Date; kind: "sale" | "refund" | "expense"; title: string; detail: string; method: string;
  cents: number; // positive = money in, negative = money out
  href: string | null;
};

export async function getLedger() {
  const [orders, expenses, s] = await Promise.all([
    db.order.findMany({ where: { paidAt: { not: null } } }),
    db.expense.findMany({ where: { voidedAt: null } }),
    getSettings(),
  ]);
  const currency = s.shop_currency || "USD";
  const entries: Entry[] = [];
  let otherCurrency = 0;
  for (const o of orders) {
    const total = orderTotal(o);
    if (total == null || !o.paidAt) continue;
    if (o.currency !== currency) { otherCurrency++; continue; }
    const base = { method: o.paymentMethod ?? "Not stated", detail: o.customerName, href: `/admin/orders/${o.id}` };
    entries.push({ ...base, id: `${o.id}-in`, at: o.paidAt, kind: "sale", title: `Order ${orderRef(o.number)}`, cents: total });
    if (o.paymentStatus === "REFUNDED") entries.push({ ...base, id: `${o.id}-out`, at: o.refundedAt ?? o.updatedAt, kind: "refund", title: `Refund ${orderRef(o.number)}`, cents: -total });
  }
  for (const e of expenses) {
    if (e.currency !== currency) { otherCurrency++; continue; }
    entries.push({ id: e.id, at: e.spentOn, kind: "expense", title: e.category, detail: e.description, method: e.method, cents: -e.amountCents, href: null });
  }
  entries.sort((a, b) => b.at.getTime() - a.at.getTime());
  return { entries, currency, otherCurrency };
}

export type Totals = { sales: number; refunds: number; received: number; expenses: number; net: number };

export function totals(list: Entry[]): Totals {
  const sum = (k: Entry["kind"]) => list.filter((e) => e.kind === k).reduce((a, e) => a + Math.abs(e.cents), 0);
  const sales = sum("sale"), refunds = sum("refund"), expenses = sum("expense");
  return { sales, refunds, received: sales - refunds, expenses, net: sales - refunds - expenses };
}

export const RANGES = [["today", "Today"], ["week", "7 days"], ["month", "This month"], ["all", "All time"]] as const;
export type Range = (typeof RANGES)[number][0];
export const asRange = (v: string | undefined, fallback: Range = "month"): Range => (RANGES.some(([k]) => k === v) ? (v as Range) : fallback);

export function inRange(at: Date, range: Range, now = new Date()) {
  if (range === "all") return true;
  if (range === "today") return dayKey(at) === dayKey(now);
  if (range === "week") return dayKey(at) >= dayKey(new Date(now.getTime() - 6 * 86_400_000)) && dayKey(at) <= dayKey(now);
  return monthKey(at) === monthKey(now);
}

/** The last `n` days, oldest first, with money in and money out on each. */
export function daily(list: Entry[], n = 30, now = new Date()) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(now.getTime() - (n - 1 - i) * 86_400_000);
    const key = dayKey(d);
    const day = list.filter((e) => dayKey(e.at) === key);
    return {
      label: d.toLocaleDateString("en-GB", { timeZone: "Africa/Harare", day: "numeric", month: "short" }),
      in: day.filter((e) => e.cents > 0).reduce((a, e) => a + e.cents, 0),
      out: -day.filter((e) => e.cents < 0).reduce((a, e) => a + e.cents, 0),
    };
  });
}

export function monthly(list: Entry[], n = 6, now = new Date()) {
  const [y, m] = monthKey(now).split("-").map(Number);
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(Date.UTC(y, m - 1 - (n - 1 - i), 15));
    const key = d.toISOString().slice(0, 7);
    const month = list.filter((e) => monthKey(e.at) === key);
    const inn = month.filter((e) => e.cents > 0).reduce((a, e) => a + e.cents, 0);
    const out = -month.filter((e) => e.cents < 0).reduce((a, e) => a + e.cents, 0);
    return { key, label: d.toLocaleDateString("en-GB", { month: "short" }), in: inn, out, left: inn - out };
  });
}

/** Group entries by anything, biggest first. */
export function group<T>(list: T[], key: (x: T) => string, value: (x: T) => number) {
  const m = new Map<string, { value: number; count: number }>();
  for (const x of list) { const g = m.get(key(x)) ?? { value: 0, count: 0 }; g.value += value(x); g.count++; m.set(key(x), g); }
  return [...m].map(([name, g]) => ({ name, ...g })).sort((a, b) => b.value - a.value);
}
