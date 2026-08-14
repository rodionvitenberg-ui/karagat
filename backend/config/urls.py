"""
URL configuration for config project.

Root URLconf — routes admin, DRF API, auth, and (in DEBUG) media files.
"""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("django-admin/", admin.site.urls),
    path("api/", include("api.urls")),
    path("api/hotel/", include("rooms.urls")),
    path("api-auth/", include("rest_framework.urls")),
]

# Serve media in development (uploaded via the admin). In production Nginx/CDN.
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)