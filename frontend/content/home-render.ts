/**
 * Render function for the home page (ROADMAP 6.2).
 *
 * Keeps the Paisana block markup/classes exactly as harvested, but
 * substitutes every visible string from the next-intl dictionary.
 * PageContent still renders the final HTML string, so GSAP/Swiper
 * block inits keep working.
 *
 * Media is now driven by real Karagat property photos (/public/karagat):
 * the tall hotel building, the conference annex, the kitchen and the rooms.
 */

type HomeMessages = (key: string) => string;

import { media } from "./context";

const ARROW_SVG =
  '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="10" cy="10" r="10"/><path d="M5.96159 9.12923L7.52061 9.1595L12.3944 9.17464L12.8561 9.19734L12.8636 9.1595L12.2355 8.68271L9.87427 6.32149L10.4343 5.76145L14.1048 9.43195L14.1048 9.67413L10.4267 13.3522L9.87427 12.7997L12.2506 10.4234L12.8636 9.96171L12.8561 9.90874L12.3793 9.93144L7.70224 9.94658L5.96916 9.96928L5.96159 9.12923Z"/></svg>';

const ARROW_SVG_DARK =
  '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="10" cy="10" r="10" fill="#F8F2E5"/><path d="M5.96061 9.12923L7.51963 9.1595L12.3934 9.17464L12.8551 9.19734L12.8627 9.1595L12.2345 8.68271L9.87329 6.32149L10.4333 5.76145L14.1038 9.43195L14.1038 9.67413L10.4258 13.3522L9.87329 12.7997L12.2497 10.4234L12.8627 9.96171L12.8551 9.90874L12.3783 9.93144L7.70126 9.94658L5.96818 9.96928L5.96061 9.12923Z" fill="#03090D"/></svg>';

const ARROW_CURRENT =
  '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="10" cy="10" r="10" fill="currentColor"/><path d="M5.96159 9.12923L7.52061 9.1595L12.3944 9.17464L12.8561 9.19734L12.8636 9.1595L12.2355 8.68271L9.87427 6.32149L10.4343 5.76145L14.1048 9.43195L14.1048 9.67413L10.4267 13.3522L9.87427 12.7997L12.2506 10.4234L12.8636 9.96171L12.8561 9.90874L12.3793 9.93144L7.70224 9.94658L5.96916 9.96928L5.96159 9.12923Z" fill="var(--color-2, #03090D)"/></svg>';

const NAV_LEFT =
  '<svg width="20" height="14" viewBox="0 0 20 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M19 7H1M1 7L7 1M1 7L7 13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const NAV_RIGHT =
  '<svg width="20" height="14" viewBox="0 0 20 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 7H19M19 7L13 1M19 7L13 13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const HERO_SLIDE = (src: string, idx: number, heroAlt: string) =>
  `<figure class="block-hero__slide${idx === 0 ? " is-active" : ""}" data-hero-slide="${idx}" aria-hidden="${idx === 0 ? "false" : "true"}">
  <img decoding="async"
    src="${src}"
    sizes="100vw"
    alt="${idx === 0 ? heroAlt : ""}"
    class="block-hero__bg-media"
  />
</figure>`;

const BLOCK_HERO = (t: HomeMessages) =>
  `<section id="hero-block_5af3fa4cf2be2b0753e379d1695a0479" class="block-hero block-hero--carousel" data-animate data-hero-carousel>
  <div class="block-hero__bg">
    ${media.home.heroSlides
      .map((slide, i) => HERO_SLIDE(slide.src, i, t("heroImageAlt")))
      .join("\n    ")}
  </div>
  <div class="block-hero__nav" aria-label="${t("heroSliderAria")}">
    <button type="button" class="block-hero__nav-btn block-hero__nav-prev" aria-label="${t("heroPrevAria")}">${NAV_LEFT}</button>
    <div class="block-hero__progress" role="progressbar" aria-valuemin="0" aria-valuemax="${media.home.heroSlides.length - 1}" aria-valuenow="0" aria-label="${t("heroProgressAria")}">
      <div class="block-hero__progress-bar"></div>
    </div>
    <button type="button" class="block-hero__nav-btn block-hero__nav-next" aria-label="${t("heroNextAria")}">${NAV_RIGHT}</button>
  </div>
  <div class="block-hero__content">
    <h1 class="block-hero__title title-xl">${t("heroTitle")}</h1>
  </div>
</section>`;

