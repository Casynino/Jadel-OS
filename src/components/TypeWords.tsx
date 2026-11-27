"use client";
// The hero's lettering types itself, one line under the other. One phrase: typed once, then it stays.
// Several phrases: it holds, wipes and types the next.
// Server render and reduced-motion visitors get the first phrase, complete and still.
import { useEffect, useState } from "react";

type Phrase = [string, string];

export function TypeWords({ phrases, className = "" }: { phrases: Phrase[]; className?: string }) {
  const [p, setP] = useState(0);
  const [n, setN] = useState(() => phrases[0]![0].length + phrases[0]![1].length);
  const [mode, setMode] = useState<"hold" | "wipe" | "type">("hold");
  const [live, setLive] = useState(false);
  const [ready, setReady] = useState(false);   // hides the words for the instant before typing starts
  const once = phrases.length === 1;

  const [a, b] = phrases[p]!;
  const total = a.length + b.length;

  useEffect(() => {
    const move = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (move && once) { setN(0); setMode("type"); }
    setLive(move); setReady(true);
  }, [once]);
  useEffect(() => {
    if (!live) return;
    let wait = 0;
    let step = () => {};
    if (mode === "hold") { if (once) return; wait = 2600; step = () => setMode("wipe"); }
    else if (mode === "wipe") {
      wait = n > 0 ? 26 : 320;
      step = n > 0 ? () => setN(n - 1) : () => { setP((p + 1) % phrases.length); setMode("type"); };
    } else {
      wait = n === 0 ? 450 : n === a.length ? 300 : 70;   // a short breath before the second line
      step = n < total ? () => setN(n + 1) : () => setMode("hold");
    }
    const t = setTimeout(step, wait);
    return () => clearTimeout(t);
  }, [live, mode, n, p, a.length, total, phrases.length, once]);

  const first = a.slice(0, Math.min(n, a.length));
  const second = n > a.length ? b.slice(0, n - a.length) : "";
  const onSecond = n > a.length;
  const caret = live && <span aria-hidden className={`type-caret ${mode === "hold" ? "type-caret-blink" : ""}`} />;

  return (
    <h1 aria-label={`${phrases[0]![0]} ${phrases[0]![1]}`} className={className} style={ready ? undefined : { visibility: "hidden" }}>
      <span aria-hidden className="block min-h-[1em] whitespace-nowrap">{first}{!onSecond && caret}</span>
      <span aria-hidden className="block min-h-[1em] whitespace-nowrap text-ac-yellow">{second}{onSecond && caret}</span>
    </h1>
  );
}
