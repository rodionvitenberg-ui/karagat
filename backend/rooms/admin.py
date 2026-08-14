from django.contrib import admin

from .models import Booking, Discount, HotelEmailTemplate, Room, RoomType


class RoomInline(admin.TabularInline):
    model = Room
    extra = 0


@admin.register(RoomType)
class RoomTypeAdmin(admin.ModelAdmin):
    list_display = (
        "name_en",
        "slug",
        "base_price",
        "currency",
        "max_guests",
        "sort_order",
        "is_active",
    )
    list_editable = ("sort_order", "is_active", "base_price")
    prepopulated_fields = {"slug": ("name_en",)}
    inlines = [RoomInline]


@admin.register(Room)
class RoomAdmin(admin.ModelAdmin):
    list_display = ("number", "room_type", "floor", "is_active")
    list_filter = ("room_type", "is_active")


@admin.register(Discount)
class DiscountAdmin(admin.ModelAdmin):
    list_display = ("code", "title_en", "percent", "valid_from", "valid_to", "min_nights", "is_active")
    list_filter = ("is_active",)
    search_fields = ("code", "title_en")


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = (
        "full_name",
        "email",
        "room_type",
        "check_in",
        "check_out",
        "nights",
        "adults",
        "children",
        "total_price",
        "status",
    )
    list_filter = ("status", "check_in", "check_out")
    search_fields = ("first_name", "last_name", "email")
    list_editable = ("status",)


@admin.register(HotelEmailTemplate)
class HotelEmailTemplateAdmin(admin.ModelAdmin):
    list_display = ("template_type", "subject_en", "is_active")