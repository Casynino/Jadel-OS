"use client";

import { useEffect, useRef } from "react";

/**
 * The night match behind the public site: a pitch under floodlights, seen from just above the grass.
 * The real markings (touchlines, halfway line, centre circle, penalty and goal areas) run away to a
 * floodlit stand on the horizon. The camera drifts slowly down the pitch and moves faster as the page
 * is scrolled, so going down the site is running down the field. It leans a little with the pointer.
 *
 * Drawn by one fragment shader: nothing to download, never loops. Rendered below screen size and
 * stretched to keep phones cool. Without WebGL the plain gradient on `.pitch-scene` shows instead;
 * with reduced motion it is a single still frame.
 */

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uT;
uniform float uFly;   // metres travelled down the pitch
uniform vec2 uLook;   // pointer, -1..1, eased

float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

// anti-aliased line: distance to the line, half width, size of one pixel on the ground
float line(float dist, float w, float px){
  return (1.0 - smoothstep(w, w + px, dist)) * clamp(2.0 * w / px + 0.2, 0.0, 1.0);
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  float hz = 0.60 + uLook.y * 0.01;                 // horizon, from the foot of the screen

  // night sky over the stadium
  float sy = clamp((uv.y - hz) / (1.0 - hz), 0.0, 1.0);
  vec3 col = mix(vec3(0.050, 0.085, 0.190), vec3(0.012, 0.020, 0.060), pow(sy, 0.8));

  // the far stand: a dark band with a lit roof edge and specks of crowd
  float standTop = hz + 0.05 + 0.006 * noise(vec2(uv.x * 10.0, 1.0));
  vec3 flood = vec3(1.0, 0.95, 0.84);
  if (uv.y > hz && uv.y < standTop) {
    vec2 cell = floor(uv * uRes / vec2(2.0, 2.0));
    float crowd = step(0.80, hash(cell)) * (0.6 + 0.4 * sin(uT * 2.0 + hash(cell + 7.0) * 30.0));
    vec3 stand = vec3(0.045, 0.060, 0.115) + crowd * vec3(0.09, 0.10, 0.13);
    stand += flood * 0.18 * smoothstep(standTop - 0.010, standTop, uv.y);
    col = stand;
  }

  // floodlight towers: a pylon, a bank of lamps, and the beam of light falling toward the pitch
  for (int k = 0; k < 2; k++) {
    float side = k == 0 ? -1.0 : 1.0;
    vec2 L = vec2(0.5 + side * 0.40 - uLook.x * 0.012, hz + 0.27);
    vec2 q = (uv - L) * vec2(asp, 1.0);
    // pylon down to the stand
    float pyl = smoothstep(0.0025, 0.0, abs(q.x)) * step(uv.y, L.y) * step(standTop - 0.01, uv.y);
    col = mix(col, vec3(0.05, 0.06, 0.10), pyl * 0.9);
    // lamp bank: a small grid of bright points
    vec2 b = q / vec2(0.055, 0.022);
    if (abs(b.x) < 1.0 && abs(b.y) < 1.0) {
      vec2 g = fract(b * vec2(3.0, 1.5) + 0.5) - 0.5;
      col += flood * smoothstep(0.32, 0.12, length(g)) * 1.4;
    }
    float dl = length(q);
    col += flood * 0.20 * exp(-dl * 4.0);                       // halo
    // beam: light spreading down and in toward the middle of the pitch
    vec2 dir = normalize(vec2(-side * 0.55, -1.0));
    float along = dot(q, dir), across = abs(dot(q, vec2(-dir.y, dir.x)));
    float beam = step(0.0, along) * exp(-across / (0.04 + along * 0.32)) * exp(-along * 1.6);
    col += flood * 0.075 * beam;
  }
  col += vec3(0.20, 0.27, 0.45) * 0.22 * exp(-abs(uv.y - standTop) * 10.0);   // glow above the stand

  if (uv.y < hz) {
    float d = hz - uv.y;
    float z = 0.11 / (d + 0.004);                   // distance out along the pitch
    const float K = 140.0;                          // screen units to metres
    float X = ((uv.x - 0.5) * asp * z + uLook.x * 0.02) * K;
    float Z = z * K + uFly;
    float px = (K * z * z / 0.11) / uRes.y * 1.15;  // one pixel, in metres, at this distance

    float zz = mod(Z, 105.0);                       // a full pitch, repeating
    float ax = abs(X);

    // grass: mown stripes, a little texture, darker off the pitch
    float stripe = mod(floor(Z / 5.25), 2.0);
    vec3 grass = mix(vec3(0.055, 0.165, 0.090), vec3(0.080, 0.215, 0.120), stripe);
    grass *= 0.88 + 0.24 * noise(vec2(X, Z) * 1.7);
    grass *= mix(1.0, 0.55, smoothstep(34.0, 40.0, ax));

    // floodlight pools on the grass, warm from both sides
    float pool = exp(-pow((ax - 24.0) / 26.0, 2.0)) * 0.5 + 0.55;
    grass *= pool * 1.3;

    // markings
    float w = 0.07, m = 0.0;
    m = max(m, line(abs(ax - 34.0), w, px) * step(0.0, 34.5 - ax + 0.5));                        // touchlines
    m = max(m, line(min(zz, 105.0 - zz), w, px) * step(ax, 34.0));                                // goal lines
    m = max(m, line(abs(zz - 52.5), w, px) * step(ax, 34.0));                                     // halfway
    float cc = length(vec2(X, zz - 52.5));
    m = max(m, line(abs(cc - 9.15), w, px));                                                     // centre circle
    m = max(m, line(cc, 0.22, px));                                                              // centre spot
    float e = min(zz, 105.0 - zz);                                                               // depth from nearest goal line
    m = max(m, line(abs(ax - 20.16), w, px) * step(e, 16.5));                                    // penalty area sides
    m = max(m, line(abs(e - 16.5), w, px) * step(ax, 20.16));                                    // penalty area front
    m = max(m, line(abs(ax - 9.16), w, px) * step(e, 5.5));                                      // goal area sides
    m = max(m, line(abs(e - 5.5), w, px) * step(ax, 9.16));                                      // goal area front
    float pa = length(vec2(X, e - 11.0));
    m = max(m, line(abs(pa - 9.15), w, px) * step(16.5, e));                                     // penalty arc
    m = max(m, line(pa, 0.18, px));                                                              // penalty spot

    vec3 ground = mix(grass, vec3(0.86, 0.90, 0.88) * pool, m * 0.85);

    // fade into the floodlit haze toward the stand
    float fog = 1.0 - exp(-z * 0.85);
    vec3 haze = vec3(0.075, 0.115, 0.200);
    col = mix(ground, haze, clamp(fog, 0.0, 1.0));
  }

  // lens: darker corners, and dither so gradients do not band
  vec2 v = uv - 0.5;
  col *= 1.0 - dot(v, v) * 0.55;
  col += (hash(gl_FragCoord.xy + uT) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}`;

export function PitchScene() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;

    const compile = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "uRes"), uT = gl.getUniformLocation(prog, "uT"),
      uFly = gl.getUniformLocation(prog, "uFly"), uLook = gl.getUniformLocation(prog, "uLook");

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const size = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const k = Math.min(0.8, Math.sqrt(900_000 / Math.max(1, w * h)));   // lines need more pixels than cloud
      const cw = Math.max(2, Math.round(w * k)), ch = Math.max(2, Math.round(h * k));
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; gl.viewport(0, 0, cw, ch); }
      gl.uniform2f(uRes, cw, ch);
    };

    const look = { x: 0, y: 0 };
    let target = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => { target = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 }; };
    let fly = 0, last = performance.now(), raf = 0, scrollFly = scrollY * 0.03;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      scrollFly += (scrollY * 0.03 - scrollFly) * Math.min(1, dt * 4);   // eased, so a fling feels like a sprint
      fly += dt * 1.6;
      look.x += (target.x - look.x) * Math.min(1, dt * 2);
      look.y += (target.y - look.y) * Math.min(1, dt * 2);
      size();
      gl.uniform1f(uT, now / 1000);
      gl.uniform1f(uFly, fly + scrollFly);
      gl.uniform2f(uLook, look.x, -look.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!still) raf = requestAnimationFrame(frame);
    };

    const onVis = () => { cancelAnimationFrame(raf); if (!document.hidden && !still) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const onResize = () => { if (still) frame(performance.now()); };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVis);
    raf = requestAnimationFrame(frame);
    canvas.classList.add("is-live");
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div aria-hidden className="pitch-scene">
      <canvas ref={ref} className="pitch-canvas" />
    </div>
  );
}
