"""QA tests for the Next.js admin auth and superuser API.

Mirrors REBRANDING_ROADMAP.md §9 checklist:
- login works for superusers,
- 403 without a session (DRF SessionAuthentication returns 403 here),
- CSRF token is served and required for mutations (browser behaviour),
- authenticated superuser can create room types.
"""

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

User = get_user_model()


class AdminAuthTests(TestCase):
    def setUp(self):
        # Default client: CSRF enforcement OFF (like DRF's own test cases).
        self.client = APIClient()
        # Browser-like client: CSRF middleware active (mimics real requests).
        self.browser = APIClient(enforce_csrf_checks=True)
        self.superuser = User.objects.create_superuser(
            username="admin", email="admin@karagat.kg", password="adminpass123"
        )
        self.regular = User.objects.create_user(
            username="staff", password="staffpass123"
        )

    # ------------------------------------------------------------------
    # Login
    # ------------------------------------------------------------------

    def test_login_rejects_wrong_credentials(self):
        res = self.browser.post(
            "/api/hotel/admin/login",
            {"username": "admin", "password": "wrong"},
            format="json",
        )
        self.assertEqual(res.status_code, 400)

    def test_login_rejects_non_superuser(self):
        res = self.browser.post(
            "/api/hotel/admin/login",
            {"username": "staff", "password": "staffpass123"},
            format="json",
        )
        self.assertEqual(res.status_code, 400)

    def test_csrf_endpoint_sets_cookie_and_token(self):
        res = self.browser.get("/api/hotel/csrf-token")
        self.assertEqual(res.status_code, 200)
        self.assertIn("csrfToken", res.data)
        self.assertIn("csrftoken", res.cookies)

    def test_login_with_csrf_sets_session(self):
        # Browser-like: first get the CSRF cookie, then login with the token.
        csrf = self._fetch_csrf_token()
        res = self.browser.post(
            "/api/hotel/admin/login",
            {"username": "admin", "password": "adminpass123"},
            format="json",
            HTTP_X_CSRFTOKEN=csrf,
        )
        self.assertEqual(res.status_code, 200, res.data)
        self.assertEqual(res.data["is_superuser"], True)
        self.assertIn("sessionid", res.cookies)

    # ------------------------------------------------------------------
    # Authorization without a session (403 — DRF permission failure)
    # ------------------------------------------------------------------

    def test_me_requires_authentication(self):
        res = self.client.get("/api/hotel/admin/me")
        self.assertEqual(res.status_code, 403)

    def test_room_types_admin_requires_superuser(self):
        # Anonymous
        res = self.client.get("/api/hotel/admin/room-types")
        self.assertEqual(res.status_code, 403)

        # Logged in as regular user → 403
        self.client.force_login(self.regular)
        res = self.client.get("/api/hotel/admin/room-types")
        self.assertEqual(res.status_code, 403)

    # ------------------------------------------------------------------
    # CSRF (browser-like client)
    # ------------------------------------------------------------------

    def test_mutation_without_csrf_token_is_403(self):
        self.browser.force_login(self.superuser)
        res = self.browser.post(
            "/api/hotel/admin/room-types",
            {
                "slug": "standard",
                "name_ru": "Стандарт",
                "name_en": "Standard",
                "name_ky": "Стандарт",
                "max_guests": 2,
                "base_price": "100.00",
            },
            format="json",
        )
        self.assertEqual(res.status_code, 403)

    def test_mutation_with_csrf_token_succeeds(self):
        csrf = self._fetch_csrf_token()
        self.browser.force_login(self.superuser)
        csrf = self._fetch_csrf_token()
        res = self.browser.post(
            "/api/hotel/admin/room-types",
            {
                "slug": "standard",
                "name_ru": "Стандарт",
                "name_en": "Standard",
                "name_ky": "Стандарт",
                "max_guests": 2,
                "base_price": "100.00",
            },
            format="json",
            HTTP_X_CSRFTOKEN=csrf,
        )
        self.assertEqual(res.status_code, 201, res.data)

    def test_mutation_from_nextjs_origin_passes_csrf(self):
        """The Next.js dev proxy forwards Origin: http://localhost:3000 to
        Django. CSRF_TRUSTED_ORIGINS must accept it (local + 127.0.0.1)."""
        csrf = self._fetch_csrf_token()
        self.browser.force_login(self.superuser)
        csrf = self._fetch_csrf_token()
        res = self.browser.post(
            "/api/hotel/admin/room-types",
            {
                "slug": "origin-check",
                "name_ru": "Origin",
                "name_en": "Origin",
                "name_ky": "Origin",
                "max_guests": 2,
                "base_price": "100.00",
            },
            format="json",
            HTTP_X_CSRFTOKEN=csrf,
            HTTP_ORIGIN="http://localhost:3000",
        )
        self.assertEqual(res.status_code, 201, res.data)
        # And the 127.0.0.1 variant must also pass.
        csrf = self._fetch_csrf_token()
        res = self.browser.post(
            "/api/hotel/admin/room-types",
            {
                "slug": "origin-check-ip",
                "name_ru": "Origin IP",
                "name_en": "Origin IP",
                "name_ky": "Origin IP",
                "max_guests": 2,
                "base_price": "100.00",
            },
            format="json",
            HTTP_X_CSRFTOKEN=csrf,
            HTTP_ORIGIN="http://127.0.0.1:3000",
        )
        self.assertEqual(res.status_code, 201, res.data)

    # ------------------------------------------------------------------
    # Trailing-slash regression (ERR_TOO_MANY_REDIRECTS)
    # ------------------------------------------------------------------

    def test_api_routes_do_not_redirect_on_trailing_slash(self):
        """APPEND_SLASH=False + DefaultRouter(trailing_slash=False):

        - /api/media/ must NOT 301 -> /api/media (that caused the Next.js
          308 <-> 301 loop through the dev proxy).
        - /api/media must resolve (200 for anonymous, AllowAny reads).
        """
        res_with_slash = self.client.get("/api/media/")
        self.assertNotIn(res_with_slash.status_code, (301, 308))

        res_no_slash = self.client.get("/api/media")
        self.assertEqual(res_no_slash.status_code, 200)

    def test_hotel_admin_routes_do_not_redirect_on_trailing_slash(self):
        """Superuser admin routes live WITHOUT a trailing slash; the trailing-
        slash variant must not redirect (no proxy loop) and stays 403 for
        anonymous."""
        res = self.client.get("/api/hotel/admin/bookings")
        self.assertNotIn(res.status_code, (301, 308))
        self.assertEqual(res.status_code, 403)

    # ------------------------------------------------------------------
    # Helpers
    # ------------------------------------------------------------------

    def _fetch_csrf_token(self) -> str:
        """GET /api/hotel/csrf-token → {csrfToken}, sets the cookie."""
        res = self.browser.get("/api/hotel/csrf-token")
        self.assertEqual(res.status_code, 200)
        return res.data["csrfToken"]