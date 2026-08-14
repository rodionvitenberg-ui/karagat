import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { RoomCollection } from "@/components/blocks/RoomCollection";
import { media } from "../../../../content/context";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "rooms" });
  return {
    title: t("meta.title"),
    description: t("meta.description"),
  };
}

const ArrowIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle cx="10" cy="10" r="10" fill="#F8F2E5" />
    <path d="M5.96159 9.12923L7.52061 9.1595L12.3944 9.17464L12.8561 9.19734L12.8636 9.1595L12.2355 8.68271L9.87427 6.32149L10.4343 5.76145L14.1048 9.43195L14.1048 9.67413L10.4267 13.3522L9.87427 12.7997L12.2506 10.4234L12.8636 9.96171L12.8561 9.90874L12.3793 9.93144L7.70224 9.94658L5.96916 9.96928L5.96159 9.12923Z" fill="#03090D" />
  </svg>
);

export default async function RoomsPage() {
  const t = await getTranslations("rooms");

  return (
    <>
      {/* Hero */}
      <section
        className="block-hero-simple is-height-small is-text-bottom has-background-media has-background-image"
        data-animate
      >
        <img
          decoding="async"
          src={media.rooms.hero.src}
          sizes={media.rooms.hero.sizes}
          alt=""
          className="block-hero-simple__background block-hero-simple__image"
          loading="eager"
        />

        <div className="block-hero-simple__overlay" />

        <div className="block-hero-simple__content">
          <span className="block-hero-simple__eyebrow eyebrow">
            {t("heroEyebrow")}
          </span>

          <h1 className="block-hero-simple__title title-m">
            {t("heroTitle")}
          </h1>
        </div>
      </section>

      {/* Room collection (reuses .block-menu visual structure) */}
      <RoomCollection />

      {/* CTA */}
      <section className="block-image-cta" data-animate>
        <img
          decoding="async"
          className="media__item media__image"
          src={media.rooms.cta.src}
          sizes={media.rooms.cta.sizes}
          alt=""
          loading="lazy"
        />

        <div className="block-image-cta__overlay" />

        <div className="block-image-cta__content">
          <span className="block-image-cta__eyebrow eyebrow">
            {t("ctaEyebrow")}
          </span>

          <h2 className="block-image-cta__title title-l">{t("ctaTitle")}</h2>

          <Link href="/book" className="block-image-cta__button link btn-secondary">
            <span>{t("ctaButton")}</span>

            <ArrowIcon />
          </Link>
        </div>
      </section>
    </>
  );
}