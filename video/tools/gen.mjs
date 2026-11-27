// JADEL: the two films, generated (1080x1920, 30 fps). Version 2: JADEL's own look.
//
//   intro   the app intro: the new website and the admin behind it, on a phone, a tablet and a laptop
//   order   how to order from JADEL FA Sports, in four steps
//
// The stage is the site's own night stadium, drawn live for every frame by the same shader the site
// runs (src/components/PitchScene.tsx): the camera runs down the pitch as the film goes on and the ball
// is shot into the goal at the end, exactly as the home page does when it is scrolled. On it the real
// site is shown inside an iPhone, an iPad and a MacBook that move in depth (footage from tools/capture.mjs:
// local test data only). The words are the site's poster lettering: they type themselves or rise out of
// a mask. Cuts are a broadcast shutter in JADEL's colours, on the bars of the music bed.
//
//   node video/tools/gen.mjs            writes video/intro and video/order
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const T = JSON.parse(fs.readFileSync(`${ROOT}audio/grid.json`, "utf8")).T; // one beat of the music bed
const MARKS = JSON.parse(fs.readFileSync(`${ROOT}footage/marks.json`, "utf8"));
const FRAG = fs.readFileSync(`${ROOT}../src/components/PitchScene.tsx`, "utf8").match(/const FRAG = `([\s\S]*?)`;/)[1];
const C = { night: "#050a18", yellow: "#f6c21b", red: "#d52b32", blue: "#1e4fd8", white: "#ffffff" };
const URL_ = "jadel-os.vercel.app";
const PRE = 0.2; // each scene starts this long before its bar, under the cut's streak of light
const n3 = (x) => (+x).toFixed(3);
const W = 1080, H = 1920, MX = 84;

const CSS = `<style>
@font-face{font-family:'Sora';src:url('assets/fonts/sora.woff2') format('woff2');font-weight:100 800;font-style:normal}
@font-face{font-family:'Barlow Condensed';src:url('assets/fonts/barlow-condensed-800i.woff2') format('woff2');font-weight:800;font-style:italic}
#root{position:absolute;inset:0;overflow:hidden;font-family:'Sora',sans-serif;color:#fff}
.abs{position:absolute}
.poster{font-family:'Barlow Condensed','Sora',sans-serif;font-style:italic;font-weight:800;letter-spacing:0;line-height:1;white-space:nowrap;text-transform:uppercase}
.mask{position:absolute;left:${MX}px;right:0;overflow:hidden}
.mask .poster{position:absolute;left:0;top:0.06em;padding-right:.2em;text-shadow:0 6px 30px rgba(3,8,22,.5)}
.typed{position:absolute;white-space:nowrap;text-shadow:0 8px 40px rgba(3,8,22,.55)}
.typed i{display:none;font-style:inherit}
.caret{display:inline-block;width:.06em;height:.76em;margin-left:.05em;background:${C.yellow};opacity:0}
.lab{position:absolute;left:${MX}px;display:flex;align-items:center;gap:18px;font-weight:600;font-size:34px;letter-spacing:-.01em;color:rgba(255,255,255,.86);white-space:nowrap;text-shadow:0 3px 18px rgba(3,8,22,.7)}
.rule{display:block;width:54px;height:6px;border-radius:3px;transform-origin:0 50%}
.quiet{position:absolute;left:${MX}px;font-weight:500;letter-spacing:-.015em;line-height:1.2;white-space:nowrap;color:rgba(255,255,255,.88);text-shadow:0 3px 18px rgba(3,8,22,.7)}
.row{position:absolute;left:${MX}px;display:flex;gap:44px;font-weight:700;font-size:38px;letter-spacing:-.02em;white-space:nowrap;text-shadow:0 3px 18px rgba(3,8,22,.7)}
.row span{color:rgba(255,255,255,.36);display:inline-block;transform-origin:0 50%}
.stage{position:absolute;left:0;top:0;width:${W}px;height:${H}px;perspective:2400px;perspective-origin:50% 58%}
.dv{position:absolute}
.ti{position:absolute;inset:0;background:linear-gradient(140deg,#8b93a6 0%,#2a2e3a 22%,#0d0f15 55%,#3a4050 82%,#9aa2b4 100%);box-shadow:0 70px 130px rgba(0,0,0,.62),0 20px 40px rgba(0,0,0,.45)}
.bz{position:absolute;background:#04050a}
.scr{position:absolute;overflow:hidden;background:#050a18}
.scr img,.scr video{position:absolute;left:0;top:0}
.cam{position:absolute;left:0;top:0;transform-origin:0 0}
.glare{position:absolute;inset:0;background:linear-gradient(118deg,rgba(255,255,255,.13) 0%,rgba(255,255,255,.03) 24%,rgba(255,255,255,0) 40%);pointer-events:none}
.isle{position:absolute;background:#000;border-radius:999px}
.btn{position:absolute;background:linear-gradient(90deg,#1a1d26,#5b6272);border-radius:3px}
.alu{position:absolute;background:linear-gradient(180deg,#e3e6ee 0%,#b9bfcc 22%,#7c8494 70%,#4d5361 100%);box-shadow:0 40px 70px rgba(0,0,0,.6)}
.lip{position:absolute;background:#5a6070;border-radius:0 0 10px 10px}
.pill{position:absolute;height:84px;line-height:84px;padding:0 34px;border-radius:22px;font-weight:700;font-size:34px;letter-spacing:-.015em;white-space:nowrap;box-shadow:0 24px 50px rgba(0,0,0,.5)}
.num{position:absolute;left:${MX}px;width:132px;height:132px;border-radius:30px;background:${C.yellow};color:#06122e;font-family:'Barlow Condensed','Sora',sans-serif;font-style:italic;font-weight:800;font-size:118px;line-height:132px;text-align:center;box-shadow:0 20px 44px rgba(0,0,0,.45)}
.seg{position:absolute;top:118px;height:8px;border-radius:4px;background:rgba(255,255,255,.22);overflow:hidden}
.seg b{display:block;width:100%;height:100%;background:${C.yellow};transform-origin:0 50%}
.node{position:absolute;width:46px;height:46px;border-radius:50%;background:#0b1630;box-shadow:inset 0 0 0 4px rgba(255,255,255,.35)}
.nlab{position:absolute;width:200px;text-align:center;font-weight:600;font-size:28px;letter-spacing:-.01em;color:rgba(255,255,255,.5)}
</style>`;

const PHONE = 390 / 844, WIDE = 1.6, TABLET = 820 / 1180;

