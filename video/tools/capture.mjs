// Records JADEL's real website and admin for the films: short clips of them in use, and stills.
// Run against the LOCAL dev server and LOCAL database (test data only), never the live site:
//   node video/tools/capture.mjs [only-name ...]
// Each clip also writes the moments that matter (a tap, the answer arriving) to footage/marks.json,
// so the film's words can land on them.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const OUT = `${ROOT}footage/`;
const require = createRequire("/Users/Nino/Desktop/Clients /3-Devs/TargetExpress/package.json"); // the browser driver already on this machine
const puppeteer = require("puppeteer-core");
const BASE = process.env.BASE || "http://localhost:3000";
const env = Object.fromEntries(fs.readFileSync(`${ROOT}../.env`, "utf8").split("\n").map((l) => l.match(/^(\w+)="?(.*?)"?$/)).filter(Boolean).map((m) => [m[1], m[2]]));
const only = process.argv.slice(2);
const want = (name) => only.length === 0 || only.includes(name);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const marksFile = `${OUT}marks.json`;
const MARKS = fs.existsSync(marksFile) ? JSON.parse(fs.readFileSync(marksFile, "utf8")) : {};

const browser = await puppeteer.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: "new",
  args: ["--no-sandbox", "--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--hide-scrollbars"],
});
const VIEW = {
  d: { width: 1440, height: 900, deviceScaleFactor: 1.5 },
  t: { width: 820, height: 1180, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  p: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};

async function open(view, path) {
  const page = await browser.newPage();
  await page.setViewport(VIEW[view]);
  // WhatsApp is somebody else's app: the film stops at our own "send" button
  await page.setRequestInterception(true);
  page.on("request", (r) => (/wa\.me|whatsapp\.com/.test(r.url()) ? r.respond({ status: 204 }) : r.continue()));
  // a soft dot where the finger or the pointer is, so a tap can be seen
  await page.evaluateOnNewDocument(() => {
    const make = () => {
      if (document.getElementById("__dot")) return;
      const d = document.createElement("div");
      d.id = "__dot";
      d.style.cssText = "position:fixed;left:0;top:0;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(255,255,255,.35);box-shadow:0 0 0 2px rgba(255,255,255,.9),0 4px 18px rgba(0,0,0,.45);z-index:2147483647;pointer-events:none;opacity:0;transition:opacity .25s,transform .12s";
      document.documentElement.appendChild(d);
      let hide = 0;
      const at = (e, down) => { d.style.left = e.clientX + "px"; d.style.top = e.clientY + "px"; d.style.opacity = "1"; if (down != null) d.style.transform = down ? "scale(.72)" : "scale(1)"; clearTimeout(hide); hide = setTimeout(() => (d.style.opacity = "0"), 900); };
      addEventListener("pointerdown", (e) => at(e, true), true);
      addEventListener("pointermove", (e) => at(e), true);
      addEventListener("pointerup", (e) => at(e, false), true);
    };
    document.addEventListener("DOMContentLoaded", make);
  });
  await page.goto(BASE + path, { waitUntil: "networkidle2", timeout: 120000 });
  await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  await page.waitForFunction(() => !document.querySelector(".pitch-canvas") || document.querySelector(".pitch-canvas.is-live"), { timeout: 30000 }).catch(() => {});
  // the home hero types itself: wait until the words are complete
  await page.waitForFunction(() => !document.querySelector(".type-caret") || document.querySelector(".type-caret-blink"), { timeout: 15000 }).catch(() => {});
  await sleep(1500);
  return page;
}
const glide = (page, to, ms) => page.evaluate((to, ms) => new Promise((done) => {
  const from = scrollY, t0 = performance.now();
  const step = (now) => { const t = Math.min(1, (now - t0) / ms), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; scrollTo(0, from + (to - from) * e); t < 1 ? requestAnimationFrame(step) : done(); };
  requestAnimationFrame(step);
}), to, ms);
const glideBy = async (page, by, ms) => glide(page, (await page.evaluate(() => scrollY)) + by, ms);
/** The centre of the first visible element matching, as the viewport sees it. */
const centre = (page, fn, arg) => page.evaluate((src, arg) => {
  const el = new Function("arg", `return (${src})(arg)`)(arg);
  if (!el) return null;
  const b = el.getBoundingClientRect();
  return { x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width };
}, fn.toString(), arg);
/** A press at a point: a finger on touch screens, the pointer on a computer. */
async function press(page, view, at) {
  if (!at) throw new Error("nothing to press");
  if (view === "d") { await page.mouse.move(at.x, at.y, { steps: 14 }); await sleep(180); await page.mouse.click(at.x, at.y); }
  else await page.touchscreen.tap(at.x, at.y);
}
async function swipe(page, x0, y, x1, ms = 320) {
  await page.touchscreen.touchStart(x0, y);
  const n = 14;
  for (let i = 1; i <= n; i++) { await page.touchscreen.touchMove(x0 + ((x1 - x0) * i) / n, y); await sleep(ms / n); }
  await page.touchscreen.touchEnd();
}

async function still(name, view, path, prepare) {
  if (!want(name)) return;
  const page = await open(view, path);
  if (prepare) await prepare(page);
  await page.screenshot({ path: `${OUT}${name}.jpg`, type: "jpeg", quality: 92 });
  await page.close();
  console.log("still", name);
}
async function clip(name, view, path, act, prepare) {
  if (!want(name)) return;
  const page = await open(view, path);
  if (prepare) await prepare(page);
  const raw = `${OUT}${name}.webm`;
  const rec = await page.screencast({ path: raw });
  const t0 = Date.now(), marks = {};
  const mark = (k) => (marks[k] = +((Date.now() - t0) / 1000).toFixed(2));
  await act(page, mark);
  mark("end");
  await rec.stop();
  await page.screenshot({ path: `${OUT}${name}-last.jpg`, type: "jpeg", quality: 92 });
  await page.close();
  const { width, height, deviceScaleFactor: k } = VIEW[view];
  const out = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", raw, "-vf", `fps=30,scale=${width * k}:${height * k}:flags=lanczos`, "-c:v", "libx264", "-crf", "17", "-g", "1", "-pix_fmt", "yuv420p", "-an", `${OUT}${name}.mp4`], { encoding: "utf8" });
  if (out.status !== 0) console.log(out.stderr);
  fs.rmSync(raw, { force: true });
  MARKS[name] = marks;
  fs.writeFileSync(marksFile, JSON.stringify(MARKS, null, 1));
  console.log("clip ", name, JSON.stringify(marks));
}
/**
 * A scroll down a page, drawn frame by frame (scroll a step, photograph it), so a page with a heavy live
 * scene behind it is as smooth on film as it is on a phone.
 */
async function scrollClip(name, view, path, { hold = 1.4, by, secs, tail = 0.5 }, prepare) {
  if (!want(name)) return;
  const page = await open(view, path);
  if (prepare) await prepare(page);
  const dir = `${OUT}${name}-frames/`;
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
  const y0 = await page.evaluate(() => scrollY), total = Math.round((hold + secs + tail) * 30);
  for (let i = 0; i < total; i++) {
    const t = Math.min(1, Math.max(0, (i / 30 - hold) / secs)), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    await page.evaluate((y) => new Promise((done) => { scrollTo(0, y); requestAnimationFrame(() => requestAnimationFrame(done)); }), y0 + by * e);
    await page.screenshot({ path: `${dir}${String(i).padStart(4, "0")}.jpg`, type: "jpeg", quality: 93 });
  }
  await page.close();
  const { width, height, deviceScaleFactor: k } = VIEW[view];
  const out = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "30", "-i", `${dir}%04d.jpg`, "-vf", `scale=${width * k}:${height * k}:flags=lanczos`, "-c:v", "libx264", "-crf", "17", "-g", "1", "-pix_fmt", "yuv420p", "-an", `${OUT}${name}.mp4`], { encoding: "utf8" });
  if (out.status !== 0) console.log(out.stderr);
  fs.rmSync(dir, { recursive: true, force: true });
  MARKS[name] = { go: hold, end: +(total / 30).toFixed(2) };
  fs.writeFileSync(marksFile, JSON.stringify(MARKS, null, 1));
  console.log("scroll", name);
}
const byText = (text) => [...document.querySelectorAll("button, a, summary")].filter((b) => b.offsetParent !== null && b.textContent.trim().startsWith(text)).pop();

