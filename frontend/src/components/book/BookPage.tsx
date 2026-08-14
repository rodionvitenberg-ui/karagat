import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { media } from "../../../content/context";
const bookMedia = media.book;
import { BookForm } from "./BookForm";

/**
 * Full Book page composition — hero + split intro/form + foot strip.
 * Server-friendly shell; form is a client island.
 */
export async function BookPageView() {
  const t = await getTranslations("book");

  return (
    <>
      <section
        className="block-hero-simple is-height-small is-text-bottom has-background-media has-background-image"
        data-animate
      >
        <img
          src={bookMedia.hero.src}
          sizes="100vw"
          alt=""
          className="block-hero-simple__background block-hero-simple__image"
          loading="eager"
        />
        <div className="block-hero-simple__overlay" />
        <div className="block-hero-simple__content">
          <span className="block-hero-simple__eyebrow eyebrow">
            {t("hero.eyebrow")}
          </span>
          <h1 className="block-hero-simple__title title-m">
            {t("hero.title")}
          </h1>
        </div>
      </section>

      <section className="block-book" data-animate>
        <div className="block-book__inner">
          <div className="block-book__intro">
            <span className="block-book__eyebrow eyebrow">
              {t("intro.eyebrow")}
            </span>
            <h2 className="block-book__title title-sm">{t("intro.title")}</h2>
            <p className="block-book__body paragraph-l">{t("intro.body")}</p>

            <div className="block-book__meta">
              <div className="block-book__meta-row">
                <p className="block-book__meta-label eyebrow-mini">
                  {t("details.checkInLabel")}
                </p>
                <p className="block-book__meta-value">
                  {t("details.checkIn")}
                  <br />
                  {t("details.freeCancel")}
                </p>
              </div>
              <div className="block-book__meta-row">
                <p className="block-book__meta-label eyebrow-mini">
                  {t("details.checkOutLabel")}
                </p>
                <p className="block-book__meta-value">
                  {t("details.checkOut")}
                  <br />
                  {t("details.breakfast")}
                </p>
              </div>
              <div className="block-book__meta-row">
                <p className="block-book__meta-label eyebrow-mini">
                  {t("details.phoneLabel")}
                </p>
                <p className="block-book__meta-value">
                  <a href="tel:+996000000000">{t("details.phone")}</a>
                </p>
              </div>
              <div className="block-book__meta-row">
                <p className="block-book__meta-label eyebrow-mini">
                  {t("details.addressLabel")}
                </p>
                <p className="block-book__meta-value">
                  <Link href="/location">{t("details.address")}</Link>
                </p>
              </div>
            </div>

            <figure className="block-book__figure">
              <img
                src={bookMedia.figure.src}
                sizes="(max-width: 1024px) 0px, 234px"
                alt=""
                loading="lazy"
              />
            </figure>
          </div>

          <BookForm />
        </div>
      </section>

      <section className="block-book-foot">
        <div className="block-book-foot__inner">
          <p className="block-book-foot__text">{t("foot.text")}</p>
          <Link href="/location" className="block-book-foot__link">
            {t("foot.link")}
          </Link>
        </div>
      </section>
    </>
  );
}