function film(name, SCENES, TOTAL_BEATS, build, stadium) {
  const SC = SCENES.map(([id, b, n]) => ({ id, b, n }));
  const S = Object.fromEntries(SC.map((s) => [s.id, s]));
  const TOTAL = TOTAL_BEATS * T;
  const len = (id) => S[id].n * T + (S[id].b === 0 ? 0 : PRE);
  const bt = (id, beats = 0) => (S[id].b + beats) * T; // film time of a beat in a scene
  const cues = [];
  const cue = (t, sfx, gain_db, extra = {}) => cues.push({ t: +t.toFixed(3), sfx, gain_db, ...extra });
  const used = { vid: new Set(), img: new Set() };

  const wrap = (id, body, script) => `<template>
${CSS}
<div id="root" data-composition-id="${id}" data-width="${W}" data-height="${H}">
<div id="${id}-all" class="abs" style="left:0;top:0;width:${W}px;height:${H}px">
${body}
</div>
</div>
<script>
var tl = gsap.timeline({ paused: true });
${script}
window.__timelines["${id}"] = tl;
</script>
</template>
`;
  // ---- words ----
  /** A small label led by JADEL's short coloured rule. */
  const label = (id, text, y, color = C.yellow, x = MX) => `<div id="${id}" class="lab" style="left:${x}px;top:${y}px"><span id="${id}-r" class="rule" style="background:${color}"></span><span id="${id}-t">${text}</span></div>`;
  const labelIn = (id, at) => `tl.fromTo("#${id}-r",{scaleX:0},{scaleX:1,duration:0.35,ease:"power3.out"},${n3(at)});tl.fromTo("#${id}-t",{opacity:0,x:-24},{opacity:1,x:0,duration:0.4,ease:"power3.out"},${n3(at + 0.1)});`;
  /** Poster lines that rise out of a mask, one after the other. */
  const lines = (id, list, y, size = 124, x = MX) => list.map(([text, color = "#fff"], i) => `<div class="mask" style="left:${x}px;top:${Math.round(y + i * size * 0.92)}px;height:${Math.round(size * 1.1)}px"><div id="${id}-${i}" class="poster" style="font-size:${size}px;color:${color}">${text}</div></div>`).join("");
  const linesIn = (id, n, at, size = 124) => Array.from({ length: n }, (_, i) => `tl.fromTo("#${id}-${i}",{y:${Math.round(size * 1.2)},skewY:7},{y:0,skewY:0,duration:0.6,ease:"expo.out"},${n3(at + i * 0.1)});`).join("");
  const quiet = (id, text, y, size = 34, extra = "") => `<div id="${id}" class="quiet" style="top:${y}px;font-size:${size}px;${extra}">${text}</div>`;
  const quietIn = (id, at) => `tl.fromTo("#${id}",{opacity:0,y:18},{opacity:1,y:0,duration:0.45,ease:"power3.out"},${n3(at)});`;
  /** A row of plain words; each lights up when its moment comes. */
  const row = (id, words, y) => `<div id="${id}" class="row" style="top:${y}px">${words.map((w, i) => `<span id="${id}-${i}">${w}</span>`).join("")}</div>`;
  const rowIn = (id, at) => `tl.fromTo("#${id}",{opacity:0,y:16},{opacity:1,y:0,duration:0.4,ease:"power3.out"},${n3(at)});`;
  const rowAt = (id, i, t) => `tl.to("#${id}-${i}",{color:"${C.yellow}",duration:0.18},${n3(t)});tl.fromTo("#${id}-${i}",{scale:1.16},{scale:1,duration:0.4,ease:"back.out(2)"},${n3(t)});` + (i ? `tl.to("#${id}-${i - 1}",{color:"#ffffff",duration:0.25},${n3(t)});` : "");
  /** Words that type themselves, one line under the other, the way the website's own hero does. */
  const typed = (id, list, x, y, size, lh, extra = "") => `<div id="${id}" class="typed poster" style="left:${x}px;top:${y}px;font-size:${size}px;${extra}">${list.map(([text, color = "#fff"], l) => `<div style="height:${lh}px;color:${color}">${[...text].map((ch, c) => `<i id="${id}-${l}-${c}">${ch === " " ? "&nbsp;" : ch}</i>`).join("")}<span id="${id}-k${l}" class="caret"></span></div>`).join("")}</div>`;
  function typedIn(id, list, at, cps = 0.05, pause = 0.15) {
    let t = at, s = "";
    list.forEach(([text], l) => {
      s += `tl.set("#${id}-k${l}",{opacity:1},${n3(t)});` + (l ? `tl.set("#${id}-k${l - 1}",{opacity:0},${n3(t)});` : "");
      [...text].forEach((_, c) => { t += cps; s += `tl.set("#${id}-${l}-${c}",{display:"inline"},${n3(t)});`; });
      t += pause;
    });
    const k = list.length - 1;
    for (let b = 0; b < 6; b++) s += `tl.set("#${id}-k${k}",{opacity:${b % 2 ? 1 : 0}},${n3(t + 0.3 + b * 0.4)});`;
    s += `tl.set("#${id}-k${k}",{opacity:0},${n3(t + 0.3 + 6 * 0.4)});`;
    return { js: s, end: t };
  }
  const pill = (id, text, x, y, bg, color) => `<div id="${id}" class="pill" style="left:${x}px;top:${y}px;background:${bg};color:${color}">${text}</div>`;
  const pillIn = (id, at) => `tl.fromTo("#${id}",{opacity:0,scale:0.5,y:30},{opacity:1,scale:1,y:0,duration:0.5,ease:"back.out(2)"},${n3(at)});`;

  // ---- devices: the real site inside an iPhone, an iPad or a MacBook ----
  function media(id, w, h, { img, vid, cam }) {
    if (img) used.img.add(img);
    let inner = img ? `<img src="assets/img/${img}.jpg" style="width:${w}px;height:${h}px;object-fit:cover;object-position:top">` : "";
    if (vid) {
      used.vid.add(vid.name);
      inner += `<video id="${id}-v" class="clip" data-start="${n3(vid.start)}" data-duration="${n3(vid.dur)}" data-track-index="2"${vid.rate ? ` data-playback-rate="${vid.rate}"` : ""}${vid.from ? ` data-media-start="${n3(vid.from)}"` : ""} muted playsinline src="assets/vid/${vid.name}.mp4" style="width:${w}px;height:${h}px;object-fit:cover;object-position:top"></video>`;
    }
    return (cam ? `<div id="${id}-cam" class="cam" style="width:${w}px;height:${h}px">${inner}</div>` : inner) + `<div class="glare" data-layout-ignore></div>`;
  }
  /** x, y are the top-left of the whole device; w is the width of its screen. */
  function iphone(id, x, y, w, m) {
    const h = Math.round(w / PHONE), t = Math.max(3, Math.round(w * 0.012)), f = Math.round(w * 0.04), R = Math.round(w * 0.17), OW = w + 2 * f, OH = h + 2 * f;
    const btn = (side, top, len) => `<div class="btn" data-layout-ignore style="${side}:-${Math.max(4, Math.round(w * 0.009))}px;top:${Math.round(OH * top)}px;width:${Math.max(6, Math.round(w * 0.014))}px;height:${Math.round(OH * len)}px"></div>`;
    return { W: OW, H: OH, sw: w, sh: h, html: `<div id="${id}" class="dv" data-layout-allow-overflow style="left:${x}px;top:${y}px;width:${OW}px;height:${OH}px">${btn("left", 0.17, 0.035)}${btn("left", 0.235, 0.065)}${btn("left", 0.315, 0.065)}${btn("right", 0.26, 0.1)}<div class="ti" style="border-radius:${R}px"></div><div class="bz" style="left:${t}px;top:${t}px;right:${t}px;bottom:${t}px;border-radius:${R - t}px"></div><div class="scr" style="left:${f}px;top:${f}px;width:${w}px;height:${h}px;border-radius:${R - f + 2}px">${media(id, w, h, m)}</div><div class="isle" data-layout-ignore style="left:${Math.round(f + w * 0.355)}px;top:${Math.round(f + w * 0.03)}px;width:${Math.round(w * 0.29)}px;height:${Math.round(w * 0.082)}px"></div></div>` };
  }
  function ipad(id, x, y, w, m) {
    const h = Math.round(w / TABLET), t = 3, f = Math.round(w * 0.042), R = Math.round(w * 0.078), OW = w + 2 * f, OH = h + 2 * f;
    return { W: OW, H: OH, sw: w, sh: h, html: `<div id="${id}" class="dv" data-layout-allow-overflow style="left:${x}px;top:${y}px;width:${OW}px;height:${OH}px"><div class="ti" style="border-radius:${R}px"></div><div class="bz" style="left:${t}px;top:${t}px;right:${t}px;bottom:${t}px;border-radius:${R - t}px"></div><div class="scr" style="left:${f}px;top:${f}px;width:${w}px;height:${h}px;border-radius:${Math.round(w * 0.03)}px">${media(id, w, h, m)}</div><div class="isle" data-layout-ignore style="left:${Math.round(OW / 2 - 4)}px;top:${Math.round(f / 2 - 4)}px;width:8px;height:8px;background:#1b2030"></div></div>` };
  }
  function macbook(id, x, y, w, m) {
    const h = Math.round(w / WIDE), b = Math.round(w * 0.016), t = 3, OW = w + 2 * b, LH = h + 2 * b, BW = Math.round(OW * 1.17), BH = Math.round(w * 0.03);
    return { W: OW, H: LH + BH, sw: w, sh: h, html: `<div id="${id}" class="dv" data-layout-allow-overflow style="left:${x}px;top:${y}px;width:${OW}px;height:${LH + BH}px"><div class="ti" style="left:0;top:0;right:0;bottom:${BH}px;border-radius:${b + 12}px ${b + 12}px 4px 4px"></div><div class="bz" style="left:${t}px;top:${t}px;right:${t}px;bottom:${BH + 1}px;border-radius:${b + 10}px ${b + 10}px 2px 2px"></div><div class="scr" style="left:${b}px;top:${b}px;width:${w}px;height:${h}px;border-radius:8px">${media(id, w, h, m)}</div><div class="isle" data-layout-ignore style="left:${Math.round(OW / 2 - w * 0.055)}px;top:${b - 2}px;width:${Math.round(w * 0.11)}px;height:${Math.round(w * 0.017)}px;border-radius:0 0 9px 9px"></div><div class="alu" data-layout-ignore style="left:${Math.round((OW - BW) / 2)}px;top:${LH}px;width:${BW}px;height:${BH}px;border-radius:5px 5px ${BH}px ${BH}px"></div><div class="lip" data-layout-ignore style="left:${Math.round(OW / 2 - w * 0.08)}px;top:${LH}px;width:${Math.round(w * 0.16)}px;height:${Math.round(BH * 0.36)}px"></div></div>` };
  }
  const stage = (inner, id = "") => `<div class="stage" data-layout-allow-overflow>${id ? `<div id="${id}" class="abs" style="left:0;top:0;width:${W}px;height:${H}px;transform-style:preserve-3d">${inner}</div>` : inner}</div>`;
  /** A device flies in from somewhere in depth and settles at an angle; then it keeps turning slowly. */
  const enter = (id, at, from, to = {}, dur = 0.95) => `tl.fromTo("#${id}",${JSON.stringify({ opacity: 0, ...from })},${JSON.stringify({ opacity: 1, x: 0, y: 0, z: 0, rotationX: 0, rotationY: 0, scale: 1, ...to, duration: dur, ease: "expo.out" })},${n3(at)});`;
  const move = (id, at, dur, to, ease = "sine.inOut") => `tl.to("#${id}",${JSON.stringify({ ...to, duration: dur, ease })},${n3(at)});`;
  /** Where the camera goes inside a screen: centre on (fx, fy) of the page at k times its size. */
  const view = (w, h, fx, fy, k) => ({ x: Math.round(Math.max(w - w * k, Math.min(0, w / 2 - fx * w * k))), y: Math.round(Math.max(h - h * k, Math.min(0, h / 2 - fy * h * k))), k });
  const camTo = (id, v, at, dur = 0.7) => `tl.to("#${id}-cam",{x:${v.x},y:${v.y},scale:${v.k},duration:${dur},ease:"power2.inOut"},${n3(at)});`;
  const leave = (id) => `tl.to("#${id}-all",{opacity:0,duration:0.1,ease:"none"},${n3(len(id) - 0.1)});`;
  /** The crest and the name: the crest turns in like a coin, the letters rise out of a mask. */
  const lockup = (id, x, y) => `<div id="${id}" class="abs" data-layout-allow-overflow style="left:${x}px;top:${y}px;width:760px;height:250px;display:flex;align-items:center;gap:30px;transform-origin:0 0"><div style="perspective:900px;flex:none"><img id="${id}-crest" src="assets/img/jfa-crest.png" style="display:block;width:200px;height:233px"></div><div class="poster" style="height:250px;overflow:hidden;font-size:250px;padding:0 30px 0 6px;text-shadow:none">${[..."JADEL"].map((ch, i) => `<span id="${id}-n${i}" style="display:inline-block">${ch}</span>`).join("")}</div></div>`;
  const lockupIn = (id, at) => `tl.fromTo("#${id}-crest",{opacity:0,rotationY:-100,scale:0.7},{opacity:1,rotationY:0,scale:1,duration:0.8,ease:"back.out(1.5)"},${n3(at)});` + [0, 1, 2, 3, 4].map((i) => `tl.fromTo("#${id}-n${i}",{y:270},{y:0,duration:0.65,ease:"expo.out"},${n3(at + 0.25 + i * 0.07)});`).join("");
  /** The order's steps as a line of dots that fill in. */
  function stepper(id, y, names) {
    const x0 = MX + 23, span = W - 2 * MX - 46, cx = (i) => Math.round(x0 + (i * span) / (names.length - 1));
    return `<div class="abs" style="left:${x0}px;top:${y + 20}px;width:${span}px;height:6px;border-radius:3px;background:rgba(255,255,255,.2)"></div><div id="${id}-f" class="abs" style="left:${x0}px;top:${y + 20}px;width:${span}px;height:6px;border-radius:3px;background:${C.yellow};transform-origin:0 50%"></div>` + names.map((n, i) => `<div id="${id}-n${i}" class="node" style="left:${cx(i) - 23}px;top:${y}px"></div><div id="${id}-l${i}" class="nlab" style="left:${cx(i) - 100}px;top:${y + 66}px">${n}</div>`).join("");
  }
  const stepperIn = (id, n, at) => `gsap.set("#${id}-f",{scaleX:0});` + Array.from({ length: n }, (_, i) => `tl.fromTo(["#${id}-n${i}","#${id}-l${i}"],{opacity:0,y:20},{opacity:1,y:0,duration:0.35,ease:"power3.out"},${n3(at + i * 0.06)});`).join("");
  const stepAt = (id, i, n, t) => `tl.to("#${id}-f",{scaleX:${n3(i / (n - 1))},duration:0.5,ease:"power2.out"},${n3(Math.max(0, t - 0.25))});tl.to("#${id}-n${i}",{backgroundColor:"${C.yellow}",boxShadow:"inset 0 0 0 4px ${C.yellow}, 0 0 0 10px rgba(246,194,27,.22)",duration:0.2},${n3(t)});tl.fromTo("#${id}-n${i}",{scale:1.6},{scale:1,duration:0.45,ease:"back.out(2)"},${n3(t)});tl.to("#${id}-l${i}",{color:"#ffffff",duration:0.2},${n3(t)});`;

  const scenes = [];
  const api = { S, T, len, bt, cue, wrap, label, labelIn, lines, linesIn, quiet, quietIn, row, rowIn, rowAt, typed, typedIn, pill, pillIn, iphone, ipad, macbook, stage, enter, move, view, camTo, leave, lockup, lockupIn, stepper, stepperIn, stepAt, scenes, used };
  build(api);

  // ---- FX: a broadcast shutter in JADEL's colours across every cut, and the corners held down ----
  {
    const id = "fx";
    const cuts = SC.slice(1).map((s) => s.b * T);
    let body = `<div class="abs" data-layout-ignore style="left:0;top:0;width:${W}px;height:${H}px;background:radial-gradient(80% 62% at 50% 44%,rgba(0,0,0,0) 55%,rgba(2,5,14,.5))"></div><div id="fx-flash" class="abs" data-layout-ignore style="left:0;top:0;width:${W}px;height:${H}px;background:#fff;opacity:0"></div>`;
    let s = "";
    cuts.forEach((t, i) => {
      body += `<div id="fx-s${i}" class="abs" data-layout-ignore style="left:0;top:-200px;width:2620px;height:2320px;opacity:0"><div class="abs" style="left:0;top:0;width:150px;height:100%;background:${C.yellow}"></div><div class="abs" style="left:150px;top:0;width:2300px;height:100%;background:#0a1d45"></div><div class="abs" style="left:2450px;top:0;width:90px;height:100%;background:${C.red}"></div><div class="abs" style="left:2540px;top:0;width:80px;height:100%;background:${C.blue}"></div></div>`;
      const a = t - PRE - 0.3;
      s += `tl.fromTo("#fx-s${i}",{opacity:1,skewX:-16,x:-3300},{opacity:1,skewX:-16,x:1500,duration:0.6,ease:"none",immediateRender:false},${n3(a)});tl.set("#fx-s${i}",{opacity:0},${n3(a + 0.61)});`;
      cue(a + 0.12, i % 2 ? "whoosh" : "whoosh-cinematic", -14);
    });
    if (stadium.goal != null) s += `tl.fromTo("#fx-flash",{opacity:0},{opacity:0.75,duration:0.07,ease:"power2.out"},${n3(stadium.goal)});tl.to("#fx-flash",{opacity:0,duration:0.5,ease:"power2.out"},${n3(stadium.goal + 0.08)});`;
    scenes.push({ id, html: wrap(id, body, s), fx: true });
  }

  // ---- the root: the stadium, the scenes, the sound ----
  const dir = `${ROOT}${name}/`;
  for (const d of ["compositions", "assets/vid", "assets/img", "assets/audio", "assets/fonts"]) fs.mkdirSync(dir + d, { recursive: true });
  for (const f of fs.readdirSync(dir + "compositions")) fs.rmSync(dir + "compositions/" + f);
  for (const v of used.vid) fs.copyFileSync(`${ROOT}footage/${v}.mp4`, `${dir}assets/vid/${v}.mp4`);
  for (const i of used.img) fs.copyFileSync(`${ROOT}footage/${i}.jpg`, `${dir}assets/img/${i}.jpg`);
  fs.copyFileSync(`${ROOT}../public/images/brand/jfa-crest.png`, `${dir}assets/img/jfa-crest.png`);
  for (const f of fs.readdirSync(`${ROOT}fonts`)) fs.copyFileSync(`${ROOT}fonts/${f}`, `${dir}assets/fonts/${f}`);
  for (const s of scenes) fs.writeFileSync(`${dir}compositions/${s.id}.html`, s.html);
  const hosts = scenes.map((s, i) => {
    const start = s.fx ? 0 : Math.max(0, S[s.id].b * T - (S[s.id].b === 0 ? 0 : PRE)), dur = s.fx ? TOTAL : len(s.id);
    return `    <div id="${s.id}" class="clip" data-composition-id="${s.id}" data-composition-src="compositions/${s.id}.html" data-start="${n3(start)}" data-duration="${n3(Math.min(dur, TOTAL - start))}" data-track-index="${i + 1}" data-track-kind="graphics" data-width="${W}" data-height="${H}" style="z-index:${s.fx ? 50 : i + 2}"></div>`;
  }).join("\n");
  const index = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      @font-face{font-family:'Barlow Condensed';src:url('assets/fonts/barlow-condensed-800i.woff2') format('woff2');font-weight:800;font-style:italic}
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: ${C.night}; }
      #pitch { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; z-index: 0; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${n3(TOTAL)}" data-width="${W}" data-height="${H}">
    <canvas id="pitch" width="720" height="1280" data-layout-ignore></canvas>
