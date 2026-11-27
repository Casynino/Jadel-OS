/**
 * Runs on every Vercel build, after the database updates (see "vercel-build" in package.json).
 * Safe to repeat: it only adds what is missing.
 *
 * TEST_DATA (a Vercel environment variable) decides what testers see:
 *   on      shop products with SAMPLE prices, plus TEST orders, expenses and messages (added once,
 *           so what testers change stays changed). Search engines are told to stay away.
 *   remove  deletes every test record and every unconfirmed sample product, then adds nothing.
 *   unset   real data only.
 */
import { execSync } from "node:child_process";

const run = (command: string, env: Record<string, string> = {}) => execSync(command, { stdio: "inherit", env: { ...process.env, ...env } });
const mode = (process.env.TEST_DATA ?? "").trim().toLowerCase();
if (!["", "on", "off", "remove"].includes(mode)) throw new Error(`TEST_DATA must be "on", "remove", "off" or unset, not "${mode}"`);

// facts from JADEL's brief, and the first administrator from SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD
run("tsx prisma/seed.ts");

if (mode === "on") {
  run("tsx prisma/seed-shop.ts");
  run("tsx prisma/seed-showcase.ts", { ALLOW_SAMPLE_PRODUCTS: "1" });
  run("tsx prisma/seed-test-orders.ts ensure");
}
if (mode === "remove") {
  run("tsx prisma/seed-test-orders.ts remove");
  run("tsx prisma/seed-showcase.ts remove");
}
