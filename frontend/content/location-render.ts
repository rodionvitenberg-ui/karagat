/**
 * Render function for the Location page (ROADMAP 6.2).
 *
 * Keeps the Paisana block markup/classes exactly as harvested, but
 * substitutes every visible string from the next-intl dictionary.
 */

type Messages = (key: string) => string;

import { media } from "./context";

const MAPS_URL = "https://maps.app.goo.gl/placeholder-karakol";

const ARROW_SVG =
  '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="10" cy="10" r="10"/><path d="M5.96061 9.12923L7.51963 9.1595L12.3934 9.17464L12.8551 9.19734L12.8627 9.1595L12.2345 8.68271L9.87329 6.32149L10.4333 5.76145L14.1038 9.43195L14.1038 9.67413L10.4258 13.3522L9.87329 12.7997L12.2497 10.4234L12.8627 9.96171L12.8551 9.90874L12.3783 9.93144L7.70126 9.94658L5.96818 9.96928L5.96061 9.12923Z"/></svg>';

const BLOCK_HERO = (t: Messages) =>
  `<section id="split-content-block_38bcc1936fa9b6e364520e2809140d70" class="block-split-content split-content-hero theme-green has-gallery" data-animate>
  <div class="block-split-content__left">
    <div class="split-gallery" data-gallery>
      <div class="split-gallery__track">
        <figure class="split-gallery__slide is-active">
          <img decoding="async"
            src="${media.location.heroImage.src}"
            sizes="${media.location.heroImage.sizes}"
            alt=""
            loading="eager"
            class="split-gallery__image"
          />
        </figure>
      </div>
    </div>
  </div>
  <div class="block-split-content__right" data-content-panels>
    <div class="split-content-panel is-active" data-panel="0">
      <div class="block-split-content__top">
        <div class="block-split-content__top-content">
          <span class="block-split-content__eyebrow eyebrow">${t("heroEyebrow")}</span>
          <h2 class="block-split-content__title title-m">${t("heroTitle")}</h2>
        </div>
      </div>
      <div class="block-split-content__bottom">
        <div class="block-split-content__bottom-content has-second">
          <div class="block-split-content__bottom-col block-split-content__bottom-col--first">
            <div class="block-split-content__content paragraph-l">
              <p>${t("hoursBlock")}</p>
            </div>
          </div>
          <div class="block-split-content__bottom-col block-split-content__bottom-col--second">
            <div class="block-split-content__second-content paragraph-l">
              <p>${t("addressBlock")}</p>
            </div>
            <a href="${MAPS_URL}" class="block-split-content__button link btn-secondary button-light" target="_blank" rel="noopener noreferrer">
              <span>${t("mapsButton")}</span>
              ${ARROW_SVG}
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>`;

const MAPS_EMBED_URL =
  "https://maps.google.com/maps?q=Karagat%20Hotel%2C%20Karakol%2C%20Kyrgyzstan&t=&z=15&ie=UTF8&iwloc=&output=embed";

const BLOCK_MAP = (t: Messages) =>
  `<section id="map-block_2bf82384eb9142c9d78ec39393c1528d" class="block-map" data-animate>
  <div class="block-map__container">
    <div class="block-map-title">
      <h2 class="block-map__title title-medium">${t("mapTitle")}</h2>
    </div>
    <div class="block-map__wrapper">
      <iframe
        class="block-map__iframe"
        src="${MAPS_EMBED_URL}"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        title="${t("mapAria")}"
      ></iframe>
      <a class="block-map__link" href="${MAPS_URL}" target="_blank" rel="noopener noreferrer" aria-label="${t("mapAria")}">
        <span>${t("mapsButton")}</span>
      </a>
    </div>
  </div>
</section>`;

const BLOCK_CONTACT = (t: Messages) =>
  `<section id="contact-block_8ce7d3490c612286498129e05124823c" class="block-contact" data-animate style="background:#fff;">
  <div class="block-contact__inner">
    <div class="block-contact__title">
      <div>
        <h2 class="block-contact__title title-sm">${t("contactTitle")}</h2>
      </div>
      <figure class="block-contact__figure">
        <img decoding="async"
          src="${media.location.contactFigure.src}"
          sizes="${media.location.contactFigure.sizes}"
          alt=""
          loading="lazy"
          class="block-contact__image"
        />
      </figure>
    </div>
    <div class="form-contact"></div>
  </div>
</section>`;

const BLOCK_CTA = (t: Messages) =>
  `<section id="image-cta-block_b75f17428aa74c059a9b4e6104dd3bca" class="block-image-cta" data-animate>
  <img decoding="async" class="media__item media__image"
    src="${media.location.ctaImage.src}"
    sizes="${media.location.ctaImage.sizes}" alt="" loading="lazy" />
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

export function renderLocationHtml(t: Messages): string {
  return [BLOCK_HERO(t), BLOCK_MAP(t), BLOCK_CONTACT(t), BLOCK_CTA(t)].join("\n\n");
}