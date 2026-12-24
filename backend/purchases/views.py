from datetime import datetime, time

from django.db.models import Prefetch
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Product, Purchase, PurchaseItem
from .serializers import PurchaseSerializer


PURCHASES = Purchase.objects.select_related("market").prefetch_related("items__product")
ITEMS_BY_DATE = PurchaseItem.objects.select_related("purchase__market").order_by(
    "purchase__purchased_on", "id"
)


class PurchaseListView(generics.ListCreateAPIView):
    """GET lista as compras; POST cadastra uma compra com seus itens."""

    queryset = PURCHASES
    serializer_class = PurchaseSerializer


class PurchaseDetailView(generics.RetrieveDestroyAPIView):
    """GET mostra uma compra; DELETE apaga."""

    queryset = PURCHASES
    serializer_class = PurchaseSerializer


@api_view(["GET"])
def product_list(request):
    """Cada produto comprado, com o primeiro preço, o último e quanto mudou."""
    products = Product.objects.filter(purchase_items__isnull=False).distinct()
    products = products.prefetch_related(
        Prefetch("purchase_items", queryset=ITEMS_BY_DATE, to_attr="items_by_date")
    )

    data = []
    for product in products:
        first, last = product.items_by_date[0], product.items_by_date[-1]
        change = (last.unit_price - first.unit_price) / first.unit_price * 100
        data.append(
            {
                "id": product.pk,
                "name": product.name,
                "times_bought": len(product.items_by_date),
                "first_price": first.unit_price,
                "last_price": last.unit_price,
                "last_market": last.purchase.market.name,
                "last_purchased_on": last.purchase.purchased_on,
                "change_percentage": round(change, 1),
            }
        )

    return Response(data)


@api_view(["GET"])
def product_history(request, product_id):
    """Preços do produto por mercado, no formato que o gráfico do site já usa."""
    product = get_object_or_404(Product, pk=product_id)

    markets = {}
    for item in ITEMS_BY_DATE.filter(product=product):
        # Meio-dia no horário local: só a data faria o navegador mostrar o dia anterior.
        recorded_at = timezone.make_aware(
            datetime.combine(item.purchase.purchased_on, time(hour=12))
        )
        markets.setdefault(item.purchase.market.name, []).append(
            {"price": item.unit_price, "recorded_at": recorded_at.isoformat()}
        )

    return Response(
        {
            "product": product.name,
            "stores": [
                {"store": market, "history": history} for market, history in markets.items()
            ],
        }
    )
