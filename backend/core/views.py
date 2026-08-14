"""DRF views for core models: translations + media registry."""

from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .management.commands.sync_translations import _pull, _push
from .models import MediaAsset, Translation
from .serializers import MediaAssetSerializer, TranslationSerializer
from .permissions import IsSuperuser


class TranslationViewSet(viewsets.ModelViewSet):
    """Editable site strings. Public GET (for the site), superuser CRUD."""

    queryset = Translation.objects.all()
    serializer_class = TranslationSerializer

    def get_permissions(self):
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return [permissions.AllowAny()]
        return [IsSuperuser()]

    @action(detail=False, methods=["post"])
    def sync(self, request):
        """Sync dictionaries. direction=pull → DB→JSON (export), push → JSON→DB.

        The DB is the source of truth; the JSON files are a deployable snapshot
        for the static site (next-intl). Called from the admin «Словари» UI.
        """
        direction = request.query_params.get("direction", "pull")
        if direction == "pull":
            count = _pull()
            return Response({"status": "ok", "direction": "pull", "written": count})
        if direction == "push":
            created, updated = _push()
            return Response(
                {"status": "ok", "direction": "push", "created": created, "updated": updated}
            )
        return Response(
            {"detail": "direction must be 'pull' or 'push'."},
            status=status.HTTP_400_BAD_REQUEST,
        )


class MediaAssetViewSet(viewsets.ModelViewSet):
    """Media registry. Public GET (resolves context.ts keys), superuser CRUD."""

    queryset = MediaAsset.objects.all()
    serializer_class = MediaAssetSerializer

    def get_permissions(self):
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return [permissions.AllowAny()]
        return [IsSuperuser()]