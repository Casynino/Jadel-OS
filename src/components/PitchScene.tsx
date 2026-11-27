"use client";

import { useEffect, useRef } from "react";

/**
 * The night stadium behind the public site.
 *
 * A real, ray-traced scene rather than a drawing: the camera stands at a child's eye level on a
 * striped pitch, a match ball at its feet, stands full of crowd on three sides, LED boards carrying
 * JADEL's own words, floodlights in the far corners and a goal at the end.
 *
 * Scrolling the page dribbles the ball down the pitch (it rolls exactly as far as it travels), and
 * at the very bottom of the page it is shot into the goal. The crowd's phone flashes, the LED boards
 * and the dust in the floodlights keep moving on their own. The view leans a little with the pointer.
 *
 * One fragment shader, nothing downloaded. Rendered below screen size and stretched, paused when the
 * tab is hidden. Without WebGL the gradient on `.pitch-scene` shows; with reduced motion it is one
 * still frame that still follows the scroll position.
 */

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uT;
uniform float uF;        // focal length (field of view)
uniform vec3 uCam;       // camera position, metres
uniform float uYaw;
uniform vec2 uLook;      // pointer, -1..1, eased
uniform vec3 uBall;      // ball centre
uniform float uSpin;     // ball roll angle
uniform float uDim;      // 1 at the top of the page, lower behind content
uniform sampler2D uAds;  // LED board artwork
uniform float uAdsOn;

const float RB = 0.11;                      // ball radius
const vec3 FLOOD = vec3(1.0, 0.96, 0.88);
const vec3 L0 = vec3(-60.0, 38.0, 116.0);
const vec3 L1 = vec3( 60.0, 38.0, 116.0);
const vec3 L2 = vec3(-60.0, 38.0, -12.0);
const vec3 L3 = vec3( 60.0, 38.0, -12.0);
const float SLOPE = 0.55;                   // rake of the stands
const float STAND_X = 41.0;
const float STAND_Z = 113.0;
const float STAND_H = 23.0;

float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float lineAA(float d, float w, float px){ return (1.0 - smoothstep(w, w + px, d)) * clamp(2.0 * w / px + 0.25, 0.0, 1.0); }

// light arriving at a point from one floodlight (inverse square, facing up)
float flood(vec3 P, vec3 L){ vec3 d = L - P; float d2 = dot(d, d); return 5600.0 / d2 * (d.y / sqrt(d2)); }
// how much of that light the ball blocks
float ballShade(vec3 P, vec3 L){
  vec3 ld = normalize(L - P), v = uBall - P;
  float tc = dot(v, ld);
  float dd = length(v - ld * tc);
  return tc > 0.0 ? smoothstep(RB * 0.72, RB * 1.4, dd) : 1.0;
}

vec3 ads(vec2 uv){
  vec3 t = texture2D(uAds, vec2(fract(uv.x), clamp(uv.y, 0.02, 0.98))).rgb;
  return mix(vec3(0.03, 0.06, 0.18), t, uAdsOn);
}

// the crowd: seats in rows, most of them taken, a phone flash now and then
vec3 crowd(vec2 uv, float fp){
  vec2 cs = vec2(0.56, 0.44);
  vec2 g = uv / cs, id = floor(g), f = fract(g) - 0.5;
  float h = hash(id), h2 = hash(id + 31.7);
  float occ = step(0.2, h);
  vec3 shirt = h2 < 0.34 ? vec3(0.62, 0.64, 0.68) : h2 < 0.54 ? vec3(0.80, 0.56, 0.06) : h2 < 0.74 ? vec3(0.07, 0.15, 0.52) : h2 < 0.88 ? vec3(0.55, 0.06, 0.08) : vec3(0.18, 0.20, 0.25);
  float body = smoothstep(0.48, 0.28, length(f * vec2(1.0, 0.85)));
  vec3 seat = vec3(0.012, 0.018, 0.045);
  vec3 near = mix(seat, shirt, body * occ);
  vec3 far = mix(seat, vec3(0.36, 0.33, 0.31), 0.40);
  float lod = clamp(fp / cs.x * 1.5 - 0.35, 0.0, 1.0);
  vec3 c = mix(near, far, lod);
  float fl = step(0.9990, hash(id + floor(uT * 3.0) * 13.1)) * occ;
  c += vec3(1.6, 1.6, 1.8) * fl * (1.0 - 0.4 * lod);
  float a = abs(mod(uv.x, 13.0) - 6.5);
  c = mix(c, vec3(0.035, 0.04, 0.055), smoothstep(6.0, 6.12, a));
  return c;
}

