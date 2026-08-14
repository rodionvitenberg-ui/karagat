"""
Hotel domain models for the Karagat hotel.

- RoomType: a room category (Standard, Deluxe, Suite, Family...)
- Room: physical inventory (number, floor)
- Discount: seasonal / promo / long-stay discounts
- Booking: hotel reservation submitted from the site form
"""

from datetime import timedelta
from decimal import Decimal

from django.db import models


# ---------------------------------------------------------------------------
# RoomType
# ---------------------------------------------------------------------------


class RoomType(models.Model):
    """A room category with trilingual (EN/RU/KY) content."""

    slug = models.SlugField("Slug", unique=True)
    name_en = models.CharField("Name (EN)", max_length=200)
    name_ru = models.CharField("Name (RU)", max_length=200, blank=True, default="")
    name_ky = models.CharField("Name (KY)", max_length=200, blank=True, default="")
    description_en = models.TextField("Description (EN)", blank=True, default="")
    description_ru = models.TextField("Description (RU)", blank=True, default="")
    description_ky = models.TextField("Description (KY)", blank=True, default="")
    size_m2 = models.PositiveIntegerField("Size (m²)", null=True, blank=True)
    max_guests = models.PositiveIntegerField("Max guests", default=2)
    bed_type_en = models.CharField(
        "Bed type (EN)", max_length=200, blank=True, default=""
    )
    bed_type_ru = models.CharField(
        "Bed type (RU)", max_length=200, blank=True, default=""
    )
    bed_type_ky = models.CharField(
        "Bed type (KY)", max_length=200, blank=True, default=""
    )
    base_price = models.DecimalField(
        "Base price per night", max_digits=10, decimal_places=2
    )
    currency = models.CharField(
        "Currency", max_length=3, default="KGS", blank=True
    )
    images = models.JSONField("Images", default=list, blank=True)
    amenities_en = models.JSONField(
        "Amenities (EN)", default=list, blank=True
    )
    amenities_ru = models.JSONField(
        "Amenities (RU)", default=list, blank=True
    )
    amenities_ky = models.JSONField(
        "Amenities (KY)", default=list, blank=True
    )
    sort_order = models.PositiveIntegerField("Sort order", default=0)
    is_active = models.BooleanField("Active", default=True)

    class Meta:
        ordering = ["sort_order", "id"]
        verbose_name = "Room type"
        verbose_name_plural = "Room types"

    def __str__(self) -> str:
        return self.name_en


# ---------------------------------------------------------------------------
# Room (inventory)
# ---------------------------------------------------------------------------


class Room(models.Model):
    """A physical room: number + floor inside a RoomType."""

    room_type = models.ForeignKey(
        RoomType,
        on_delete=models.CASCADE,
        related_name="rooms",
        verbose_name="Room type",
    )
    number = models.CharField("Number", max_length=20)
    floor = models.PositiveIntegerField("Floor", null=True, blank=True)
    is_active = models.BooleanField("Active", default=True)

    class Meta:
        ordering = ["floor", "number"]
        verbose_name = "Room"
        verbose_name_plural = "Rooms"

    def __str__(self) -> str:
        return f"{self.number} ({self.room_type.name_en})"


# ---------------------------------------------------------------------------
# Discount
# ---------------------------------------------------------------------------


