# iFoot — Where Every Step Tells a Story

E-commerce site for iFoot (a unit of My Steps Industries, Faroke, Kozhikode). Customers browse the catalogue, pick size/colour/quantity, and check out through WhatsApp. Orders are saved to the database and managed in a protected admin dashboard.

**Stack:** Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS 4 · GSAP + ScrollTrigger · MongoDB (official Node driver) · Zod · Lucide.

## Run locally

```bash
npm install
cp .env.example .env          # then fill in the values (see below)
npm run db:seed               # indexes, collections, 4 sample listings, admin user
npm run dev                   # http://localhost:3000  ·  admin: /admin
```

No MongoDB handy? `brew install mongodb-community && brew services start mongodb-community` runs one on `mongodb://localhost:27017`, or use a free MongoDB Atlas cluster. Collections and indexes are created automatically; there are no migrations.

## Environment

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string, e.g. `mongodb://localhost:27017/ifoot_dev` or an Atlas `mongodb+srv://…` URI |
| `MONGODB_DB_NAME` | Optional database name; overrides the one in the URI path (default `ifoot`) |
| `SESSION_SECRET` | 32+ random characters, signs the admin session cookie |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Admin account created or updated by `npm run db:seed` |
| `NEXT_PUBLIC_SITE_URL` | Public URL, used for SEO, sitemap and Open Graph |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Number that receives orders, e.g. `918891648870` (default: Nuhman) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Product image storage. **Required in production**: uploads are refused without it. In development, images go to `public/uploads`. |
| `NEXT_PUBLIC_INTRO_VIDEO` | Optional URL of a real campaign film (mp4). If set, desktop visitors see it as the intro. |
| `NEXT_PUBLIC_INSTAGRAM_URL` | Optional, adds Instagram to the footer |

Brand facts and contact details live in one file: `src/lib/config.ts`.

### Deploying on Vercel

Set `MONGODB_URI` (Atlas) and the variables above in the Vercel project, and allow Vercel to reach the cluster in Atlas → Network Access. The connection is opened lazily and reused across warm invocations (`src/backend/db/mongo.ts`). If the build machine can't reach MongoDB, `next build` still succeeds: storefront pages are prerendered with empty data cached for one minute, and real data replaces it on the first revalidation after deploy. Run `npm run db:seed` once against the production database to create indexes and the admin user.

## How ordering works

1. The customer adds products to the bag. A size is required, and the bag is kept in the browser.
2. At checkout they enter name, mobile number and address.
3. The server re-checks every item against the database (price, size, colour, stock), saves the order as **PENDING**, and builds the WhatsApp message (`src/lib/whatsapp.ts`).
4. WhatsApp opens with the message ready. The customer presses send, and the site tells them the order is not confirmed until iFoot replies.
5. In **Admin → Orders**, the team matches the order reference and updates the status: Confirmed, Shipped, Delivered or Cancelled.

## Admin (`/admin`)

Dashboard (pending orders, revenue, low stock) · Products (add/edit/delete, image upload, sizes, colours, stock, price and discount, visibility flags) · Categories · Orders · Reviews (enter **genuine** customer reviews only; the homepage hides that section when there are none).

## Design system

Colours (in `src/app/globals.css`): deep maroon `#500D20`, burgundy `#6F102A`, brand red `#A71930`, dark red `#920F2B`, luxury black `#171313`, soft black `#242020`, warm white `#F7F0EC`, light champagne `#E9D6C7`, plus a quiet warm grey `#EEE7E2` behind product photos. Square corners throughout; circles only for icon buttons. Type: Cormorant Garamond for display, Manrope for body, and the `caps` utility (small spaced uppercase) for product names, nav and labels. Buttons: `btn-primary` (black), `btn-accent` (red), `btn-light` / `btn-ghost-light` (on dark backgrounds), `btn-whatsapp`.

Homepage order: hero (maroon panel + photo) → collection index → featured footwear → View Collection wheel → We Deliver → New Arrivals → brand story → craftsmanship → reviews (only when published). Footer categories come from the database.

## Homepage sections (design references)

