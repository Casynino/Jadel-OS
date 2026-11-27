# JADEL website (jadelfa.com)

One site, two separate brand identities: **JADEL Football Academy** and **JADEL Showroom**. Source brief: client's website development brief (in conversation history; key rules below).

## Stack
Next.js 15 (App Router) · TypeScript · Tailwind v4 · Prisma 6 · PostgreSQL (Neon in production, local `jadel_dev` for development) · Vercel Blob for admin uploads.

## Design rules (decided with Nino, 2026-11-27)
- Every public page sits on one live scene: `PitchScene` — a ray-traced night stadium (crowd, LED boards with JADEL's words, goal, match ball). No people on the pitch — Nino had the player figures removed. Scrolling dribbles the ball down the pitch and it is shot into the goal at the bottom of the page. Like Target Express's sky.
- Landing follows Target Express: hero is words only (`.poster` lettering, no buttons, no moving ticker), then few-word sections with `Reveal`/`RevealWords`/`Tilt`/`CountUp`/`ScrollProgress` from `components/motion.tsx`. Nino dislikes extra CTAs and boxed "Log in".
- One login gate at `/login` (plain text link in the header) for the whole JADEL team; `/admin/login` redirects there. The login page is a full-screen low-poly film of JADEL's evening (kids playing, shop, shoppers, delivery) rendered by `docs/scene/world.py` into `public/scene/`; the gate is ONE SMALL "Log in" pill at the foot that opens a small form card on tap (`LoginGate`: no crest, no colour, white button, floating, not a full-width sheet) — Nino rejected a big always-open login bar. The admin is deliberately large and roomy (big headings, 48px rows and inputs) but clean, like Zelab. Public pages are dark; `.bg-white/.bg-paper/.bg-sr-mist` become dark glass via `:is(.site,.admin)` rules in globals.css. For a solid white surface use `bg-[#fff]`, never `bg-white`.
- Admin uses Nino's Zelab style: dark atmosphere (`.admin-sky`), floating rounded sidebar with search and grouped icon nav (`AdminSidebar`), greeting banner, stat cards with icon chips.
- Shop follows the Man City store: `/shop` = merchandised home (`ShopHome`: banner, top picks, sale, shop by sport, collections), `/shop/all` and categories = full-width listing (`ShopBrowser`) with filters in ONE ROW AT THE TOP (`FilterBar`: size, price, on sale, in stock, sort) — never a sidebar list; Nino rejected that.
- Deals rail (`DealsRail` + `lib/rail.ts`), modelled on the reel Nino sent: background-free products hang naturally on drawn hangers/cords from one rod, turn to face you in the middle, swipe with momentum; price tag; tap opens a quick view to add to bag. Cut-outs are listed in `lib/rail-cutouts.ts` (make new ones with `docs/scene/cutout.swift` on a Mac, then `docs/scene/cutouts.py`); products without one hang as a clipped photo card. Used on `/` and `/shop`. Nino rejected plain photo cards with no visible hanger.
- Showcase products: `npm run db:seed:showcase` adds 58 stock-photo products flagged `sample: true` with SAMPLE prices (Unsplash licence, credits in `public/images/stock/CREDITS.json`). They must be confirmed or removed before launch (Admin › Products, or `npm run db:remove:showcase`). The script refuses to run in production. No big empty banners — pages without a photo get a slim title. No decorative shapes: no diagonal stripes, ball line-art, giant faded numbers, glows, hover zooms, uppercase tracked micro-labels.
- Inner pages (shop, all Academy pages, about, contact) dim the stadium with a veil (`data-page` / `data-brand="showroom"` in globals.css) and use solid `bg-[#0b1220]/90` panels in full, aligned grids. Nino rejected text straight on the bright pitch, oversized logo boxes, narrow centred cards and a tall footer. Achievement cards use an academy photo until staff upload the real one in Admin › Achievements.
- Section labels use `<Label>` (short coloured rule = signature: yellow Academy, red Shop). Buttons use `.btn` + variant classes (in `@layer components` so Tailwind utilities like `hidden` still win).
- Public site on phones: NO bottom tab bar (Nino removed it 2026-11-27; bottom tabs are for the admin only). The header carries search, bag and a burger that opens the full menu. Still installable (`app/manifest.ts`).
- Check every change at 390, 820, 1349 and 1519 px wide: no sideways scroll, no overlapping text.
- The shop's real name is **JADEL FA Sports** (from its Facebook page). Some URLs/keys still say `showroom` (kept on purpose).

## Brand rules (do not mix)
- Academy: navy `ac-navy`/`ac-deep` + yellow `ac-yellow`, condensed uppercase type (`.ac-display`, Barlow Condensed). Official JFA crest kept in its own colours.
- Showroom: red `sr-red`, blue `sr-blue`, navy `sr-navy`, clean retail type (`.sr-display`, Archivo). Current Showroom logo is an interim wordmark (`ShowroomLogo`) until the official logo is supplied.
- JADEL group pages (about, locations, news, contact) use the neutral ink/paper shell.
- Tokens live in `src/app/globals.css`.

## Content rules (from the brief)
- Never invent prices, stock, specs, schedules, fees, staff names/titles, partners, phone numbers, emails or addresses. Empty = hidden or "to be confirmed"; price empty = "Price on request".
- 2034 World Cup Project is an ambition, never a guarantee for any player.
- Do not imply the Showroom operates at Academy branches.
- Child privacy: Academy gallery items only show publicly when `consentConfirmed = true`. Enquiries (contain children's data) are ADMIN-only.

## Shop and orders
- Cart lives in the browser; `placeOrder` (src/app/actions/order.ts) re-reads every price from the DB — never trust client prices. Prices stored as integer cents.
- No online payment. After placing, the customer is sent to WhatsApp (`showroom_whatsapp` setting) with the order summary.
- Delivery: Harare only. `deliveryFeeCents` null = "to be confirmed" (never assume 0); pickup = 0. Optional flat fee in settings `delivery_fee_harare`.
- Orders follow Nino's Reckless Lab flow (`lib/order-flow.ts`): New order → Payment confirmed → Packaging → Ready → In transit (delivery only) → Delivered/Collected, plus Issue and Cancelled. Payment is its own approval (`approvePayment`: fee known, method chosen, "received" ticked) and packing cannot start before it. Cancel only while unpaid; paid orders are refunded (reason required). Reverse an approval only before packing. Every change goes through `orders/actions.ts` (guarded against double submits) and writes an `OrderEvent`. Order items snapshot name and price.
- Finance (`/admin/finance`, `lib/finance.ts`) is built ONLY from approved payments, refunds and entered expenses. Expenses are voided with a reason, never deleted. No profit/cost-of-goods figures: product costs are not recorded.
- Business day = Harare (`lib/time.ts`).
- Test data: `npm run db:seed:testorders` / `db:remove:testorders` locally. On a deployment only with `TEST_DATA=on` (`scripts/go-live.ts`, run by `vercel-build`); `TEST_DATA=remove` clears it. Nino asked for testers to see test data live (2026-11-27).
- Orders are ADMIN-only in the admin panel (they hold customer addresses).

## Admin design (ZELab layout, JADEL colours)
- Nino: copy ZELab's arrangement, NOT its colours. JADEL admin = navy ground, blue/red light, yellow active marks. Cards from `components/admin/ui.tsx`, SVG charts in `components/admin/charts.tsx` (no chart library).
- Menu words are short and everyday: Home; Selling (Orders, Products); Money (Overview, Expenses); Academy (Messages, Trophies, Branches); Website (News, Photos, View site); Settings (My profile, Contacts, Staff). Page titles match. Everyone edits their own name/email/password on `/admin/profile` (email and password changes need the current password); admins edit, pause or delete others on Staff. Sidebar copies ZELab: underlined search with ⌘K, tree lines, no big logo, name + Sign out at the foot.
- Computer: the sidebar is a folded icon rail every time the admin opens (Nino: never open by default); the arrow unfolds it. Phone and iPad portrait: top bar (menu, back, forward), slide-in menu closed by the phone's Back button, bottom tab bar. Check every admin page at 390, 820, 1024, 1349 and 1519 px.

## Roles
- ADMIN: everything, incl. enquiries, contact settings, staff accounts.
- EDITOR: products, news, gallery, achievements, branches.
- Enforced server-side with `requireUser("ADMIN")` in every admin page/action; `src/middleware.ts` is only a first check.

## Commands
- `npm run dev` · `npm run build` · `npm run lint`
- `npm run db:migrate` (local) · `npm run db:deploy` (production) · `npm run db:seed` (idempotent; seeds only brief-confirmed facts)

## Never push without Nino saying "push" (Vercel build credit).