const BLOCK_TEXT_IMAGE = (t: HomeMessages) =>
  `<section id="text-image-block_936ba8f40d184bc6099cb94950d82b72" class="block-text-image" data-animate>
  <figure class="block-card-content__figure">
    <img decoding="async"
      src="${media.home.section1.src}"
      sizes="100vw"
      alt=""
      loading="lazy"
      class="block-card-content__image"
    />
  </figure>
  <div class="block-text-image__top">
    <div class="block-text-image__top-content">
      <span class="block-text-image__eyebrow eyebrow">${t("section1Eyebrow")}</span>
      <h2 class="block-text-image__title title-xl">${t("section1Title")}</h2>
    </div>
  </div>
  <div class="block-text-image__bottom">
    <div class="block-text-image__bottom-content">
      <div class="block-text-image__content paragraph-l">
        <p>${t("section1Body")}</p>
      </div>
      <a href="/gallery" class="block-text-image__button link btn-secondary button-light">
        <span>${t("moreButton")}</span>
        ${ARROW_SVG}
      </a>
    </div>
  </div>
</section>`;

const BLOCK_SPLIT = (t: HomeMessages) =>
  `<section id="split-content-block_0f128fdfdc6fd89200c8dabee23336c4" class="block-split-content theme-accent has-gallery" data-animate>
  <div class="block-split-content__left">
    <div class="split-gallery" data-gallery>
      <div class="split-gallery__track">
        <figure class="split-gallery__slide is-active">
          <img decoding="async"
            src="${media.home.splitGallery.src}"
            sizes="${media.home.splitGallery.sizes}"
            alt="${t("section1ImageAlt")}"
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
          <span class="block-split-content__eyebrow eyebrow">${t("section2Eyebrow")}</span>
          <h2 class="block-split-content__title title-m">${t("section2Title")}</h2>
        </div>
      </div>
      <div class="block-split-content__bottom">
        <div class="block-split-content__bottom-content">
          <div class="block-split-content__bottom-col block-split-content__bottom-col--second">
            <div class="block-split-content__content paragraph-l">
              <p>${t("section2Body")}</p>
            </div>
            <a href="/rooms" class="block-split-content__button link btn-secondary button-light">
              <span>${t("section2Button")}</span>
              ${ARROW_SVG_DARK}
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>`;

const BLOCK_FULL_IMAGE =
  `<section id="full-image-block_0b3b04b803701c926cd458ba9f654546" class="block-full-image" data-animate>
  <figure class="block-full-image__figure">
    <img decoding="async"
      src="${media.home.fullImage.src}"
      sizes="${media.home.fullImage.sizes}"
      alt=""
      loading="lazy"
      class="block-full-image__image"
    />
  </figure>
</section>`;

const BLOCK_CONTENT_INTRO = (t: HomeMessages) =>
  `<section id="content-intro-block_b0d243145757fbd552833f6897821bc2" class="block-content-intro" data-animate>
  <div class="block-content-intro__left">
    <span class="block-content-intro__eyebrow eyebrow">${t("section3Eyebrow")}</span>
  </div>
  <div class="block-content-intro__right">
    <h2 class="block-content-intro__right-title title-m">${t("section3Title")}</h2>
    <div class="block-content-intro__right-description paragraph-l">
      <p>${t("section3Body")}</p>
    </div>
    <a href="/gallery" class="block-content-intro__button link btn-secondary button-dark">
      <span>${t("section3Button")}</span>
      ${ARROW_SVG}
    </a>
  </div>
</section>`;

const SLIDE = (titleKey: string, bodyKey: string, href: string, btnKey: string, imgIdx: number, t: HomeMessages) =>
  `<div class="swiper-slide block-slider__slide">
  <div class="block-slider__card">
    <figure class="block-slider__figure">
      <img decoding="async"
        src="${media.home.slider[imgIdx].src}"
        sizes="${media.home.slider[imgIdx].sizes}"
        alt=""
        loading="lazy"
        class="block-slider__image"
      />
    </figure>
    <div class="block-slider__content">
      <h3 class="block-slider__title title-xs">${t(titleKey)}</h3>
      <div class="block-slider__bottom">
        <p class="block-slider__description paragraph-l">${t(bodyKey)}</p>
        <a href="${href}" class="block-slider__link link btn-secondary button-light" rel="">
          <span>${t(btnKey)}</span>
          ${ARROW_CURRENT}
        </a>
      </div>
    </div>
  </div>
</div>`;

