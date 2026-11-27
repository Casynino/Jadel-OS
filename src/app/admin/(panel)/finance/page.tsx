import Link from "next/link";
import { Fragment } from "react";
import { ArrowDownLeft, ArrowUpRight, Banknote, Clock, CreditCard, Download, Landmark, RotateCcw, Smartphone, Wallet } from "lucide-react";
import { AreaChart, Bars, BarChart, Donut, Split } from "@/components/admin/charts";
import { Submit } from "@/components/admin/Submit";
import { CARD, Empty, Panel, Segments, Stat } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { asRange, daily, EXPENSE_CATEGORIES, getLedger, group, inRange, monthly, RANGES, totals, type Entry } from "@/lib/finance";
import { formatPrice } from "@/lib/format";
import { PAYMENT_METHODS } from "@/lib/order-flow";
import { orderTotal } from "@/lib/orders";
import { dayKey, when, whenFull } from "@/lib/time";
import { Flash, inputCls, PageHeader } from "../../ui";
import { addExpense, voidExpense } from "./actions";

const TABS = [["overview", "Overview"], ["cashflow", "Cash flow"], ["expenses", "Expenses"], ["accounts", "Accounts"], ["ledger", "Ledger"]] as const;
const ICON: Record<string, typeof Wallet> = { Cash: Banknote, EcoCash: Smartphone, "Bank transfer": Landmark, "Card / swipe": CreditCard };
const KIND = { sale: ["Payment", "bg-emerald-400/15 text-emerald-300"], refund: ["Refund", "bg-rose-500/15 text-rose-300"], expense: ["Expense", "bg-amber-400/15 text-amber-300"] } as const;

function Moves({ list, money }: { list: Entry[]; money: (c: number) => string }) {
  if (!list.length) return <Empty>No money movements in this period.</Empty>;
  return (
    <ul className="divide-y divide-white/[0.07]">
      {list.map((e) => {
        const row = (
          <>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2 text-sm font-medium">{e.title}<span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${KIND[e.kind][1]}`}>{KIND[e.kind][0]}</span></span>
              <span className="mt-0.5 block truncate text-xs text-white/45">{e.detail} · {e.method} · {when(e.at)}</span>
            </span>
            <span className={`shrink-0 text-sm font-semibold tabular-nums ${e.cents > 0 ? "text-emerald-300" : "text-rose-300"}`}>{e.cents > 0 ? "+" : "−"}{money(Math.abs(e.cents))}</span>
          </>
        );
        return <li key={e.id}>{e.href ? <Link href={e.href} className="flex items-center gap-3 py-3 hover:bg-white/[0.03]">{row}</Link> : <div className="flex items-center gap-3 py-3">{row}</div>}</li>;
      })}
    </ul>
  );
}