| Section | Reference | What it does |
| --- | --- | --- |
| We Deliver | Ref 1 (product spotlight: centred title, shoe slides in, colour cards, size chips, "Tap to Shop") | `src/components/home/deliver-spotlight.tsx`. Picks the style with the most colourways from the live catalogue; colour cards swap the shoe (GSAP slide-in), size is required, Tap to Shop adds to the bag. Delivery copy is limited to facts: ordered on WhatsApp, delivery confirmed to your address. |
| New Arrivals | Ref 3 (one colour field, spaced brand eyebrow, big title, products in a 2×2 with a line between rows, "Out Now") | Inline in `src/app/(store)/page.tsx` (`ArrivalRow`). Shows products marked *New arrival*. |
| View Collection | Ref 2 (half-visible wheel on the right edge with footwear on each wedge, text + CTA left) | `src/components/home/collection-wheel.tsx`. Each wedge links to a collection; the wheel turns with scroll and stays still for reduced motion. "View Collection" → `/collections`. |

## Image assets

The original iFoot logo (`public/brand/`) is unchanged. Product and editorial photography is being replaced with **AI-generated concept images, one pair per image**. These are not photos of actual iFoot products: the site labels them as such in alt text and on sample listings, and real product photos must replace them before launch.

| File | Size | Content | Used in |
| --- | --- | --- | --- |
| `images/products/high-heels-001.webp` (+ `-detail`) | 1280×1024 (1000×800) | Crimson patent slingbacks | SAMPLE-004, High Heel Sandals |
| `images/products/mules-black-lace-001.webp` (+ `-detail`) | 1280×1024 (1000×800) | Black lace mules | SAMPLE-002, Fashionable Footwear, craftsmanship |
| `images/products/mules-champagne-lace-001.webp` (+ `-detail`) | 1280×1024 (1000×800) | Champagne lace mules | SAMPLE-003, Ladies Casual Shoes, New Arrivals tile, wheel |
| `images/hero/hero-high-heels-001.webp` | 1600×1800 | Slingbacks on their studio backdrop | Hero |
| `images/editorial/*-wide.webp` | 1920×1080 | Full frames of the three images above | Intro, brand story, About, Open Graph |
| `images/mule-ivory-lace.jpg` | 460×420 | **Client photo, still in use** | SAMPLE-001, Wedding Chappals |

Generated with ElevenLabs (Seedream 5 Pro). `-detail` images are crops of the same generated photo, so each gallery shows one product. Replaced client photos are kept, not deleted, in `assets/original-photos/` (outside `public/`).

**Still to generate** (prompts in `assets/IMAGE-PROMPTS.md`): ivory lace mule, maroon ballet flat, bridal chappal, hand-stitched loafer, strappy everyday sandal, stiletto ankle-strap sandal, slip-on sneaker, satin bow mule, the hero model shot, a delivery/gift-box visual and a craftsmanship visual. The Flats, Everyday Sandals and Mules categories and their products will be added with those images; Handmade Shoes has no image until then.

## Tests

```bash
npm test            # WhatsApp message/URL unit tests
npm run dev & npm run test:e2e   # 24 browser checks: intro, cart, checkout, homepage CTAs, admin (local Chrome; writes test orders)
npm run test:layout              # every page at 360/390/430/768/1024/1440px: overflow, stretched images, overlaps
```

## Before launch

- **Replace the 4 sample listings.** They use real iFoot photos but placeholder prices, sizes and stock, and are marked "Sample listing" on the site.
- Change `ADMIN_PASSWORD` and `SESSION_SECRET`, then re-run `npm run db:seed`.
- Configure Cloudinary (or swap `src/lib/storage.ts` for another provider).
- Add the real shipping and return policies in `src/app/(store)/policies/[slug]/page.tsx`. They currently say the policy is being finalised.
- Confirm which number should receive WhatsApp orders.
- Optional: supply the original vector logo. The current logo was extracted from a photo of the printed logo.
- Optional: supply campaign video for the intro (`NEXT_PUBLIC_INTRO_VIDEO`).

## Notes and limits

- Stock is per product, not per size or colour. Add a variant table if sizes sell out independently.
- Stock is not decremented automatically when an order arrives. Update it in Admin after confirming.
- Storefront data is cached in memory and refreshed instantly when an admin saves. When running **more than one server instance**, configure a shared cache handler (`use cache: remote`), or instances will show stale prices until the hourly revalidation.
- The admin login throttle is in-memory (5 failures, then a 15-minute lockout per email).
