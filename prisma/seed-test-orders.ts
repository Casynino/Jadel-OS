/**
 * TEST DATA, so the admin screens can be seen with orders in them: on this computer, or on a testing
 * deployment where TEST_DATA is set on purpose (see scripts/go-live.ts).
 * Every record is marked (ipHash = "test-data") and named "TEST …".
 *   npm run db:seed:testorders      add (replaces earlier test data)
 *   npm run db:remove:testorders    remove all of it
 *   … ensure                        add only if there is none, so testers' changes are kept
 * Refuses any non-local database unless TEST_DATA says it is a testing deployment.
 */
import { PrismaClient, type OrderStatus } from "@prisma/client";

const db = new PrismaClient();
const MARK = "test-data";

async function main() {
  const url = process.env.DATABASE_URL ?? "";
  const local = process.env.NODE_ENV !== "production" && !process.env.VERCEL && /@(localhost|127\.0\.0\.1)[:/]/.test(url);
  const mode = (process.env.TEST_DATA ?? "").trim().toLowerCase();
  if (!local && mode !== "on" && mode !== "remove") throw new Error("Test data needs a local database, or TEST_DATA set on a testing deployment.");
  if (process.argv[2] === "ensure" && (await db.order.count({ where: { ipHash: MARK } }))) return console.log("Test data is already there; left as it is.");

  const removed = await db.order.deleteMany({ where: { ipHash: MARK } });
  await db.enquiry.deleteMany({ where: { ipHash: MARK } });
  await db.expense.deleteMany({ where: { createdBy: MARK } });
  if (process.argv[2] === "remove") return console.log(`Removed ${removed.count} test orders, with the test enquiries and expenses.`);

  const products = await db.product.findMany({ where: { published: true, priceCents: { not: null } }, orderBy: { slug: "asc" } });
  if (!products.length) throw new Error("No priced products to order.");
  let seed = 7;
  const rnd = (n: number) => { seed = (seed * 48271) % 2147483647; return seed % n; };
  const ago = (days: number, hours = 0) => new Date(Date.now() - days * 86_400_000 - hours * 3_600_000);
  const methods = ["Cash", "EcoCash", "EcoCash", "Bank transfer", "Card / swipe"];   // all invented

  for (let i = 0; i < 46; i++) {
    const days = i < 8 ? 0 : i < 16 ? rnd(6) + 1 : rnd(44) + 5;
    const at = ago(days, rnd(6));
    const delivery = rnd(3) > 0;
    // recent orders are spread along the pipeline; older ones are mostly finished
    const roll = rnd(20);
    const status: OrderStatus = days > 6 ? (roll === 0 ? "CANCELLED" : "COMPLETED")
      : (["PENDING", "PENDING", "CONFIRMED", "PACKING", "READY_FOR_PICKUP", delivery ? "OUT_FOR_DELIVERY" : "READY_FOR_PICKUP", "COMPLETED", "ISSUE"] as OrderStatus[])[i % 8];
    const paid = !["PENDING", "CANCELLED", "ISSUE"].includes(status);
    const items = Array.from({ length: rnd(3) + 1 }, () => {
      const p = products[rnd(products.length)];
      const quantity = rnd(2) + 1;
      return { productId: p.id, productName: p.name, unitPriceCents: p.priceCents!, quantity, size: p.sizes[0] ?? null, colour: p.colours[0] ?? null, lineTotalCents: p.priceCents! * quantity };
    });
    const paidAt = paid ? new Date(Math.min(Date.now(), at.getTime() + 3_600_000)) : null;
    const method = paid ? methods[rnd(methods.length)] : null;
    const events = [{ actor: "Customer (website)", action: "Order placed", createdAt: at }];
    if (paidAt) events.push({ actor: "Test data", action: `Payment approved: by ${method}`, createdAt: paidAt });
    await db.order.create({ data: {
      ipHash: MARK, internalNotes: "TEST DATA", customerName: `TEST Customer ${i + 1}`, phone: "+263 00 000 0000",
      fulfilment: delivery ? "DELIVERY" : "PICKUP", address: delivery ? "TEST address" : null, area: delivery ? ["Avondale", "Borrowdale", "Emerald Hill", "Mbare"][rnd(4)] : null, city: delivery ? "Harare" : null,
      currency: products[0].currency, subtotalCents: items.reduce((a, x) => a + x.lineTotalCents, 0), deliveryFeeCents: delivery ? (status === "PENDING" && rnd(2) ? null : 500) : 0,
      status, issueFrom: status === "ISSUE" ? "PENDING" : null, paymentStatus: paid ? "PAID" : "UNPAID", paidAt, paidBy: paid ? "Test data" : null, paymentMethod: method,
      createdAt: at, items: { create: items }, events: { create: events },
    } });
  }
  for (let i = 0; i < 12; i++) {
    await db.expense.create({ data: { createdBy: MARK, spentOn: ago(rnd(40)), category: ["Stock purchase", "Delivery and transport", "Marketing", "Utilities and airtime"][rnd(4)], description: `TEST expense ${i + 1}`, amountCents: (rnd(18) + 2) * 500, currency: products[0].currency, method: methods[rnd(methods.length)] } });
  }
  for (let i = 0; i < 14; i++) {
    await db.enquiry.create({ data: {
      ipHash: MARK, type: i % 4 === 3 ? "CUSTOM_KIT" : "ACADEMY_REGISTRATION", status: i < 5 ? "NEW" : i < 9 ? "IN_PROGRESS" : "CLOSED", name: `TEST Parent ${i + 1}`, phone: "+263 00 000 0000",
      playerName: i % 4 === 3 ? null : `TEST Player ${i + 1}`, playerAge: i % 4 === 3 ? null : 5 + rnd(11), branch: i % 4 === 3 ? null : ["Harare", "Bulawayo", "Beijing"][rnd(3)], createdAt: ago(rnd(20), rnd(10)),
    } });
  }
  console.log("Added 46 test orders, 12 test expenses and 14 test enquiries.");
}

main().catch((e) => { console.error(e.message); process.exitCode = 1; }).finally(() => db.$disconnect());
