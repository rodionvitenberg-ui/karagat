import { media } from "../../../content/context";

/**
 * Media manifest for the admin «Медиа» section.
 * Every media key the public site consumes (from content/context.ts),
 * merged with DB MediaAsset rows so the admin sees what stands on each block.
 */

export interface MediaManifestItem {
  key: string;
  section: string;
  src: string;
}

function extractSrc(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === "string") return value;
  if (typeof value === "object" && "src" in value) {
    const s = (value as { src: unknown }).src;
    if (s) return String(s);
  }
  return null;
}

function flatten(obj: Record<string, unknown>, prefix: string, out: MediaManifestItem[]): void {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    const section = key.split(".")[0];
    if (Array.isArray(v)) {
      v.forEach((entry, i) => {
        const src = extractSrc(entry);
        if (src) out.push({ key: `${key}.${i}`, section, src });
      });
    } else if (v && typeof v === "object") {
      const src = extractSrc(v);
      if (src) {
        out.push({ key, section, src });
      } else {
        flatten(v as Record<string, unknown>, key, out);
      }
    } else if (typeof v === "string") {
      out.push({ key, section, src: v });
    }
  }
}

/** Every media key referenced by the public site (from context.ts). */
export const mediaManifest: MediaManifestItem[] = (() => {
  const out: MediaManifestItem[] = [];
  flatten(media as unknown as Record<string, unknown>, "", out);
  return out
    .filter((l) => l.src)
    .map((l) => ({ ...l }))
    .sort((a, b) => a.key.localeCompare(b.key));
})();

export const mediaSections: string[] = Array.from(
  new Set(mediaManifest.map((m) => m.section)),
).sort();

const LABELS: Record<string, string> = {
  "brand.logoLight": "Логотип (светлый, шапка)",
  "brand.logoDark": "Логотип (тёмный)",
  "brand.preloaderLogo": "Логотип прелоадера",
  "brand.headerMenuImage": "Фон меню в шапке",
  "brand.headerIconSvg": "Иконка в шапке (SVG)",
  "brand.footerLogo": "Логотип в футере",
  "brand.footerImage": "Фото в футере",
  "home.heroSlides": "Hero-карусель: вид",
  "home.heroImage": "Hero (фолбэк)",
  "home.section1": "Секция «Отель у гор»",
  "home.splitGallery": "Раздельная галерея",
  "home.fullImage": "Полноэкранное фото",
  "home.slider": "Слайдер: слайд",
  "home.mediaIntro": "Медиа-интро (о нас)",
  "home.cardImage": "Карточка контактов",
  "home.kitchen": "Кухня (главная)",
  "about.heroImage": "Hero «О нас»",
  "about.editorialLeft": "Эдиториал слева",
  "about.editorialRight": "Эдиториал справа",
  "about.kitchenImage": "Кухня (о нас)",
  "about.fullImageBottom": "Полноэкранное фото (о нас)",
  "about.conferenceImage": "Конференс (о нас)",
  "about.contactFigure": "Контакты (о нас)",
  "gallery.heroImage": "Hero «Галерея»",
  "gallery.items": "Галерея: фото",
  "gallery.ctaImage": "CTA «Галерея»",
  "location.heroImage": "Hero «Расположение»",
  "location.mapImage": "Карта Каракола",
  "location.contactFigure": "Контакты (расположение)",
  "location.ctaImage": "CTA «Расположение»",
  "book.hero": "Hero «Бронирование»",
  "book.figure": "Иллюстрация брони",
  "rooms.hero": "Hero «Номера»",
  "rooms.cta": "CTA «Номера»",
  "rooms.types": "Номер:",
};

const TYPE_NAMES: Record<string, string> = {
  standard: "Стандартный",
  deluxe: "Улучшенный",
  suite: "Люкс",
  family: "Семейный",
};

/** Human-readable block label (RU) for a dotted key. */
export function mediaLabel(key: string): string {
  // Exact match wins (e.g. gallery.ctaImage)
  if (LABELS[key]) return LABELS[key];
  // Array leaves: home.heroSlides.3 -> "Hero-карусель: вид 4"
  const m = key.match(/^(home\.heroSlides|home\.slider|gallery\.items)\.(\d+)$/);
  if (m) {
    const base = LABELS[m[1]] ?? m[1];
    return `${base} ${Number(m[2]) + 1}`;
  }
  // rooms.types.deluxe -> "Номер: Улучшенный"
  const t = key.match(/^rooms\.types\.(.+)$/);
  if (t) return `Номер: ${TYPE_NAMES[t[1]] ?? t[1]}`;
  return key;
}

export interface MediaRegistryRow extends MediaManifestItem {
  label: string;
  uploaded: boolean;
  dbId: number | null;
  file: string | null;
  url: string | null;
  alt_ru: string;
}

export function buildMediaRegistry(
  dbRows: { id: number; key: string; file: string; url: string; alt_ru: string }[],
): MediaRegistryRow[] {
  const byKey = new Map(dbRows.map((r) => [r.key, r]));
  return mediaManifest.map((m) => {
    const row = byKey.get(m.key);
    return {
      ...m,
      label: mediaLabel(m.key),
      uploaded: !!row,
      dbId: row?.id ?? null,
      file: row?.file ?? null,
      url: row?.url ?? null,
      alt_ru: row?.alt_ru ?? "",
    };
  });
}
