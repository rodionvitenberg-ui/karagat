/**
 * Render function for the About page (ROADMAP 6.2).
 *
 * Keeps the Paisana block markup/classes exactly as harvested, but
 * substitutes every visible string from the next-intl dictionary.
 *
 * The hotel story now covers the tall Karagat building, the conference
 * annex next door, and the kitchen where our breakfasts are made.
 */

type Messages = (key: string) => string;

import { media } from "./context";

const ARROW_SVG =
  '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="10" cy="10" r="10" fill="#03090D"/><path d="M5.96159 9.12923L7.52061 9.1595L12.3944 9.17464L12.8561 9.19734L12.8636 9.1595L12.2355 8.68271L9.87427 6.32149L10.4343 5.76145L14.1048 9.43195L14.1048 9.67413L10.4267 13.3522L9.87427 12.7997L12.2506 10.4234L12.8636 9.96171L12.8561 9.90874L12.3793 9.93144L7.70224 9.94658L5.96916 9.96928L5.96159 9.12923Z" fill="#F8F2E5"/></svg>';

const BLOCK_HERO = (t: Messages) =>
  `<section id="hero-simple-block_80812f18211462e9be1c3bfc8119c719" class="block-hero-simple is-height-small is-text-center" data-animate>
  <div class="block-hero-simple__content">
    <span class="block-hero-simple__eyebrow eyebrow">${t("heroEyebrow")}</span>
    <h1 class="block-hero-simple__title title-m">${t("heroTitle")}</h1>
  </div>
</section>`;

const BLOCK_FULL_IMAGE_TOP = () =>
  `<section id="full-image-block_e026f429ee4837bae4dd59bc1bae17ae" class="block-full-image" data-animate>
  <figure class="block-full-image__figure">
    <img decoding="async"
      src="${media.about.heroImage.src}"
      sizes="${media.about.heroImage.sizes}"
      alt=""
      loading="lazy"
      class="block-full-image__image"
    />
  </figure>
</section>`;

const BLOCK_EDITORIAL = (t: Messages) =>
  `<section id="editorial-section-block_7a52415eaac0a08eb2e0de4287b8e074" class="block-editorial-section" data-animate>
  <div class="block-editorial-section__title-section">
    <h2 class="block-editorial-section__title title-medium">${t("section1Title")}</h2>
    <div class="block-editorial-section__description-section">
      <div class="block-editorial-section__description-text">
        <div class="block-editorial-section__description paragraph-l">
          <p>${t("section1Text1")}</p>
        </div>
        <div class="block-editorial-section__description paragraph-l">
          <p>${t("section1Text2")}</p>
        </div>
      </div>
    </div>
  </div>
  <div class="block-editorial-medias">
    <figure class="block-editorial-section__figure block-editorial-section__figure--right">
      <img decoding="async"
        src="${media.about.editorialRight.src}"
        sizes="${media.about.editorialRight.sizes}"
        alt=""
        loading="lazy"
        class="block-editorial-section__video block-editorial-section__video--right"
      />
    </figure>
    <div class="video-area">
      <figure class="block-editorial-section__figure block-editorial-section__figure--left">
        <img decoding="async"
          src="${media.about.editorialLeft.src}"
          sizes="${media.about.editorialLeft.sizes}"
          alt=""
          loading="lazy"
          class="block-editorial-section__image"
        />
      </figure>
    </div>
  </div>
</section>`;

