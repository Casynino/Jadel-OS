#!/usr/bin/env node
// ORA vote video - SFX + music bed mixer.
//
//   node mix.mjs <cues.json> [out.wav] [--bed bed.wav] [--sfx-dir dir] [--target -14] [--no-duck] [--list]
//
// Cue file:
//   { "duration": 30, "bed_gain_db": -2,
//     "cues": [ { "t": 2.6, "sfx": "whoosh", "gain_db": -8 }, ... ] }
//
// Per cue: t | end (clip END lands at this time, for risers), sfx (name in sfx dir or a file path),
//          align ("onset" default | "peak" | "start": which point of the sound lands on t),
//          gain_db, ss (skip seconds into the file), dur (play only this many seconds),
//          fade_in / fade_out (seconds), duck (true | false | dB amount for this hit).
// Top level: duration, bed, bed_gain_db, duck_db (default 3), duck_names (regex, default ^impact),
//            target_lufs (default -14), tp_ceiling (default -1.0), out.
//
// Output: 48 kHz stereo 16-bit wav, exactly duration seconds, ~target_lufs integrated, true peak <= tp_ceiling.
// Gains are relative (bed vs. SFX); the final stage normalises the whole mix to the target loudness.

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FFMPEG = process.env.FFMPEG || path.resolve(HERE, '../../bin/ffmpeg');
const SR = 48000;

const die = (m) => { console.error('mix.mjs: ' + m); process.exit(1); };
const db2lin = (db) => Math.pow(10, db / 20);

// ---------- args ----------
const argv = process.argv.slice(2);
const opts = { sfxDir: path.join(HERE, 'sfx'), duck: true };
const pos = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--bed') opts.bed = argv[++i];
  else if (a === '--sfx-dir') opts.sfxDir = path.resolve(argv[++i]);
  else if (a === '--target') opts.target = Number(argv[++i]);
  else if (a === '--no-duck') opts.duck = false;
  else if (a === '--list') opts.list = true;
  else if (a === '-h' || a === '--help') opts.help = true;
  else pos.push(a);
}
if (!fs.existsSync(FFMPEG)) die('ffmpeg not found at ' + FFMPEG + ' (set FFMPEG=/path/to/ffmpeg)');

if (opts.list) {
  for (const f of fs.readdirSync(opts.sfxDir).filter((f) => f.endsWith('.wav')).sort()) {
    const n = fs.statSync(path.join(opts.sfxDir, f)).size;
    console.log(f.replace(/\.wav$/, '').padEnd(20), ((n - 44) / (SR * 4)).toFixed(2) + ' s');
  }
  process.exit(0);
}
if (opts.help || pos.length < 1) {
  console.log('usage: node mix.mjs <cues.json> [out.wav] [--bed bed.wav] [--sfx-dir dir] [--target -14] [--no-duck] [--list]');
  process.exit(opts.help ? 0 : 1);
}

const cuePath = path.resolve(pos[0]);
let spec;
try { spec = JSON.parse(fs.readFileSync(cuePath, 'utf8')); } catch (e) { die('cannot read cue file: ' + e.message); }
const baseDir = path.dirname(cuePath);
const duration = Number(spec.duration ?? 30);
if (!(duration > 0 && duration <= 600)) die('bad duration');
const N = Math.round(duration * SR);
const outPath = path.resolve(pos[1] || spec.out || path.join(baseDir, 'mix.wav'));
const bedPath = path.resolve(opts.bed || (spec.bed ? path.resolve(baseDir, spec.bed) : path.join(HERE, 'bed.wav')));
const bedGain = Number(spec.bed_gain_db ?? 0);
const target = Number(opts.target ?? spec.target_lufs ?? -14);
const tpCeil = Number(spec.tp_ceiling ?? -1.0);
const duckDb = Number(spec.duck_db ?? 3);
const duckRe = new RegExp(spec.duck_names ?? '^impact');
const cues = Array.isArray(spec.cues) ? spec.cues : [];

// ---------- ffmpeg helpers ----------
function run(args, input) {
  const r = spawnSync(FFMPEG, ['-hide_banner', '-nostats', '-v', 'error', ...args], {
    input, maxBuffer: 1 << 30,
  });
  if (r.status !== 0) die('ffmpeg failed: ' + (r.stderr?.toString() || r.error));
  return r.stdout;
}

