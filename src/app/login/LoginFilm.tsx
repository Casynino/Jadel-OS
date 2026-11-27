"use client";
// The sign-in scene: JADEL's own little world, rendered as a looping film by docs/scene/world.py.
// The poster (one frame, a few dozen KB) is on screen at once; the film fades in over it when it
// has arrived. A phone held upright gets the upright film. Reduced motion keeps the still frame.
import { useEffect, useRef, useState } from "react";

export function LoginFilm() {
  const [play, setPlay] = useState(false);
  const [ready, setReady] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => { setPlay(!window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  useEffect(() => { if (img.current?.complete) setReady(true); }, [play]);
  const cover = "absolute inset-0 h-full w-full object-cover";
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden bg-[#0a120e]">
      <picture>
        <source media="(orientation: portrait)" srcSet="/scene/portrait-poster.webp" />
        {/* a plain img: next/image would re-encode the film and its poster */}
        <img src="/scene/landscape-poster.webp" alt="" className={cover} fetchPriority="high" />
      </picture>
      {play && (
        <picture>
          <source media="(orientation: portrait)" srcSet="/scene/portrait.webp" />
          <img ref={img} src="/scene/landscape.webp" alt="" onLoad={() => setReady(true)} className={`${cover} transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`} />
        </picture>
      )}
    </div>
  );
}
