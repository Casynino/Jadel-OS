// JADEL: the two films, generated (1080x1920, 30 fps), in the same way as Nino's Target Express film.
//
//   intro   the app intro: the new website and the admin behind it, on a phone, a tablet and a laptop
//   order   how to order from JADEL FA Sports, in four steps
//
// The stage is the site's own night stadium, drawn live for every frame by the same shader the site
// runs (src/components/PitchScene.tsx): the camera runs down the pitch as the film goes on and the ball
// is shot into the goal at the end, exactly as the home page does when it is scrolled. On it the real
// site is shown in device mockups (footage from tools/capture.mjs: local test data only). Words are the
// site's own poster lettering and come in letter by letter. Cut on the bars of the music bed.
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
const W = 1080, H = 1920;

const CSS = `<style>
@font-face{font-family:'Sora';src:url('assets/fonts/sora.woff2') format('woff2');font-weight:100 800;font-style:normal}
@font-face{font-family:'Barlow Condensed';src:url('assets/fonts/barlow-condensed-800i.woff2') format('woff2');font-weight:800;font-style:italic}
#root{position:absolute;inset:0;overflow:hidden;font-family:'Sora',sans-serif;color:#fff}
.abs{position:absolute}
.big{position:absolute;left:96px;font-family:'Barlow Condensed','Sora',sans-serif;font-style:italic;font-weight:800;letter-spacing:0;line-height:1;white-space:nowrap;text-transform:uppercase;text-shadow:0 6px 30px rgba(3,8,22,.55)}
.big span,.quiet span,.mono span{display:inline-block;white-space:pre}
.quiet{position:absolute;left:96px;font-family:'Sora',sans-serif;font-weight:500;letter-spacing:-.02em;line-height:1.1;white-space:nowrap;color:rgba(255,255,255,.9);text-shadow:0 3px 18px rgba(3,8,22,.7)}
.mono{position:absolute;font-family:'JetBrains Mono',monospace;font-weight:500;letter-spacing:.2em;text-transform:uppercase;white-space:nowrap;color:rgba(255,255,255,.82)}
.dev{position:absolute;background:#0a0c12;box-shadow:inset 0 0 0 2px #454d60,inset 0 0 0 5px #12151d,0 70px 140px rgba(0,0,0,.65),0 0 110px rgba(30,79,216,.28)}
.scr{position:absolute;overflow:hidden;background:#050a18}
.scr img,.scr video{position:absolute;left:0;top:0}
.cam{position:absolute;left:0;top:0;transform-origin:0 0}
.isle{position:absolute;background:#000;border-radius:999px}
.base{position:absolute;background:linear-gradient(180deg,#d9dde6,#8a92a3 60%,#5d6474);box-shadow:0 30px 60px rgba(0,0,0,.6)}
.chip{position:absolute;height:74px;line-height:70px;padding:0 30px;border-radius:16px;border:2px solid rgba(255,255,255,.3);background:rgba(8,18,44,.72);font-family:'Sora',sans-serif;font-weight:700;font-size:30px;letter-spacing:-.01em;white-space:nowrap}
.num{position:absolute;left:96px;width:104px;height:104px;border-radius:26px;background:${C.yellow};color:#06122e;font-family:'Barlow Condensed','Sora',sans-serif;font-style:italic;font-weight:800;font-size:92px;line-height:104px;text-align:center}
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
  const chars = (id, text) => [...text].map((ch, i) => `<span id="${id}-${i}">${ch === " " ? "&nbsp;" : ch}</span>`).join("");
  const lettersIn = (id, text, at, gap = 0.028, dur = 0.2) => [...text].map((ch, i) => `tl.fromTo("#${id}-${i}",{opacity:0,filter:"blur(14px)",scale:1.25},{opacity:1,filter:"blur(0px)",scale:1,duration:${dur},ease:"power3.out"},${n3(at + i * gap)});`).join("");
  const blurOut = (sel, at, dur = 0.16) => `tl.to("${sel}",{opacity:0,filter:"blur(12px)",duration:${dur},ease:"power2.in"},${n3(at)});`;
  const big = (id, text, y, size, color = "#fff", extra = "") => `<div id="${id}" class="big" style="top:${y}px;font-size:${size}px;color:${color};${extra}">${chars(id, text)}</div>`;
  const quiet = (id, text, y, size = 36) => `<div id="${id}" class="quiet" style="top:${y}px;font-size:${size}px">${chars(id, text)}</div>`;
  /** Two-line title, the second line in JADEL yellow. */
  const title = (id, a, b, y = 232) => big(`${id}a`, a, y, 92) + big(`${id}b`, b, y + 90, 92, C.yellow);
  const titleIn = (id, a, b, at) => lettersIn(`${id}a`, a, at) + lettersIn(`${id}b`, b, at + 0.18);

  // ---- devices: the real site inside a phone, a tablet or a laptop ----
  function media(id, w, h, { img, vid, cam }) {
    if (img) used.img.add(img);
    let inner = img ? `<img src="assets/img/${img}.jpg" style="width:${w}px;height:${h}px;object-fit:cover;object-position:top">` : "";
    if (vid) {
      used.vid.add(vid.name);
      inner += `<video id="${id}-v" class="clip" data-start="${n3(vid.start)}" data-duration="${n3(vid.dur)}" data-track-index="2"${vid.rate ? ` data-playback-rate="${vid.rate}"` : ""}${vid.from ? ` data-media-start="${n3(vid.from)}"` : ""} muted playsinline src="assets/vid/${vid.name}.mp4" style="width:${w}px;height:${h}px;object-fit:cover;object-position:top"></video>`;
    }
    return cam ? `<div id="${id}-cam" class="cam" style="width:${w}px;height:${h}px">${inner}</div>` : inner;
  }
  function phone(id, x, y, w, m) {
    const b = Math.round(w * 0.022), h = Math.round(w / PHONE), r = Math.round(w * 0.085);
    return { h: h + 2 * b, html: `<div id="${id}" class="dev" data-layout-allow-overflow style="left:${x - b}px;top:${y - b}px;width:${w + 2 * b}px;height:${h + 2 * b}px;border-radius:${r + b}px"><div class="scr" style="left:${b}px;top:${b}px;width:${w}px;height:${h}px;border-radius:${r}px">${media(id, w, h, m)}</div><div class="isle" style="left:${Math.round(b + w * 0.36)}px;top:${b + Math.round(w * 0.026)}px;width:${Math.round(w * 0.28)}px;height:${Math.round(w * 0.066)}px"></div></div>` };
  }
  function tablet(id, x, y, w, m) {
    const b = Math.round(w * 0.035), h = Math.round(w / TABLET), r = Math.round(w * 0.05);
    return { h: h + 2 * b, html: `<div id="${id}" class="dev" data-layout-allow-overflow style="left:${x - b}px;top:${y - b}px;width:${w + 2 * b}px;height:${h + 2 * b}px;border-radius:${r + b}px"><div class="scr" style="left:${b}px;top:${b}px;width:${w}px;height:${h}px;border-radius:${r}px">${media(id, w, h, m)}</div></div>` };
  }
  function laptop(id, x, y, w, m) {
    const b = Math.round(w * 0.018), h = Math.round(w / WIDE), bw = Math.round(w * 1.14), bh = Math.round(w * 0.03);
    return { h: h + 2 * b + bh, sw: w, sh: h, html: `<div id="${id}" class="abs" data-layout-allow-overflow style="left:${x - b}px;top:${y - b}px;width:${w + 2 * b}px;height:${h + 2 * b + bh}px"><div class="dev" style="left:0;top:0;width:${w + 2 * b}px;height:${h + 2 * b}px;border-radius:${b + 12}px ${b + 12}px 6px 6px"><div class="scr" style="left:${b}px;top:${b}px;width:${w}px;height:${h}px;border-radius:10px">${media(id, w, h, m)}</div></div><div class="base" data-layout-ignore style="left:${Math.round((w + 2 * b - bw) / 2)}px;top:${h + 2 * b}px;width:${bw}px;height:${bh}px;border-radius:4px 4px ${bh}px ${bh}px"></div></div>` };
  }
  const phoneIn = (id, at = 0) => `tl.fromTo("#${id}",{opacity:0,y:320,scale:0.86,rotationX:24,transformPerspective:1500,transformOrigin:"50% 0%"},{opacity:1,y:0,scale:1,rotationX:0,duration:0.75,ease:"expo.out"},${n3(at)});`;
  const laptopIn = (id, at = 0.05) => `tl.fromTo("#${id}",{opacity:0,x:540,rotationY:-38,transformPerspective:1500,filter:"blur(20px)"},{opacity:1,x:0,rotationY:0,filter:"blur(0px)",duration:0.65,ease:"expo.out"},${n3(at)});`;
  /** Where the camera goes inside a screen: centre on (fx, fy) of the page at k times its size. */
  const view = (w, h, fx, fy, k) => ({ x: Math.round(Math.max(w - w * k, Math.min(0, w / 2 - fx * w * k))), y: Math.round(Math.max(h - h * k, Math.min(0, h / 2 - fy * h * k))), k });
  const camTo = (id, v, at, dur = 0.6) => `tl.to("#${id}-cam",{x:${v.x},y:${v.y},scale:${v.k},duration:${dur},ease:"power2.inOut"},${n3(at)});`;
  /** A line of light down a screen and a rim round it, when the answer arrives. */
  const scan = (id, x, y, w, h, r) => `<div id="${id}-scan" class="abs" data-layout-ignore style="left:${x}px;top:${y}px;width:${w}px;height:6px;background:${C.yellow};box-shadow:0 0 34px 10px rgba(246,194,27,.5);opacity:0"></div><div id="${id}-glow" class="abs" data-layout-ignore style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${r}px;box-shadow:0 0 0 5px ${C.yellow},0 0 120px rgba(246,194,27,.55);opacity:0"></div>`;
  const scanAt = (id, hit, h) => `tl.fromTo("#${id}-scan",{opacity:0,y:0},{opacity:1,y:${h},duration:0.6,ease:"power2.in"},${n3(hit - 0.1)});tl.set("#${id}-scan",{opacity:0},${n3(hit + 0.52)});tl.fromTo("#${id}-glow",{opacity:0},{opacity:1,duration:0.12,ease:"power2.out"},${n3(hit)});tl.to("#${id}-glow",{opacity:0,duration:0.7,ease:"power2.out"},${n3(hit + 0.14)});`;
  const leave = (id) => `tl.to("#${id}-all",{scale:1.06,opacity:0,duration:0.24,ease:"power3.in"},${n3(len(id) - 0.24)});`;
  /** The crest and the name, performed: the crest drops in and settles, the name is wiped across. */
  const lockup = (id, y) => `<div id="${id}" class="abs" style="left:0;top:${y}px;width:${W}px;height:240px;display:flex;align-items:center;justify-content:center;gap:34px"><img id="${id}-crest" src="assets/img/jfa-crest.png" style="width:200px;height:233px"><div id="${id}-name" style="font-family:'Barlow Condensed','Sora',sans-serif;font-style:italic;font-weight:800;font-size:250px;line-height:1;letter-spacing:.01em;text-shadow:0 8px 40px rgba(3,8,22,.6)">JADEL</div></div>`;
  const lockupIn = (id, at) => `tl.fromTo("#${id}-crest",{opacity:0,y:-160,scale:1.5,rotation:-14},{opacity:1,y:0,scale:1,rotation:0,duration:0.55,ease:"back.out(1.6)"},${n3(at)});tl.fromTo("#${id}-name",{clipPath:"inset(0% 100% 0% 0%)",x:-40},{clipPath:"inset(0% 0% 0% 0%)",x:0,duration:0.5,ease:"power3.out"},${n3(at + 0.2)});`;

  const scenes = [];
  const api = { S, T, len, bt, cue, wrap, chars, lettersIn, blurOut, big, quiet, title, titleIn, phone, tablet, laptop, phoneIn, laptopIn, view, camTo, scan, scanAt, leave, lockup, lockupIn, scenes, used };
  build(api);

  // ---- FX: a streak of light across every cut, and the corners held down ----
  {
    const id = "fx";
    const cuts = SC.slice(1).map((s) => s.b * T);
    let body = `<div class="abs" data-layout-ignore style="left:0;top:0;width:${W}px;height:${H}px;background:radial-gradient(80% 62% at 50% 44%,rgba(0,0,0,0) 55%,rgba(2,5,14,.5))"></div><div id="fx-flash" class="abs" data-layout-ignore style="left:0;top:0;width:${W}px;height:${H}px;background:#fff;opacity:0"></div>`;
    let s = "";
    cuts.forEach((t, i) => {
      body += `<div id="fx-s${i}" class="abs" data-layout-ignore style="left:-900px;top:800px;width:2900px;height:300px;background:linear-gradient(180deg,transparent,rgba(246,194,27,.7) 35%,rgba(255,255,255,.95) 50%,rgba(30,79,216,.7) 65%,transparent);opacity:0"></div>`;
      s += `tl.fromTo("#fx-s${i}",{opacity:1,rotation:-34,x:-1500,y:1400,filter:"blur(22px)"},{opacity:1,rotation:-34,x:1500,y:-1400,filter:"blur(22px)",duration:0.36,ease:"power1.inOut",immediateRender:false},${n3(t - PRE)});tl.set("#fx-s${i}",{opacity:0},${n3(t - PRE + 0.37)});`;
      cue(t - PRE + 0.02, i % 2 ? "whoosh" : "whoosh-cinematic", -15);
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

// ═════════════════════════════ 1. THE APP INTRO ═════════════════════════════
film("intro", [["open", 0, 16], ["home", 16, 24], ["desk", 40, 16], ["shop", 56, 12], ["order", 68, 12], ["admin", 80, 24], ["approve", 104, 12], ["end", 116, 20]], 136, (f) => {
  const { T, len, bt, cue, wrap, chars, lettersIn, blurOut, big, quiet, title, titleIn, phone, tablet, laptop, phoneIn, laptopIn, view, camTo, scan, scanAt, leave, lockup, lockupIn, scenes } = f;

  // ── OPEN: the site's own promise on the pitch, then the crest and what this is ──
  {
    const id = "open", at = 8 * T;
    const body = `<div id="open-words" class="abs" style="left:0;top:0;width:${W}px;height:${H}px">
<div id="open-l1" class="big" style="top:470px;font-size:206px">SMALL FEET.</div>
<div id="open-l2" class="big" style="top:660px;font-size:206px;color:${C.yellow}">BIG DREAMS.</div>
<div id="open-l0" class="abs" style="left:96px;top:890px;display:flex;align-items:center;gap:22px;white-space:nowrap;font-family:'Barlow Condensed','Sora',sans-serif;font-style:italic;font-weight:800;font-size:64px;line-height:1;text-shadow:0 4px 24px rgba(3,8,22,.6)">BEIJING<svg width="46" height="28" viewBox="0 0 46 28"><path d="M2 14h40M30 3l12 11-12 11" fill="none" stroke="${C.yellow}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>ZIMBABWE</div>
</div>
${lockup("open-lock", 500)}
<div id="open-tag" class="big" style="left:0;width:${W}px;text-align:center;top:770px;font-size:84px;color:${C.yellow}">${chars("open-tag", "THE NEW WEBSITE")}</div>
<div id="open-sub" class="quiet" style="left:0;width:${W}px;text-align:center;top:880px;font-size:38px">${chars("open-sub", "Football Academy · FA Sports")}</div>`;
    let s = `gsap.set(["#open-lock-crest"],{opacity:0});gsap.set("#open-lock-name",{clipPath:"inset(0% 100% 0% 0%)"});`;
    // frame 0 is the promise already on screen, settling
    s += `tl.fromTo("#open-l1",{scale:1.05,transformOrigin:"0% 50%"},{scale:1,duration:0.8,ease:"expo.out"},0);`;
    s += `tl.fromTo("#open-l2",{opacity:0,scale:1.4,filter:"blur(18px)",transformOrigin:"0% 60%"},{opacity:1,scale:1,filter:"blur(0px)",duration:0.2,ease:"power4.out"},${n3(2 * T - 0.06)});tl.fromTo("#open-l0",{opacity:0,x:-50},{opacity:1,x:0,duration:0.4,ease:"expo.out"},${n3(3 * T - 0.04)});`;
    s += blurOut("#open-words", at - 0.5, 0.22);
    s += lockupIn("open-lock", at) + lettersIn("open-tag", "THE NEW WEBSITE", at + 0.7, 0.035, 0.22) + lettersIn("open-sub", "Football Academy · FA Sports", at + 1.35, 0.016, 0.18);
    s += leave(id);
    scenes.push({ id, html: wrap(id, body, s) });
    cue(0.05, "impact-bass-1", -10, { align: "peak" }); cue(2 * T, "impact-bass-2", -11, { align: "peak" }); cue(3 * T, "pop", -12);
    cue(at + 0.05, "pop", -9); cue(at + 0.75, "ping", -15); cue(16 * T, "riser", -10, { end: 16 * T, ss: 2.1 });
  }

  // ── HOME: the home page on a phone, scrolling at its own speed; the words follow it ──
  {
    const id = "home", L = len(id), v0 = 0.14, rate = +((M("home-p", "end") - 0.2) / (L - v0)).toFixed(3);
    const X = 150, Y = 500, PW = 780;
    const ph = phone("home-p", X, Y, PW, { img: "home-p", vid: { name: "home-p", start: v0, dur: L - v0, rate } });
    const at = (footage) => v0 + footage / rate;
    const caps = [[0.32, "ONE WEBSITE.", "TWO WORLDS."], [at(3.0), "ACADEMY", "AND SHOP."], [at(4.7), "FROM BEIJING", "TO ZIMBABWE."], [at(6.3), "A PATHWAY FOR", "EVERY PLAYER."], [at(7.6), "CHAMPIONS", "IN BEIJING."]];
    let body = ph.html;
    caps.forEach(([, a, b], i) => (body += `<div id="home-c${i}" class="abs" style="left:0;top:0;width:${W}px;height:440px">${title(`home-c${i}`, a, b)}</div>`));
    body += `<div id="home-live" class="mono" data-layout-ignore style="left:${X}px;top:${Y - 64}px;font-size:28px;letter-spacing:.06em;text-transform:none"><span style="color:${C.yellow}">●</span> ${URL_}</div>`;
    let s = phoneIn("home-p") + `tl.fromTo("#home-live",{opacity:0},{opacity:1,duration:0.3,ease:"power2.out"},0.5);`;
    caps.forEach(([t, a, b], i) => {
      if (i > 0) s += `gsap.set("#home-c${i}",{opacity:1});`;
      s += titleIn(`home-c${i}`, a, b, t);
      if (i < caps.length - 1) s += blurOut(`#home-c${i}`, caps[i + 1][0] - 0.2);
      if (i > 0) cue(bt(id) - PRE + t, "pop", -14);
    });
    s += leave(id);
    scenes.push({ id, html: wrap(id, body, s) });
    cue(bt(id), "impact-bass-2", -6, { align: "peak" });
  }

  // ── DESK: the same site on a laptop, then a tablet and a phone beside it ──
  {
    const id = "desk", L = len(id);
    const X = 70, Y = 520, LW = 940;
    const lap = laptop("desk-w", X, Y, LW, { img: "home-d", cam: true, vid: { name: "home-d", start: 0.2, dur: L - 0.2, from: 0.3 } });
    const tab = tablet("desk-t", 110, 1250, 400, { img: "shop-t" }), ph = phone("desk-ph", 660, 1260, 300, { img: "home-p" });
    const body = title("desk-", "PHONE. TABLET.", "COMPUTER.") + lap.html + tab.html + ph.html;
    let s = laptopIn("desk-w") + titleIn("desk-", "PHONE. TABLET.", "COMPUTER.", 0.3);
    s += `tl.fromTo("#desk-t",{opacity:0,y:260,rotationY:26,transformPerspective:1400},{opacity:1,y:0,rotationY:0,duration:0.6,ease:"expo.out"},2.3);tl.fromTo("#desk-ph",{opacity:0,y:260,rotationY:-26,transformPerspective:1400},{opacity:1,y:0,rotationY:0,duration:0.6,ease:"expo.out"},2.5);`;
    s += leave(id);
    scenes.push({ id, html: wrap(id, body, s) });
    cue(bt(id) - PRE + 2.35, "pop", -12); cue(bt(id) - PRE + 2.55, "pop", -13);
  }

  // ── SHOP: the rail, a tap, a size, the bag ──
  {
    const id = "shop", L = len(id), v0 = 0.12, from = M("shop-p", "tap") - 2.3, rate = +((M("shop-p", "end") - from) / (L - v0 - 0.1)).toFixed(3);
    const X = 150, Y = 540, PW = 780;
    const ph = phone("shop-p", X, Y, PW, { img: "shop-p-last", vid: { name: "shop-p", start: v0, dur: L - v0, rate, from } });
    const at = (m) => v0 + (M("shop-p", m) - from) / rate;
    const body = title("shop-", "DEALS ON", "THE RAIL.") + quiet("shop-q", "Swipe. Tap. Add to bag.", 430) + ph.html;
    let s = phoneIn("shop-p") + titleIn("shop-", "DEALS ON", "THE RAIL.", 0.3) + lettersIn("shop-q", "Swipe. Tap. Add to bag.", 0.95, 0.02, 0.18) + leave(id);
    scenes.push({ id, html: wrap(id, body, s) });
    cue(bt(id) - PRE + at("tap"), "click", -10); cue(bt(id) - PRE + at("size"), "click", -12); cue(bt(id) - PRE + at("add"), "pop", -9);
  }

  // ── ORDER: details in, the order placed ──
  {
    const id = "order", L = len(id), v0 = 0.12, from = M("checkout-p", "name"), to = M("checkout-p", "placed") + 2.2, rate = +((to - from) / (L - v0 - 0.1)).toFixed(3);
    const X = 150, Y = 540, PW = 780;
    const ph = phone("order-p", X, Y, PW, { img: "checkout-p-last", vid: { name: "checkout-p", start: v0, dur: L - v0, rate, from } });
    const hit = v0 + (M("checkout-p", "placed") - from) / rate;
    const body = title("order-", "ORDER IN", "A MINUTE.") + quiet("order-q", "Sent to the shop on WhatsApp.", 430) + ph.html + scan("order", X, Y, PW, H - Y, 66);
    let s = phoneIn("order-p") + titleIn("order-", "ORDER IN", "A MINUTE.", 0.3) + lettersIn("order-q", "Sent to the shop on WhatsApp.", 0.95, 0.018, 0.18) + scanAt("order", hit, H - Y) + leave(id);
    scenes.push({ id, html: wrap(id, body, s) });
    cue(bt(id) - PRE + hit, "ping", -9);
  }

  // ── ADMIN: the whole business on one screen; the camera goes in, then the same admin on a phone ──
  {
    const id = "admin", L = len(id);
    const X = 70, Y = 600, LW = 940;
    const lap = laptop("admin-w", X, Y, LW, { img: "admin-d", cam: true, vid: { name: "admin-d", start: 0.2, dur: Math.min(L - 0.2, M("admin-d", "end") - 0.1), from: 0.1 } });
    const ph = phone("admin-ph", 380, 1290, 320, { img: "admin-p", vid: { name: "admin-p", start: 6.0, dur: Math.min(L - 6.0, M("admin-p", "end") - 0.6), from: 0.5 } });
    const chips = ["ORDERS", "MONEY", "ACADEMY", "WEBSITE"], cx = [96, 300, 492, 726];
    let body = title("admin-", "RUN IT ALL", "FROM ONE PLACE.");
    chips.forEach((c, i) => (body += `<div id="admin-d${i}" class="chip" style="left:${cx[i]}px;top:440px">${c}</div>`));
    body += lap.html + ph.html;
    const money = view(lap.sw, lap.sh, 0.3, 0.42, 2.2), cards = view(lap.sw, lap.sh, 0.5, 0.62, 1.9);
    let s = laptopIn("admin-w") + titleIn("admin-", "RUN IT ALL", "FROM ONE PLACE.", 0.3);
    chips.forEach((c, i) => {
      const t = PRE + (3 + i) * T;
      s += `tl.fromTo("#admin-d${i}",{opacity:0,scale:0.6},{opacity:1,scale:1,duration:0.28,ease:"back.out(2)"},${n3(t - 0.06)});tl.fromTo("#admin-d${i}",{backgroundColor:"${C.yellow}",color:"#06122e"},{backgroundColor:"rgba(8,18,44,0.72)",color:"#ffffff",duration:0.7,ease:"power2.out"},${n3(t + 0.1)});`;
      cue(bt(id, 3 + i), "pop", -12);
    });
    s += `gsap.set("#admin-w-cam",{x:0,y:0,scale:1});` + camTo("admin-w", money, 3.3) + camTo("admin-w", cards, 4.9, 0.7) + camTo("admin-w", { x: 0, y: 0, k: 1 }, 6.0, 0.55);
    s += `tl.fromTo("#admin-ph",{opacity:0,y:360,rotationX:22,transformPerspective:1500},{opacity:1,y:0,rotationX:0,duration:0.7,ease:"expo.out"},6.1);`;
    s += leave(id);
    scenes.push({ id, html: wrap(id, body, s) });
    cue(bt(id), "impact-bass-2", -7, { align: "peak" }); cue(bt(id) - PRE + 3.3, "whoosh", -16); cue(bt(id) - PRE + 6.15, "pop", -11);
  }

  // ── APPROVE: one order, from payment to packing ──
  {
    const id = "approve", L = len(id), from = M("orders-d", "method") - 0.5, to = M("orders-d", "packed") + 0.9, rate = +((to - from) / (L - 0.3)).toFixed(3);
    const X = 70, Y = 620, LW = 940;
    const lap = laptop("approve-w", X, Y, LW, { img: "orders-d", cam: true, vid: { name: "orders-d", start: 0.2, dur: L - 0.2, rate, from } });
    const at = (m) => 0.2 + (M("orders-d", m) - from) / rate;
    const words = [["APPROVE.", at("approve")], ["PACK.", at("pack")], ["DELIVER.", Math.min(L - 1.0, at("packed") + 0.35)]];
    let body = big("approve-a", "EVERY ORDER,", 232, 92);
    words.forEach(([w], i) => (body += big(`approve-w${i}`, w, 322, 92, C.yellow, `left:${[96, 440, 660][i]}px;`)));
    body += quiet("approve-q", "Money counts only when you approve it.", 440, 34) + lap.html;
    const panel = view(lap.sw, lap.sh, 0.70, 0.76, 1.85);
    let s = laptopIn("approve-w") + lettersIn("approve-a", "EVERY ORDER,", 0.3) + lettersIn("approve-q", "Money counts only when you approve it.", 1.0, 0.014, 0.18);
    s += `gsap.set("#approve-w-cam",{x:0,y:0,scale:1});` + camTo("approve-w", panel, 0.85, 0.5);
    words.forEach(([w, t], i) => { s += lettersIn(`approve-w${i}`, w, t, 0.03, 0.2); cue(bt(id) - PRE + t, i ? "pop" : "click", -10); });
    s += leave(id);
    scenes.push({ id, html: wrap(id, body, s) });
  }

  // ── END: the shot, the goal, the crest ──
  {
    const id = "end", at = 2 * T + PRE + 0.2;
    const body = `${lockup("end-lock", 720)}
<div id="end-tag" class="big" style="left:0;width:${W}px;text-align:center;top:990px;font-size:78px;color:${C.yellow}">${chars("end-tag", "SMALL FEET. BIG DREAMS.")}</div>
<div id="end-sub" class="quiet" style="left:0;width:${W}px;text-align:center;top:1100px;font-size:38px">${chars("end-sub", "Football Academy · FA Sports")}</div>
<div id="end-url" class="abs" style="left:${(W - 620) / 2}px;top:1210px;width:620px;height:96px;border-radius:20px;background:${C.yellow};color:#06122e;font-family:'Sora',sans-serif;font-weight:800;font-size:40px;line-height:96px;text-align:center;letter-spacing:-.01em">${URL_}</div>`;
    let s = `gsap.set("#end-lock-crest",{opacity:0});gsap.set("#end-lock-name",{clipPath:"inset(0% 100% 0% 0%)"});`;
    s += lockupIn("end-lock", at) + lettersIn("end-tag", "SMALL FEET. BIG DREAMS.", at + 0.7, 0.03, 0.22) + lettersIn("end-sub", "Football Academy · FA Sports", at + 1.45, 0.016, 0.18);
    s += `tl.fromTo("#end-url",{opacity:0,scale:0.7},{opacity:1,scale:1,duration:0.4,ease:"back.out(1.8)"},${n3(at + 2.1)});`;
    scenes.push({ id, html: wrap(id, body, s) });
    cue(bt(id) + 2 * T, "impact-bass-1", -6, { align: "peak" }); cue(bt(id) + 2 * T + 0.3, "pop", -9); cue(bt(id) - PRE + at + 2.15, "ping", -12);
  }
}, (() => {
  const e = 116 * T; // the end scene's bar
  return {
    // how far down the pitch the camera has run, and how bright the stadium is behind the screens
    run: [[0, 0], [3.2, 0.03], [6.9, 0.16], [17, 0.32], [24, 0.44], [34.3, 0.6], [44.6, 0.76], [e, 0.84], [e + 0.6, 0.86]],
    dim: [[0, 1], [6.2, 1], [7.2, 0.5], [e - 0.4, 0.5], [e + 0.1, 1], [e + 2 * T + 0.4, 1], [e + 2 * T + 1.2, 0.5]],
    shot: [e + 0.15, e + 2 * T], goal: e + 2 * T,
  };
})());

// ═════════════════════════════ 2. HOW TO ORDER ═════════════════════════════
film("order", [["title", 0, 12], ["pick", 12, 16], ["bag", 28, 12], ["where", 40, 20], ["send", 60, 16], ["after", 76, 16], ["end", 92, 16]], 108, (f) => {
  const { T, len, bt, cue, wrap, chars, lettersIn, blurOut, big, quiet, phone, laptop, phoneIn, laptopIn, view, camTo, scan, scanAt, leave, lockup, lockupIn, scenes } = f;
  const X = 150, Y = 560, PW = 780;
  /** A step's heading: its number in a yellow tile, then two lines. */
  const step = (id, n, a, b) => `<div id="${id}-n" class="num" style="top:226px">${n}</div>` + big(`${id}-a`, a, 232, 92, "#fff", "left:226px;") + big(`${id}-b`, b, 322, 92, C.yellow, "left:226px;");
  const stepIn = (id, a, b, at = 0.3) => `tl.fromTo("#${id}-n",{opacity:0,scale:0.4,rotation:-20},{opacity:1,scale:1,rotation:0,duration:0.4,ease:"back.out(2)"},${n3(at - 0.1)});` + lettersIn(`${id}-a`, a, at + 0.08) + lettersIn(`${id}-b`, b, at + 0.26);

  { // ── TITLE ──
    const id = "title";
    const body = `<div id="title-l1" class="big" style="top:470px;font-size:230px">HOW TO</div><div id="title-l2" class="big" style="top:680px;font-size:230px;color:${C.yellow}">ORDER.</div>
<div id="title-q" class="quiet" style="top:930px;font-size:44px">${chars("title-q", "JADEL FA Sports · 4 easy steps")}</div>`;
    let s = `tl.fromTo("#title-l1",{scale:1.05,transformOrigin:"0% 50%"},{scale:1,duration:0.8,ease:"expo.out"},0);tl.fromTo("#title-l2",{opacity:0,scale:1.4,filter:"blur(18px)",transformOrigin:"0% 60%"},{opacity:1,scale:1,filter:"blur(0px)",duration:0.2,ease:"power4.out"},${n3(2 * T - 0.06)});`;
    s += lettersIn("title-q", "JADEL FA Sports · 4 easy steps", 3 * T, 0.02, 0.18) + leave(id);
    scenes.push({ id, html: wrap(id, body, s) });
    cue(0.05, "impact-bass-1", -10, { align: "peak" }); cue(2 * T, "impact-bass-2", -11, { align: "peak" });
  }
  { // ── 1: pick ──
    const id = "pick", L = len(id), v0 = 0.12, from = M("shop-p", "tap") - 4.6, to = M("shop-p", "size") - 0.25, rate = +((to - from) / (L - v0 - 0.1)).toFixed(3);
    const ph = phone("pick-p", X, Y, PW, { img: "shop-p-last", vid: { name: "shop-p", start: v0, dur: L - v0, rate, from } });
    const body = step("pick", 1, "PICK", "YOUR GEAR.") + quiet("pick-q", "Swipe the rail, then tap what you like.", 440, 34) + ph.html;
    const s = phoneIn("pick-p") + stepIn("pick", "PICK", "YOUR GEAR.") + lettersIn("pick-q", "Swipe the rail, then tap what you like.", 1.0, 0.014, 0.18) + leave(id);
    scenes.push({ id, html: wrap(id, body, s) });
    cue(bt(id), "impact-bass-2", -7, { align: "peak" }); cue(bt(id) - PRE + v0 + (M("shop-p", "tap") - from) / rate, "click", -10);
  }
  { // ── 2: bag ──
    const id = "bag", L = len(id), v0 = 0.12, from = M("shop-p", "size") - 0.45, rate = +((M("shop-p", "end") - from) / (L - v0 - 0.1)).toFixed(3);
    const ph = phone("bag-p", X, Y, PW, { img: "shop-p-last", vid: { name: "shop-p", start: v0, dur: L - v0, rate, from } });
    const body = step("bag", 2, "ADD IT TO", "YOUR BAG.") + quiet("bag-q", "Choose your size first.", 440, 34) + ph.html;
    const s = phoneIn("bag-p") + stepIn("bag", "ADD IT TO", "YOUR BAG.") + lettersIn("bag-q", "Choose your size first.", 1.0, 0.016, 0.18) + leave(id);
    scenes.push({ id, html: wrap(id, body, s) });
    const at = (m) => bt(id) - PRE + v0 + (M("shop-p", m) - from) / rate;
    cue(at("size"), "click", -11); cue(at("add"), "pop", -9);
  }
  { // ── 3: where ──
    const id = "where", L = len(id), v0 = 0.12, from = M("checkout-p", "name") - 0.2, to = M("checkout-p", "place") - 0.15, rate = +((to - from) / (L - v0 - 0.1)).toFixed(3);
    const ph = phone("where-p", X, Y, PW, { img: "checkout-p-last", vid: { name: "checkout-p", start: v0, dur: L - v0, rate, from } });
    const body = step("where", 3, "TELL US", "WHERE.") + quiet("where-q", "Delivery in Harare, or collect in store.", 440, 34) + ph.html;
    const s = phoneIn("where-p") + stepIn("where", "TELL US", "WHERE.") + lettersIn("where-q", "Delivery in Harare, or collect in store.", 1.0, 0.014, 0.18) + leave(id);
    scenes.push({ id, html: wrap(id, body, s) });
    cue(bt(id), "impact-bass-2", -8, { align: "peak" });
  }
  { // ── 4: send ──
    const id = "send", L = len(id), v0 = 0.12, from = M("checkout-p", "place") - 0.6, rate = +((M("checkout-p", "end") - from) / (L - v0 - 0.1)).toFixed(3);
    const ph = phone("send-p", X, Y, PW, { img: "checkout-p-last", vid: { name: "checkout-p", start: v0, dur: L - v0, rate, from } });
    const hit = v0 + (M("checkout-p", "placed") - from) / rate;
    const body = step("send", 4, "SEND IT ON", "WHATSAPP.") + quiet("send-q", "No online payment. The shop replies.", 440, 34) + ph.html + scan("send", X, Y, PW, H - Y, 66);
    const s = phoneIn("send-p") + stepIn("send", "SEND IT ON", "WHATSAPP.") + lettersIn("send-q", "No online payment. The shop replies.", 1.0, 0.014, 0.18) + scanAt("send", hit, H - Y) + leave(id);
    scenes.push({ id, html: wrap(id, body, s) });
    cue(bt(id) - PRE + v0 + (M("checkout-p", "place") - from) / rate, "click", -10); cue(bt(id) - PRE + hit, "ping", -9);
  }
  { // ── after: the shop confirms, you pay, it is packed ──
    const id = "after", L = len(id), from = M("orders-d", "method") - 0.5, to = M("orders-d", "packed") + 0.9, rate = +((to - from) / (L - 0.3)).toFixed(3);
    const lap = laptop("after-w", 70, 640, 940, { img: "orders-d", cam: true, vid: { name: "orders-d", start: 0.2, dur: L - 0.2, rate, from } });
    const at = (m) => 0.2 + (M("orders-d", m) - from) / rate;
    const words = [["WE CONFIRM.", 0.3, "#fff", 232], ["YOU PAY.", at("approve"), C.yellow, 322], ["WE DELIVER.", at("pack") + 0.2, "#fff", 412]];
    let body = "";
    words.forEach(([w, , c, y], i) => (body += big(`after-w${i}`, w, y, 92, c)));
    body += lap.html + quiet("after-q", "The shop, on its side.", 580, 30);
    const panel = view(lap.sw, lap.sh, 0.70, 0.76, 1.85);
    let s = laptopIn("after-w") + `gsap.set("#after-w-cam",{x:0,y:0,scale:1});` + camTo("after-w", panel, 0.9, 0.5) + lettersIn("after-q", "The shop, on its side.", 0.8, 0.02, 0.18);
    words.forEach(([w, t], i) => { s += lettersIn(`after-w${i}`, w, t, 0.03, 0.2); if (i) cue(bt(id) - PRE + t, "pop", -10); });
    s += leave(id);
    scenes.push({ id, html: wrap(id, body, s) });
    cue(bt(id), "impact-bass-2", -8, { align: "peak" });
  }
  { // ── END ──
    const id = "end", at = 2 * T + PRE + 0.2;
    const body = `${lockup("end-lock", 720)}
<div id="end-tag" class="big" style="left:0;width:${W}px;text-align:center;top:990px;font-size:96px;color:${C.yellow}">${chars("end-tag", "ORDER TODAY.")}</div>
<div id="end-sub" class="quiet" style="left:0;width:${W}px;text-align:center;top:1110px;font-size:38px">${chars("end-sub", "Delivery in Harare · Collect in store")}</div>
<div id="end-url" class="abs" style="left:${(W - 700) / 2}px;top:1220px;width:700px;height:96px;border-radius:20px;background:${C.yellow};color:#06122e;font-family:'Sora',sans-serif;font-weight:800;font-size:40px;line-height:96px;text-align:center;letter-spacing:-.01em">${URL_}/shop</div>`;
    let s = `gsap.set("#end-lock-crest",{opacity:0});gsap.set("#end-lock-name",{clipPath:"inset(0% 100% 0% 0%)"});`;
    s += lockupIn("end-lock", at) + lettersIn("end-tag", "ORDER TODAY.", at + 0.7, 0.04, 0.22) + lettersIn("end-sub", "Delivery in Harare · Collect in store", at + 1.4, 0.016, 0.18);
    s += `tl.fromTo("#end-url",{opacity:0,scale:0.7},{opacity:1,scale:1,duration:0.4,ease:"back.out(1.8)"},${n3(at + 2.0)});`;
    scenes.push({ id, html: wrap(id, body, s) });
    cue(bt(id) + 2 * T, "impact-bass-1", -6, { align: "peak" }); cue(bt(id) + 2 * T + 0.3, "pop", -9); cue(bt(id) - PRE + at + 2.05, "ping", -12);
  }
}, (() => {
  const e = 92 * T;
  return {
    run: [[0, 0], [5, 0.1], [12, 0.24], [17, 0.38], [25.7, 0.55], [32.6, 0.72], [e, 0.84], [e + 0.6, 0.86]],
    dim: [[0, 1], [4.6, 1], [5.4, 0.5], [e - 0.4, 0.5], [e + 0.1, 1], [e + 2 * T + 0.4, 1], [e + 2 * T + 1.2, 0.5]],
    shot: [e + 0.15, e + 2 * T], goal: e + 2 * T,
  };
})());
