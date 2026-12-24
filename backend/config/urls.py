from django.contrib import admin
from django.urls import include, path


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("promo_alerts.urls")),
    path("api/", include("purchases.urls")),
]