${hosts}
    <audio id="music" src="assets/audio/final.wav" data-start="0" data-duration="${n3(TOTAL)}" data-track-index="30" data-volume="1"></audio>
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
      // The stadium is a pure function of the film's clock: the site's own scene, the camera running down the pitch.
      (function () {
        var canvas = document.getElementById("pitch"), gl = canvas.getContext("webgl", { antialias: false, alpha: false, preserveDrawingBuffer: true });
        if (!gl) return;
        function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
        var prog = gl.createProgram();
        gl.attachShader(prog, sh(gl.VERTEX_SHADER, "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }"));
        gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, ${JSON.stringify(FRAG)}));
        gl.linkProgram(prog); gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        var at = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
        gl.viewport(0, 0, canvas.width, canvas.height);
        var U = function (n) { return gl.getUniformLocation(prog, n); };
        gl.uniform2f(U("uRes"), canvas.width, canvas.height);
        var uT = U("uT"), uCam = U("uCam"), uLook = U("uLook"), uBall = U("uBall"), uSpin = U("uSpin"), uDim = U("uDim");
        gl.uniform1f(U("uF"), 0.95); gl.uniform1f(U("uYaw"), 0);
        // the LED boards: JADEL's own names, in the site's lettering
        var tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 29, 69, 255]));
        gl.uniform1i(U("uAds"), 0); gl.uniform1f(U("uAdsOn"), 0);
        function boards() {
          var c = document.createElement("canvas"); c.width = 2048; c.height = 64; var g = c.getContext("2d");
          var panels = [["#0a1d45", "#f6c21b", "JADEL FOOTBALL ACADEMY"], ["#f6c21b", "#06122e", "THE 2034 WORLD CUP PROJECT"], ["#d52b32", "#ffffff", "JADEL FA SPORTS"], ["#0a1d45", "#ffffff", "BEIJING · HARARE · BULAWAYO"]];
          var w = c.width / panels.length; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "italic 800 44px 'Barlow Condensed'";
          panels.forEach(function (p, i) { g.fillStyle = p[0]; g.fillRect(i * w, 0, w, c.height); g.fillStyle = p[1]; g.fillText(p[2], i * w + w / 2, c.height / 2 + 3, w - 40); });
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.generateMipmap(gl.TEXTURE_2D); gl.uniform1f(U("uAdsOn"), 1);
        }
        var RUN = ${JSON.stringify(stadium.run)}, DIM = ${JSON.stringify(stadium.dim)}, SHOT = ${JSON.stringify(stadium.shot || null)};
        function sm(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
        function key(K, t) { if (t <= K[0][0]) return K[0][1]; for (var i = 1; i < K.length; i++) if (t <= K[i][0]) return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * sm(K[i - 1][0], K[i][0], t); return K[K.length - 1][1]; }
        var now = 0;
        function renderAt(t) {
          now = t;
          var run = key(RUN, t), shot = SHOT ? sm(SHOT[0], SHOT[1], t) : 0;
          var camZ = 27 + 59 * run, camX = Math.sin(t * 0.23) * 0.05, camY = 1.02 + Math.sin(t * 0.37) * 0.012;
          var dribbleZ = camZ + 2.4, ballZ = dribbleZ + (106.25 - dribbleZ) * shot, ballX = (camX + 0.16) * (1 - shot) + 1.4 * shot;
          var ballY = 0.11 + (shot < 1 ? Math.sin(Math.PI * shot) * 1.25 : 0);
          gl.uniform1f(uT, t); gl.uniform3f(uCam, camX, camY, camZ + 2.5 * shot);
          gl.uniform2f(uLook, 0.35 * Math.sin(t * 0.21), 0.25 * Math.sin(t * 0.17 + 1.0));
          gl.uniform3f(uBall, ballX, Math.max(0.11, ballY), ballZ); gl.uniform1f(uSpin, ballZ / 0.11);
          gl.uniform1f(uDim, key(DIM, t));
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        window.addEventListener("hf-seek", function (e) { renderAt(e.detail.time); });
        window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
        window.__hf.buildReady.pitch = document.fonts.load("italic 800 44px 'Barlow Condensed'").then(function () { boards(); renderAt(now); }, function () { renderAt(now); });
        renderAt(0);
      })();
    </script>
  </body>
