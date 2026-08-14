import { getTranslations } from "next-intl/server";
import { roomsPlaceholder, type RoomPlaceholder } from "../../../content/rooms";
import { site } from "../../../content/site";

/** Rooms collection — reuses .block-menu visual structure (menu.css). */
export async function RoomCollection({
  rooms = roomsPlaceholder,
}: {
  rooms?: RoomPlaceholder[];
}) {
  const t = await getTranslations("rooms");

  return (
    <section id="rooms-collection-block" className="block-menu" data-animate>
      <div className="block-menu__container">
        <header className="block-menu__header">
          <p className="block-menu__intro title-xs">{t("intro")}</p>
        </header>

        <div className="block-menu__content">
          {rooms.map((room) => (
            <div key={room.slug} className="block-menu__category">
              <div className="block-menu__category-header">
                <div>
                  <h2 className="block-menu__category-title">{room.name}</h2>
                  {room.discountBadge && (
                    <span className="block-menu__hours eyebrow">
                      {room.discountBadge}
                    </span>
                  )}
                </div>
                <div>
                  <span className="block-menu__hours eyebrow">
                    {room.pricePerNight} {room.currency} / {t("perNight")}
                  </span>
                </div>
              </div>

              <div className="block-menu__room-figure">
                <img
                  decoding="async"
                  src={room.image}
                  sizes="100vw"
                  alt={room.alt}
                  loading="lazy"
                  className="block-menu__room-image"
                />
              </div>

              <div className="block-menu__grid">
                <div className="block-menu__column">
                  <div className="block-menu__section">
                    <h3 className="block-menu__section-title eyebrow">
                      {t("detailsTitle")}
                    </h3>
                    <ul className="block-menu__items">
                      <li className="block-menu__item">
                        <div className="block-menu__item-info">
                          <span className="block-menu__item-name">
                            {t("guestsLabel")}
                          </span>
                          <span className="block-menu__item-description">
                            <p>{t("guestsValue")}</p>
                          </span>
                        </div>
                        <span className="block-menu__item-price">
                          {room.capacity.adults} + {room.capacity.children}
                        </span>
                      </li>
                      <li className="block-menu__item">
                        <div className="block-menu__item-info">
                          <span className="block-menu__item-name">
                            {t("sizeLabel")}
                          </span>
                        </div>
                        <span className="block-menu__item-price">
                          {room.sizeM2} м²
                        </span>
                      </li>
                      <li className="block-menu__item">
                        <div className="block-menu__item-info">
                          <span className="block-menu__item-name">
                            {t("bedsLabel")}
                          </span>
                        </div>
                        <span className="block-menu__item-price">
                          {room.beds}
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="block-menu__column">
                  <div className="block-menu__section">
                    <h3 className="block-menu__section-title eyebrow">
                      {t("amenitiesTitle")}
                    </h3>
                    <ul className="block-menu__items">
                      {room.amenities.map((amenity) => (
                        <li key={amenity} className="block-menu__item">
                          <div className="block-menu__item-info">
                            <span className="block-menu__item-name">
                              {amenity}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <footer className="block-menu__footer">
          <p className="block-menu__footer-text">
            {t("footerNote", {
              checkIn: site.checkIn,
              checkOut: site.checkOut,
            })}
          </p>
        </footer>
      </div>
    </section>
  );
}