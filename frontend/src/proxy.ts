import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Skip everything that is not a route (API, _next, assets with extensions)
  // Also skip the admin area which lives OUTSIDE [locale] (no prefix routing).
  matcher: [
    "/((?!api|trpc|admin|login|dashboard|bookings|room-types|inventory|discounts|emails|translations|media|_next|_vercel|.*\\..*).*)",
  ],
};