// a stand seen at height y, position u along it, at distance t
vec3 standColor(float u, float y, float t, float dir){
  float fp = t / (uF * uRes.y);
  vec3 c = crowd(vec2(u, y / SLOPE * 1.14), fp) * mix(0.62, 0.30, smoothstep(1.2, STAND_H, y));
  // the ribbon board between the tiers
  float rib = smoothstep(10.35, 10.5, y) * (1.0 - smoothstep(11.35, 11.5, y));
  vec3 rb = ads(vec2((u * dir + uT * 0.8) / 30.0, (y - 10.4) / 1.0)) * 1.25;
  c = mix(c, rb, rib);
  // roof fascia with a strip of lamps along its edge
  float roof = smoothstep(STAND_H - 0.2, STAND_H, y);
  vec3 fascia = vec3(0.012, 0.016, 0.03);
  float lamp = smoothstep(0.42, 0.1, length(vec2(fract(u / 2.4) - 0.5, (y - STAND_H - 0.9) / 2.4)));
  fascia += FLOOD * lamp * 3.0 + FLOOD * 0.25 * exp(-abs(y - STAND_H - 0.9) * 1.2);
  c = mix(c, fascia, roof);
  return c;
}

vec2 raySeg(vec3 ro, vec3 rd, vec3 a, vec3 b){
  vec3 ab = b - a, ao = ro - a;
  float d1 = dot(ab, ab), d2 = dot(ab, rd), d3 = dot(ab, ao), d4 = dot(rd, ao);
  float s = clamp((d3 - d2 * d4) / max(d1 - d2 * d2, 1e-5), 0.0, 1.0);
  float t = s * d2 - d4;
  return vec2(length(ro + t * rd - a - s * ab), t);
}

float netGrid(vec2 q, float px){
  vec2 g = abs(fract(q / 0.12) - 0.5) * 0.12;
  float d = min(g.x, g.y);
  float fine = 1.0 - smoothstep(0.006, 0.006 + px, d);
  return mix(fine, 0.16, clamp(px / 0.05, 0.0, 1.0));
}


// ---- the players: twelve youngsters training, each a small figure that always faces the camera
const int NP = 12;
float sdCap(vec2 p, vec2 a, vec2 b, float r){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h) - r; }

// where player i is now: a home spot down the pitch, jogging a slow loop around it
vec4 playerAt(float i){
  float h1 = hash(vec2(i, 1.3)), h2 = hash(vec2(i, 7.7)), h3 = hash(vec2(i, 3.1));
  float side = i < 1.5 ? 1.0 : (mod(i, 2.0) < 1.0 ? -1.0 : 1.0);   // the two nearest keep clear of the headline
  // the first few stand close to the run of the camera, the rest spread wider and further away
  float bx = side * (2.7 + h1 * (1.4 + i * 1.5));
  float bz = 32.0 + i * 5.2 + h2 * 3.0;
  float ph = h3 * 6.283, w = 0.45 + 0.35 * h1;
  float a = uT * w + ph;
  float rx = min(0.7 + 0.16 * i, 2.4), rz = min(0.9 + 0.22 * i, 3.2);
  return vec4(bx + cos(a) * rx, bz + sin(a * 0.8) * rz, -sin(a), h3);   // x, z, heading sign, seed
}

