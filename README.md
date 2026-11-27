# JADEL website

Combined website for JADEL Football Academy and JADEL Showroom. See `CLAUDE.md` for brand and content rules.

## Local setup
1. `npm install`
2. Create a local database: `createdb jadel_dev`
3. Copy `.env.example` to `.env` and fill in values (local `DATABASE_URL`/`DIRECT_URL`, a long random `SESSION_SECRET`, `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`).
4. `npm run db:migrate` then `npm run db:seed`
5. `npm run dev` → http://localhost:3000 · staff admin at http://localhost:3000/admin

## Going live (Vercel + Neon)
1. Create a Neon database. In Vercel, import this repository.
2. Add these environment variables (Production):
   - `DATABASE_URL` (Neon **pooled** URL) and `DIRECT_URL` (Neon **direct** URL)
   - `SESSION_SECRET` (long random string: `openssl rand -base64 48`)
   - `NEXT_PUBLIC_SITE_URL` (the address the site will have)
   - `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` (12+ characters; the first administrator)
   - `BLOB_READ_WRITE_TOKEN` (add a Blob store in Vercel; needed for photo uploads)
   - `TEST_DATA` = `on` while testing
3. Deploy. Each build applies database updates, adds anything missing (`scripts/go-live.ts`) and builds the site.
4. After the first deploy, delete `SEED_ADMIN_PASSWORD` from Vercel (the account already exists).

### Testing, then launch
- `TEST_DATA=on`: sample products plus TEST orders, expenses and messages, so testers see full screens. Added once, so their changes stay. The site is hidden from search engines.
- To launch: set `TEST_DATA=remove` and redeploy (deletes all test records and unconfirmed sample products), then delete the variable.
- Confirm any sample product you want to keep **before** removing (Admin › Products).
- Use a separate Neon database for testing if real orders may arrive during testing.
- The Vercel project, Neon database, Blob store and domain must be owned by JADEL's own accounts (handover requirement).

## Contact details already added (from JADEL's Facebook pages, 27 Nov 2026)
Shop: 32 Golden Stairs Road, Emerald Hill, Harare · +263 78 680 8231 · marketingjadelfa@gmail.com. Academy: +263 78 617 5049. Both Facebook pages linked. `npm run db:seed` fills these only where empty.

## Shop products
`npm run db:seed:shop` adds the 6 products shown on JADEL FA Sports' Facebook posters (clearance club jerseys $10 was $25, kids protection gear $5, basketball hoop $300, shoe bag $30, boxing gear and tennis equipment — price on request). Photos are in `public/images/shop` (cropped from their posters, plus the storefront). Run it on production after `db:deploy`.

## Launch checklist — needed from JADEL
- [ ] **Sample products**: 58 shop items use stock photos and sample prices (tagged "Sample" in Admin › Products). Confirm each with real stock, price and photo, or remove them before going live
- [ ] Clean product photos of real stock (phone photos on a plain background are enough) — the shop fills up as staff add them in Admin › Products
- [ ] Confirm the poster prices are still current (jerseys $10, protection gear $5, hoop $300, shoe bag $30) and add prices for boxing and tennis gear
- [ ] Confirm the order WhatsApp number +263 78 6770 780 (from the posters) and the shop phone +263 78 680 8231 (from Facebook)
- [ ] Confirm both numbers are on WhatsApp (orders and enquiries open WhatsApp on them)
- [ ] Instagram link, if any (@JadelSports on the posters is their YouTube)
- [ ] Official shop logo (current one is an interim wordmark)
- [ ] Shop WhatsApp number (orders can’t be sent to WhatsApp without it) and the Harare delivery fee, if fixed → Admin › Contacts & social
- [ ] Higher-resolution photos (current ones are 1080 px wide — they look soft on large screens and in the full-width hero)
- [ ] High-resolution JFA crest (current file is only 208×242 px)
- [ ] Confirm final brand colours (crest is red/blue; brief says Academy = yellow/navy)
- [ ] Photos of Walter Musanhu + approved bio wording
- [ ] Academy/Showroom phone, WhatsApp, email → Admin › Contacts & social
- [ ] Branch addresses, map links and the programmes offered at each branch → Admin › Branches
- [ ] Showroom address, hours and product list with real photos, sizes and prices → Admin › Products
- [ ] Social media links
- [ ] Guardian consent confirmed for every Academy photo (incl. the 16 supplied photos) → Admin › Gallery
- [ ] Approval of all published wording, including the privacy notice
- [ ] Partner/sponsor logos with permission (not added yet)
