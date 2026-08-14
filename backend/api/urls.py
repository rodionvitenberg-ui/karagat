"""API routes - public menu, booking creation, and admin CRUD endpoints."""

from django.urls import include, path
from rest_framework.routers import DefaultRouter

from core.views import MediaAssetViewSet, TranslationViewSet

from .views import (
    BookingCreateView,
    BookingViewSet,
    EmailTemplateViewSet,
    MenuCategoryViewSet,
)

# trailing_slash=False — the Next.js proxy strips trailing slashes
# (trailingSlash: false). Prevents the 308 (<->) 301 ERR_TOO_MANY_REDIRECTS
# loop between Next and Django.
router = DefaultRouter(trailing_slash=False)
router.register(r"menu", MenuCategoryViewSet, basename="menu")
router.register(r"bookings", BookingViewSet, basename="booking")
router.register(r"email-templates", EmailTemplateViewSet, basename="email-template")
router.register(r"translations", TranslationViewSet, basename="translation")
router.register(r"media", MediaAssetViewSet, basename="media")

urlpatterns = [
    path("", include(router.urls)),
    path("bookings/create", BookingCreateView.as_view(), name="booking-create"),
]