"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  createBooking,
  fetchRoomTypes,
  type RoomType,
} from "@/lib/api/rooms";

function todayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function nightsBetween(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 0;
  const a = new Date(checkIn + "T00:00:00");
  const b = new Date(checkOut + "T00:00:00");
  const diff = (b.getTime() - a.getTime()) / 86_400_000;
  return diff > 0 ? diff : 0;
}

/**
 * Hotel booking form — UI + API integration (POST /api/hotel/bookings/create).
 * Floating labels reuse global form .field styles from contact.css.
 */
export function BookForm() {
  const t = useTranslations("book.form");
  const tCommon = useTranslations("common");
  const locale = useLocale();

  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [roomsError, setRoomsError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchRoomTypes()
      .then((types) => {
        if (!cancelled) setRoomTypes(types);
      })
      .catch(() => {
        if (!cancelled) setRoomsError(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [roomTypeId, setRoomTypeId] = useState("");
  const [adults, setAdults] = useState("2");
  const [children, setChildren] = useState("0");
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const nights = nightsBetween(checkIn, checkOut);
  const selected = roomTypes.find((r) => String(r.id) === roomTypeId);
  const pricePerNight = selected ? Number(selected.base_price) : 0;
  const subtotal = pricePerNight * nights;
  const promoApplied = !!promoCode.trim();
  const discount =
    promoApplied && subtotal > 0 ? Math.round(subtotal * 0.1) : 0;
  const total = Math.max(subtotal - discount, 0);

  function localized(
    prefix: "name" | "description" | "bed_type",
    room: RoomType,
  ): string {
    const key = `${prefix}_${locale}` as const;
    const value = room[key as keyof RoomType];
    return typeof value === "string" && value
      ? value
      : (room[`${prefix}_en` as keyof RoomType] as string);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (checkOut && checkIn && new Date(checkOut) <= new Date(checkIn)) {
      setError(t("errorCheckout"));
      return;
    }
    setSubmitting(true);
    try {
      await createBooking({
        first_name: firstName,
        last_name: "",
        email,
        phone,
        room_type: roomTypeId ? Number(roomTypeId) : null,
        check_in: checkIn,
        check_out: checkOut,
        adults: Number(adults),
        children: Number(children),
        promo_code: promoCode.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      setSuccess(true);
    } catch {
      setError(t("errorGeneric"));
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="block-book__form-panel">
        <p className="block-book__form-title">{t("successTitle")}</p>
        <p className="block-book__body paragraph-l">{t("bookingSuccess")}</p>
      </div>
    );
  }

  return (
    <div className="block-book__form-panel">
      <p className="block-book__form-title">{t("title")}</p>
      <div className="form-book form-contact">
        <form noValidate onSubmit={handleSubmit}>
          <div className="form-book__row">
            <div className="field">
              <input
                type="date"
                id="book-check-in"
                name="check_in"
                placeholder=" "
                min={todayISO()}
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                required
              />
              <label htmlFor="book-check-in">{t("checkIn")}</label>
            </div>

            <div className="field">
              <input
                type="date"
                id="book-check-out"
                name="check_out"
                placeholder=" "
                min={checkIn || todayISO()}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                required
              />
              <label htmlFor="book-check-out">{t("checkOut")}</label>
            </div>

            <div className="field">
              <select
                id="book-room-type"
                name="room_type"
                required
                value={roomTypeId}
                onChange={(e) => setRoomTypeId(e.target.value)}
              >
                <option value="" disabled>
                  {t("roomTypePlaceholder")}
                </option>
                {roomTypes.map((room) => (
                  <option key={room.id} value={room.id}>
                    {localized("name", room)}
                  </option>
                ))}
              </select>
              <label htmlFor="book-room-type">{t("roomType")}</label>
            </div>

            <div className="field">
              <select
                id="book-adults"
                name="adults"
                required
                value={adults}
                onChange={(e) => setAdults(e.target.value)}
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <label htmlFor="book-adults">{t("adults")}</label>
            </div>

            <div className="field">
              <select
                id="book-children"
                name="children"
                value={children}
                onChange={(e) => setChildren(e.target.value)}
              >
                {[0, 1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <label htmlFor="book-children">{t("children")}</label>
            </div>

            <div className="field">
              <input
                type="text"
                id="book-promo"
                name="promo_code"
                placeholder=" "
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
              />
              <label htmlFor="book-promo">{t("promoCode")}</label>
            </div>
          </div>

          <div className="field">
            <input
              type="text"
              id="book-name"
              name="name"
              placeholder=" "
              autoComplete="name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
            />
            <label htmlFor="book-name">{t("firstName")}</label>
          </div>

          <div className="field">
            <input
              type="email"
              id="book-email"
              name="email"
              placeholder=" "
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <label htmlFor="book-email">{t("email")}</label>
          </div>

          <div className="field">
            <input
              type="tel"
              id="book-phone"
              name="phone"
              placeholder=" "
              autoComplete="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
            <label htmlFor="book-phone">{t("phone")}</label>
          </div>

          <div className="field">
            <textarea
              id="book-notes"
              name="notes"
              rows={4}
              placeholder=" "
              className="description-label-peer"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <label htmlFor="book-notes" className="description-label">
              {t("notes")}
            </label>
          </div>

          {nights > 0 && selected ? (
            <div className="form-book__summary">
              <p className="form-book__summary-row">
                <span>
                  {localized("name", selected)} · {nights} {t("nights")}
                </span>
                <span>
                  {subtotal} {selected.currency}
                </span>
              </p>
              {discount > 0 ? (
                <p className="form-book__summary-row">
                  <span>{t("discount")}</span>
                  <span>
                    −{discount} {selected.currency}
                  </span>
                </p>
              ) : null}
              <p className="form-book__summary-row is-total">
                <span>{t("total")}</span>
                <span>
                  {total} {selected.currency}
                </span>
              </p>
            </div>
          ) : null}

          {roomsError ? (
            <p className="form-book__error">{t("errorGeneric")}</p>
          ) : null}
          {error ? <p className="form-book__error">{error}</p> : null}

          <div className="form-book__actions">
            <button
              type="submit"
              className="form-book__submit"
              disabled={submitting}
            >
              <span>{submitting ? tCommon("loading") : t("cta")}</span>
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <circle cx="10" cy="10" r="10" />
                <path d="M5.96159 9.12923L7.52061 9.1595L12.3944 9.17464L12.8561 9.19734L12.8636 9.1595L12.2355 8.68271L9.87427 6.32149L10.4343 5.76145L14.1048 9.43195L14.1048 9.67413L10.4267 13.3522L9.87427 12.7997L12.2506 10.4234L12.8636 9.96171L12.8561 9.90874L12.3793 9.93144L7.70224 9.94658L5.96916 9.96928L5.96159 9.12923Z" />
              </svg>
            </button>
            <p className="form-book__hint">{t("hint")}</p>
          </div>
        </form>
      </div>
    </div>
  );
}
