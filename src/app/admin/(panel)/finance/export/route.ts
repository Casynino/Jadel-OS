import { requireUser } from "@/lib/auth";
import { getLedger } from "@/lib/finance";
import { dayKey } from "@/lib/time";

// Spreadsheet programs run cells that start with = + - @; a leading quote keeps typed text as text.
const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;

export async function GET() {
  await requireUser("ADMIN");
  const { entries, currency } = await getLedger();
  const rows = [["Date", "Type", "What", "Detail", "Account", `Amount (${currency})`].map(cell).join(",")];
  for (const e of entries) rows.push([...[dayKey(e.at), e.kind, e.title, e.detail, e.method].map(cell), (e.cents / 100).toFixed(2)].join(","));
  return new Response(`﻿${rows.join("\r\n")}`, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="jadel-ledger-${dayKey(new Date())}.csv"`, "cache-control": "no-store" } });
}
