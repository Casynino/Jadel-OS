"use client";
export function PrintButton() {
  return <button type="button" onClick={() => window.print()} className="mt-8 rounded-lg bg-[#111] px-5 py-3 text-sm font-semibold text-white print:hidden">Print</button>;
}