</html>
`;
  fs.writeFileSync(`${dir}index.html`, index);
  fs.writeFileSync(`${dir}hyperframes.json`, JSON.stringify({ $schema: "https://hyperframes.heygen.com/schema/hyperframes.json", registry: "https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry", paths: { blocks: "compositions", components: "compositions/components", assets: "assets" }, media: { autoProxy: true }, authoringSkill: "hyperframes" }, null, 2));
  fs.writeFileSync(`${dir}package.json`, JSON.stringify({ name: `jadel-${name}`, private: true, type: "module", scripts: { dev: "npx --yes hyperframes@0.9.58 preview", check: "npx --yes hyperframes@0.9.58 check", render: "npx --yes hyperframes@0.9.58 render" } }, null, 2));
  fs.writeFileSync(`${dir}meta.json`, JSON.stringify({ name: `JADEL ${name}`, width: W, height: H, fps: 30 }));
  // ---- the sound: the bed and an effect on each visible action, mixed to one file ----
  cues.sort((a, b) => a.t - b.t);
  fs.writeFileSync(`${dir}assets/audio/cues.json`, JSON.stringify({ duration: +TOTAL.toFixed(2), bed: "bed.wav", bed_gain_db: -2, cues }, null, 1));
  const bed = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", `${ROOT}audio/bed.wav`, "-t", n3(TOTAL), "-af", `afade=t=out:st=${n3(TOTAL - 1.6)}:d=1.6`, `${dir}assets/audio/bed.wav`], { encoding: "utf8" });
  if (bed.status !== 0) console.log(bed.stderr);
  const mix = spawnSync("node", [`${ROOT}tools/mix.mjs`, `${dir}assets/audio/cues.json`, `${dir}assets/audio/final.wav`, "--sfx-dir", `${ROOT}audio/sfx`], { encoding: "utf8", env: { ...process.env, FFMPEG: "/opt/homebrew/bin/ffmpeg" } });
  console.log(name, n3(TOTAL) + " s", scenes.length + " scenes", (mix.stdout || mix.stderr).trim().split("\n").pop());
}

const M = (clip, k) => MARKS[clip][k];
const GREEN = "#1f9d55";
const centred = (id, text, y, size, color, cls = "poster") => `<div id="${id}" class="abs ${cls}" style="left:0;width:${W}px;text-align:center;top:${y}px;font-size:${size}px;color:${color};text-shadow:0 6px 30px rgba(3,8,22,.6)">${text}</div>`;
const wipeIn = (id, at) => `tl.fromTo("#${id}",{clipPath:"inset(0% 100% 0% 0%)"},{clipPath:"inset(0% 0% 0% 0%)",duration:0.6,ease:"power3.out"},${n3(at)});`;
const urlPill = (id, text, y, w) => `<div id="${id}" class="abs" style="left:${(W - w) / 2}px;top:${y}px;width:${w}px;height:96px;border-radius:22px;background:${C.yellow};color:#06122e;font-weight:800;font-size:40px;line-height:96px;text-align:center;letter-spacing:-.01em">${text}</div>`;

/** The closing card both films share: the shot goes in, then the crest, the name and where to go. */
function endScene(f, tag, sub, url, urlW) {
  const { T, bt, cue, wrap, lockup, lockupIn, scenes } = f;
  const id = "end", at = 2 * T + PRE + 0.2;
  const body = lockup("end-lock", 160, 700) + centred("end-tag", tag, 985, 96, C.yellow) + centred("end-sub", sub, 1108, 38, "rgba(255,255,255,.9)", "") + urlPill("end-url", url, 1216, urlW);
  let s = lockupIn("end-lock", at) + wipeIn("end-tag", at + 0.75) + `tl.fromTo("#end-sub",{opacity:0,y:16},{opacity:1,y:0,duration:0.45,ease:"power3.out"},${n3(at + 1.3)});`;
  s += `tl.fromTo("#end-url",{opacity:0,scale:0.7},{opacity:1,scale:1,duration:0.45,ease:"back.out(1.8)"},${n3(at + 1.9)});`;
  scenes.push({ id, html: wrap(id, body, s) });
  cue(bt(id) + 2 * T, "impact-bass-1", -6, { align: "peak" }); cue(bt(id) + 2 * T + 0.3, "pop", -9); cue(bt(id) - PRE + at + 1.95, "ping", -12);
}
/** The shop's side of an order: the admin on a MacBook, and the order's steps filling in underneath. */
function officeScene(f, id, lab, title, note, sound) {
  const { len, bt, cue, wrap, label, labelIn, lines, linesIn, quiet, quietIn, macbook, stage, enter, move, view, camTo, leave, stepper, stepperIn, stepAt, scenes } = f;
  const L = len(id), from = M("orders-d", "method") - 0.6, to = M("orders-d", "packed") + 1.0, rate = +((to - from) / (L - 0.35)).toFixed(3);
  const at = (m) => 0.3 + (M("orders-d", m) - from) / rate;
  const mac = macbook(`${id}-mac`, 90, 640, 870, { img: "orders-d", cam: true, vid: { name: "orders-d", start: 0.3, dur: L - 0.3, rate, from } });
  const names = ["New", "Paid", "Packing", "Ready", "Delivered"];
  const body = label(`${id}-lab`, lab, 150) + lines(`${id}-t`, title, 205) + stage(mac.html) + `<div id="${id}-pn" class="abs" style="left:${MX - 44}px;top:1284px;width:${W - 2 * MX + 88}px;height:370px;border-radius:34px;background:rgba(7,14,34,.9);box-shadow:inset 0 0 0 2px rgba(255,255,255,.1),0 30px 70px rgba(0,0,0,.45)"></div>` + stepper(`${id}-st`, 1344, names) + quiet(`${id}-q`, note, 1560);
  let s = labelIn(`${id}-lab`, 0.25) + linesIn(`${id}-t`, title.length, 0.35);
  s += enter(`${id}-mac`, 0.15, { y: 260, z: -700, rotationX: -34 }, { rotationX: 5 }) + move(`${id}-mac`, 1.15, L - 1.4, { rotationX: 2, rotationY: -4 });
  s += `gsap.set("#${id}-mac-cam",{x:0,y:0,scale:1});` + camTo(`${id}-mac`, view(mac.sw, mac.sh, 0.7, 0.76, 1.85), 1.0, 0.7);
  s += `tl.fromTo("#${id}-pn",{opacity:0,y:60},{opacity:1,y:0,duration:0.55,ease:"expo.out"},0.55);`;
  s += stepperIn(`${id}-st`, names.length, 0.7) + stepAt(`${id}-st`, 0, 5, 1.2) + stepAt(`${id}-st`, 1, 5, at("approved")) + stepAt(`${id}-st`, 2, 5, at("packed"));
  s += quietIn(`${id}-q`, 1.5) + leave(id);
  scenes.push({ id, html: wrap(id, body, s) });
  cue(bt(id) - PRE + at("approved"), "ping", -11); cue(bt(id) - PRE + at("packed"), "pop", -11);
  if (sound) cue(bt(id), "impact-bass-2", -9, { align: "peak" });
}

// ═════════════════════════════ 1. THE APP INTRO ═════════════════════════════
film("intro", [["open", 0, 16], ["site", 16, 20], ["trio", 36, 16], ["shop", 52, 16], ["order", 68, 12], ["admin", 80, 20], ["approve", 100, 16], ["end", 116, 20]], 136, (f) => {
  const { T, len, bt, cue, wrap, label, labelIn, lines, linesIn, quiet, quietIn, row, rowIn, rowAt, typed, typedIn, pill, pillIn, iphone, ipad, macbook, stage, enter, move, view, camTo, leave, lockup, lockupIn, scenes } = f;

  // ── OPEN: the lights come up, the crest and the name, then the site's own words type themselves ──
  {
    const id = "open";
    const hero = [["Small"], ["feet."], ["Big", C.yellow], ["dreams.", C.yellow]];
    const body = `<div id="open-black" class="abs" data-layout-ignore style="left:0;top:0;width:${W}px;height:${H}px;background:#03060f"></div>` + lockup("open-lock", 160, 520) + label("open-lab", "The new website", 830, C.yellow, 350) + typed("open-hero", hero, MX, 440, 240, 212) + quiet("open-q", "Zimbabwe’s young footballers, coached to take on the world.", 1318, 31);
    const ty = typedIn("open-hero", hero, 3.5);
    let s = `tl.to("#open-black",{opacity:0,duration:1.4,ease:"power2.out"},0.1);` + lockupIn("open-lock", 0.6) + labelIn("open-lab", 1.75);
    s += `tl.to("#open-lab",{opacity:0,duration:0.25,ease:"power2.in"},2.75);tl.to("#open-lock",{x:-64,y:-390,scale:0.34,duration:0.75,ease:"expo.inOut"},2.85);`;
    s += ty.js + quietIn("open-q", ty.end + 0.2) + leave(id);
    scenes.push({ id, html: wrap(id, body, s) });
    cue(0.6, "whoosh-cinematic", -15); cue(0.95, "impact-bass-2", -8, { align: "peak" }); cue(2.9, "whoosh", -17);
    [0, 1, 2, 3].forEach((l) => cue(3.5 + [0, 0.4, 0.8, 1.1][l], "click", -15));
  }

  // ── SITE: the home page in an iPhone that turns towards you ──
  {
    const id = "site", L = len(id), from = Math.max(0, M("home-p", "go") - 0.5), rate = +((M("home-p", "end") - from) / (L - 0.3)).toFixed(3);
    const ph = iphone("site-ph", 424, 600, 500, { img: "home-p", vid: { name: "home-p", start: 0.25, dur: L - 0.25, rate, from } });
    const side = [["Football<br>Academy", C.yellow, 840, 1.7], ["JADEL<br>FA Sports", C.red, 1050, 3.0], ["Trophies", "#fff", 1260, 4.6], ["The 2034<br>Project", "#fff", 1420, 6.0]];
    let body = label("site-lab", URL_, 150) + lines("site-t", [["One website."], ["Two worlds.", C.yellow]], 205) + stage(ph.html);
    side.forEach(([t, c, y], i) => (body += `<div class="abs" style="left:${MX}px;top:${y}px"><span id="site-s${i}-r" class="rule" style="background:${c}"></span><div id="site-s${i}-t" style="margin-top:14px;font-weight:700;font-size:40px;line-height:1.08;letter-spacing:-.02em;text-shadow:0 3px 18px rgba(3,8,22,.7)">${t}</div></div>`));
    let s = labelIn("site-lab", 0.25) + linesIn("site-t", 2, 0.35);
    s += enter("site-ph", 0.15, { x: 560, z: -520, rotationY: -58, rotationX: 9 }, { rotationY: -17, rotationX: 5 }) + move("site-ph", 1.15, L - 1.4, { rotationY: -5, rotationX: 2, y: -16 });
    side.forEach(([, , , t], i) => { s += labelIn(`site-s${i}`, t); cue(bt(id) - PRE + t, "pop", -15); });
    s += leave(id);
    scenes.push({ id, html: wrap(id, body, s) });
    cue(bt(id), "impact-bass-2", -8, { align: "peak" });
  }

  // ── TRIO: a MacBook, an iPad and an iPhone, together ──
  {
    const id = "trio", L = len(id), from = Math.max(0, M("home-d", "go") - 0.3), rate = +((M("home-d", "end") - from) / (L - 0.5)).toFixed(3);
    const mac = macbook("trio-mac", 96, 620, 860, { img: "home-d", vid: { name: "home-d", start: 0.4, dur: L - 0.4, rate, from } });
    const pad = ipad("trio-pad", 88, 1150, 390, { img: "shop-t" });
    const ph = iphone("trio-ph", 760, 1210, 240, { img: "shopall-p" });
    const body = label("trio-lab", "iPhone · iPad · Mac · Android", 150) + lines("trio-t", [["Looks right"], ["on every screen.", C.yellow]], 205) + stage(mac.html + pad.html + ph.html, "trio-g");
    let s = labelIn("trio-lab", 0.25) + linesIn("trio-t", 2, 0.35);
    s += enter("trio-mac", 0.15, { y: -300, z: -900, rotationX: 40 }, { rotationX: 7 }, 1.0) + enter("trio-pad", 0.55, { x: -460, z: -200, rotationY: 60 }, { rotationY: 17, rotationX: 4 }) + enter("trio-ph", 0.72, { x: 460, z: -200, rotationY: -60 }, { rotationY: -17, rotationX: 4 });
    s += move("trio-g", 1.2, L - 1.3, { scale: 1.05, y: -22 }) + move("trio-pad", 1.6, L - 1.8, { rotationY: 9 }) + move("trio-ph", 1.75, L - 1.95, { rotationY: -9 });
    s += leave(id);
    scenes.push({ id, html: wrap(id, body, s) });
    cue(bt(id) - PRE + 0.6, "pop", -12); cue(bt(id) - PRE + 0.77, "pop", -13);
  }

  // ── SHOP: swipe the rail, tap, add to bag ──
  {
    const id = "shop", L = len(id), from = M("shop-p", "tap") - 2.8, to = M("shop-p", "bag") + 0.4, rate = +((to - from) / (L - 0.3)).toFixed(3);
    const at = (m) => 0.25 + (M("shop-p", m) - from) / rate;
    const ph = iphone("shop-ph", 259, 606, 520, { img: "shop-p-last", vid: { name: "shop-p", start: 0.25, dur: L - 0.25, rate, from } });
    const body = label("shop-lab", "JADEL FA Sports", 150, C.red) + lines("shop-t", [["Deals"], ["on the rail.", C.yellow]], 205) + row("shop-r", ["Swipe", "Tap", "Add to bag"], 486) + stage(ph.html) + pill("shop-p1", "Added to bag", 640, 1480, C.yellow, "#06122e");
    let s = labelIn("shop-lab", 0.25) + linesIn("shop-t", 2, 0.35) + rowIn("shop-r", 0.6);
    s += enter("shop-ph", 0.15, { x: -560, z: -520, rotationY: 58, rotationX: 9 }, { rotationY: 15, rotationX: 4 }) + move("shop-ph", 1.15, L - 1.4, { rotationY: -7, rotationX: 2 });
    s += rowAt("shop-r", 0, 1.0) + rowAt("shop-r", 1, at("tap")) + rowAt("shop-r", 2, at("add")) + pillIn("shop-p1", at("add") + 0.45) + leave(id);
    scenes.push({ id, html: wrap(id, body, s) });
    cue(bt(id), "impact-bass-2", -9, { align: "peak" }); cue(bt(id) - PRE + at("tap"), "click", -10); cue(bt(id) - PRE + at("add") + 0.45, "ping", -11);
  }

  // ── ORDER: your details, place the order, send it on WhatsApp ──
  {
    const id = "order", L = len(id), from = M("checkout-p", "scroll") - 1.6, to = M("checkout-p", "placed") + 2.4, rate = +((to - from) / (L - 0.3)).toFixed(3);
    const at = (m) => 0.25 + (M("checkout-p", m) - from) / rate;
    const ph = iphone("order-ph", 259, 606, 520, { img: "checkout-p-last", vid: { name: "checkout-p", start: 0.25, dur: L - 0.25, rate, from } });
    const body = label("order-lab", "No online payment", 150, C.red) + lines("order-t", [["Order"], ["in a minute.", C.yellow]], 205) + row("order-r", ["Your details", "Place order", "WhatsApp"], 486) + stage(ph.html) + pill("order-p1", "Send on WhatsApp", 70, 1480, GREEN, "#fff");
    let s = labelIn("order-lab", 0.25) + linesIn("order-t", 2, 0.35) + rowIn("order-r", 0.6);
    s += enter("order-ph", 0.15, { x: 560, z: -520, rotationY: -58, rotationX: 9 }, { rotationY: -15, rotationX: 4 }) + move("order-ph", 1.15, L - 1.4, { rotationY: 6, rotationX: 2 });
    s += rowAt("order-r", 0, 0.9) + rowAt("order-r", 1, at("place")) + rowAt("order-r", 2, at("placed") + 0.5) + pillIn("order-p1", at("placed") + 0.7) + leave(id);
    scenes.push({ id, html: wrap(id, body, s) });
    cue(bt(id) - PRE + at("place"), "click", -10); cue(bt(id) - PRE + at("placed") + 0.7, "ping", -10);
  }

  // ── ADMIN: the team's side, on all three ──
  {
    const id = "admin", L = len(id), from = Math.max(0, M("admin-d", "go") - 0.4), rate = +((M("admin-d", "end") - from) / (L - 0.4)).toFixed(3);
    const from2 = Math.max(0, M("admin-p", "go") - 0.3), rate2 = +((M("admin-p", "end") - from2) / (L - 1.3)).toFixed(3);
    const mac = macbook("admin-mac", 90, 620, 870, { img: "admin-d", cam: true, vid: { name: "admin-d", start: 0.3, dur: L - 0.3, rate, from } });
    const pad = ipad("admin-pad", 88, 1160, 390, { img: "admin-t" });
    const ph = iphone("admin-ph", 760, 1220, 240, { img: "admin-p", vid: { name: "admin-p", start: 1.2, dur: L - 1.2, rate: rate2, from: from2 } });
    const words = ["Orders", "Money", "Academy", "Website"];
    const body = label("admin-lab", "For the JADEL team", 150) + lines("admin-t", [["Run it all"], ["from one place.", C.yellow]], 205) + row("admin-r", words, 486) + stage(mac.html + pad.html + ph.html, "admin-g");
    let s = labelIn("admin-lab", 0.25) + linesIn("admin-t", 2, 0.35) + rowIn("admin-r", 0.6);
    s += enter("admin-mac", 0.15, { y: 280, z: -800, rotationX: -36 }, { rotationX: 6 }, 1.0) + enter("admin-pad", 0.6, { x: -460, z: -200, rotationY: 60 }, { rotationY: 16, rotationX: 4 }) + enter("admin-ph", 0.78, { x: 460, z: -200, rotationY: -60 }, { rotationY: -16, rotationX: 4 });
    s += move("admin-g", 1.3, L - 1.4, { scale: 1.04, y: -18 }) + move("admin-pad", 1.7, L - 1.9, { rotationY: 9 }) + move("admin-ph", 1.9, L - 2.1, { rotationY: -9 });
    s += `gsap.set("#admin-mac-cam",{x:0,y:0,scale:1});` + camTo("admin-mac", view(mac.sw, mac.sh, 0.3, 0.32, 1.75), 2.0, 0.9) + camTo("admin-mac", view(mac.sw, mac.sh, 0.72, 0.6, 1.75), 4.4, 1.0) + camTo("admin-mac", { x: 0, y: 0, k: 1 }, 6.9, 0.9);
    words.forEach((_, i) => { const t = 1.5 + i * 1.6; s += rowAt("admin-r", i, t); cue(bt(id) - PRE + t, "pop", -14); });
    s += leave(id);
    scenes.push({ id, html: wrap(id, body, s) });
    cue(bt(id), "impact-bass-2", -8, { align: "peak" });
  }

  officeScene(f, "approve", "Every order", [["Approve. Pack."], ["Deliver.", C.yellow]], "Money counts only when you approve it.", false);
  endScene(f, "Small feet. Big dreams.", "Football Academy · FA Sports", URL_, 620);
}, (() => {
  const e = 116 * T;
  return {
    run: [[0, 0], [3.2, 0.03], [6.9, 0.14], [15.4, 0.3], [22.3, 0.42], [29.2, 0.54], [34.3, 0.62], [42.9, 0.74], [e, 0.84], [e + 0.6, 0.86]],
    dim: [[0, 1], [6.5, 1], [7.1, 0.4], [e - 0.4, 0.4], [e + 0.1, 1], [e + 2 * T + 0.4, 1], [e + 2 * T + 1.2, 0.5]],
    shot: [e + 0.15, e + 2 * T], goal: e + 2 * T,
  };
})());

// ═════════════════════════════ 2. HOW TO ORDER ═════════════════════════════
film("order", [["title", 0, 12], ["pick", 12, 16], ["bag", 28, 12], ["where", 40, 20], ["send", 60, 16], ["after", 76, 16], ["end", 92, 16]], 108, (f) => {
  const { T, len, bt, cue, wrap, label, labelIn, lines, linesIn, quiet, quietIn, typed, typedIn, pill, pillIn, iphone, stage, enter, move, leave, scenes } = f;
  const SW = (W - 2 * MX - 48) / 4;
  /** Four thin bars at the top: which step we are on. */
  const bars = (id, k) => [0, 1, 2, 3].map((i) => `<div class="seg" style="left:${Math.round(MX + i * (SW + 16))}px;width:${Math.round(SW)}px">${i <= k ? `<b ${i === k ? `id="${id}-bar"` : ""}></b>` : ""}</div>`).join("");
  const barsIn = (id, L) => `tl.fromTo("#${id}-bar",{scaleX:0},{scaleX:1,duration:${n3(L - 0.5)},ease:"none"},0.3);`;

  { // ── title ──
    const id = "title", words = [["How to"], ["order.", C.yellow]];
    const body = `<div id="title-black" class="abs" data-layout-ignore style="left:0;top:0;width:${W}px;height:${H}px;background:#03060f"></div>` + label("title-lab", "JADEL FA Sports", 470, C.red) + typed("title-w", words, MX, 540, 330, 290) + quiet("title-q", "Four easy steps. No online payment.", 1160, 38);
    const ty = typedIn("title-w", words, 0.9, 0.07, 0.2);
    const s = `tl.to("#title-black",{opacity:0,duration:0.9,ease:"power2.out"},0.05);` + labelIn("title-lab", 0.5) + ty.js + quietIn("title-q", ty.end + 0.2) + leave(id);
    scenes.push({ id, html: wrap(id, body, s) });
    cue(0.5, "whoosh-cinematic", -15); cue(0.9, "click", -14); cue(1.55, "click", -14); cue(ty.end + 0.1, "impact-bass-2", -9, { align: "peak" });
  }

  /** One step: its number, two lines, a sentence, and the phone doing it. */
  function step(id, n, a, b, note, clip, fromT, toT, dir, extra) {
    const L = len(id), rate = +((toT - fromT) / (L - 0.3)).toFixed(3), at = (t) => 0.25 + (t - fromT) / rate;
    const ph = iphone(`${id}-ph`, 259, 606, 520, { img: `${clip}-last`, vid: { name: clip, start: 0.25, dur: L - 0.25, rate, from: fromT } });
    let body = bars(id, n - 1) + `<div id="${id}-n" class="num" style="top:196px">${n}</div>` + lines(`${id}-t`, [[a], [b, C.yellow]], 186, 112, MX + 162) + quiet(`${id}-q`, note, 452) + stage(ph.html);
    let s = barsIn(id, L) + `tl.fromTo("#${id}-n",{opacity:0,scale:0.3,rotation:-30},{opacity:1,scale:1,rotation:0,duration:0.55,ease:"back.out(2)"},0.2);` + linesIn(`${id}-t`, 2, 0.32, 112) + quietIn(`${id}-q`, 0.7);
    s += enter(`${id}-ph`, 0.15, { x: 560 * dir, z: -520, rotationY: -58 * dir, rotationX: 9 }, { rotationY: -15 * dir, rotationX: 4 }) + move(`${id}-ph`, 1.15, L - 1.4, { rotationY: 6 * dir, rotationX: 2 });
    if (extra) { const x = extra(at); body += x.html; s += x.js; }
    s += leave(id);
    scenes.push({ id, html: wrap(id, body, s) });
    cue(bt(id), "impact-bass-2", -9, { align: "peak" }); cue(bt(id) - PRE + 0.25, "pop", -12);
    return at;
  }
  const S = (k) => M("shop-p", k), K = (k) => M("checkout-p", k);
  step("pick", 1, "Pick", "your gear.", "Swipe the rail, then tap what you like.", "shop-p", S("tap") - 4.8, S("tap") + 0.5, 1);
  step("bag", 2, "Add it", "to your bag.", "Choose your size, then tap Add to bag.", "shop-p", S("tap") + 0.4, S("bag") + 0.6, -1, (at) => ({ html: pill("bag-p1", "Added to bag", 640, 1480, C.yellow, "#06122e"), js: pillIn("bag-p1", at(S("add")) + 0.45) }));
  step("where", 3, "Tell us", "where.", "Delivery in Harare, or collect in store.", "checkout-p", Math.max(0, K("name") - 0.2), K("scroll") + 0.8, 1);
  step("send", 4, "Send it", "on WhatsApp.", "The shop confirms stock, delivery and payment.", "checkout-p", K("scroll") + 0.3, K("placed") + 2.6, -1, (at) => ({ html: pill("send-p1", "Send on WhatsApp", 70, 1480, GREEN, "#fff"), js: pillIn("send-p1", at(K("placed")) + 0.7) }));

  officeScene(f, "after", "Then, at the shop", [["We confirm,"], ["pack and deliver.", C.yellow]], "Follow every step on your order page.", true);
  endScene(f, "Order today.", "Delivery in Harare · Collect in store", `${URL_}/shop`, 720);
}, (() => {
  const e = 92 * T;
  return {
    run: [[0, 0], [5, 0.1], [12, 0.24], [17, 0.38], [25.7, 0.55], [32.6, 0.72], [e, 0.84], [e + 0.6, 0.86]],
    dim: [[0, 1], [4.7, 1], [5.3, 0.4], [e - 0.4, 0.4], [e + 0.1, 1], [e + 2 * T + 0.4, 1], [e + 2 * T + 1.2, 0.5]],
    shot: [e + 0.15, e + 2 * T], goal: e + 2 * T,
  };
})());
