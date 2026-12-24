from decimal import Decimal

from django.db import transaction
from django.utils import timezone
from rest_framework import serializers

from .models import Market, Product, Purchase, PurchaseItem


def get_or_create_by_name(model, name):
    """Reaproveita o registro mesmo que mudem maiúsculas ou espaços."""
    name = " ".join(name.split())
    # O iexact do SQLite não ignora maiúsculas em letras com acento ("Café" e "CAFÉ").
    # shortcut: lê todos os nomes a cada busca; com milhares, guardar o nome normalizado.
    for record in model.objects.all():
        if record.name.casefold() == name.casefold():
            return record
    return model.objects.create(name=name)


class PurchaseItemSerializer(serializers.ModelSerializer):
    product = serializers.CharField(source="product.name", max_length=200)
    quantity = serializers.DecimalField(
        max_digits=10,
        decimal_places=3,
        min_value=Decimal("0.001"),
        default=Decimal("1"),
        coerce_to_string=False,
    )
    unit_price = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=Decimal("0.01"),
        coerce_to_string=False,
    )
    total = serializers.DecimalField(
        max_digits=20, decimal_places=2, read_only=True, coerce_to_string=False
    )

    class Meta:
        model = PurchaseItem
        fields = ["id", "product", "quantity", "unit_price", "total"]


class PurchaseSerializer(serializers.ModelSerializer):
    market = serializers.CharField(source="market.name", max_length=150)
    items = PurchaseItemSerializer(many=True, allow_empty=False)
    total = serializers.SerializerMethodField()

    class Meta:
        model = Purchase
        fields = ["id", "market", "purchased_on", "items", "total"]

    def get_total(self, purchase):
        return sum(item.total for item in purchase.items.all())

    def validate_purchased_on(self, value):
        if value > timezone.localdate():
            raise serializers.ValidationError("A data da compra não pode ser no futuro.")
        return value

    @transaction.atomic
    def create(self, validated_data):
        purchase = Purchase.objects.create(
            market=get_or_create_by_name(Market, validated_data["market"]["name"]),
            purchased_on=validated_data["purchased_on"],
        )
        for item in validated_data["items"]:
            PurchaseItem.objects.create(
                purchase=purchase,
                product=get_or_create_by_name(Product, item["product"]["name"]),
                quantity=item["quantity"],
                unit_price=item["unit_price"],
            )
        return purchase