class Discount(models.Model):
    """Seasonal / promo / long-stay discounts applied to bookings."""

    code = models.CharField(
        "Promo code", max_length=50, unique=True, blank=True, null=True
    )
    title_en = models.CharField("Title (EN)", max_length=200)
    title_ru = models.CharField("Title (RU)", max_length=200, blank=True, default="")
    title_ky = models.CharField("Title (KY)", max_length=200, blank=True, default="")
    percent = models.DecimalField(
        "Percent", max_digits=5, decimal_places=2
    )
    valid_from = models.DateField("Valid from", null=True, blank=True)
    valid_to = models.DateField("Valid to", null=True, blank=True)
    min_nights = models.PositiveIntegerField("Min nights", default=1)
    is_active = models.BooleanField("Active", default=True)

    class Meta:
        ordering = ["id"]
        verbose_name = "Discount"
        verbose_name_plural = "Discounts"

    def __str__(self) -> str:
        return self.code or self.title_en

    def is_valid_for(self, check_in, check_out) -> bool:
        if not self.is_active:
            return False
        nights = (check_out - check_in).days if check_in and check_out else 0
        if nights < self.min_nights:
            return False
        if self.valid_from and check_in < self.valid_from:
            return False
        if self.valid_to and check_out > self.valid_to + timedelta(days=1):
            return False
        return True


# ---------------------------------------------------------------------------
# Booking
# ---------------------------------------------------------------------------


class Booking(models.Model):
    """A hotel reservation submitted from the site booking form."""

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        CONFIRMED = "confirmed", "Confirmed"
        CANCELLED = "cancelled", "Cancelled"

    first_name = models.CharField("First name", max_length=100)
    last_name = models.CharField("Last name", max_length=100, blank=True, default="")
    email = models.EmailField("Email")
    phone = models.CharField("Phone", max_length=40)

    room_type = models.ForeignKey(
        RoomType,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="bookings",
        verbose_name="Room type",
    )
    check_in = models.DateField("Check-in")
    check_out = models.DateField("Check-out")
    adults = models.PositiveIntegerField("Adults", default=2)
    children = models.PositiveIntegerField("Children", default=0)

    discount = models.ForeignKey(
        Discount,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="bookings",
        verbose_name="Discount",
    )
    notes = models.TextField("Notes", blank=True, default="")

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
        return f"{self.first_name} {self.last_name} — {self.check_in} → {self.check_out}"

    @property
    def full_name(self) -> str:
        return f"{self.first_name} {self.last_name}".strip()

    @property
    def nights(self) -> int:
        if self.check_in and self.check_out and self.check_out > self.check_in:
            return (self.check_out - self.check_in).days
        return 0

    @property
    def subtotal(self) -> Decimal:
        rate = self.room_type.base_price if self.room_type else Decimal("0")
        return rate * Decimal(self.nights)

    @property
    def discount_percent(self) -> Decimal:
        if self.discount and self.discount.is_valid_for(
            self.check_in, self.check_out
        ):
            return self.discount.percent
        return Decimal("0")

    @property
    def discount_amount(self) -> Decimal:
        return (self.subtotal * self.discount_percent / Decimal(100)).quantize(
            Decimal("0.01")
        )

    @property
    def total_price(self) -> Decimal:
        return self.subtotal - self.discount_amount


# ---------------------------------------------------------------------------
# Email templates (hotel versions, trilingual)
# ---------------------------------------------------------------------------


class HotelEmailTemplate(models.Model):
    """Notification templates for hotel booking emails (guest + hotel)."""

    class TemplateType(models.TextChoices):
        GUEST = "guest", "Guest confirmation"
        HOTEL = "hotel", "Hotel notification"

    template_type = models.CharField(
        "Type", max_length=20, choices=TemplateType.choices, unique=True
    )
    subject_en = models.CharField("Subject (EN)", max_length=255)
    subject_ru = models.CharField("Subject (RU)", max_length=255, blank=True, default="")
    subject_ky = models.CharField("Subject (KY)", max_length=255, blank=True, default="")
    body_en = models.TextField("Body (EN)")
    body_ru = models.TextField("Body (RU)", blank=True, default="")
    body_ky = models.TextField("Body (KY)", blank=True, default="")
    is_active = models.BooleanField("Active", default=True)
    updated_at = models.DateTimeField("Updated at", auto_now=True)

    class Meta:
        verbose_name = "Hotel email template"
        verbose_name_plural = "Hotel email templates"

    def __str__(self) -> str:
        return self.get_template_type_display()