// the figure, in its own upright plane: q.x across, q.y up, both in metres
vec4 figure(vec2 q, float phase, float team, float seed, float px){
  float sw = sin(phase), sw2 = -sw;
  vec2 hipL = vec2(-0.05, 0.64), hipR = vec2(0.05, 0.64);
  float aL = 0.65 * sw, aR = 0.65 * sw2;
  vec2 kneeL = hipL + 0.30 * vec2(sin(aL), -cos(aL)), kneeR = hipR + 0.30 * vec2(sin(aR), -cos(aR));
  float bL = aL - 0.9 * max(-sw, 0.0) - 0.15, bR = aR - 0.9 * max(-sw2, 0.0) - 0.15;
  vec2 footL = kneeL + 0.31 * vec2(sin(bL), -cos(bL)), footR = kneeR + 0.31 * vec2(sin(bR), -cos(bR));
  float thigh = min(sdCap(q, hipL, kneeL, 0.058), sdCap(q, hipR, kneeR, 0.058));
  float shin = min(sdCap(q, kneeL, footL, 0.046), sdCap(q, kneeR, footR, 0.046));
  float boot = min(sdCap(q, footL, footL + vec2(0.09, 0.0), 0.04), sdCap(q, footR, footR + vec2(0.09, 0.0), 0.04));
  float shorts = sdCap(q, vec2(-0.05, 0.66), vec2(0.06, 0.66), 0.115);
  float torso = sdCap(q, vec2(0.0, 0.80), vec2(0.035, 1.10), 0.135);
  vec2 sh = vec2(0.03, 1.14);
  float cL = -0.9 * sw, cR = -0.9 * sw2;
  vec2 elL = sh + 0.19 * vec2(sin(cL), -cos(cL)), elR = sh + 0.19 * vec2(sin(cR), -cos(cR));
  vec2 haL = elL + 0.19 * vec2(sin(cL + 1.0), -cos(cL + 1.0)), haR = elR + 0.19 * vec2(sin(cR + 1.0), -cos(cR + 1.0));
  float sleeve = min(sdCap(q, sh, elL, 0.045), sdCap(q, sh, elR, 0.045));
  float fore = min(sdCap(q, elL, haL, 0.036), sdCap(q, elR, haR, 0.036));
  float head = length(q - vec2(0.05, 1.37)) - 0.105;

  vec3 skin = mix(vec3(0.20, 0.11, 0.06), vec3(0.34, 0.20, 0.11), fract(seed * 7.3));
  vec3 kit = team < 0.5 ? vec3(0.03, 0.10, 0.52) : vec3(0.78, 0.60, 0.03);          // JADEL blue, or a yellow bib
  vec3 trim = team < 0.5 ? vec3(0.70, 0.72, 0.76) : vec3(0.03, 0.10, 0.52);
  vec3 c = vec3(0.0); float d = 1e3;
  if (thigh < d) { d = thigh; c = skin; }
  if (shin < d) { d = shin; c = vec3(0.68, 0.70, 0.74); }                           // socks
  if (boot < d) { d = boot; c = vec3(0.02, 0.02, 0.03); }
  if (fore < d) { d = fore; c = skin; }
  if (sleeve < d) { d = sleeve; c = kit; }
  if (shorts < d + 0.02) { d = min(d, shorts); c = team < 0.5 ? vec3(0.03, 0.08, 0.40) : vec3(0.03, 0.08, 0.40); }
  if (torso < d + 0.02) { d = min(d, torso); c = mix(kit, trim, smoothstep(0.012, 0.0, abs(q.x - 0.02 - (q.y - 0.95) * 0.1) - 0.0) * 0.0 + step(1.19, q.y) * 0.8); }
  if (head < d + 0.01) { d = min(d, head); c = q.y > 1.40 + (q.x - 0.05) * 0.25 ? vec3(0.015, 0.012, 0.012) : skin; }
  float a = smoothstep(px, -px, d);
  // floodlit from above and behind: brighter shoulders, darker legs
  c *= 0.62 + 0.55 * smoothstep(0.2, 1.4, q.y);
  return vec4(c, a);
}

