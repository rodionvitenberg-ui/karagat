/**
 * TypeScript interfaces for the hotel API (rooms app).
 *
 * Kept in sync with `backend/rooms/serializers.py` — per CLAUDE.md,
 * any serializer change must be reflected here immediately.
 *
 * All fetches go through the same-origin `/api` path (rewritten to Django
 * in `next.config.ts`). This makes session cookies + CSRF work without CORS.
 */

/** A physical room (inventory) nested inside a RoomType. */
export interface Room {
  id: number;
  number: string;
  floor: number | null;
  is_active: boolean;
}

/** Room categories returned by GET /api/hotel/rooms/ (RoomTypeSerializer). */
export interface RoomType {
  id: number;
  slug: string;
  name_en: string;
  name_ru: string;
  name_ky: string;
  description_en: string;
  description_ru: string;
  description_ky: string;
  size_m2: number | null;
  max_guests: number;
  bed_type_en: string;
  bed_type_ru: string;
  bed_type_ky: string;
  base_price: string; // Decimal serialized as string
  currency: string;
  images: string[];
  amenities_en: string[];
  amenities_ru: string[];
  amenities_ky: string[];
  sort_order: number;
  rooms: Room[];
}

/** Active discounts exposed publicly (DiscountSerializer, GET /api/hotel/discounts/). */
export interface Discount {
  id: number;
  code: string | null;
  title_en: string;
  title_ru: string;
  title_ky: string;
  percent: string;
  valid_from: string | null;
  valid_to: string | null;
  min_nights: number;
  is_active: boolean;
}

/** Booking status values used by the hotel Booking model. */
export type BookingStatus = "pending" | "confirmed" | "cancelled";

/** Payload sent to POST /api/hotel/bookings/create. */
export interface BookingCreatePayload {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  room_type: number | null;
  check_in: string; // YYYY-MM-DD
  check_out: string; // YYYY-MM-DD
  adults: number;
  children: number;
  promo_code?: string;
  notes?: string;
}

/** Response from POST /api/hotel/bookings/create. */
export interface BookingCreateResponse {
  id: number;
  status: BookingStatus;
  total_price: string;
  nights: number;
}

/** Full booking record (BookingSerializer — admin/read). */
export interface Booking {
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  phone: string;
  room_type: number | null;
  room_type_name: string;
  check_in: string;
  check_out: string;
  adults: number;
  children: number;
  discount: number | null;
  notes: string;
  status: BookingStatus;
  nights: number;
  subtotal: string;
  discount_percent: string;
  discount_amount: string;
  total_price: string;
  created_at: string;
  updated_at: string;
}

const HOTEL_API = "/api/hotel";

/** Read the Django CSRF token from the csrftoken cookie (client-only). */
function getCsrfToken(): string | undefined {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : undefined;
}

/** Fetch the CSRF token (sets the cookie) once before an unsafe request. */
async function ensureCsrfToken(): Promise<string | undefined> {
  const existing = getCsrfToken();
  if (existing) return existing;
  try {
    const res = await fetch(`${HOTEL_API}/csrf-token`, { credentials: "include" });
    if (!res.ok) return undefined;
    const data = (await res.json()) as { csrfToken?: string };
    return data.csrfToken ?? getCsrfToken();
  } catch {
    return undefined;
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = `Request failed with status ${res.status}`;
    try {
      const body = await res.json();
      if (body && typeof body === "object") {
        detail = JSON.stringify(body);
      }
    } catch {
      /* keep default detail */
    }
    throw new Error(detail);
  }
  return (await res.json()) as T;
}

/** GET /api/hotel/rooms — active room types (public, client-side). */
export async function fetchRoomTypes(): Promise<RoomType[]> {
  const res = await fetch(`${HOTEL_API}/rooms`, { credentials: "include" });
  return handleResponse<RoomType[]>(res);
}

/** GET /api/hotel/rooms/{id} — single room type (public). */
export async function fetchRoomType(id: number): Promise<RoomType> {
  const res = await fetch(`${HOTEL_API}/rooms/${id}`, { credentials: "include" });
  return handleResponse<RoomType>(res);
}

/** GET /api/hotel/discounts — active discounts without promo codes (public). */
export async function fetchDiscounts(): Promise<Discount[]> {
  const res = await fetch(`${HOTEL_API}/discounts`, { credentials: "include" });
  return handleResponse<Discount[]>(res);
}

/** POST /api/hotel/bookings/create — create a hotel booking (public). */
export async function createBooking(
  payload: BookingCreatePayload,
): Promise<BookingCreateResponse> {
  const csrfToken = await ensureCsrfToken();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (csrfToken) headers["X-CSRFToken"] = csrfToken;

  const res = await fetch(`${HOTEL_API}/bookings/create`, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
    credentials: "include",
  });
  return handleResponse<BookingCreateResponse>(res);
}

export {};