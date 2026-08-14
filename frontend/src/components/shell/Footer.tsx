"use client";

import { useTranslations } from "next-intl";
import { media } from "../../../content/context";
import { site } from "../../../content/site";
import { Link } from "@/i18n/navigation";

const ArrowIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle cx="10" cy="10" r="10" fill="#F8F2E5" />
    <path
      d="M5.96159 9.12923L7.52061 9.1595L12.3944 9.17464L12.8561 9.19734L12.8636 9.1595L12.2355 8.68271L9.87427 6.32149L10.4343 5.76145L14.1048 9.43195L14.1048 9.67413L10.4267 13.3522L9.87427 12.7997L12.2506 10.4234L12.8636 9.96171L12.8561 9.90874L12.3793 9.93144L7.70224 9.94658L5.96916 9.96928L5.96159 9.12923Z"
      fill="#03090D"
    />
  </svg>
);

const ExternalMini = () => (
  <svg
    width="7"
    height="7"
    viewBox="0 0 7 7"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M0 5.89225L1.19438 4.74338L4.8685 1.092L5.2325 0.762125L5.20975 0.728L4.37938 0.84175H0.830375V0H6.34725L6.52925 0.182V5.71025H5.69888V2.1385L5.81263 1.33088L5.76713 1.29675L5.42588 1.67213L1.92238 5.19838L0.637 6.51788L0 5.89225Z"
      fill="currentColor"
    />
  </svg>
);

/**
 * Footer with original markup/classes. Newsletter uses local mock form.
 */
export function Footer() {
  const tSite = useTranslations("site");
  const tFooter = useTranslations("footer");

  const footerNav = [
    { href: "/rooms", label: tSite("nav.rooms") },
    { href: "/gallery", label: tSite("nav.gallery") },
    { href: "/location", label: tSite("nav.location") },
    { href: "/about", label: tSite("nav.about") },
  ] as const;

  return (
    <footer id="footer" className="block-footer" data-animate>
      <div className="footer">
        <div className="block-footer__content">
          <figure className="block-footer__figure">
            <img
              src={media.brand.footerImage.src}
              srcSet={media.brand.footerImage.srcSet}
              sizes={media.brand.footerImage.sizes}
              alt=""
              loading="lazy"
              className="block-footer__image"
            />
          </figure>

          <div className="block-footer__content-description">
            <div className="block-footer__description paragraph-l">
              <p>{tFooter("description")}</p>
            </div>

            <a
              href="/book"
              className="block-footer__button special-rotate link btn-secondary button-dark"
            >
              <span>{tFooter("book")}</span>
              <ArrowIcon />
            </a>
          </div>
        </div>

        <div className="block-footer__menu-form">
          <div className="block-footer__menu">
            <div className="block-footer__eyebrow eyebrow">
              {tFooter("navTitle")}
            </div>
            <nav className="block-footer__menu-content">
              <ul>
                {footerNav.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="link">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <ul>
                <li>
                  <a
                    href={site.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link"
                  >
                    Instagram <ExternalMini />
                  </a>
                </li>
              </ul>
            </nav>
          </div>

          <div className="block-footer__form">
            <div className="block-footer__eyebrow eyebrow">
              {tFooter("newsletter")}
            </div>
            <form
              className="form-footer"
              onSubmit={(e) => {
                e.preventDefault();
                const btn = e.currentTarget.querySelector("button");
                if (btn) btn.classList.add("is-subscribed");
                window.setTimeout(() => {
                  btn?.classList.remove("is-subscribed");
                }, 2000);
              }}
            >
              <div className="field">
                <input
                  type="email"
                  name="email"
                  id="footer-email-input"
                  placeholder={tFooter("emailPlaceholder")}
                  required
                />
                <label htmlFor="footer-email-input">
                  {tFooter("emailPlaceholder")}
                </label>
              </div>
              <div className="field">
                <input
                  type="text"
                  name="name"
                  id="footer-name-input"
                  placeholder={tFooter("newsletterName")}
                  required
                />
                <label htmlFor="footer-name-input">
                  {tFooter("newsletterName")}
                </label>
              </div>
              <div className="form__button">
                <button
                  type="submit"
                  className="link btn-secondary button-dark"
                >
                  {tFooter("newsletterSubscribe")}
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <circle cx="10" cy="10" r="10" />
                    <path d="M5.96159 9.12923L7.52061 9.1595L12.3944 9.17464L12.8561 9.19734L12.8636 9.1595L12.2355 8.68271L9.87427 6.32149L10.4343 5.76145L14.1048 9.43195L14.1048 9.67413L10.4267 13.3522L9.87427 12.7997L12.2506 10.4234L12.8636 9.96171L12.8561 9.90874L12.3793 9.93144L7.70224 9.94658L5.96916 9.96928L5.96159 9.12923Z" />
                  </svg>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="copyright">
        <figure className="block-footer__logotype">
          <img
            src={media.brand.footerLogo}
            alt="Karagat Hotel"
            loading="lazy"
            className="block-footer__logotype-image"
          />
        </figure>
        <div className="copyright-content">
          <div>
            <div className="link-mini">{tFooter("copyright")}</div>
          </div>
          <div className="terms">
            <a
              href={site.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-mini"
            >
              {tFooter("location")}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}