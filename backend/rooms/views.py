"""DRF views for the hotel rooms + bookings API.

Public part (AllowAny / read-only) + admin part (superuser CRUD) mounted
under ``/api/hotel/admin/`` for the custom Next.js admin.
"""

from django.contrib.auth import authenticate, login, logout
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from core.permissions import IsSuperuser

from .models import Booking, Discount, HotelEmailTemplate, Room, RoomType
from .serializers import (
    BookingCreateSerializer,
    BookingSerializer,
    DiscountSerializer,
    HotelEmailTemplateSerializer,
    RoomAdminSerializer,
    RoomSerializer,
    RoomTypeAdminSerializer,
    RoomTypeSerializer,
)
from .services import send_hotel_booking_notifications


# ---------------------------------------------------------------------------
# Public part (read-only)
# ---------------------------------------------------------------------------


class RoomTypeViewSet(viewsets.ReadOnlyModelViewSet):
    """Public room types - nested physical rooms."""

    queryset = RoomType.objects.filter(is_active=True).prefetch_related("rooms")
    serializer_class = RoomTypeSerializer
    permission_classes = [permissions.AllowAny]


class BookingViewSet(viewsets.ModelViewSet):
    """Admin CRUD for hotel bookings (authenticated users)."""

    queryset = Booking.objects.select_related("room_type", "discount").all()
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]


class BookingCreateView(APIView):
    """Public endpoint - the hotel booking form POSTs here."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = BookingCreateSerializer(data=request.data)
        if serializer.is_valid():
            booking = serializer.save()
            send_hotel_booking_notifications(booking)
            return Response(
                {
                    "id": booking.id,
                    "status": booking.status,
                    "total_price": f"{booking.total_price:.2f}",
                    "nights": booking.nights,
                },
                status=201,
            )
        return Response(serializer.errors, status=400)


class DiscountViewSet(viewsets.ReadOnlyModelViewSet):
    """Public active discounts (no promo codes exposed)."""

    queryset = Discount.objects.filter(is_active=True)
    serializer_class = DiscountSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return super().get_queryset().exclude(code__isnull=False)


# ---------------------------------------------------------------------------
# Admin part (superuser CRUD, mounted under /api/hotel/admin/)
# ---------------------------------------------------------------------------


class AdminRoomTypeViewSet(viewsets.ModelViewSet):
    """Full CRUD for room types in the admin (trilingual fields)."""

    queryset = RoomType.objects.prefetch_related("rooms").all()
    serializer_class = RoomTypeAdminSerializer
    permission_classes = [IsSuperuser]


class AdminRoomViewSet(viewsets.ModelViewSet):
    """Full CRUD for physical room inventory."""

    queryset = Room.objects.select_related("room_type").all()
    serializer_class = RoomAdminSerializer
    permission_classes = [IsSuperuser]


class AdminDiscountViewSet(viewsets.ModelViewSet):
    """Full CRUD for discounts/promo codes."""

    queryset = Discount.objects.all()
    serializer_class = DiscountSerializer
    permission_classes = [IsSuperuser]


class AdminBookingViewSet(viewsets.ModelViewSet):
    """Full CRUD for hotel bookings with computed pricing."""

    queryset = Booking.objects.select_related("room_type", "discount").all()
    serializer_class = BookingSerializer
    permission_classes = [IsSuperuser]


class AdminEmailTemplateViewSet(viewsets.ModelViewSet):
    """Full CRUD for hotel email templates (trilingual)."""

    queryset = HotelEmailTemplate.objects.all()
    serializer_class = HotelEmailTemplateSerializer
    permission_classes = [IsSuperuser]


# ---------------------------------------------------------------------------
# CSRF helper (public)
# ---------------------------------------------------------------------------


class CsrfTokenView(APIView):
    """GET → set the ``csrftoken`` cookie and return the token.

    The Next.js clients (public booking form + admin) call this (or read the
    cookie) before their first unsafe request, since Django's CsrfViewMiddleware
    requires ``X-CSRFToken`` to match the cookie on POST/PATCH/DELETE.
    """

    permission_classes = [permissions.AllowAny]

    @method_decorator(ensure_csrf_cookie)
    def get(self, request):
        from django.middleware.csrf import get_token

        return Response({"csrfToken": get_token(request)})


# ---------------------------------------------------------------------------
# Auth (session-based, for the admin subdomain)
# ---------------------------------------------------------------------------


class AdminLoginView(APIView):
    """POST {username, password} → Django session login.

    Only superusers are allowed to sign in to the admin.
    ``ensure_csrf_cookie`` makes sure the ``csrftoken`` cookie is set so the
    Next.js admin can attach it as ``X-CSRFToken`` on subsequent mutations.
    """

    permission_classes = [permissions.AllowAny]

    @method_decorator(ensure_csrf_cookie)
    def post(self, request):
        username = request.data.get("username", "")
        password = request.data.get("password", "")
        user = authenticate(request, username=username, password=password)
        if user is None or not user.is_superuser:
            return Response(
                {"detail": "Неверные учётные данные."}, status=status.HTTP_400_BAD_REQUEST
            )
        login(request, user)
        return Response(
            {
                "id": user.id,
                "username": user.username,
                "is_superuser": True,
            }
        )


class AdminLogoutView(APIView):
    """POST → end the admin session."""

    permission_classes = [IsSuperuser]

    def post(self, request):
        logout(request)
        return Response({"detail": "Вы вышли из админки."})


class AdminMeView(APIView):
    """GET → current admin identity (used by the admin shell on boot)."""

    permission_classes = [IsSuperuser]

    def get(self, request):
        return Response(
            {
                "id": request.user.id,
                "username": request.user.username,
                "is_superuser": request.user.is_superuser,
            }
        )