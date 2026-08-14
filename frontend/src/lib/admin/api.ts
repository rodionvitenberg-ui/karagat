/**
 * Admin API client — thin, typed wrapper over the Django admin API.
 *
 * All admin requests go through here so that:
 * - credentials (session cookie) are always included,
 * - a 401 redirects to /login once,
 * - errors are normalised to a single shape.
 */

const API_BASE = "/api";

export class ApiError extends Error {
  status: number;
  details: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  /** JSON body (null for GET/DELETE) */
  body?: unknown;
  /** multipart form (overrides body) */
  formData?: FormData;
  /** rethrow 401 or redirect to /login */
  redirectOnUnauthorized?: boolean;
  /** redirect to /login on 403 (stale/expired session) */
  redirectOnForbidden?: boolean;
};

/** Read the Django CSRF token from the csrftoken cookie. */
function getCsrfToken(): string | undefined {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : undefined;
}

/** Redirect to /login once (used for 401/403 — stale sessions). */
function redirectToLogin(): void {
  if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
    window.location.href = "/login";
  }
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const {
    method = "GET",
    body,
    formData,
    redirectOnUnauthorized = true,
    redirectOnForbidden = true,
  } = options;

  const headers: Record<string, string> = {};

  // Django's SessionAuthentication requires the CSRF token for unsafe methods.
  // The token is set as a cookie by ensure_csrf_cookie on /admin/login.
  if (method === "POST" || method === "PATCH" || method === "PUT" || method === "DELETE") {
    const token = getCsrfToken();
    if (token) headers["X-CSRFToken"] = token;
  }

  let payload: BodyInit | undefined;

  if (formData) {
    payload = formData;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: payload,
    credentials: "include",
  });

  if (res.status === 401 && redirectOnUnauthorized) {
    redirectToLogin();
    throw new ApiError(401, "Не авторизован");
  }

  // CSRF failure or stale session cookie → treat as need-to-reauthenticate.
  if (res.status === 403 && redirectOnForbidden) {
    redirectToLogin();
    throw new ApiError(403, "Сессия истекла. Войдите заново.");
  }

  let data: unknown = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    const detail =
      data && typeof data === "object" && "detail" in (data as Record<string, unknown>)
        ? String((data as Record<string, unknown>).detail)
        : `Ошибка ${res.status}`;
    throw new ApiError(res.status, detail, data);
  }

  return data as T;
}

/** Paginated list (DRF PageNumberPagination) */
export type Page<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export const adminApi = {
  /** GET /api/hotel/csrf-token — set the csrftoken cookie and return it. */
  fetchCsrf: async () => {
    const res = await fetch(`${API_BASE}/hotel/csrf-token`, {
      method: "GET",
      credentials: "include",
    });
    if (!res.ok) {
      throw new ApiError(res.status, "Не удалось получить CSRF-токен");
    }
    const data = (await res.json()) as { csrfToken?: string };
    return data.csrfToken ?? getCsrfToken() ?? "";
  },

  // Auth
  login: async (username: string, password: string) => {
    // The login endpoint is CSRF-protected (CsrfViewMiddleware runs for every
    // POST). Fetch the token first so the session cookie can be set.
    await adminApi.fetchCsrf();
    return request<{ id: number; username: string; is_superuser: boolean }>(
      "/hotel/admin/login",
      {
        method: "POST",
        body: { username, password },
        redirectOnUnauthorized: false,
        redirectOnForbidden: false,
      },
    );
  },
  logout: () =>
    request<{ detail: string }>("/hotel/admin/logout", {
      method: "POST",
      redirectOnUnauthorized: false,
      redirectOnForbidden: false,
    }),
  me: () =>
    request<{ id: number; username: string; is_superuser: boolean }>(
      "/hotel/admin/me",
      { redirectOnUnauthorized: false },
    ),
};

export const translationsApi = {
  list: (params?: string) =>
    request<Page<TranslationRow>>(`/translations?${params ?? ""}`),
  get: (id: number) => request<TranslationRow>(`/translations/${id}`),
  update: (id: number, body: Partial<TranslationRow>) =>
    request<TranslationRow>(`/translations/${id}`, { method: "PATCH", body }),
  create: (body: Omit<TranslationRow, "id" | "updated_at">) =>
    request<TranslationRow>(`/translations`, { method: "POST", body }),
  remove: (id: number) =>
    request<never>(`/translations/${id}`, { method: "DELETE" }),
  sync: (direction: "pull" | "push") =>
    request<{ status: string; direction: string; written?: number; created?: number; updated?: number }>(
      `/translations/sync?direction=${direction}`,
      { method: "POST" },
    ),
};

