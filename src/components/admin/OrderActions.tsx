// What staff can do to an order right now, and nothing else. The server checks every rule again.
import { advanceOrder, approvePayment, cancelOrder, flagIssue, refundOrder, reopenOrder, reverseApproval, setDeliveryFee } from "@/app/admin/(panel)/orders/actions";
import { formatPrice } from "@/lib/format";
import { nextStage, PAYMENT_METHODS, type FlowOrder } from "@/lib/order-flow";
import { Submit } from "./Submit";

export type ActionOrder = FlowOrder & { id: string; subtotalCents: number; deliveryFeeCents: number | null; currency: string };

const field = "h-11 w-full min-w-0 rounded-xl border border-line px-3 text-sm";
const primary = "inline-flex min-h-11 items-center justify-center rounded-xl bg-[#fff] px-5 text-sm font-semibold text-[#0b1220] hover:bg-white/90";
const quiet = "inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold ring-1 ring-white/15 hover:bg-white/10";

function Reason({ label, placeholder, action, back, tone, confirm }: { label: string; placeholder: string; action: (f: FormData) => void; back: string; tone?: "red"; confirm?: { name: string; label: string } }) {
  return (
    <details className="group rounded-xl ring-1 ring-white/10 open:bg-white/[0.03]">
      <summary className={`flex min-h-11 cursor-pointer list-none items-center px-4 text-sm font-semibold ${tone === "red" ? "text-[#ff8a8f]" : "text-white/80"}`}>{label}</summary>
      <form action={action} className="grid gap-2 px-3 pb-3">
        <input type="hidden" name="back" value={back} />
        <input name="reason" required maxLength={200} placeholder={placeholder} aria-label={placeholder} className={field} />
        {confirm && <label className="flex items-start gap-2 text-sm text-white/75"><input type="checkbox" name={confirm.name} required className="mt-0.5 h-4 w-4" />{confirm.label}</label>}
        <Submit className={quiet}>{label}</Submit>
      </form>
    </details>
  );
}

export function OrderActions({ o, back }: { o: ActionOrder; back: string }) {
  const next = nextStage(o);
  const unpaid = o.paymentStatus === "UNPAID";
  const paid = o.paymentStatus === "PAID";
  const live = o.status !== "CANCELLED" && o.status !== "ISSUE";
  const total = o.deliveryFeeCents == null ? null : formatPrice(o.subtotalCents + o.deliveryFeeCents, o.currency);
  const hidden = <input type="hidden" name="back" value={back} />;
  return (
    <div className="grid gap-3">
      {live && unpaid && o.fulfilment === "DELIVERY" && (
        <form action={setDeliveryFee.bind(null, o.id)} className="grid gap-2 rounded-xl bg-white/[0.03] p-3 ring-1 ring-white/10">
          {hidden}
          <label className="text-sm font-semibold" htmlFor={`fee-${o.id}`}>Delivery fee ({o.currency}) {o.deliveryFeeCents == null && <span className="font-normal text-amber-300">· not set</span>}</label>
          <div className="flex gap-2">
            <input id={`fee-${o.id}`} name="deliveryFee" inputMode="decimal" defaultValue={o.deliveryFeeCents != null ? (o.deliveryFeeCents / 100).toFixed(2) : ""} placeholder="e.g. 5.00" className={field} />
            <Submit className={quiet}>Save</Submit>
          </div>
        </form>
      )}

      {live && unpaid && (
        <form action={approvePayment.bind(null, o.id)} className="grid gap-2 rounded-xl bg-emerald-500/[0.07] p-3 ring-1 ring-emerald-400/25">
          {hidden}
          <p className="text-sm font-semibold text-emerald-300">Approve payment{total ? ` · ${total}` : ""}</p>
          {total == null ? <p className="text-sm text-white/60">Set the delivery fee first, so the total is known.</p> : (
            <>
              <div className="grid gap-2 sm:grid-cols-2">
                <select name="method" required defaultValue="" aria-label="How it was paid" className={field}>
                  <option value="" disabled>How was it paid?</option>
                  {PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}
                </select>
                <input name="reference" maxLength={80} placeholder="Transaction reference (optional)" aria-label="Transaction reference" className={field} />
              </div>
              <label className="flex items-start gap-2 text-sm text-white/80"><input type="checkbox" name="received" required className="mt-0.5 h-4 w-4" />I have received {total}</label>
              <Submit className="inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-500 px-5 text-sm font-semibold text-[#04140c] hover:bg-emerald-400">Approve payment</Submit>
            </>
          )}
        </form>
      )}

      {next && (
        <form action={advanceOrder.bind(null, o.id)}>
          {hidden}<input type="hidden" name="to" value={next.key} />
          <Submit className={`${primary} w-full`}>Move to: {next.label}</Submit>
        </form>
      )}
      {o.status === "COMPLETED" && <p className="text-sm font-semibold text-emerald-300">Completed</p>}

      {(o.status === "ISSUE" || o.status === "CANCELLED") && o.paymentStatus !== "REFUNDED" && (
        <form action={reopenOrder.bind(null, o.id)}>{hidden}<Submit className={`${primary} w-full`}>Reopen order</Submit></form>
      )}

      {live && <Reason label="Flag issue" placeholder="What is the problem?" action={flagIssue.bind(null, o.id)} back={back} />}
      {paid && (o.status === "CONFIRMED" || o.status === "PENDING") && <Reason label="Reverse approval" placeholder="Why was it a mistake?" action={reverseApproval.bind(null, o.id)} back={back} />}
      {paid && <Reason tone="red" label="Record refund" placeholder="Why was the money returned?" action={refundOrder.bind(null, o.id)} back={back} confirm={{ name: "returned", label: "The money has been returned to the customer" }} />}
      {unpaid && o.status !== "CANCELLED" && o.status !== "COMPLETED" && <Reason tone="red" label="Cancel order" placeholder="Why is it cancelled?" action={cancelOrder.bind(null, o.id)} back={back} />}
    </div>
  );
}
