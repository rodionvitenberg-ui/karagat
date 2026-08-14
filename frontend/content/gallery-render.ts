/**
 * Render function for the Gallery page (ROADMAP 6.2).
 *
 * Keeps the Paisana block markup/classes exactly as harvested, but
 * substitutes every visible string from the next-intl dictionary.
 *
 * Gallery grid is now driven by real Karagat property photos grouped
 * by category: rooms, conference, exterior, kitchen and lobby spaces.
 */

type Messages = (key: string) => string;

import { media } from "./context";

const ARROW_SVG =
  '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="10" cy="10" r="10" fill="#F8F2E5"/><path d="M5.96159 9.12923L7.52061 9.1595L12.3944 9.17464L12.8561 9.19734L12.8636 9.1595L12.2355 8.68271L9.87427 6.32149L10.4343 5.76145L14.1048 9.43195L14.1048 9.67413L10.4267 13.3522L9.87427 12.7997L12.2506 10.4234L12.8636 9.96171L12.8561 9.90874L12.3793 9.93144L7.70224 9.94658L5.96916 9.96928L5.96159 9.12923Z" fill="#03090D"/></svg>';

const NAV_LEFT =
  '<svg width="20" height="14" viewBox="0 0 20 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M19 7H1M1 7L7 1M1 7L7 13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const NAV_RIGHT =
  '<svg width="20" height="14" viewBox="0 0 20 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 7H19M19 7L13 1M19 7L13 13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const CLOSE_SVG =
  '<svg width="43" height="43" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18 6L6 18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M6 6L18 18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

// Gallery grid items — all media paths come from the central context registry.
const GALLERY_ITEMS = media.gallery.items;

const BLOCK_HERO = (t: Messages) =>
  `<section id="hero-simple-block_45a4eae4cb481360203afdab4279d575" class="block-hero-simple is-height-extended is-text-bottom has-background-media has-background-image" data-animate>
  <img decoding="async"
    src="${media.gallery.heroImage.src}"
    sizes="100vw"
    alt=""
    class="block-hero-simple__background block-hero-simple__image"
    loading="eager"
  />
  <div class="block-hero-simple__overlay"></div>
  <div class="block-hero-simple__content">
    <span class="block-hero-simple__eyebrow eyebrow">${t("heroEyebrow")}</span>
    <h1 class="block-hero-simple__title title-m">${t("heroTitle")}</h1>
  </div>
</section>`;

const BLOCK_GALLERY = (t: Messages) =>
  `<section id="gallery-block_98696e4f905d3999ed7e5261cc6fbeb5" class="block-gallery" data-animate>
  <div class="block-gallery__container">
    <header class="block-gallery__header">
      <h2 class="block-gallery__title title-medium">${t("galleryTitle")}</h2>
    </header>
    <div class="block-gallery__main">
      <aside class="block-gallery__sidebar">
        <span class="block-gallery__filter-label eyebrow">${t("filterLabel")}</span>
        <ul class="block-gallery__filters">
          <li><button class="block-gallery__filter-btn is-active" data-filter="rooms">${t("filterRooms")}</button></li>
          <li><button class="block-gallery__filter-btn" data-filter="conference">${t("filterConference")}</button></li>
          <li><button class="block-gallery__filter-btn" data-filter="exterior">${t("filterExterior")}</button></li>
          <li><button class="block-gallery__filter-btn" data-filter="kitchen">${t("filterKitchen")}</button></li>
          <li><button class="block-gallery__filter-btn" data-filter="spaces">${t("filterSpaces")}</button></li>
          <li><button class="block-gallery__filter-btn block-gallery__filter-btn--all" data-filter="all">${t("filterAll")}</button></li>
        </ul>
      </aside>
      <div class="block-gallery__grid">
        ${GALLERY_ITEMS.map(
          (item, i) =>
            `<figure class="block-gallery__item" data-category="${item.category}" data-index="${i}">
              <img decoding="async" src="${item.src}" data-full="${item.dataFull}" sizes="(max-width: 768px) 50vw, 33vw" alt="" loading="lazy" class="block-gallery__image" />
            </figure>`,
        ).join("\n")}
      </div>
    </div>
    <div class="block-gallery__footer">
      <button class="block-gallery__view-more link button-primary button-special-form">
        <span>${t("viewMore")}</span>
        ${ARROW_SVG}
      </button>
    </div>
  </div>
  <div class="block-gallery__lightbox" aria-hidden="true">
    <div class="block-gallery__lightbox-overlay"></div>
    <div class="block-gallery__lightbox-container">
      <header class="block-gallery__lightbox-header">
        <span class="block-gallery__lightbox-label">${t("lightboxLabel")}</span>
        <span class="block-gallery__lightbox-counter"><span class="block-gallery__lightbox-current">01</span><span class="block-gallery__lightbox-separator">/</span><span class="block-gallery__lightbox-total">12</span></span>
        <button class="block-gallery__lightbox-close" aria-label="${t("closeAria")}">${CLOSE_SVG}</button>
      </header>
      <div class="block-gallery__lightbox-main">
        <div class="block-gallery__lightbox-image-wrapper"><img decoding="async" src="" alt="" class="block-gallery__lightbox-image"></div>
        <div class="block-gallery__lightbox-thumbs"><div class="block-gallery__lightbox-thumbs-track"></div></div>
      </div>
      <nav class="block-gallery__lightbox-nav">
        <button class="block-gallery__lightbox-prev" aria-label="${t("prevAria")}">${NAV_LEFT}</button>
        <div class="block-gallery__lightbox-progress"><div class="block-gallery__lightbox-progress-bar"></div></div>
        <button class="block-gallery__lightbox-next" aria-label="${t("nextAria")}">${NAV_RIGHT}</button>
      </nav>
    </div>
  </div>
</section>`;

const BLOCK_CTA = (t: Messages) =>
  `<section id="image-cta-block_4eab93ff37c77265dc7c4e285965c598" class="block-image-cta" data-animate>
  <img decoding="async" class="media__item media__image"
    src="${media.gallery.ctaImage.src}"
    sizes="${media.gallery.ctaImage.sizes}" alt="" loading="lazy" />
  <div class="block-image-cta__overlay"></div>
  <div class="block-image-cta__content">
    <span class="block-image-cta__eyebrow eyebrow">${t("heroEyebrow")}</span>
    <h2 class="block-image-cta__title title-l">${t("ctaTitle")}</h2>
    <a href="/rooms" class="block-image-cta__button link btn-secondary">
      <span>${t("ctaButton")}</span>
      ${ARROW_SVG}
    </a>
  </div>
</section>`;

export function renderGalleryHtml(t: Messages): string {
  return [BLOCK_HERO(t), BLOCK_GALLERY(t), BLOCK_CTA(t)].join("\n\n");
}