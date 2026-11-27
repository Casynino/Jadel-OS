/** Section label. The short coloured rule is JADEL's signature: yellow = Academy, red = Shop. */
export function Label({ children, tone = "jadel", dark = false, className = "" }: { children: React.ReactNode; tone?: "academy" | "shop" | "jadel"; dark?: boolean; className?: string }) {
  const rule = tone === "academy" ? "bg-ac-yellow" : tone === "shop" ? "bg-sr-red" : dark ? "bg-white/60" : "bg-ink";
  return (
    <p className={`flex items-center gap-2.5 text-sm font-medium ${dark ? "text-white/75" : "text-muted"} ${className}`}>
      <span aria-hidden className={`h-0.5 w-4 shrink-0 ${rule}`} />{children}
    </p>
  );
}
