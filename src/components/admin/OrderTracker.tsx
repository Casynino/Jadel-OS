// The order's journey: a thin bar for lists, and a timeline with the time each step happened.
import { Check } from "lucide-react";
import { BUCKET_COLOR, bucket, stageIndex, stages, type FlowOrder } from "@/lib/order-flow";

export function StageBar({ o, labels }: { o: FlowOrder; labels?: boolean }) {
  const list = stages(o.fulfilment);
  const at = stageIndex(o);
  const color = BUCKET_COLOR[bucket(o)];
  return (
    <ol className="flex gap-1" aria-label={`Step ${Math.max(at, 0) + 1} of ${list.length}`}>
      {list.map((s, i) => (
        <li key={s.key} className="min-w-0 flex-1">
          <span className="block h-1 rounded-full" style={{ background: i <= at ? color : "rgb(255 255 255 / .1)" }} />
          {labels && <span className={`mt-1.5 block truncate text-[10px] sm:text-xs ${i <= at ? "font-semibold text-white" : "text-white/40"}`}>{s.short}</span>}
        </li>
      ))}
    </ol>
  );
}

export type TrackerEvent = { action: string; actor: string; at: string };

export function Timeline({ o, history }: { o: FlowOrder; history: TrackerEvent[] }) {
  const list = stages(o.fulfilment);
  const at = stageIndex(o);
  const color = BUCKET_COLOR[bucket(o)];
  const when = (i: number) => {
    const s = list[i];
    return [...history].reverse().find((e) => (i === 0 ? e.action === "Order placed" : i === 1 ? e.action.startsWith("Payment approved") || e.action.startsWith("Payment:") : e.action === `Status: ${s.label}`))?.at;
  };
  return (
    <ol className="grid">
      {list.map((s, i) => {
        const done = i <= at;
        const time = done ? when(i) : undefined;
        return (
          <li key={s.key} className="relative flex gap-3 pb-4 last:pb-0">
            {i < list.length - 1 && <span aria-hidden className="absolute left-[11px] top-6 h-[calc(100%-1.5rem)] w-0.5" style={{ background: i < at ? color : "rgb(255 255 255 / .1)" }} />}
            <span aria-hidden className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[#070a14] ring-1 ring-white/15" style={{ background: done ? color : "transparent" }}>{done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}</span>
            <span className="min-w-0 pt-0.5">
              <span className={`block text-sm ${done ? "font-semibold text-white" : "text-white/45"}`}>{s.label}</span>
              {time && <span className="block text-xs text-white/45">{time}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
