/**
 * Central media registry for the Karagat site.
 * Every image/video/logo is referenced by KEY from here — pages and render
 * functions never touch raw `/media/...` paths. Swapping assets (stage 8)
 * = editing ONLY this file.
 *
 * Real Karagat property photos live in /public/karagat:
 *   комнаты/            — hotel rooms
 *   конференс-внутри/    — conference annex interiors
 *   конференс-снаружи/   — conference annex exterior
 *   кухня/               — hotel kitchen
 *   отелькарагат-снаружи/— main hotel building exterior
 *   холл/                — hotel lobby / halls
 */

const K = "/karagat";

export interface MediaImage {
  src: string;
  srcSet?: string;
  sizes?: string;
}

export interface GalleryItem {
  src: string;
  dataFull: string;
  srcSet?: string;
  category: string;
}

function img(src: string, srcSet?: string, sizes?: string): MediaImage {
  return { src, srcSet, sizes };
}

const ROOMS = [
  `${K}/комнаты/100466271.jpg`,
  `${K}/комнаты/100466280.jpg`,
  `${K}/комнаты/100466284.jpg`,
  `${K}/комнаты/100466293.jpg`,
  `${K}/комнаты/100466306.jpg`,
  `${K}/комнаты/100466313.jpg`,
  `${K}/комнаты/100466319.jpg`,
];

const CONF_IN = [
  `${K}/конференс-внутри/172090463.jpg`,
  `${K}/конференс-внутри/172090487.jpg`,
  `${K}/конференс-внутри/224760115.jpg`,
  `${K}/конференс-внутри/224760123.jpg`,
  `${K}/конференс-внутри/224760126.jpg`,
  `${K}/конференс-внутри/224760164.jpg`,
  `${K}/конференс-внутри/224760167.jpg`,
];

const CONF_OUT = [
  `${K}/конференс-снаружи/224760140.jpg`,
  `${K}/конференс-снаружи/224760179.jpg`,
  `${K}/конференс-снаружи/224760205.jpg`,
  `${K}/конференс-снаружи/224760207.jpg`,
  `${K}/конференс-снаружи/224760210.jpg`,
];

const KITCHEN = [
  `${K}/кухня/100466362.jpg`,
  `${K}/кухня/100466376.jpg`,
  `${K}/кухня/100466380.jpg`,
  `${K}/кухня/100466381.jpg`,
];

const HOTEL_OUT = [
  `${K}/отелькарагат-снаружи/100466372.jpg`,
  `${K}/отелькарагат-снаружи/100466375.jpg`,
  `${K}/отелькарагат-снаружи/172090205.jpg`,
  `${K}/отелькарагат-снаружи/172090217.jpg`,
  `${K}/отелькарагат-снаружи/172090227.jpg`,
  `${K}/отелькарагат-снаружи/224760112.jpg`,
];

const LOBBY = [
  `${K}/холл/99525663.jpg`,
  `${K}/холл/100466350.jpg`,
  `${K}/холл/100466369.jpg`,
];

/** Brand assets: logos, favicon, header/footer chrome. */
export const brand = {
  logoLight: "/logo-white.png",
  logoDark: "/logo-black.png",
  preloaderLogo: "/logo-black.png",
  /** Real Karagat hotel exterior shot in the mega-menu. */
  headerMenuImage: HOTEL_OUT[3],
  footerLogo: "/logo-black.png",
  footerImage: img(
    HOTEL_OUT[4],
  ),
  favicon: {
    icon32: "/favicon.ico",
    icon192: "/favicon.ico",
    apple180: "/favicon.ico",
  },
} as const;

/** Home page media. */
export const home = {
  /** Hero backdrop slides — Karagat hotel exterior shots. */
  heroSlides: HOTEL_OUT.map((src) => img(src)),
  heroImage: img(HOTEL_OUT[2]),
  section1: img(HOTEL_OUT[1]),
  splitGallery: img(ROOMS[2]),
  fullImage: img(CONF_OUT[2]),
  slider: [
    img(ROOMS[0]),
    img(ROOMS[4]),
    img(CONF_IN[1]),
    img(LOBBY[0]),
  ],
  mediaIntro: img(HOTEL_OUT[3]),
  cardImage: img(CONF_IN[3]),
  kitchen: img(KITCHEN[1]),
} as const;

/** About page media. */
export const about = {
  heroImage: img(HOTEL_OUT[0]),
  editorialLeft: img(LOBBY[2]),
  editorialRight: img(HOTEL_OUT[5]),
  kitchenImage: img(KITCHEN[0]),
  fullImageBottom: img(CONF_OUT[0]),
  conferenceImage: img(CONF_IN[5]),
  contactFigure: img(HOTEL_OUT[4]),
} as const;

/** Gallery page media — hero image + grid items + CTA. */
export const gallery = {
  heroImage: img(HOTEL_OUT[3]),
  items: [
    ...ROOMS.map((src) => ({ src, dataFull: src, category: "rooms" })),
    ...CONF_IN.map((src) => ({ src, dataFull: src, category: "conference" })),
    ...CONF_OUT.map((src) => ({ src, dataFull: src, category: "exterior" })),
    ...KITCHEN.map((src) => ({ src, dataFull: src, category: "kitchen" })),
    ...HOTEL_OUT.map((src) => ({ src, dataFull: src, category: "exterior" })),
    ...LOBBY.map((src) => ({ src, dataFull: src, category: "spaces" })),
  ],
  ctaImage: img(ROOMS[5]),
} as const;

/** Location page media. */
export const location = {
  heroImage: img(HOTEL_OUT[0]),
  mapImage: `${K}/map-karakol.svg`,
  contactFigure: img(HOTEL_OUT[2]),
  ctaImage: img(CONF_OUT[4]),
} as const;

/** Book page media. */
export const book = {
  hero: img(ROOMS[1]),
  figure: img(ROOMS[6]),
} as const;

/** Rooms page + room type images. */
export const rooms = {
  hero: img(ROOMS[3]),
  cta: img(ROOMS[5]),
  types: {
    standard: img(ROOMS[0]),
    deluxe: img(ROOMS[1]),
    suite: img(ROOMS[4]),
    family: img(ROOMS[6]),
  },
} as const;

/** Single entry-point for consumers. */
export const media = {
  brand,
  home,
  about,
  gallery,
  location,
  book,
  rooms,
} as const;

export type MediaContext = typeof media;