export default async function Finance({ searchParams }: { searchParams: Promise<{ tab?: string; range?: string; error?: string; saved?: string }> }) {
  await requireUser("ADMIN");
  const sp = await searchParams;
  const tab = TABS.some(([k]) => k === sp.tab) ? sp.tab! : "overview";
  const range = asRange(sp.range, tab === "overview" ? "all" : "month");
  const [{ entries, currency, otherCurrency }, open, voided] = await Promise.all([
    getLedger(),
    db.order.findMany({ where: { paymentStatus: "UNPAID", status: { not: "CANCELLED" } }, select: { subtotalCents: true, deliveryFeeCents: true, currency: true } }),
    tab === "expenses" ? db.expense.findMany({ orderBy: { spentOn: "desc" }, take: 100 }) : Promise.resolve([]),
  ]);
  const money = (c: number) => formatPrice(c, currency)!;
  const list = entries.filter((e) => inRange(e.at, range));
  const t = totals(list);
  const all = totals(entries);
  const waiting = open.filter((o) => o.currency === currency).reduce((a, o) => a + (orderTotal(o) ?? o.subtotalCents), 0);
  const methods = [...new Set<string>([...PAYMENT_METHODS, ...entries.map((e) => e.method)])];
  const accounts = methods.map((name) => {
    const mine = entries.filter((e) => e.method === name);
    return { name, in: mine.filter((e) => e.cents > 0).reduce((a, e) => a + e.cents, 0), out: -mine.filter((e) => e.cents < 0).reduce((a, e) => a + e.cents, 0), balance: mine.reduce((a, e) => a + e.cents, 0), count: mine.length };
  }).filter((a) => a.count || a.name !== "Other");
  const held = accounts.filter((a) => a.balance > 0).map((a) => ({ name: a.name, value: a.balance }));
  const months = monthly(entries);
  const rangeName = RANGES.find(([k]) => k === range)![1];

  return (
    <>
      <PageHeader title="Finance" text="Built only from approved payments, refunds and the expenses you enter."
        action={<div className="flex flex-wrap gap-2">
          <a href="/admin/finance/export" className="inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold ring-1 ring-white/15 hover:bg-white/10"><Download className="h-4 w-4" aria-hidden />Export</a>
          <Link href="/admin/finance?tab=expenses" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-ac-yellow px-4 text-sm font-semibold text-ac-deep"><ArrowUpRight className="h-4 w-4" aria-hidden />Add expense</Link>
        </div>} />
      <Flash sp={sp} />
      <div className="mb-4 flex flex-col items-start gap-3">
        <Segments pills label="Finance sections" items={TABS} value={tab} href={(k) => `/admin/finance?tab=${k}`} />
        {tab !== "accounts" && <Segments label="Period" items={RANGES} value={range} href={(k) => `/admin/finance?tab=${tab}&range=${k}`} />}
      </div>
      {otherCurrency > 0 && <p className="mb-4 rounded-xl bg-amber-400/10 px-4 py-3 text-sm text-amber-200">{otherCurrency} record(s) in another currency are not included in these {currency} totals.</p>}

      {tab === "overview" && (
        <>
          {/* the sum, written out: sales − refunds − expenses = what is left */}
          <div className={`${CARD} flex flex-col gap-4 p-5 sm:px-6 xl:flex-row xl:items-center`}>
            <div className="shrink-0 xl:border-r xl:border-white/[0.09] xl:pr-8"><p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-white/45">Overview</p><p className="mt-1 text-lg font-semibold">{rangeName}</p></div>
            <div className="grid flex-1 grid-cols-2 items-center gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1.2fr]">
              {([["Sales", t.sales, "approved payments", "#38bdf8", "", ""], ["Refunds", t.refunds, "returned to customers", "#fb7185", "", "−"], ["Expenses", t.expenses, "entered by staff", "#fbbf24", "", "−"], ["What is left", t.net, t.sales ? `${Math.round((t.net / t.sales) * 100)}% of sales` : "nothing sold yet", "#34d399", t.net < 0 ? "text-rose-300" : "text-emerald-300", "="]] as const).map(([l, v, n, dot, cls, sign]) => (
                <Fragment key={l}>
                  {sign && <span aria-hidden className="hidden text-lg text-white/25 lg:block">{sign}</span>}
                  <div className="min-w-0"><p className="flex items-center gap-1.5 text-[13px] text-white/55"><span className="h-1.5 w-1.5 rounded-full" style={{ background: dot }} />{l}</p><p className={`mt-1 break-words text-xl font-semibold tracking-tight tabular-nums sm:text-2xl ${cls}`}>{money(v)}</p><p className="mt-0.5 text-xs text-white/40">{n}</p></div>
                </Fragment>
              ))}
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Cash recorded in accounts" value={money(all.net)} note="all time" icon={Wallet} tone="green" href="/admin/finance?tab=accounts" />
            <Stat label="Waiting for payment" value={money(waiting)} note={`${open.length} open order${open.length === 1 ? "" : "s"}, not counted`} icon={Clock} tone="amber" href="/admin/orders?show=new" />
            <Stat label="Money in" value={money(list.filter((e) => e.cents > 0).reduce((a, e) => a + e.cents, 0))} note={rangeName.toLowerCase()} icon={ArrowDownLeft} tone="blue" />
            <Stat label="Money out" value={money(t.refunds + t.expenses)} note={rangeName.toLowerCase()} icon={ArrowUpRight} tone="red" />
          </div>
          <div className="mt-4 grid gap-4 xl:grid-cols-[1.7fr_1fr]">
            <Panel title="Month by month" text="The last six months" href="/admin/finance?tab=cashflow" link="Cash flow"><BarChart data={months} money={money} /></Panel>
            <Panel title="Where the cash sits" text="Each account’s share" href="/admin/finance?tab=accounts" link="Accounts"><Donut data={held} center={money(held.reduce((a, h) => a + h.value, 0))} caption="held" format={money} /></Panel>
            <Panel title="Latest movements" text="Newest first" href="/admin/finance?tab=ledger" link="Ledger"><Moves list={list.slice(0, 7)} money={money} /></Panel>
            <Panel title="Where the money went" text={`Expenses by category · ${rangeName.toLowerCase()}`} href="/admin/finance?tab=expenses" link="Expenses"><Bars rows={group(list.filter((e) => e.kind === "expense"), (e) => e.title, (e) => -e.cents).map((g) => ({ name: g.name, value: g.value, note: `${g.count}×` }))} format={money} color="#fbbf24" empty="No expenses in this period." /></Panel>
          </div>
        </>
      )}

      {tab === "cashflow" && (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Stat label="Money in" value={money(list.filter((e) => e.cents > 0).reduce((a, e) => a + e.cents, 0))} note={rangeName.toLowerCase()} icon={ArrowDownLeft} tone="green" />
            <Stat label="Money out" value={money(t.refunds + t.expenses)} note={rangeName.toLowerCase()} icon={ArrowUpRight} tone="red" />
            <Stat label="Net movement" value={money(t.net)} note="in minus out" icon={Wallet} tone="blue" accent={t.net < 0 ? "text-rose-300" : "text-emerald-300"} />
          </div>
          <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
            <Panel title="The money, in motion" text="Last 30 days"><AreaChart data={daily(entries)} money={money} /></Panel>
            <Panel title="Six months" text="In, out and what was left">
              <div className="overflow-x-auto"><table className="w-full text-sm tabular-nums">
                <thead><tr className="text-right text-xs text-white/45"><th className="pb-2 text-left font-medium">Month</th><th className="pb-2 font-medium">In</th><th className="pb-2 font-medium">Out</th><th className="pb-2 font-medium">Left</th></tr></thead>
                <tbody className="divide-y divide-white/[0.07]">{months.map((m) => <tr key={m.key} className="text-right"><td className="py-2.5 text-left">{m.label}</td><td className="py-2.5 pl-2 text-emerald-300">{money(m.in)}</td><td className="py-2.5 pl-2 text-rose-300">{money(m.out)}</td><td className="py-2.5 pl-2 font-semibold">{money(m.left)}</td></tr>)}</tbody>
              </table></div>
            </Panel>
            <Panel title="Where it came from" text="Payments by account"><Split data={group(list.filter((e) => e.kind === "sale"), (e) => e.method, (e) => e.cents)} format={money} /></Panel>
            <Panel title="Where it went" text="Expenses and refunds"><Split data={group(list.filter((e) => e.cents < 0), (e) => (e.kind === "refund" ? "Refunds" : e.title), (e) => -e.cents)} format={money} /></Panel>
          </div>
        </>
      )}

      {tab === "expenses" && (
        <div className="grid items-start gap-4 xl:grid-cols-[1fr_1.5fr]">
          <Panel title="Add an expense" text="Money the business has paid out">
            <form action={addExpense} className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-medium">Date<input type="date" name="spentOn" required defaultValue={dayKey(new Date())} max={dayKey(new Date())} className={inputCls} /></label>
              <label className="text-sm font-medium">Amount ({currency})<input name="amount" inputMode="decimal" required placeholder="0.00" className={inputCls} /></label>
              <label className="text-sm font-medium">Category<select name="category" required defaultValue="" className={inputCls}><option value="" disabled>Choose</option>{EXPENSE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
              <label className="text-sm font-medium">Paid from<select name="method" required defaultValue="" className={inputCls}><option value="" disabled>Choose</option>{PAYMENT_METHODS.map((c) => <option key={c}>{c}</option>)}</select></label>
              <label className="text-sm font-medium sm:col-span-2">What was it for?<input name="description" required minLength={3} maxLength={200} className={inputCls} /></label>
              <label className="text-sm font-medium sm:col-span-2">Receipt or reference (optional)<input name="reference" maxLength={80} className={inputCls} /></label>
              <Submit className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#fff] px-5 text-sm font-semibold text-[#0b1220] sm:col-span-2">Save expense</Submit>
            </form>
          </Panel>
          <Panel title="Expenses" text={`${money(t.expenses)} · ${rangeName.toLowerCase()}`}>
            {voided.filter((e) => inRange(e.spentOn, range)).length === 0 ? <Empty>No expenses in this period.</Empty> : (
              <ul className="divide-y divide-white/[0.07]">
                {voided.filter((e) => inRange(e.spentOn, range)).map((e) => (
                  <li key={e.id} className="py-3">
                    <div className="flex items-start justify-between gap-3">
                      <span className="min-w-0"><span className={`block text-sm font-medium ${e.voidedAt ? "text-white/40 line-through" : ""}`}>{e.description}</span><span className="block text-xs text-white/45">{e.category} · {e.method} · {dayKey(e.spentOn)}{e.reference ? ` · ${e.reference}` : ""} · {e.createdBy.split(" (")[0]}</span></span>
                      <span className={`shrink-0 text-sm font-semibold tabular-nums ${e.voidedAt ? "text-white/40 line-through" : "text-rose-300"}`}>{formatPrice(e.amountCents, e.currency)}</span>
                    </div>
                    {e.voidedAt ? <p className="mt-1 text-xs text-amber-300">Voided {whenFull(e.voidedAt)}: {e.voidReason}</p> : (
                      <details className="mt-1"><summary className="w-fit cursor-pointer list-none text-xs font-semibold text-white/50 hover:text-white">Void this entry</summary>
                        <form action={voidExpense.bind(null, e.id)} className="mt-2 flex flex-wrap gap-2"><input name="reason" required maxLength={200} placeholder="Why is it wrong?" aria-label="Why is it wrong?" className="h-10 min-w-0 flex-1 rounded-lg border border-line px-3 text-sm" /><Submit className="rounded-lg px-4 text-sm font-semibold text-rose-300 ring-1 ring-white/15">Void</Submit></form>
                      </details>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      )}

      {tab === "accounts" && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {accounts.map((a) => {
              const Icon = ICON[a.name] ?? Wallet;
              return (
                <div key={a.name} className={`${CARD} p-5`}>
                  <p className="flex items-center justify-between text-sm text-white/65">{a.name}<Icon className="h-5 w-5 text-white/40" aria-hidden /></p>
                  <p className={`mt-3 text-3xl font-semibold tabular-nums ${a.balance < 0 ? "text-rose-300" : ""}`}>{money(a.balance)}</p>
                  <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-3 text-sm"><div><dt className="text-xs text-white/45">Money in</dt><dd className="tabular-nums text-emerald-300">{money(a.in)}</dd></div><div><dt className="text-xs text-white/45">Money out</dt><dd className="tabular-nums text-rose-300">{money(a.out)}</dd></div></dl>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-white/45">Balances are what has been recorded here since this system started. They do not include money held before that.</p>
          <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_1.6fr]">
            <Panel title="Where the cash sits"><Donut data={held} center={money(held.reduce((a, h) => a + h.value, 0))} caption="held" format={money} /></Panel>
            <Panel title="Latest movements" href="/admin/finance?tab=ledger&range=all" link="Ledger"><Moves list={entries.slice(0, 10)} money={money} /></Panel>
          </div>
        </>
      )}

      {tab === "ledger" && (
        <>
          <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Sales received" value={money(t.sales)} icon={ArrowDownLeft} tone="green" />
            <Stat label="Refunds" value={money(t.refunds)} icon={RotateCcw} tone="red" />
            <Stat label="Expenses" value={money(t.expenses)} icon={ArrowUpRight} tone="amber" />
            <Stat label="Net" value={money(t.net)} icon={Wallet} tone="blue" />
          </div>
          <Panel title="Every movement" text={`${list.length} record${list.length === 1 ? "" : "s"} · ${rangeName.toLowerCase()}`}><Moves list={list.slice(0, 300)} money={money} /></Panel>
        </>
      )}
    </>
  );
}
