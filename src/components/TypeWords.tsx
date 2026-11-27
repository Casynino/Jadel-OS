"use client";
// The hero's lettering types itself, one line under the other, going down the page.
// One phrase: typed once, then it stays. Several phrases: it holds, wipes and types the next.
// Server render and reduced-motion visitors get the first phrase, complete and still.
import { useEffect, useState } from "react";

/** A phrase is its lines, top to bottom. Lines from `accentFrom` on are yellow. */
export function TypeWords({ phrases, accentFrom = 1, className = "" }: { phrases: string[][]; accentFrom?: number; className?: string }) {
  const len = (lines: string[]) => lines.reduce((t, l) => t + l.length, 0);
  const [p, setP] = useState(0);
  const [n, setN] = useState(() => len(phrases[0]!));
  const [mode, setMode] = useState<"hold" | "wipe" | "type">("hold");
  const [live, setLive] = useState(false);
  const [ready, setReady] = useState(false);   // hides the words for the instant before typing starts
  const once = phrases.length === 1;

  const lines = phrases[p]!;
  const total = len(lines);
  // Where each line starts in the run of letters, so we know when a line has just been finished.
  const starts = lines.map((_, i) => len(lines.slice(0, i)));
  const lineEnd = starts.includes(n) && n > 0 && n < total;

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
      wait = n === 0 ? 450 : lineEnd ? 240 : 75;   // a short breath before each new line
      step = n < total ? () => setN(n + 1) : () => setMode("hold");
    }
    const t = setTimeout(step, wait);
    return () => clearTimeout(t);
  }, [live, mode, n, p, total, lineEnd, phrases.length, once]);

  // The caret sits on the line being written (the last line that has letters, or the first).
  const current = Math.max(0, starts.findLastIndex((s) => n > s));
  const caret = live && <span aria-hidden className={`type-caret ${mode === "hold" ? "type-caret-blink" : ""}`} />;

  return (
    <h1 aria-label={phrases[0]!.join(" ")} className={className} style={ready ? undefined : { visibility: "hidden" }}>
      {lines.map((line, i) => (
        <span key={i} aria-hidden className={`block min-h-[1em] whitespace-nowrap ${i >= accentFrom ? "text-ac-yellow" : ""}`}>
          {line.slice(0, Math.max(0, Math.min(line.length, n - starts[i]!)))}{i === current && caret}
        </span>
      ))}
    </h1>
  );
}