// ───────── the public website ─────────
await scrollClip("home-p", "p", "/", { hold: 1.6, by: 3300, secs: 8.2 });
await scrollClip("home-d", "d", "/", { hold: 1.4, by: 1500, secs: 4.8 });
await still("home-t", "t", "/");
await still("home-p", "p", "/");
await still("home-d", "d", "/");
await scrollClip("academy-p", "p", "/academy", { hold: 1.2, by: 2100, secs: 5.2 });
await still("shop-d", "d", "/shop", async (page) => { await sleep(2500); });
await still("shop-t", "t", "/shop", async (page) => { await sleep(2500); });

// the shop on a phone: swipe the rail, tap a hoodie, pick a size, add it to the bag
await clip("shop-p", "p", "/shop", async (page, mark) => {
  await sleep(1400);
  const hoodie = () => centre(page, () => [...document.querySelectorAll("button[aria-label*='Pullover Hoodie']")].find((b) => { const r = b.getBoundingClientRect(); return r.left > 30 && r.right < 360; }));
  mark("swipe"); await swipe(page, 330, 430, 70); await sleep(1500);
  for (let i = 0; i < 12 && !(await hoodie()); i++) { await swipe(page, 320, 430, 120); await sleep(1100); }
  await sleep(500);
  mark("tap"); await press(page, "p", await hoodie());
  await page.waitForSelector("[role=dialog] h3", { timeout: 8000 }); await sleep(1300);
  mark("size"); await press(page, "p", await centre(page, () => [...document.querySelectorAll("[role=dialog] button[aria-pressed]")].find((b) => b.textContent.trim() === "M")));
  await sleep(900);
  mark("add"); await press(page, "p", await centre(page, () => [...document.querySelectorAll("[role=dialog] button")].find((b) => b.textContent.includes("Add to bag"))));
  await sleep(2200); mark("bag");
});

