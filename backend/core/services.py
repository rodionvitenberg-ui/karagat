"""Business logic services for the Ithaki backend."""

from django.conf import settings
from django.core.mail import EmailMultiAlternatives

from .models import Booking, EmailTemplate


def _render(template_text: str, booking: Booking) -> str:
    data = {
        "{{first_name}}": booking.first_name,
        "{{last_name}}": booking.last_name,
        "{{full_name}}": booking.full_name,
        "{{email}}": booking.email,
        "{{phone}}": booking.phone,
        "{{date}}": str(booking.date),
        "{{time}}": booking.time,
        "{{guests}}": str(booking.guests),
        "{{occasion}}": booking.occasion,
        "{{notes}}": booking.notes,
    }
    out = template_text
    for key, value in data.items():
        out = out.replace(key, value or "")
    return out


def _pick_language(booking: Booking) -> str:
    """Simple locale hint: default 'en' unless the booking looks Greek (phone +30)."""
    if booking.phone and booking.phone.replace(" ", "").startswith("+30"):
        return "el"
    return "en"


def send_booking_notifications(booking: Booking) -> None:
    """Email the guest + restaurant when a booking is created."""
    lang = _pick_language(booking)
    restaurant_email = getattr(settings, "RESTAURANT_NOTIFICATION_EMAIL", "")

    guest_tpl = EmailTemplate.objects.filter(
        template_type=EmailTemplate.TemplateType.GUEST, is_active=True
    ).first()
    if guest_tpl:
        subject = (
            guest_tpl.subject_el
            if lang == "el" and guest_tpl.subject_el
            else guest_tpl.subject_en
        )
        body = _render(
            guest_tpl.body_el if lang == "el" and guest_tpl.body_el else guest_tpl.body_en,
            booking,
        )
        msg = EmailMultiAlternatives(
            subject=subject,
            body=body,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[booking.email],
        )
        msg.send(fail_silently=True)

    if restaurant_email:
        rest_tpl = EmailTemplate.objects.filter(
            template_type=EmailTemplate.TemplateType.RESTAURANT, is_active=True
        ).first()
        if rest_tpl:
            msg = EmailMultiAlternatives(
                subject=_render(rest_tpl.subject_en, booking),
                body=_render(rest_tpl.body_en, booking),
                from_email=settings.DEFAULT_FROM_EMAIL,
                to=[restaurant_email],
            )
            msg.send(fail_silently=True)
