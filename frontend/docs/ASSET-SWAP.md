# Asset swap map

Change branding without touching layout structure.

## Logos & icons

| Asset | Path |
|---|---|
| Logo black | `public/media/2026/02/logo-black.png` |
| Logo white | `public/media/2026/02/logo-white-1.png` |
| Wordmark SVG | `public/media/2026/02/Group.svg` |
| Mini mark SVG | `public/media/2026/02/Capa-2.svg` |
| Favicons | `public/media/2026/02/cropped-favicon-*.png` |
| Header menu image | `public/theme/menu.jpg` |
| Footer portrait | `public/media/2026/02/BALLENA-FINALS50.png` |

Also update references in `src/components/shell/Header.tsx`, `Preloader.tsx`, `Footer.tsx` if you rename files.

## Videos

| Role | File |
|---|---|
| Home hero | `public/media/2026/02/herohome2.mp4` |
| Contact / drone | `public/media/2026/02/Video-Dron-bueno1-1.mp4` |
| About | `public/media/2026/02/About-1.mp4` |
| Gallery | `public/media/2026/02/Gallery-video.mp4` |
| Events fireworks | `public/media/2026/02/fireworks.mp4` |

Referenced inside page HTML in `content/*.ts` as `/media/2026/02/...`.

## Colors

`src/styles/main.css` → `:root`:

```css
--color-1: #F8F2E5; /* cream */
--color-2: #03090D; /* near-black */
--color-3: #C2644F; /* accent */
--color-4: #779580;
--color-5: #83A9D0;
```

## Fonts

`public/fonts/sweet-sans/` and `public/fonts/tt-commons/` + `@font-face` in `src/styles/main.css`.

Replace files and update `font-family` names if needed. **Do not ship commercial fonts without a license.**

## Copy & links

| What | Where |
|---|---|
| Site name, BOOK/GIFT/IG URLs | `content/site.ts` (`bookUrl` → `/book`, `openTableUrl` optional) |
| Book page copy & form options | `content/book.ts` |
| Full page markup | `content/home.ts`, `menu.ts`, `gallery.ts`, `events.ts`, `about.ts`, `location.ts` |

Search-replace brand strings inside those modules after visual QA.

## Forms

Offline mocks in `src/motion/blockInits.ts` (CF7) and `Footer.tsx` (newsletter). Wire real endpoints later.