export const mediaApi = {
  list: (params?: string) =>
    request<Page<MediaRow>>(`/media?${params ?? ""}`),
  create: (formData: FormData) =>
    request<MediaRow>(`/media`, { method: "POST", formData }),
  update: (id: number, body: Partial<MediaRow>) =>
    request<MediaRow>(`/media/${id}`, { method: "PATCH", body }),
  replaceFile: (id: number, formData: FormData) =>
    request<MediaRow>(`/media/${id}`, { method: "PATCH", formData }),
  remove: (id: number) => request<never>(`/media/${id}`, { method: "DELETE" }),
};

export const hotelApi = {
  roomTypes: {
    list: () => request<Page<RoomTypeRow>>(`/hotel/admin/room-types`),
    get: (id: number) => request<RoomTypeRow>(`/hotel/admin/room-types/${id}`),
    create: (body: Partial<RoomTypeRow>) =>
      request<RoomTypeRow>(`/hotel/admin/room-types`, { method: "POST", body }),
    update: (id: number, body: Partial<RoomTypeRow>) =>
      request<RoomTypeRow>(`/hotel/admin/room-types/${id}`, { method: "PATCH", body }),
    remove: (id: number) =>
      request<never>(`/hotel/admin/room-types/${id}`, { method: "DELETE" }),
  },
  rooms: {
    list: () => request<Page<RoomRow>>(`/hotel/admin/rooms`),
    create: (body: Partial<RoomRow>) =>
      request<RoomRow>(`/hotel/admin/rooms`, { method: "POST", body }),
    update: (id: number, body: Partial<RoomRow>) =>
      request<RoomRow>(`/hotel/admin/rooms/${id}`, { method: "PATCH", body }),
    remove: (id: number) => request<never>(`/hotel/admin/rooms/${id}`, { method: "DELETE" }),
  },
  discounts: {
    list: () => request<Page<DiscountRow>>(`/hotel/admin/discounts`),
    create: (body: Partial<DiscountRow>) =>
      request<DiscountRow>(`/hotel/admin/discounts`, { method: "POST", body }),
    update: (id: number, body: Partial<DiscountRow>) =>
      request<DiscountRow>(`/hotel/admin/discounts/${id}`, { method: "PATCH", body }),
    remove: (id: number) =>
      request<never>(`/hotel/admin/discounts/${id}`, { method: "DELETE" }),
  },
  bookings: {
    list: () => request<Page<BookingRow>>(`/hotel/admin/bookings`),
    get: (id: number) => request<BookingRow>(`/hotel/admin/bookings/${id}`),
    update: (id: number, body: Partial<BookingRow>) =>
      request<BookingRow>(`/hotel/admin/bookings/${id}`, { method: "PATCH", body }),
    remove: (id: number) =>
      request<never>(`/hotel/admin/bookings/${id}`, { method: "DELETE" }),
  },
  emailTemplates: {
    list: () => request<Page<EmailTemplateRow>>(`/hotel/admin/email-templates`),
    create: (body: Partial<EmailTemplateRow>) =>
      request<EmailTemplateRow>(`/hotel/admin/email-templates`, { method: "POST", body }),
    update: (id: number, body: Partial<EmailTemplateRow>) =>
      request<EmailTemplateRow>(`/hotel/admin/email-templates/${id}`, { method: "PATCH", body }),
    remove: (id: number) =>
      request<never>(`/hotel/admin/email-templates/${id}`, { method: "DELETE" }),
  },
};

// ---------------------------------------------------------------------------
// Row types (mirror the DRF serializers)
// ---------------------------------------------------------------------------

export type TranslationRow = {
  id: number;
  key: string;
  section: string;
  value_en: string;
  value_ru: string;
  value_ky: string;
  updated_at: string;
};

export type MediaRow = {
  id: number;
  key: string;
  section: string;
  file: string;
  url: string;
  alt_en: string;
  alt_ru: string;
  alt_ky: string;
  updated_at: string;
};

export type RoomTypeRow = {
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
  base_price: string;
  currency: string;
  images: string[];
  amenities_en: string[];
  amenities_ru: string[];
  amenities_ky: string[];
  sort_order: number;
  is_active: boolean;
  rooms: RoomRow[];
};

export type RoomRow = {
  id: number;
  room_type: number;
  number: string;
  floor: number | null;
  is_active: boolean;
};

export type DiscountRow = {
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
};

export type BookingRow = {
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
  status: "pending" | "confirmed" | "cancelled";
  nights: number;
  subtotal: string;
  discount_percent: string;
  discount_amount: string;
  total_price: string;
  created_at: string;
  updated_at: string;
};

export type EmailTemplateRow = {
  id: number;
  template_type: "guest" | "hotel";
  subject_en: string;
  subject_ru: string;
  subject_ky: string;
  body_en: string;
  body_ru: string;
  body_ky: string;
  is_active: boolean;
  updated_at: string;
};