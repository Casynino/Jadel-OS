import Image from "next/image";
import Link from "next/link";

export function StoryCard({ href, image, alt, kicker, title, tone = "academy", className = "", big, points }: {
  href: string; image?: string | null; alt?: string; kicker: string; title: string; tone?: "academy" | "shop" | "jadel"; className?: string; big?: string; points?: string[];
}) {
  const k = tone === "academy" ? "text-ac-yellow" : tone === "shop" ? "text-[#ff8a8f]" : "text-white/70";
  return (
    <Link href={href} role="listitem" className={`group relative isolate flex shrink-0 snap-start flex-col justify-end overflow-hidden rounded-2xl bg-ac-navy text-white ${className}`}>
      {image ? <Image src={image} alt={alt ?? ""} fill sizes="(min-width:1024px) 30vw, 80vw" className="-z-10 object-cover" />
        : <div className="absolute inset-0 -z-10 bg-ac-navy" />}
      {image && <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />}
      {!image && big && <p className="ac-display absolute left-5 top-5 text-6xl text-ac-yellow">{big}</p>}
      <div className="p-5">
        <p className={`text-sm font-medium ${k}`}>{kicker}</p>
        <h3 className="ac-display mt-1.5 text-[1.7rem] leading-[0.95]">{title}</h3>
        {!image && points && points.length > 0 && (
          <ul className="mt-4 grid gap-2 border-t border-white/10 pt-4 text-sm text-white/75">{points.slice(0, 4).map((x) => <li key={x}>{x}</li>)}</ul>
        )}
      </div>
    </Link>
  );
}
