"use client";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";

export type GalleryEntry = { id: string; kind: "PHOTO" | "VIDEO"; url: string; thumbUrl: string | null; alt: string; caption: string | null; album: string | null };

function embedUrl(url: string) {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return null;
}

export function Gallery({ items, tone }: { items: GalleryEntry[]; tone: "academy" | "showroom" }) {
  const albums = useMemo(() => ["All", ...new Set(items.map((i) => i.album).filter(Boolean) as string[])], [items]);
  const [album, setAlbum] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const shown = album === "All" ? items : items.filter((i) => i.album === album);

  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((o) => (o === null ? o : (o + 1) % shown.length));
      if (e.key === "ArrowLeft") setOpen((o) => (o === null ? o : (o - 1 + shown.length) % shown.length));
    };
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [open, shown.length]);

  const activeCls = tone === "academy" ? "bg-ac-navy text-white" : "bg-sr-red text-white";
  const cur = open !== null ? shown[open] : null;

  return (
    <>
      {albums.length > 2 && (
        <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Albums">
          {albums.map((a) => (
            <button key={a} role="tab" aria-selected={a === album} onClick={() => setAlbum(a)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium ${a === album ? activeCls : "bg-white ring-1 ring-line hover:ring-ink/30"}`}>{a}</button>
          ))}
        </div>
      )}
      <ul className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4">
        {shown.map((it, i) => (
          <li key={it.id}>
            <button onClick={() => setOpen(i)} className="group relative block aspect-square w-full overflow-hidden rounded-md bg-ink/5" aria-label={`Open: ${it.caption ?? it.alt}`}>
              {it.kind === "PHOTO" || it.thumbUrl ? (
                <Image src={it.kind === "PHOTO" ? it.url : it.thumbUrl!} alt={it.alt} fill loading="lazy" sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, 50vw" className="object-cover transition duration-500 group-hover:scale-[1.04]" />
              ) : <span className="absolute inset-0 bg-ink" />}
              {it.kind === "VIDEO" && <span className="absolute inset-0 grid place-items-center"><span className="grid h-12 w-12 place-items-center rounded-full bg-white/90"><Play className="h-5 w-5 text-ink" aria-hidden /></span></span>}
            </button>
          </li>
        ))}
      </ul>

      {cur && (
        <div role="dialog" aria-modal="true" aria-label={cur.alt} className="fixed inset-0 z-[100] flex flex-col bg-black/95 p-4" onClick={() => setOpen(null)}>
          <div className="flex justify-end">
            <button className="rounded-full p-2 text-white hover:bg-white/10" aria-label="Close" onClick={() => setOpen(null)}><X className="h-6 w-6" /></button>
          </div>
          <div className="relative flex flex-1 items-center justify-center" onClick={(e) => e.stopPropagation()}>
            {cur.kind === "VIDEO" && embedUrl(cur.url) ? (
              <iframe src={embedUrl(cur.url)!} title={cur.alt} className="aspect-video w-full max-w-5xl" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
            ) : (
              <div className="relative h-full w-full max-w-6xl"><Image src={cur.url} alt={cur.alt} fill sizes="100vw" className="object-contain" /></div>
            )}
            {shown.length > 1 && (
              <>
                <button className="absolute left-0 rounded-full bg-black/50 p-2 text-white" aria-label="Previous" onClick={() => setOpen((open! - 1 + shown.length) % shown.length)}><ChevronLeft className="h-7 w-7" /></button>
                <button className="absolute right-0 rounded-full bg-black/50 p-2 text-white" aria-label="Next" onClick={() => setOpen((open! + 1) % shown.length)}><ChevronRight className="h-7 w-7" /></button>
              </>
            )}
          </div>
          {cur.caption && <p className="mx-auto mt-3 max-w-3xl text-center text-sm text-white/80">{cur.caption}</p>}
        </div>
      )}
    </>
  );
}
