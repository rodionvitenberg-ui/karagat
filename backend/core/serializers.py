"""DRF serializers for core models (translations + media registry)."""

from rest_framework import serializers

from .models import MediaAsset, Translation


class TranslationSerializer(serializers.ModelSerializer):
    """Admin CRUD for site strings (dictionaries)."""

    class Meta:
        model = Translation
        fields = ["id", "key", "section", "value_en", "value_ru", "value_ky", "updated_at"]


class MediaAssetSerializer(serializers.ModelSerializer):
    """Admin CRUD for the media registry (context.ts keys)."""

    url = serializers.ReadOnlyField()
    file = serializers.FileField(allow_empty_file=False)

    class Meta:
        model = MediaAsset
        fields = ["id", "key", "section", "file", "url", "alt_en", "alt_ru", "alt_ky", "updated_at"]

    def validate_file(self, file):
        from django.conf import settings

        max_size = getattr(settings, "ADMIN_MEDIA_MAX_SIZE", 25 * 1024 * 1024)
        if file.size > max_size:
            raise serializers.ValidationError(
                f"File too large. Max {max_size // (1024 * 1024)} MB."
            )
        return file