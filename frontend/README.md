# Ballena — Next.js exact visual port

Offline, pixel-faithful copy of [ballenacabo.com](https://ballenacabo.com/) on **Next.js (App Router)**. Built so you can later swap logos, media, and copy without rebuilding layout.

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build && npm start   # production
```

## What’s included

| Route | Source |
|---|---|
| `/` | Home |
| `/menu` | Menu |
| `/gallery` | Gallery |
| `/events` | Events + contact form UI |
| `/about` | About |
| `/location` | Location / map image |

**Motion (as original):** preloader → Lenis smooth scroll → GSAP ScrollTrigger → Swup-style page fades → Swiper cards, gallery lightbox.

**Assets:** fonts, images, videos under `public/media` and `public/fonts`. Original Paisana theme CSS under `src/styles/`.

## Project layout

```
content/           # page HTML snapshots (easy content swap) + site.ts config
public/media/      # photos & videos
public/fonts/      # Sweet Sans Pro + TT Commons Pro
src/styles/        # original CSS (rewritten font/media paths)
src/components/    # shell (Header/Footer/Preloader) + PageContent
src/motion/        # Lenis, GSAP animations, page transitions, block inits
scripts/           # harvest tooling (optional re-download)
docs/              # ASSET-SWAP, inventory notes
```

## How to rebrand / swap assets

See **[docs/ASSET-SWAP.md](docs/ASSET-SWAP.md)**.

Short version:

1. Replace files in `public/media/2026/02/` (logos, photos, mp4) **keeping filenames**, or update paths in `content/*.ts` / `content/site.ts`.
2. Brand colors: `:root` variables in `src/styles/main.css`.
3. Booking / gift / social URLs: `content/site.ts`.
4. Page copy & structure: HTML strings in `content/{home,menu,gallery,events,about,location}.ts`.

## Re-harvest from live site (optional)

If the live site changes and you want a fresh snapshot:

```bash
node scripts/harvest.mjs
```

Then re-run content extraction if needed (see script comments).

## Notes

- **Contact Form 7 / newsletter** are offline demos (no server). UI matches original.
- **OpenTable / GiftUp / Instagram** remain external links (configurable in `content/site.ts`).
- **Analytics** (GTM / Google Ads) intentionally removed.
- **Fonts** (Sweet Sans Pro, TT Commons Pro) are commercial; replace before public commercial deploy.
- Content and photography are third-party IP — this project is for local prototype / rebrand scaffolding, not for publishing as Ballena.

## Stack

- Next.js 16 + React 19 + TypeScript  
- GSAP 3 + ScrollTrigger  
- Lenis  
- Swiper 8.4.5  
- Original Paisana (ACF) CSS / class names for absolute visual parity  
