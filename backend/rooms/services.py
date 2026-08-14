"""Hotel booking notification services."""

from django.conf import settings
from django.core.mail import EmailMultiAlternatives

from .models import Booking, HotelEmailTemplate


def _render(template_text: str, booking: Booking) -> str:
    data = {
        "{{first_name}}": booking.first_name,
        "{{last_name}}": booking.last_name,
        "{{full_name}}": booking.full_name,
        "{{email}}": booking.email,
        "{{phone}}": booking.phone,
        "{{check_in}}": str(booking.check_in),
        "{{check_out}}": str(booking.check_out),
        "{{nights}}": str(booking.nights),
        "{{adults}}": str(booking.adults),
        "{{children}}": str(booking.children),
        "{{room_type}}": booking.room_type.name_en if booking.room_type else "",
        "{{notes}}": booking.notes,
        "{{subtotal}}": f"{booking.subtotal:.2f}",
        "{{total_price}}": f"{booking.total_price:.2f}",
    }
    out = template_text
    for key, value in data.items():
        out = out.replace(key, value or "")
    return out


def _pick_language(booking: Booking) -> str:
    """Locale hint: 'ky' if phone starts +996, otherwise 'ru' by default."""
    phone = (booking.phone or "").replace(" ", "").replace("-", "")
    if phone.startswith("+996"):
        return "ky"
    return "ru"


def send_hotel_booking_notifications(booking: Booking) -> None:
    """Email the guest + hotel when a hotel booking is created."""
    lang = _pick_language(booking)
    hotel_email = getattr(settings, "HOTEL_NOTIFICATION_EMAIL", "")

    guest_tpl = HotelEmailTemplate.objects.filter(
        template_type=HotelEmailTemplate.TemplateType.GUEST, is_active=True
    ).first()
    if guest_tpl:
        subject = (
            getattr(guest_tpl, f"subject_{lang}")
            if getattr(guest_tpl, f"subject_{lang}")
            else guest_tpl.subject_en
        )
        body = _render(
            getattr(guest_tpl, f"body_{lang}")
            if getattr(guest_tpl, f"body_{lang}")
            else guest_tpl.body_en,
            booking,
        )
        msg = EmailMultiAlternatives(
            subject=subject,
            body=body,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[booking.email],
        )
        msg.send(fail_silently=True)

    if hotel_email:
        hotel_tpl = HotelEmailTemplate.objects.filter(
            template_type=HotelEmailTemplate.TemplateType.HOTEL, is_active=True
        ).first()
        if hotel_tpl:
            msg = EmailMultiAlternatives(
                subject=_render(hotel_tpl.subject_en, booking),
                body=_render(hotel_tpl.body_en, booking),
                from_email=settings.DEFAULT_FROM_EMAIL,
                to=[hotel_email],
            )
            msg.send(fail_silently=True)