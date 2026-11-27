"use client";
export function ConfirmButton({ message, children, className }: { message: string; children: React.ReactNode; className?: string }) {
  return (
    <button type="submit" onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}
      className={className ?? "inline-flex min-h-10 items-center rounded-md bg-white px-4 text-sm font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-50"}>
      {children}
    </button>
  );
}
