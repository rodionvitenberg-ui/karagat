from django.contrib import admin

from .models import (
    Booking,
    EmailTemplate,
    MediaAsset,
    MenuCategory,
    MenuItem,
    Translation,
)


class MenuItemInline(admin.TabularInline):
    model = MenuItem
    extra = 0


@admin.register(MenuCategory)
class MenuCategoryAdmin(admin.ModelAdmin):
    list_display = ("name_en", "name_el", "sort_order", "is_active")
    list_editable = ("sort_order", "is_active")
    inlines = [MenuItemInline]


@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = ("name_en", "category", "price", "sort_order", "is_active")
    list_filter = ("category", "is_active")


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("full_name", "email", "date", "time", "guests", "status")
    list_filter = ("status", "date")
    search_fields = ("first_name", "last_name", "email")
    list_editable = ("status",)


@admin.register(EmailTemplate)
class EmailTemplateAdmin(admin.ModelAdmin):
    list_display = ("template_type", "subject_en", "is_active")


@admin.register(Translation)
class TranslationAdmin(admin.ModelAdmin):
    list_display = ("key", "section", "value_en", "value_ru", "value_ky")
    search_fields = ("key", "section", "value_en", "value_ru", "value_ky", "value_el")
    list_filter = ("section",)


@admin.register(MediaAsset)
class MediaAssetAdmin(admin.ModelAdmin):
    list_display = ("key", "section", "file", "updated_at")
    search_fields = ("key", "section", "alt_en", "alt_ru", "alt_ky")
    list_filter = ("section",)