// checkout on a phone: details, delivery, place the order, the order page
await clip("checkout-p", "p", "/shop/checkout", async (page, mark) => {
  await sleep(600);
  const type = async (name, text) => { await press(page, "p", await centre(page, (n) => document.querySelector(`[name=${n}]`), name)); await sleep(150); await page.keyboard.type(text, { delay: 42 }); await sleep(250); };
  mark("name"); await type("customerName", "Tendai Moyo");
  await type("phone", "077 000 0000");
  mark("deliver"); await glideBy(page, 330, 700); await sleep(300);
  await type("address", "12 Sample Road"); await type("area", "Avondale");
  await sleep(300); mark("scroll");
  await glide(page, await page.evaluate(() => { const b = [...document.querySelectorAll("form button")].find((x) => /place|order/i.test(x.textContent) && x.type !== "button"); return b.getBoundingClientRect().top + scrollY - innerHeight * 0.45; }), 1300);
  await sleep(500);
  mark("place"); await press(page, "p", await centre(page, () => [...document.querySelectorAll("form button")].find((x) => /place|order/i.test(x.textContent) && x.type !== "button")));
  await page.waitForFunction(() => location.pathname.startsWith("/shop/order/"), { timeout: 20000 });
  await sleep(700); mark("placed"); await sleep(2600);
  mark("track"); await glideBy(page, 430, 1100); await sleep(1500);
});

