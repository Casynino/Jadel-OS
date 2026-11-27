import Image from "next/image";
import Link from "next/link";

export function JadelMark({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex items-baseline gap-1.5 font-semibold tracking-tight ${className}`} aria-label="JADEL home">
      <span className="text-xl font-extrabold tracking-[-0.04em]">JADEL</span>
    </Link>
  );
}

export function AcademyLogo({ light = false, size = 44 }: { light?: boolean; size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Image src="/images/brand/jfa-crest.png" alt="JADEL Football Academy crest" width={size} height={Math.round(size * 1.11)} />
      <span className={`ac-display text-2xl leading-none ${light ? "text-white" : "text-ac-navy"}`}>
        JADEL<span className={`mt-1 block text-[0.6em] ${light ? "text-ac-yellow" : "text-ac-navy/60"}`}>Football Academy</span>
      </span>
    </span>
  );
}

/** Interim wordmark — replace with the official shop logo when supplied. */
export function ShowroomLogo({ light = false }: { light?: boolean }) {
  return (
    <span className={`ac-display text-2xl leading-none ${light ? "text-white" : "text-sr-navy"}`}>
      JADEL <span className={light ? "text-white/70" : "text-sr-red"}>Sports Shop</span>
    </span>
  );
}