void main(){
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float asp = uRes.x / uRes.y;
  vec3 C = uCam;
  float yaw = uYaw + uLook.x * 0.035, pit = -0.085 + uLook.y * 0.012;
  vec3 F = normalize(vec3(sin(yaw) * cos(pit), sin(pit), cos(yaw) * cos(pit)));
  vec3 Rt = normalize(vec3(F.z, 0.0, -F.x));
  vec3 U = cross(F, Rt);
  vec3 rd = normalize(F * uF + Rt * p.x + U * p.y);
  float pxAng = 1.0 / (uF * uRes.y);

  // ---- night sky, a little lit from below by the stadium
  float sy = clamp(rd.y * 2.2, 0.0, 1.0);
  vec3 col = mix(vec3(0.030, 0.045, 0.095), vec3(0.004, 0.007, 0.022), pow(sy, 0.6));
  float star = step(0.9975, hash(floor(rd.xy * 520.0))) * smoothstep(0.12, 0.4, rd.y);
  col += vec3(0.5, 0.55, 0.7) * star * 0.5;
  float tHit = 1e5;

  // ---- stands: one along each touchline, one behind the far goal
  float sg = rd.x >= 0.0 ? 1.0 : -1.0;
  float kS = STAND_X * SLOPE - 1.2;
  float tS = (kS - sg * C.x * SLOPE + C.y) / (sg * rd.x * SLOPE - rd.y);
  if (tS > 0.0) {
    vec3 P = C + rd * tS;
    if (P.y > 1.2 && P.y < STAND_H + 3.0 && P.z < STAND_Z + (P.y - 1.2) / SLOPE) { tHit = tS; col = standColor(P.z, P.y, tS, -sg); }
  }
  float kE = STAND_Z * SLOPE - 1.2;
  float tE = (kE - C.z * SLOPE + C.y) / (rd.z * SLOPE - rd.y);
  if (tE > 0.0 && tE < tHit) {
    vec3 P = C + rd * tE;
    if (P.y > 1.2 && P.y < STAND_H + 3.0 && abs(P.x) < STAND_X + (P.y - 1.2) / SLOPE) { tHit = tE; col = standColor(P.x, P.y, tE, 1.0); }
  }
  // low wall in front of the stands
  float tW = (sg * STAND_X - C.x) / rd.x;
  if (tW > 0.0 && tW < tHit) { vec3 P = C + rd * tW; if (P.y > 0.0 && P.y <= 1.2 && P.z < STAND_Z) { tHit = tW; col = vec3(0.012, 0.02, 0.05); } }
  float tW2 = (STAND_Z - C.z) / rd.z;
  if (tW2 > 0.0 && tW2 < tHit) { vec3 P = C + rd * tW2; if (P.y > 0.0 && P.y <= 1.2 && abs(P.x) < STAND_X) { tHit = tW2; col = vec3(0.012, 0.02, 0.05); } }

  // ---- LED boards round the pitch
  float tB = (sg * 38.5 - C.x) / rd.x;
  if (tB > 0.0 && tB < tHit) {
    vec3 P = C + rd * tB;
    if (P.y > 0.0 && P.y < 0.95 && P.z > -2.0 && P.z < 109.0) {
      tHit = tB;
      vec2 uv = vec2((-sg * P.z + uT * 0.45) / 30.4, P.y / 0.95);
      float grid = 0.86 + 0.14 * step(0.3, fract(P.y * 24.0)) * step(0.3, fract(P.z * 24.0));
      col = ads(uv) * 1.55 * mix(grid, 1.0, clamp(tB * pxAng * 30.0, 0.0, 1.0));
    }
  }
  float tB2 = (109.0 - C.z) / rd.z;
  if (tB2 > 0.0 && tB2 < tHit) {
    vec3 P = C + rd * tB2;
    if (P.y > 0.0 && P.y < 0.95 && abs(P.x) < 38.5) { tHit = tB2; col = ads(vec2((P.x + uT * 0.45) / 30.4, P.y / 0.95)) * 1.55; }
  }

  // ---- the pitch
  if (rd.y < 0.0) {
    float tG = -C.y / rd.y;
    if (tG < tHit) {
      tHit = tG;
      vec3 P = C + rd * tG;
      float fw = tG * pxAng;                       // metres per pixel, sideways
      float fz = fw / max(-rd.y, 0.012);           // and along the view
      float ax = abs(P.x);
      // grass: mown bands both ways, blades, and slow wear
      float band = mod(floor(P.z / 5.25), 2.0);
      float bandx = mod(floor((P.x + 34.0) / 8.5), 2.0);
      vec3 g = mix(vec3(0.026, 0.078, 0.020), vec3(0.042, 0.112, 0.028), band) * mix(0.93, 1.0, bandx);
      float lod = clamp(1.0 - fz * 2.2, 0.0, 1.0);
      float n1 = noise(P.xz * vec2(9.0, 4.0));
      float n2 = noise(P.xz * vec2(46.0, 19.0));
      float n3 = noise(P.xz * vec2(170.0, 70.0));
      g *= 0.74 + 0.52 * (n1 * 0.45 + (n2 * 0.33 + n3 * 0.22) * lod + (1.0 - lod) * 0.275);
      g *= 0.88 + 0.24 * noise(P.xz * 0.21 + 4.0);
      // beyond the touchline: a darker apron
      g = mix(g, g * 0.72, smoothstep(34.2, 36.0, ax));
      float outZ = max(-P.z, P.z - 105.0);
      g = mix(g, g * 0.72, smoothstep(0.2, 2.0, outZ));

      // markings
      float w = 0.06, m = 0.0;
      float e = min(P.z, 105.0 - P.z);
      float inZ = step(0.0, P.z) * step(P.z, 105.0);
      m = max(m, lineAA(abs(ax - 34.0), w, fw) * step(-0.06, P.z) * step(P.z, 105.06));
      m = max(m, lineAA(abs(e), w, fz) * step(ax, 34.06));
      m = max(m, lineAA(abs(P.z - 52.5), w, fz) * step(ax, 34.0));
      vec2 cv = vec2(P.x, P.z - 52.5); float cc = length(cv); vec2 cg = abs(cv) / max(cc, 1e-3);
      m = max(m, lineAA(abs(cc - 9.15), w, fw * cg.x + fz * cg.y));
      m = max(m, lineAA(cc, 0.16, fz));
      m = max(m, lineAA(abs(ax - 20.16), w, fw) * step(e, 16.5) * inZ);
      m = max(m, lineAA(abs(e - 16.5), w, fz) * step(ax, 20.16) * inZ);
      m = max(m, lineAA(abs(ax - 9.16), w, fw) * step(e, 5.5) * inZ);
      m = max(m, lineAA(abs(e - 5.5), w, fz) * step(ax, 9.16) * inZ);
      vec2 pv = vec2(P.x, e - 11.0); float pa = length(pv); vec2 pg = abs(pv) / max(pa, 1e-3);
      m = max(m, lineAA(abs(pa - 9.15), w, fw * pg.x + fz * pg.y) * step(16.5, e) * inZ);
      m = max(m, lineAA(pa, 0.13, fz) * inZ);
      m *= 0.80 + 0.2 * n2;                         // paint sits on grass, never perfectly even
      vec3 alb = mix(g, vec3(0.62, 0.66, 0.62), m);

      // four floodlights, each casting its own shadow of the ball
      float i0 = flood(P, L0), i1 = flood(P, L1), i2 = flood(P, L2), i3 = flood(P, L3);
      float s0 = ballShade(P, L0), s1 = ballShade(P, L1), s2 = ballShade(P, L2), s3 = ballShade(P, L3);
      // and of every player near this patch of grass: four long shadows each, one per floodlight
      for (int k = 0; k < NP; k++) {
        vec4 pl = playerAt(float(k));
        vec2 dv = P.xz - pl.xy;
        if (dot(dv, dv) < 14.0) {
          vec2 q0 = normalize(pl.xy - L0.xz), q1 = normalize(pl.xy - L1.xz), q2 = normalize(pl.xy - L2.xz), q3 = normalize(pl.xy - L3.xz);
          float len = 3.0;
          s0 *= 1.0 - 0.85 * smoothstep(0.20, 0.06, sdCap(dv, vec2(0.0), q0 * len, 0.03)) ;
          s1 *= 1.0 - 0.85 * smoothstep(0.20, 0.06, sdCap(dv, vec2(0.0), q1 * len, 0.03));
          s2 *= 1.0 - 0.85 * smoothstep(0.20, 0.06, sdCap(dv, vec2(0.0), q2 * len, 0.03));
          s3 *= 1.0 - 0.85 * smoothstep(0.20, 0.06, sdCap(dv, vec2(0.0), q3 * len, 0.03));
        }
      }
      float light = i0 * s0 + i1 * s1 + i2 * s2 + i3 * s3;
      float ao = 1.0 - 0.6 * exp(-pow(length(P.xz - uBall.xz) / (RB * 1.25), 2.0)) * smoothstep(0.5, 0.0, uBall.y - RB);
      vec3 lit = alb * (FLOOD * light * 2.4 * ao + vec3(0.05, 0.07, 0.11));
      // the sheen of wet grass toward the far lights
      vec3 rf = reflect(rd, normalize(vec3((n2 - 0.5) * 0.25, 1.0, (n1 - 0.5) * 0.25)));
      float sp = pow(max(dot(rf, normalize(L0 - P)), 0.0), 28.0) * i0 + pow(max(dot(rf, normalize(L1 - P)), 0.0), 28.0) * i1;
      lit += FLOOD * sp * 0.20 * (0.6 + 0.4 * band);
      // colour of the boards spilling onto the apron
      lit += vec3(0.10, 0.09, 0.05) * exp(-max(38.5 - ax, 0.0) * 0.7) * 0.5;
      col = lit;
    }
  }

  // ---- haze: distance fades into the floodlit air
  float fog = 1.0 - exp(-min(tHit, 400.0) * 0.0052);
  col = mix(col, vec3(0.060, 0.085, 0.140), fog * step(tHit, 9e4));

  // ---- the players
  float tPl = 1e5; vec4 plc = vec4(0.0);
  for (int k = 0; k < NP; k++) {
    float fi = float(k);
    vec4 pl = playerAt(fi);
    vec3 Pp = vec3(pl.x, 0.0, pl.y);
    vec3 toC = vec3(C.x - Pp.x, 0.0, C.z - Pp.z);
    float dist = length(toC);
    if (dist < 2.2) continue;
    vec3 nrm = toC / dist;
    float den = dot(rd, nrm);
    if (abs(den) < 1e-4) continue;
    float tp = dot(Pp - C, nrm) / den;
    if (tp < 0.5 || tp > tPl || tp > tHit) continue;
    vec3 H = C + rd * tp;
    float sc = 0.86 + 0.22 * hash(vec2(fi, 9.4));                 // some taller, some smaller
    vec2 q = vec2(dot(H - Pp, vec3(nrm.z, 0.0, -nrm.x)), H.y) / sc;
    if (abs(q.x) > 0.75 || q.y < -0.05 || q.y > 1.6) continue;
    q.x *= pl.z >= 0.0 ? 1.0 : -1.0;
    vec4 f = figure(q, uT * 7.0 + fi * 1.7, mod(floor(fi / 2.0), 2.0), pl.w, tp * pxAng / sc * 1.2);
    if (f.a > 0.01) { tPl = tp; plc = f; }
  }
  if (plc.a > 0.0) {
    vec3 pc = plc.rgb * FLOOD * 2.3;
    pc = mix(pc, vec3(0.060, 0.085, 0.140), 1.0 - exp(-tPl * 0.0052));
    col = mix(col, pc, plc.a);
  }

  // ---- the ball
  vec3 oc = C - uBall;
  float bq = dot(oc, rd), cq = dot(oc, oc) - RB * RB, hq = bq * bq - cq;
  float tBall = -bq;
  float dRay = sqrt(max(dot(oc, oc) - bq * bq, 0.0));
  float bpx = max(tBall, 0.1) * pxAng;
  float bCov = tBall > 0.0 ? smoothstep(RB + bpx, RB - bpx, dRay) : 0.0;
  vec3 bCol = vec3(0.0);
  if (bCov > 0.0) {
    float th = -bq - sqrt(max(hq, 0.0));
    vec3 n = normalize(C + rd * th - uBall);
    // roll it: turn the surface back by the angle the ball has travelled
    float ca = cos(uSpin), sa = sin(uSpin);
    vec3 nb = vec3(n.x, ca * n.y + sa * n.z, -sa * n.y + ca * n.z);
    nb = vec3(0.92 * nb.x - 0.39 * nb.y, 0.39 * nb.x + 0.92 * nb.y, nb.z);
    vec3 q = abs(nb);
    // twelve pentagons on the corners of an icosahedron, hexagon seams between them
    float i1d = dot(q, vec3(0.0, 0.5257, 0.8507)), i2d = dot(q, vec3(0.5257, 0.8507, 0.0)), i3d = dot(q, vec3(0.8507, 0.0, 0.5257));
    float pm = max(i1d, max(i2d, i3d));
    float pent = smoothstep(0.936, 0.944, pm);
    float h1 = dot(q, vec3(0.5774)), h2 = dot(q, vec3(0.0, 0.3568, 0.9342)), h3 = dot(q, vec3(0.3568, 0.9342, 0.0)), h4 = dot(q, vec3(0.9342, 0.0, 0.3568));
    float ma = max(max(h1, h2), max(h3, h4));
    float mb = max(max(min(h1, h2), min(h3, h4)), min(max(h1, h2), max(h3, h4)));
    float seam = 1.0 - smoothstep(0.0, 0.012, ma - mb);
    seam = max(seam, (1.0 - smoothstep(0.0, 0.006, abs(pm - 0.936))) * 0.8);
    vec3 alb = mix(vec3(0.82, 0.83, 0.84), vec3(0.025, 0.028, 0.035), pent);
    alb *= 1.0 - 0.55 * seam * (1.0 - pent);
    vec3 Pb = uBall + n * RB;
    float d0 = max(dot(n, normalize(L0 - Pb)), 0.0) * flood(uBall, L0) / max(normalize(L0 - uBall).y, 0.2);
    float d1 = max(dot(n, normalize(L1 - Pb)), 0.0) * flood(uBall, L1) / max(normalize(L1 - uBall).y, 0.2);
    float d2 = max(dot(n, normalize(L2 - Pb)), 0.0) * flood(uBall, L2) / max(normalize(L2 - uBall).y, 0.2);
    float d3 = max(dot(n, normalize(L3 - Pb)), 0.0) * flood(uBall, L3) / max(normalize(L3 - uBall).y, 0.2);
    vec3 lightB = FLOOD * (d0 + d1 + d2 + d3) * 1.15;
    lightB += vec3(0.03, 0.10, 0.03) * max(-n.y, 0.0) * 1.2 + vec3(0.05, 0.07, 0.11);   // green lifted off the grass
    vec3 rfb = reflect(rd, n);
    float spb = pow(max(dot(rfb, normalize(L0 - Pb)), 0.0), 60.0) + pow(max(dot(rfb, normalize(L1 - Pb)), 0.0), 60.0);
    bCol = alb * lightB + FLOOD * spb * 0.35 * (1.0 - pent * 0.6);
    bCol *= mix(0.55, 1.0, smoothstep(-1.0, 0.1, n.y + (uBall.y - RB) * 4.0));              // contact shadow under it
  }
  bool inGoal = uBall.z > 105.0;
  if (!inGoal && tBall < tHit && tBall < tPl + 0.3) col = mix(col, bCol, bCov);

  // ---- the goal: net behind, then the frame
  float gz = 105.0;
  if (inGoal) col = mix(col, bCol, bCov);
  float tN = (gz + 2.0 - C.z) / rd.z;
  if (tN > 0.0) {
    vec3 P = C + rd * tN;
    if (abs(P.x) < 3.66 && P.y > 0.0 && P.y < 2.44) col = mix(col, vec3(0.80, 0.84, 0.88), netGrid(P.xy, tN * pxAng) * 0.55);
  }
  float tNs = (sg * 3.66 - C.x) / rd.x;
  if (tNs > 0.0) {
    vec3 P = C + rd * tNs;
    if (P.z > gz && P.z < gz + 2.0 && P.y > 0.0 && P.y < 2.44) col = mix(col, vec3(0.80, 0.84, 0.88), netGrid(P.zy, tNs * pxAng) * 0.45);
  }
  float tNt = (2.44 - C.y) / rd.y;
  if (tNt > 0.0) {
    vec3 P = C + rd * tNt;
    if (P.z > gz && P.z < gz + 2.0 && abs(P.x) < 3.66) col = mix(col, vec3(0.80, 0.84, 0.88), netGrid(P.xz, tNt * pxAng) * 0.40);
  }
  vec2 g1 = raySeg(C, rd, vec3(-3.66, 0.0, gz), vec3(-3.66, 2.44, gz));
  vec2 g2 = raySeg(C, rd, vec3( 3.66, 0.0, gz), vec3( 3.66, 2.44, gz));
  vec2 g3 = raySeg(C, rd, vec3(-3.66, 2.44, gz), vec3(3.66, 2.44, gz));
  vec2 gp = g1.x / max(g1.y, 1.0) < g2.x / max(g2.y, 1.0) ? g1 : g2;
  gp = g3.x / max(g3.y, 1.0) < gp.x / max(gp.y, 1.0) ? g3 : gp;
  if (gp.y > 0.0) {
    float ppx = gp.y * pxAng;
    float pc = smoothstep(0.06 + ppx, 0.06 - ppx * 0.3, gp.x) * clamp(0.12 / ppx, 0.25, 1.0);
    if (!(tBall < gp.y && bCov > 0.5)) col = mix(col, vec3(0.86, 0.88, 0.90) * (0.75 + 0.25 * fog), pc);
  }

  // ---- floodlights in the far corners: lamp banks, halo and a lens streak
  for (int k = 0; k < 2; k++) {
    vec3 L = k == 0 ? L0 : L1;
    vec3 v = L - C;
    float zc = dot(v, F);
    if (zc > 1.0) {
      vec2 s = vec2(dot(v, Rt), dot(v, U)) * uF / zc;
      vec2 dq = p - s;
      float sc = 60.0 / zc;
      vec2 b = dq / (vec2(0.060, 0.030) * sc);
      if (abs(b.x) < 1.0 && abs(b.y) < 1.0) {
        vec2 gq = fract(b * vec2(3.5, 2.0) + 0.5) - 0.5;
        col += FLOOD * smoothstep(0.34, 0.1, length(gq)) * 2.6;
      }
      float dl = length(dq) / sc;
      col += FLOOD * (0.32 * exp(-dl * 9.0) + 0.10 * exp(-dl * 2.6));
      col += FLOOD * 0.10 * exp(-abs(dq.y) / sc * 60.0) * exp(-abs(dq.x) / sc * 2.2);
    }
  }

  // ---- dust and insects drifting through the light
  for (int k = 0; k < 2; k++) {
    float sc = k == 0 ? 9.0 : 15.0;
    vec2 q = p * sc + vec2(uT * (0.05 + 0.03 * float(k)), uT * 0.02) + float(k) * 7.3;
    vec2 id = floor(q), f = fract(q);
    vec2 o = vec2(hash(id), hash(id + 5.2));
    float tw = 0.5 + 0.5 * sin(uT * (0.6 + o.x) + o.y * 40.0);
    float mote = smoothstep(0.05, 0.0, length(f - 0.15 - 0.7 * o)) * step(0.80, hash(id + 9.1));
    col += FLOOD * mote * mote * tw * 0.045 * smoothstep(-0.2, 0.35, p.y);
  }

  // ---- film: tone curve, grade, vignette, grain
  col *= 1.08;
  col = col / (1.0 + col);
  col = pow(col, vec3(0.4545));
  col = mix(col, col * vec3(0.90, 0.98, 1.08), 0.35);
  vec2 vq = p / vec2(asp, 1.0);
  col *= 1.0 - dot(vq, vq) * 0.85;
  col *= uDim;
  col += (hash(gl_FragCoord.xy + uT) - 0.5) / 180.0;
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}`;

/** The LED boards: JADEL's own names and places, drawn once to a canvas and handed to the shader. */
function drawBoards(family: string) {
  const c = document.createElement("canvas");
  c.width = 2048; c.height = 64;
  const g = c.getContext("2d")!;
  const panels: [string, string, string][] = [
    ["#0a1d45", "#f6c21b", "JADEL FOOTBALL ACADEMY"],
    ["#f6c21b", "#06122e", "THE 2034 WORLD CUP PROJECT"],
    ["#d52b32", "#ffffff", "JADEL FA SPORTS"],
    ["#0a1d45", "#ffffff", "BEIJING · HARARE · BULAWAYO"],
  ];
  const w = c.width / panels.length;
  g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `600 44px ${family || "sans-serif"}`;
  panels.forEach(([bg, fg, text], i) => {
    g.fillStyle = bg; g.fillRect(i * w, 0, w, c.height);
    g.fillStyle = fg; g.fillText(text, i * w + w / 2, c.height / 2 + 3, w - 40);
  });
  return c;
}

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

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
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn("PitchScene shader:", gl.getProgramInfoLog(prog));
      return;
    }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = U("uRes"), uT = U("uT"), uF = U("uF"), uCam = U("uCam"), uYaw = U("uYaw"), uLook = U("uLook"),
      uBall = U("uBall"), uSpin = U("uSpin"), uDim = U("uDim"), uAds = U("uAds"), uAdsOn = U("uAdsOn");

    // LED board artwork, in the site's own lettering once the font has loaded
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 29, 69, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.uniform1i(uAds, 0);
    gl.uniform1f(uAdsOn, 0);
    let alive = true;
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-barlow").trim();
    const upload = () => {
      if (!alive) return;
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawBoards(family));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.uniform1f(uAdsOn, 1);
    };
    (family ? document.fonts.load(`600 44px ${family}`) : Promise.resolve()).then(upload, upload);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const size = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const k = Math.min(0.9, Math.sqrt(1_000_000 / Math.max(1, w * h)));
      const cw = Math.max(2, Math.round(w * k)), ch = Math.max(2, Math.round(h * k));
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; gl.viewport(0, 0, cw, ch); }
      gl.uniform2f(uRes, cw, ch);
      return cw / ch;
    };

    const look = { x: 0, y: 0 };
    let target = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => { if (e.pointerType === "mouse") target = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 }; };

    const progress = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      return max > 240 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    };
    let prog01 = progress(), last = performance.now(), raf = 0, lead = 2.4;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const want = progress();
      const before = prog01;
      prog01 += (want - prog01) * (still ? 1 : Math.min(1, dt * 5));       // eased, so a fling feels like a sprint
      const speed = Math.abs(prog01 - before) / Math.max(dt, 1e-3);
      look.x += (target.x - look.x) * Math.min(1, dt * 2);
      look.y += (target.y - look.y) * Math.min(1, dt * 2);

      const asp = size();
      const wide = smooth(0.7, 1.5, asp);
      const t = now / 1000;
      // the run: from just inside our own half to the edge of their box
      const run = smooth(0, 0.86, prog01);
      const camZ = 27 + 59 * run;
      const camX = -1.1 * wide + (still ? 0 : Math.sin(t * 0.23) * 0.05);
      const camY = 1.02 + (still ? 0 : Math.sin(t * 0.37) * 0.012);
      // the ball runs a little ahead when the page is moving fast, then comes back to the feet
      lead += (2.4 + Math.min(1.6, speed * 14) - lead) * Math.min(1, dt * 3);
      const off = 0.16 + 0.78 * wide;
      const shot = smooth(0.86, 0.97, prog01);
      const dribbleZ = camZ + lead;
      const ballZ = dribbleZ + (106.25 - dribbleZ) * shot;
      const ballX = (camX + off) * (1 - shot) + 1.4 * shot;
      const ballY = 0.11 + (shot < 1 ? Math.sin(Math.PI * shot) * 1.25 : 0);

      gl.uniform1f(uT, t);
      gl.uniform1f(uF, 0.95 + 0.3 * wide);
      gl.uniform3f(uCam, camX, camY, camZ + 2.5 * shot);
      gl.uniform1f(uYaw, 0.05 * wide);
      gl.uniform2f(uLook, look.x, -look.y);
      gl.uniform3f(uBall, ballX, Math.max(0.11, ballY), ballZ);
      gl.uniform1f(uSpin, ballZ / 0.11);
      gl.uniform1f(uDim, 1 - 0.34 * smooth(0.15, 0.9, scrollY / Math.max(1, innerHeight)) + 0.2 * shot);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!still) raf = requestAnimationFrame(frame);
    };

    const kick = () => { if (still) requestAnimationFrame(frame); };
    const onVis = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", kick);
    window.addEventListener("scroll", kick, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    raf = requestAnimationFrame(frame);
    canvas.classList.add("is-live");
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", kick);
      window.removeEventListener("scroll", kick);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div aria-hidden className="pitch-scene">
      <canvas ref={ref} className="pitch-canvas" />
    </div>
  );
}
