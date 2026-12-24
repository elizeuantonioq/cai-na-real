from django.urls import path

from .views import PurchaseDetailView, PurchaseListView, product_history, product_list


urlpatterns = [
    path("purchases/", PurchaseListView.as_view(), name="purchase_list"),
    path("purchases/<int:pk>/", PurchaseDetailView.as_view(), name="purchase_detail"),
    path("products/", product_list, name="product_list"),
    path("products/<int:product_id>/history/", product_history, name="product_history"),
]
