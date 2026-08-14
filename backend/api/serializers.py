"""DRF serializers for the Ithaki public + admin API."""

from rest_framework import serializers

from core.models import Booking, EmailTemplate, MenuCategory, MenuItem, Translation


class MenuItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = MenuItem
        fields = ["id", "name_en", "name_el", "description_en", "description_el", "price", "sort_order", "is_active"]


class MenuCategorySerializer(serializers.ModelSerializer):
    items = MenuItemSerializer(many=True, read_only=True)

    class Meta:
        model = MenuCategory
        fields = ["id", "name_en", "name_el", "subtitle_en", "subtitle_el", "hours_en", "hours_el", "sort_order", "is_active", "items"]


class BookingCreateSerializer(serializers.ModelSerializer):
    """Public write-only serializer for the booking form."""

    class Meta:
        model = Booking
        fields = [
            "first_name", "last_name", "email", "phone",
            "date", "time", "guests", "occasion", "notes",
        ]


class BookingSerializer(serializers.ModelSerializer):
    """Admin serializer - full read/write with status."""

    full_name = serializers.CharField(read_only=True)

    class Meta:
        model = Booking
        fields = [
            "id", "first_name", "last_name", "full_name", "email", "phone",
            "date", "time", "guests", "occasion", "notes", "status",
            "created_at", "updated_at",
        ]
        read_only_fields = ["created_at", "updated_at"]


class EmailTemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = EmailTemplate
        fields = ["id", "template_type", "subject_en", "subject_el", "body_en", "body_el", "is_active", "updated_at"]


class TranslationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Translation
        fields = ["id", "key", "section", "value_en", "value_ru", "value_ky", "updated_at"]
