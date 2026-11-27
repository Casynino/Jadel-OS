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
      <span className={`ac-display text-lg leading-none ${light ? "text-white" : "text-ac-navy"}`}>
        JADEL<span className="block text-[0.7em] tracking-wide text-ac-yellow">Football Academy</span>
      </span>
    </span>
  );
}

/** Interim typographic wordmark — replace with the official JADEL Showroom logo when supplied. */
export function ShowroomLogo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2" aria-label="JADEL Showroom">
      <span aria-hidden className="flex h-7 w-7 flex-col overflow-hidden rounded-[3px]">
        <span className="flex-1 bg-sr-red" />
        <span className="flex-1 bg-sr-blue" />
        <span className="flex-1 bg-sr-navy ring-1 ring-white/20 ring-inset" />
      </span>
      <span className={`sr-display text-lg leading-none ${light ? "text-white" : "text-sr-navy"}`}>
        JADEL <span className="font-medium text-sr-red">Showroom</span>
      </span>
    </span>
  );
}