function decode(file) {
  if (!fs.existsSync(file)) die('missing audio file: ' + file);
  const buf = run(['-i', file, '-f', 'f32le', '-ar', String(SR), '-ac', '2', 'pipe:1']);
  const copy = new Uint8Array(buf.length); copy.set(buf);
  return new Float32Array(copy.buffer, 0, Math.floor(buf.length / 4));
}

function measure(args, input) {
  const r = spawnSync(FFMPEG, ['-hide_banner', '-nostats', ...args, '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], {
    input, maxBuffer: 1 << 28,
  });
  const txt = r.stderr.toString();
  const sum = txt.slice(txt.lastIndexOf('Summary:'));
  const I = /I:\s+(-?[\d.]+|-inf)\s+LUFS/.exec(sum);
  const P = /Peak:\s+(-?[\d.]+|-inf)\s+dBFS/.exec(sum);
  if (!I || !P) die('could not parse ebur128 output');
  return { lufs: Number(I[1]), tp: Number(P[1]) };
}
const measureF32 = (f32) => measure(['-f', 'f32le', '-ar', String(SR), '-ac', '2', '-i', 'pipe:0'], Buffer.from(f32.buffer, f32.byteOffset, f32.byteLength));
const measureFile = (file) => measure(['-i', file]);

// ---------- build the mix ----------
const mix = new Float32Array(N * 2);

// bed
const bed = decode(bedPath);
const bedSamples = Math.floor(bed.length / 2);
if (bedSamples < N - 48) console.warn(`warning: bed is ${(bedSamples / SR).toFixed(2)} s, shorter than ${duration} s; padding with silence`);
const bedLin = db2lin(bedGain);

// ducking envelope (applies to bed only): smooth dip around each big hit
const duckGain = new Float32Array(N).fill(1);
const PRE = 0.04, HOLD = 0.2, REL = 0.55;
const smooth = (x) => x * x * (3 - 2 * x);
function addDuck(t, dB) {
  if (!(dB > 0)) return;
  const depth = db2lin(-dB);
  const a = Math.max(0, Math.floor((t - PRE) * SR));
  const b = Math.min(N, Math.ceil((t + HOLD + REL) * SR));
  for (let i = a; i < b; i++) {
    const x = i / SR;
    let e;
    if (x < t) e = smooth(Math.min(1, (x - (t - PRE)) / PRE));
    else if (x < t + HOLD) e = 1;
    else e = 1 - smooth(Math.min(1, (x - t - HOLD) / REL));
    const g = 1 - (1 - depth) * e;
    if (g < duckGain[i]) duckGain[i] = g;
  }
}

// cues
const placed = [];
cues.forEach((c, idx) => {
  if (!c || !c.sfx) die(`cue ${idx}: missing "sfx"`);
  const name = String(c.sfx).replace(/\.wav$/, '');
  const file = c.sfx.includes('/') ? path.resolve(baseDir, c.sfx) : path.join(opts.sfxDir, name + '.wav');
  let data = decode(file);
  let total = Math.floor(data.length / 2);
  const ss = Math.round((c.ss ?? 0) * SR);
  let len = total - ss;
  if (c.dur != null) len = Math.min(len, Math.round(c.dur * SR));
  if (len <= 0) die(`cue ${idx} (${name}): empty after ss/dur`);
  // where the sound becomes audible (first sample >= 2% of peak) and where it peaks, inside the trimmed clip
  let pk = 0, pkIdx = 0, onIdx = 0;
  for (let i = 0; i < len; i++) {
    const a = Math.max(Math.abs(data[(ss + i) * 2]), Math.abs(data[(ss + i) * 2 + 1]));
    if (a > pk) { pk = a; pkIdx = i; }
  }
  for (let i = 0; i < len; i++) {
    if (Math.max(Math.abs(data[(ss + i) * 2]), Math.abs(data[(ss + i) * 2 + 1])) >= 0.02 * pk) { onIdx = i; break; }
  }
  const align = c.align ?? 'onset';
  if (!['onset', 'peak', 'start'].includes(align)) die(`cue ${idx} (${name}): align must be onset | peak | start`);
  const off = align === 'peak' ? pkIdx : align === 'start' ? 0 : onIdx;
  let t;
  if (c.end != null) t = c.end - len / SR;
  else if (c.t != null) t = c.t - off / SR;
  else die(`cue ${idx} (${name}): needs "t" or "end"`);
  const start = Math.round(t * SR);
  const gain = db2lin(c.gain_db ?? 0);
  const fin = Math.max(Math.round((c.fade_in ?? 0.004) * SR), 1);
  const defFadeOut = c.dur != null || c.end != null ? 0.02 : 0.004;
  const fout = Math.max(Math.round((c.fade_out ?? defFadeOut) * SR), 1);
  for (let i = 0; i < len; i++) {
    const o = start + i;
    if (o < 0) continue;
    if (o >= N) break;
    let g = gain;
    if (i < fin) g *= i / fin;
    if (i > len - fout) g *= Math.max(0, (len - i) / fout);
    // hard cut at the end of the video gets a 10 ms fade so nothing clicks
    const toEnd = N - o;
    if (toEnd < 480) g *= toEnd / 480;
    mix[o * 2] += data[(ss + i) * 2] * g;
    mix[o * 2 + 1] += data[(ss + i) * 2 + 1] * g;
  }
  let d = 0;
  if (opts.duck) {
    if (typeof c.duck === 'number') d = c.duck;
    else if (c.duck === true) d = duckDb;
    else if (c.duck === false) d = 0;
    else if (duckRe.test(name)) d = duckDb;
  }
  if (d > 0) addDuck(Math.max(0, t + onIdx / SR), d); // bed is already down when the hit becomes audible
  placed.push({ t: c.t ?? null, end: c.end ?? null, sfx: name, align: c.end != null ? 'end' : align, file_starts_at: +t.toFixed(3), gain_db: c.gain_db ?? 0, duck_db: d, len_s: +(len / SR).toFixed(2) });
});

