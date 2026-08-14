"""DRF serializers for the hotel rooms + bookings API."""

from rest_framework import serializers

from .models import Booking, Discount, HotelEmailTemplate, Room, RoomType


class RoomSerializer(serializers.ModelSerializer):
    class Meta:
        model = Room
        fields = ["id", "number", "floor", "is_active"]


class RoomTypeSerializer(serializers.ModelSerializer):
    """Public read-only room type with nested physical rooms."""

    rooms = RoomSerializer(many=True, read_only=True)

    class Meta:
        model = RoomType
        fields = [
            "id",
            "slug",
            "name_en",
            "name_ru",
            "name_ky",
            "description_en",
            "description_ru",
            "description_ky",
            "size_m2",
            "max_guests",
            "bed_type_en",
            "bed_type_ru",
            "bed_type_ky",
            "base_price",
            "currency",
            "images",
            "amenities_en",
            "amenities_ru",
            "amenities_ky",
            "sort_order",
        ]


class RoomTypeAdminSerializer(serializers.ModelSerializer):
    """Writable room type for the admin (single payload, trilingual).

    `images` stays a JSON list of media keys (e.g. ``rooms.types.standard``).
    """

    rooms = RoomSerializer(many=True, required=False)

    class Meta:
        model = RoomType
        fields = [
            "id",
            "slug",
            "name_en",
            "name_ru",
            "name_ky",
            "description_en",
            "description_ru",
            "description_ky",
            "size_m2",
            "max_guests",
            "bed_type_en",
            "bed_type_ru",
            "bed_type_ky",
            "base_price",
            "currency",
            "images",
            "amenities_en",
            "amenities_ru",
            "amenities_ky",
            "sort_order",
            "is_active",
            "rooms",
        ]


class RoomAdminSerializer(serializers.ModelSerializer):
    """Writable physical room for the admin inventory screen."""

    room_type = serializers.PrimaryKeyRelatedField(
        queryset=RoomType.objects.all()
    )

    class Meta:
        model = Room
        fields = ["id", "room_type", "number", "floor", "is_active"]


class DiscountSerializer(serializers.ModelSerializer):
    """Admin CRUD + public read of active discounts."""

    class Meta:
        model = Discount
        fields = [
            "id",
            "code",
            "title_en",
            "title_ru",
            "title_ky",
            "percent",
            "valid_from",
            "valid_to",
            "min_nights",
            "is_active",
        ]


class BookingCreateSerializer(serializers.ModelSerializer):
    """Public write-only serializer for the hotel booking form."""

    promo_code = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = Booking
        fields = [
            "first_name",
            "last_name",
            "email",
            "phone",
            "room_type",
            "check_in",
            "check_out",
            "adults",
            "children",
            "promo_code",
            "notes",
        ]

    def validate(self, attrs):
        check_in = attrs.get("check_in")
        check_out = attrs.get("check_out")
        if check_in and check_out:
            if check_out <= check_in:
                raise serializers.ValidationError(
                    {"check_out": "Check-out must be after check-in."}
                )
            room_type = attrs.get("room_type")
            if room_type and attrs.get("adults", 2) > room_type.max_guests:
                raise serializers.ValidationError(
                    {"adults": "Too many adults for the selected room type."}
                )

        promo_code = attrs.pop("promo_code", None)
        discount = None
        if promo_code:
            discount = Discount.objects.filter(
                code__iexact=promo_code.strip(), is_active=True
            ).first()
            if not discount:
                raise serializers.ValidationError(
                    {"promo_code": "Invalid promo code."}
                )
            if not discount.is_valid_for(check_in, check_out):
                raise serializers.ValidationError(
                    {"promo_code": "Promo code is not valid for these dates."}
                )
        attrs["discount"] = discount
        return attrs


class BookingSerializer(serializers.ModelSerializer):
    """Admin/read serializer - full booking with computed pricing."""

    full_name = serializers.CharField(read_only=True)
    room_type_name = serializers.SerializerMethodField()
    nights = serializers.IntegerField(read_only=True)
    subtotal = serializers.DecimalField(
        max_digits=10, decimal_places=2, read_only=True
    )
    discount_percent = serializers.DecimalField(
        max_digits=5, decimal_places=2, read_only=True
    )
    discount_amount = serializers.DecimalField(
        max_digits=10, decimal_places=2, read_only=True
    )
    total_price = serializers.DecimalField(
        max_digits=10, decimal_places=2, read_only=True
    )

    class Meta:
        model = Booking
        fields = [
            "id",
            "first_name",
            "last_name",
            "full_name",
            "email",
            "phone",
            "room_type",
            "room_type_name",
            "check_in",
            "check_out",
            "adults",
            "children",
            "discount",
            "notes",
            "status",
            "nights",
            "subtotal",
            "discount_percent",
            "discount_amount",
            "total_price",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["created_at", "updated_at"]

    def get_room_type_name(self, obj) -> str:
        return obj.room_type.name_en if obj.room_type else ""


class HotelEmailTemplateSerializer(serializers.ModelSerializer):
    """Writable hotel email templates (guest + hotel notifications)."""

    class Meta:
        model = HotelEmailTemplate
        fields = [
            "id",
            "template_type",
            "subject_en",
            "subject_ru",
            "subject_ky",
            "body_en",
            "body_ru",
            "body_ky",
            "is_active",
            "updated_at",
        ]
        read_only_fields = ["updated_at"]