// ───────── the admin (local test data) ─────────
await clip("login-p", "p", "/login", async (page, mark) => {
  await sleep(1600);
  mark("pill"); await press(page, "p", await centre(page, () => [...document.querySelectorAll("button")].find((b) => b.textContent.trim().startsWith("Log in"))));
  await sleep(900);
  await press(page, "p", await centre(page, () => document.querySelector("input[name=email]"))); await page.keyboard.type(env.SEED_ADMIN_EMAIL, { delay: 38 });
  await press(page, "p", await centre(page, () => document.querySelector("input[name=password]"))); await page.keyboard.type(env.SEED_ADMIN_PASSWORD, { delay: 30 });
  await sleep(250); mark("enter"); await page.keyboard.press("Enter");
  await page.waitForFunction(() => location.pathname === "/admin", { timeout: 20000 });
  await sleep(900); mark("in"); await sleep(1500); await glideBy(page, 700, 2200); await sleep(500);
});
if (!MARKS["login-p"] || only.length) { // signed in for the clips below even when the login clip was not re-recorded
  const page = await open("d", "/login");
  if (!page.url().includes("/admin")) {
    await press(page, "d", await centre(page, () => [...document.querySelectorAll("button")].find((b) => b.textContent.trim().startsWith("Log in"))));
    await sleep(600);
    await page.type("input[name=email]", env.SEED_ADMIN_EMAIL); await page.type("input[name=password]", env.SEED_ADMIN_PASSWORD); await page.keyboard.press("Enter");
    await page.waitForFunction(() => location.pathname === "/admin", { timeout: 20000 });
  }
  await page.close();
}
await scrollClip("admin-d", "d", "/admin", { hold: 1.6, by: 1250, secs: 5.4, tail: 0.8 });
await scrollClip("admin-p", "p", "/admin", { hold: 1.0, by: 1500, secs: 4.4 });
await still("admin-d", "d", "/admin");
await still("admin-t", "t", "/admin");
await still("admin-p", "p", "/admin");
// the order just placed: set the delivery fee, approve the payment, move it to packaging
await clip("orders-d", "d", "/admin/orders?show=new", async (page, mark) => {
  await sleep(900);
  mark("open"); await press(page, "d", await centre(page, () => document.querySelector("main ul li button[aria-expanded]")));
  await sleep(1100);
  const settle = async () => { await page.waitForFunction(() => new URLSearchParams(location.search).has("saved"), { timeout: 20000 }); await sleep(900); await page.evaluate(() => history.replaceState(null, "", location.pathname + "?open=" + new URLSearchParams(location.search).get("open"))); };
  const fee = await centre(page, () => document.querySelector("input[name=deliveryFee]"));
  if (fee) {
    mark("fee"); await press(page, "d", fee); await page.keyboard.down("Meta"); await page.keyboard.press("a"); await page.keyboard.up("Meta"); await page.keyboard.type("5.00", { delay: 70 });
    await press(page, "d", await centre(page, () => document.querySelector("input[name=deliveryFee]").closest("form").querySelector("button"))); await settle();
  }
  mark("method"); await page.select("select[name=method]", "EcoCash"); await sleep(500);
  await press(page, "d", await centre(page, () => document.querySelector("input[name=received]"))); await sleep(450);
  mark("approve"); await press(page, "d", await centre(page, () => [...document.querySelectorAll("form button")].find((b) => b.textContent.trim() === "Approve payment"))); await settle();
  mark("approved"); await sleep(900);
  mark("pack"); await press(page, "d", await centre(page, () => [...document.querySelectorAll("form button")].find((b) => b.textContent.trim().startsWith("Move to")))); await settle();
  mark("packed"); await sleep(1300);
});
await still("orders-d", "d", "/admin/orders", async (page) => { await sleep(600); });
await still("orders-p", "p", "/admin/orders", async (page) => { await sleep(600); });
await scrollClip("finance-d", "d", "/admin/finance", { hold: 1.2, by: 620, secs: 3.4, tail: 0.7 });
await still("finance-d", "d", "/admin/finance");
await still("finance-p", "p", "/admin/finance");
await still("expenses-d", "d", "/admin/finance?tab=expenses");
await still("products-d", "d", "/admin/products");
await still("messages-d", "d", "/admin/enquiries");
await still("staff-d", "d", "/admin/users");
await still("profile-p", "p", "/admin/profile");
// more of the public site, for the guide
await still("shopall-p", "p", "/shop/all", async (page) => { await sleep(1200); });
await still("academy-d", "d", "/academy");
await still("contact-p", "p", "/contact");
await still("login-d", "d", "/login", async (page) => { await sleep(1500); });

await browser.close();
