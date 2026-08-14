"""
Core domain models for the Ithaki backend.

- Menu: categories + items (bilingual EN/EL)
- Booking: reservation requests from the site form
- EmailTemplate: notification emails (guest + restaurant)
- Translation: editable site strings (the "Texts" admin screen)
"""

from django.db import models


# ---------------------------------------------------------------------------
# Menu
# ---------------------------------------------------------------------------


class MenuCategory(models.Model):
    """A menu section, e.g. Dinner / Lunch / Cocktails."""

    name_en = models.CharField("Name (EN)", max_length=200)
    name_el = models.CharField("Name (EL)", max_length=200, blank=True, default="")
    subtitle_en = models.CharField(
        "Subtitle (EN)", max_length=255, blank=True, default=""
    )
    subtitle_el = models.CharField(
        "Subtitle (EL)", max_length=255, blank=True, default=""
    )
    hours_en = models.CharField(
        "Hours (EN)", max_length=100, blank=True, default=""
    )
    hours_el = models.CharField(
        "Hours (EL)", max_length=100, blank=True, default=""
    )
    sort_order = models.PositiveIntegerField("Sort order", default=0)
    is_active = models.BooleanField("Active", default=True)

    class Meta:
        ordering = ["sort_order", "id"]
        verbose_name = "Menu category"
        verbose_name_plural = "Menu categories"

    def __str__(self) -> str:
        return self.name_en


class MenuItem(models.Model):
    """A single dish/drink line inside a category."""

    category = models.ForeignKey(
        MenuCategory,
        on_delete=models.CASCADE,
        related_name="items",
        verbose_name="Category",
    )
    name_en = models.CharField("Name (EN)", max_length=200)
    name_el = models.CharField("Name (EL)", max_length=200, blank=True, default="")
    description_en = models.TextField("Description (EN)", blank=True, default="")
    description_el = models.TextField("Description (EL)", blank=True, default="")
    price = models.DecimalField(
        "Price", max_digits=8, decimal_places=2, blank=True, null=True
    )
    sort_order = models.PositiveIntegerField("Sort order", default=0)
    is_active = models.BooleanField("Active", default=True)

    class Meta:
        ordering = ["sort_order", "id"]
        verbose_name = "Menu item"
        verbose_name_plural = "Menu items"

    def __str__(self) -> str:
        return self.name_en


# ---------------------------------------------------------------------------
# Bookings
# ---------------------------------------------------------------------------


class Booking(models.Model):
    """A reservation request submitted from the site booking form."""

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        CONFIRMED = "confirmed", "Confirmed"
        CANCELLED = "cancelled", "Cancelled"

    first_name = models.CharField("First name", max_length=100)
    last_name = models.CharField("Last name", max_length=100, blank=True, default="")
    email = models.EmailField("Email")
    phone = models.CharField("Phone", max_length=40)
    date = models.DateField("Date")
    time = models.CharField("Time", max_length=20)
    guests = models.PositiveIntegerField("Guests", default=2)
    occasion = models.CharField(
        "Occasion", max_length=100, blank=True, default=""
    )
    notes = models.TextField("Special requests", blank=True, default="")
    status = models.CharField(
        "Status",
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )
    created_at = models.DateTimeField("Created at", auto_now_add=True)
    updated_at = models.DateTimeField("Updated at", auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Booking"
        verbose_name_plural = "Bookings"

    def __str__(self) -> str:
        return f"{self.first_name} {self.last_name} — {self.date} {self.time}"

    @property
    def full_name(self) -> str:
        return f"{self.first_name} {self.last_name}".strip()


class EmailTemplate(models.Model):
    """Notification templates for booking emails (guest + restaurant)."""

    class TemplateType(models.TextChoices):
        GUEST = "guest", "Guest confirmation"
        RESTAURANT = "restaurant", "Restaurant notification"

    template_type = models.CharField(
        "Type", max_length=20, choices=TemplateType.choices, unique=True
    )
    subject_en = models.CharField("Subject (EN)", max_length=255)
    subject_el = models.CharField("Subject (EL)", max_length=255, blank=True, default="")
    body_en = models.TextField("Body (EN)")
    body_el = models.TextField("Body (EL)", blank=True, default="")
    is_active = models.BooleanField("Active", default=True)
    updated_at = models.DateTimeField("Updated at", auto_now=True)

    class Meta:
        verbose_name = "Email template"
        verbose_name_plural = "Email templates"

    def __str__(self) -> str:
        return self.get_template_type_display()


class Translation(models.Model):
    """An editable site string stored in the DB (keyed, trilingual EN/RU/KY)."""

    key = models.CharField(
        "Key",
        max_length=255,
        unique=True,
        db_index=True,
        help_text="e.g. header.bookNow, home.heroTitle",
    )
    section = models.CharField(
        "Section", max_length=100, blank=True, default="", db_index=True
    )
    value_en = models.TextField("Value (EN)", blank=True, default="")
    value_ru = models.TextField("Value (RU)", blank=True, default="")
    value_ky = models.TextField("Value (KY)", blank=True, default="")
    value_el = models.TextField("Value (EL)", blank=True, default="", help_text="Deprecated — kept for legacy data.")
    updated_at = models.DateTimeField("Updated at", auto_now=True)

    class Meta:
        ordering = ["key"]
        verbose_name = "Translation"
        verbose_name_plural = "Translations"

    def __str__(self) -> str:
        return self.key


# ---------------------------------------------------------------------------
# Media registry
# ---------------------------------------------------------------------------


class MediaAsset(models.Model):
    """A keyed media file managed via the admin (media registry).

    `context.ts` on the frontend defines the *keys*; the actual file/URL is
    stored here. Public pages resolve URLs via `/api/media/` with a fallback
    to the local registry during development.
    """

    key = models.CharField(
        "Key",
        max_length=255,
        unique=True,
        db_index=True,
        help_text="e.g. home.heroVideo, rooms.types.standard, brand.logoLight",
    )
    section = models.CharField(
        "Section", max_length=100, blank=True, default="", db_index=True
    )
    file = models.FileField(
        "File",
        upload_to="media/",
        max_length=500,
        help_text="Image, video, or document uploaded through the admin.",
    )
    alt_en = models.CharField("Alt (EN)", max_length=255, blank=True, default="")
    alt_ru = models.CharField("Alt (RU)", max_length=255, blank=True, default="")
    alt_ky = models.CharField("Alt (KY)", max_length=255, blank=True, default="")
    updated_at = models.DateTimeField("Updated at", auto_now=True)

    class Meta:
        ordering = ["key"]
        verbose_name = "Media asset"
        verbose_name_plural = "Media assets"

    def __str__(self) -> str:
        return self.key

    @property
    def url(self) -> str:
        """Absolute media URL, built from MEDIA_URL + file path."""
        from django.conf import settings

        return f"{settings.MEDIA_URL.rstrip('/')}/{self.file.name.lstrip('/')}"
