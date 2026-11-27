// JADEL's business day is Harare's (UTC+2, no daylight saving), wherever the server runs.
const OFFSET = 2 * 3600_000;
export const dayKey = (d: Date) => new Date(d.getTime() + OFFSET).toISOString().slice(0, 10);
export const monthKey = (d: Date) => dayKey(d).slice(0, 7);
export const harareHour = (d = new Date()) => new Date(d.getTime() + OFFSET).getUTCHours();
export const daysAgo = (n: number, from = new Date()) => new Date(from.getTime() - n * 86_400_000);
export const when = (d: Date) => d.toLocaleString("en-GB", { timeZone: "Africa/Harare", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
export const whenFull = (d: Date) => d.toLocaleString("en-GB", { timeZone: "Africa/Harare", dateStyle: "medium", timeStyle: "short" });