const BLOCK_EDITORIAL_CONFERENCE = (t: Messages) =>
  `<section id="editorial-section-block_8b1d4a11e4b4a9c2f6d0a1e2b3c4d5e6" class="block-editorial-section" data-animate>
  <div class="block-editorial-section__title-section">
    <h2 class="block-editorial-section__title title-medium">${t("conferenceTitle")}</h2>
    <div class="block-editorial-section__description-section">
      <div class="block-editorial-section__description-text">
        <div class="block-editorial-section__description paragraph-l">
          <p>${t("conferenceText1")}</p>
        </div>
        <div class="block-editorial-section__description paragraph-l">
          <p>${t("conferenceText2")}</p>
        </div>
      </div>
    </div>
  </div>
  <div class="block-editorial-medias">
    <figure class="block-editorial-section__figure block-editorial-section__figure--right">
      <img decoding="async"
        src="${media.about.conferenceImage.src}"
        sizes="${media.about.conferenceImage.sizes}"
        alt=""
        loading="lazy"
        class="block-editorial-section__video block-editorial-section__video--right"
      />
    </figure>
    <div class="video-area">
      <figure class="block-editorial-section__figure block-editorial-section__figure--left">
        <img decoding="async"
          src="${media.about.fullImageBottom.src}"
          sizes="${media.about.fullImageBottom.sizes}"
          alt=""
          loading="lazy"
          class="block-editorial-section__image"
        />
      </figure>
    </div>
  </div>
</section>`;

const BLOCK_EDITORIAL_KITCHEN = (t: Messages) =>
  `<section id="editorial-section-block_9c2e5f6a7b8c9d0e1f2a3b4c5d6e7f80" class="block-editorial-section" data-animate>
  <div class="block-editorial-section__title-section">
    <h2 class="block-editorial-section__title title-medium">${t("kitchenTitle")}</h2>
    <div class="block-editorial-section__description-section">
      <div class="block-editorial-section__description-text">
        <div class="block-editorial-section__description paragraph-l">
          <p>${t("kitchenText1")}</p>
        </div>
        <div class="block-editorial-section__description paragraph-l">
          <p>${t("kitchenText2")}</p>
        </div>
      </div>
    </div>
  </div>
  <div class="block-editorial-medias">
    <figure class="block-editorial-section__figure block-editorial-section__figure--right">
      <img decoding="async"
        src="${media.about.kitchenImage.src}"
        sizes="${media.about.kitchenImage.sizes}"
        alt=""
        loading="lazy"
        class="block-editorial-section__video block-editorial-section__video--right"
      />
    </figure>
    <div class="video-area">
      <figure class="block-editorial-section__figure block-editorial-section__figure--left">
        <img decoding="async"
          src="${media.home.kitchen.src}"
          sizes="${media.home.kitchen.sizes}"
          alt=""
          loading="lazy"
          class="block-editorial-section__image"
        />
      </figure>
    </div>
  </div>
</section>`;

const BLOCK_CONTENT_INTRO = (t: Messages) =>
  `<section id="content-intro-block_2200803e57362a6d69b6e4d5c18bdb11" class="block-content-intro" data-animate>
  <div class="block-content-intro__left"></div>
  <div class="block-content-intro__right">
    <h2 class="block-content-intro__right-title title-m">${t("section2Title")}</h2>
    <div class="block-content-intro__right-name-position">
      <div class="block-content-intro__right-name name-l">${t("section2Name")}</div>
      <div class="block-content-intro__right-position position-l">${t("section2Position")}</div>
    </div>
    <div class="block-content-intro__right-description paragraph-l">
      <p>${t("section2Text")}</p>
    </div>
  </div>
</section>`;

const BLOCK_CONTACT = (t: Messages) =>
  `<section id="contact-block_10188ced861cede587673af7acd6d503" class="block-contact" data-animate style="background:#fff;">
  <div class="block-contact__inner">
    <div class="block-contact__title">
      <div>
        <h2 class="block-contact__title title-sm">${t("contactTitle")}</h2>
      </div>
      <figure class="block-contact__figure">
        <img decoding="async"
          src="${media.about.contactFigure.src}"
          sizes="${media.about.contactFigure.sizes}"
          alt=""
          loading="lazy"
          class="block-contact__image"
        />
      </figure>
    </div>
    <div class="form-contact"></div>
  </div>
</section>`;

export function renderAboutHtml(t: Messages): string {
  return [
    BLOCK_HERO(t),
    BLOCK_FULL_IMAGE_TOP(),
    BLOCK_EDITORIAL(t),
    BLOCK_EDITORIAL_CONFERENCE(t),
    BLOCK_EDITORIAL_KITCHEN(t),
    BLOCK_CONTENT_INTRO(t),
    BLOCK_CONTACT(t),
  ].join("\n\n");
}