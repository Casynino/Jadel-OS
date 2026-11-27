"use client";
import Image from "next/image";
import { useState } from "react";

export function ProductGallery({ images }: { images: { url: string; alt: string }[]; category?: string }) {
  const [i, setI] = useState(0);
  if (!images.length) return <div className="grid aspect-square place-items-center rounded-[20px] bg-sr-mist text-muted">Photo coming soon</div>;
  return (
    <div className="grid gap-3">
      <div className="relative aspect-square overflow-hidden rounded-[20px] bg-sr-mist">
        <Image src={images[i].url} alt={images[i].alt} fill priority sizes="(min-width:1024px) 55vw, 100vw" className="object-cover" />
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-3">
          {images.map((im, j) => (
            <button key={im.url} onClick={() => setI(j)} aria-label={`Show photo ${j + 1}`} aria-pressed={i === j} className={`relative aspect-square overflow-hidden rounded-xl bg-sr-mist ring-2 ${i === j ? "ring-sr-navy" : "ring-transparent"}`}>
              <Image src={im.url} alt="" fill sizes="10vw" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
