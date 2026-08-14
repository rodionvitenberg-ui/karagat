"""DRF views for the Ithaki public + admin API."""

from rest_framework import permissions, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from core.models import Booking, EmailTemplate, MenuCategory, Translation
from core.services import send_booking_notifications

from .serializers import (
    BookingCreateSerializer,
    BookingSerializer,
    EmailTemplateSerializer,
    MenuCategorySerializer,
    TranslationSerializer,
)


class MenuCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """Public menu - nested categories + items."""

    queryset = MenuCategory.objects.filter(is_active=True).prefetch_related("items")
    serializer_class = MenuCategorySerializer
    permission_classes = [permissions.AllowAny]


class BookingViewSet(viewsets.ModelViewSet):
    """Admin CRUD for bookings."""

    queryset = Booking.objects.all()
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]


class BookingCreateView(APIView):
    """Public endpoint - the site booking form POSTs here."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = BookingCreateSerializer(data=request.data)
        if serializer.is_valid():
            booking = serializer.save()
            send_booking_notifications(booking)
            return Response({"id": booking.id, "status": booking.status}, status=201)
        return Response(serializer.errors, status=400)


class EmailTemplateViewSet(viewsets.ModelViewSet):
    queryset = EmailTemplate.objects.all()
    serializer_class = EmailTemplateSerializer
    permission_classes = [permissions.IsAuthenticated]


class TranslationViewSet(viewsets.ModelViewSet):
    """Enable admin editing of site strings + public read (AllowAny GET)."""

    queryset = Translation.objects.all()
    serializer_class = TranslationSerializer

    def get_permissions(self):
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]