// bed into the mix with ducking
for (let i = 0; i < N; i++) {
  if (i >= bedSamples) break;
  const g = bedLin * duckGain[i];
  mix[i * 2] += bed[i * 2] * g;
  mix[i * 2 + 1] += bed[i * 2 + 1] * g;
}

// ---------- loudness normalise + true-peak limit ----------
const pre = measureF32(mix);
if (!Number.isFinite(pre.lufs)) die('mix is silent');
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'oramix-')), 'out.wav');
let gDb = target - pre.lufs;
let limit = db2lin(tpCeil - 0.9); // sample-peak limit; leaves headroom for inter-sample peaks
let result = null, best = null;

for (let iter = 0; iter < 8; iter++) {
  const g = db2lin(gDb);
  const scaled = new Float32Array(mix.length);
  for (let i = 0; i < mix.length; i++) scaled[i] = mix[i] * g;
  run([
    '-f', 'f32le', '-ar', String(SR), '-ac', '2', '-i', 'pipe:0',
    // alimiter delays the signal by its attack time (3 ms = 144 samples); trim it so cues stay sample-accurate
    '-af', `alimiter=limit=${limit.toFixed(4)}:attack=3:release=60:level=disabled,atrim=start_sample=144,asetpts=N/SR/TB,apad=whole_len=${N},atrim=end_sample=${N}`,
    '-ar', String(SR), '-ac', '2', '-c:a', 'pcm_s16le', '-y', tmp,
  ], Buffer.from(scaled.buffer));
  const m = measureFile(tmp);
  result = { iter, gain_db: +gDb.toFixed(2), limit: +limit.toFixed(4), ...m };
  const tpOk = m.tp <= tpCeil + 0.001;
  const lufsOk = Math.abs(m.lufs - target) <= 0.3;
  if (tpOk && (!best || Math.abs(m.lufs - target) < Math.abs(best.lufs - target))) {
    best = { ...result }; fs.copyFileSync(tmp, outPath);
  }
  if (tpOk && lufsOk) break;
  if (!tpOk) limit *= db2lin(-(m.tp - tpCeil + 0.15));
  gDb += target - m.lufs; // makeup for whatever the limiter took away
}
if (!best) die('could not reach true peak <= ' + tpCeil + ' dBTP (last: ' + JSON.stringify(result) + ')');

// ---------- report ----------
const final = measureFile(outPath);
const probe = spawnSync(path.join(path.dirname(FFMPEG), 'ffprobe'), ['-v', 'error', '-show_entries', 'format=duration:stream=sample_rate,channels,codec_name', '-of', 'default=nw=1', outPath]).stdout.toString().trim().replace(/\n/g, ' ');
console.log(JSON.stringify({
  out: outPath, bed: bedPath, bed_gain_db: bedGain, cues_placed: placed.length,
  loudness_lufs: final.lufs, true_peak_dbtp: final.tp, target_lufs: target, iterations: best.iter + 1, probe,
}, null, 1));
console.log('cues:'); placed.forEach((p) => console.log('  ' + JSON.stringify(p)));
fs.rmSync(path.dirname(tmp), { recursive: true, force: true });
