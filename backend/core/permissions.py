"""DRF permission classes for the admin API (single-superuser model)."""

from rest_framework.permissions import BasePermission


class IsSuperuser(BasePermission):
    """Allow access only to Django superusers (admin.karagat.kg)."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_superuser)