const BLOCK_SLIDER = (t: HomeMessages) =>
  `<section id="slider-block_23330fe936c4049d13f3a1e0e810dd03" class="block-slider block-slider--full" data-animate>
  <div class="block-slider-title"><div></div></div>
  <div class="block-slider__container">
    <div class="swiper block-slider__swiper">
      <div class="swiper-wrapper">
        ${SLIDE("slide1Title", "slide1Body", "/rooms", "moreButton", 0, t)}
        ${SLIDE("slide2Title", "slide2Body", "/gallery", "viewButton", 1, t)}
        ${SLIDE("slide3Title", "slide3Body", "/gallery", "viewButton", 2, t)}
        ${SLIDE("slide4Title", "slide4Body", "/gallery", "viewButton", 3, t)}
      </div>
    </div>
    <div class="block-slider__navigation">
      <button class="block-slider__nav-btn block-slider__nav-prev" aria-label="${t("sliderPrevAria")}">${NAV_LEFT}</button>
      <div class="block-slider__progress"><div class="block-slider__progress-bar"></div></div>
      <button class="block-slider__nav-btn block-slider__nav-next" aria-label="${t("sliderNextAria")}">${NAV_RIGHT}</button>
    </div>
  </div>
</section>`;

const BLOCK_MEDIA_INTRO = (t: HomeMessages) =>
  `<section id="media-intro-block_c0c545923c8eb317f368b85a60cc60c5" class="block-media-intro" data-animate>
  <div class="block-media-intro__left">
    <span class="block-media-intro__eyebrow eyebrow">${t("section4Eyebrow")}</span>
  </div>
  <div class="block-media-intro__center">
    <img decoding="async"
      src="${media.home.mediaIntro.src}"
      sizes="${media.home.mediaIntro.sizes}"
      alt=""
      class="block-media-intro__media block-media-intro__image"
      loading="lazy"
    >
  </div>
  <div class="block-media-intro__right">
    <h2 class="block-media-intro__title title-m">${t("section4Title")}</h2>
    <div class="block-media-intro__bottom">
      <div class="block-media-intro__description paragraph-l">
        <p>${t("section4Body")}</p>
      </div>
      <a href="/about" class="block-media-intro__button link btn-secondary button-dark">
        <span>${t("section4Button")}</span>
        ${ARROW_SVG_DARK}
      </a>
    </div>
  </div>
</section>`;

const BLOCK_CARD_CONTENT = (t: HomeMessages) =>
  `<section id="card-content-block_283e5b29341e24fc751fe0b8451f23be" class="block-card-content" data-animate>
  <div class="block-card-content">
    <img decoding="async"
      src="${media.home.cardImage.src}"
      sizes="100vw"
      alt=""
      loading="lazy"
      class="block-card-content__video"
    />
    <div class="block-card-content-box">
      <div class="block-card-content__title-content">
        <span class="block-card-content__eyebrow eyebrow">${t("section5Eyebrow")}</span>
        <h2 class="block-card-content__title title-sm">${t("section5Title")}</h2>
      </div>
      <div class="block-card-content__description-content">
        <div class="block-card-content__description eyebrow">
          <p>${t("contactCheckInOut")}<br />${t("contactPhone")}</p>
          <p>${t("contactAddress")}</p>
        </div>
      </div>
    </div>
  </div>
</section>`;

export function renderHomeHtml(t: HomeMessages): string {
  return [
    BLOCK_HERO(t),
    BLOCK_TEXT_IMAGE(t),
    BLOCK_SPLIT(t),
    BLOCK_FULL_IMAGE,
    BLOCK_CONTENT_INTRO(t),
    BLOCK_SLIDER(t),
    BLOCK_MEDIA_INTRO(t),
    BLOCK_CARD_CONTENT(t),
  ].join("\n\n");
}