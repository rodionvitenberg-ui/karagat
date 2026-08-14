"""Hotel API routes - rooms, bookings, discounts."""

from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AdminBookingViewSet,
    AdminDiscountViewSet,
    AdminEmailTemplateViewSet,
    AdminLoginView,
    AdminLogoutView,
    AdminMeView,
    AdminRoomTypeViewSet,
    AdminRoomViewSet,
    BookingCreateView,
    BookingViewSet,
    CsrfTokenView,
    DiscountViewSet,
    RoomTypeViewSet,
)

# trailing_slash=False — the Next.js proxy strips trailing slashes
# (trailingSlash: false). Registering DRF routes WITHOUT a slash prevents the
# 308 (<->) 301 ERR_TOO_MANY_REDIRECTS loop between Next and Django.
router = DefaultRouter(trailing_slash=False)
router.register(r"rooms", RoomTypeViewSet, basename="room")
router.register(r"bookings", BookingViewSet, basename="booking")
router.register(r"discounts", DiscountViewSet, basename="discount")

admin_router = DefaultRouter(trailing_slash=False)
admin_router.register(r"room-types", AdminRoomTypeViewSet, basename="admin-room-type")
admin_router.register(r"rooms", AdminRoomViewSet, basename="admin-room")
admin_router.register(r"discounts", AdminDiscountViewSet, basename="admin-discount")
admin_router.register(r"bookings", AdminBookingViewSet, basename="admin-booking")
admin_router.register(r"email-templates", AdminEmailTemplateViewSet, basename="admin-email-template")

urlpatterns = [
    path("", include(router.urls)),
    path("bookings/create", BookingCreateView.as_view(), name="booking-create"),
    path("csrf-token", CsrfTokenView.as_view(), name="csrf-token"),
    path("admin/", include(admin_router.urls)),
    path("admin/login", AdminLoginView.as_view(), name="admin-login"),
    path("admin/logout", AdminLogoutView.as_view(), name="admin-logout"),
    path("admin/me", AdminMeView.as_view(), name="admin-me"),
]
