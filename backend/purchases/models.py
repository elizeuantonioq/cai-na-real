from decimal import Decimal

from django.core.validators import MinValueValidator
from django.db import models


class Market(models.Model):
    name = models.CharField("mercado", max_length=150, unique=True)

    class Meta:
        verbose_name = "mercado"
        verbose_name_plural = "mercados"
        ordering = ["name"]

    def __str__(self):
        return self.name


class Product(models.Model):
    name = models.CharField("produto", max_length=200, unique=True)

    class Meta:
        verbose_name = "produto"
        verbose_name_plural = "produtos"
        ordering = ["name"]

    def __str__(self):
        return self.name


class Purchase(models.Model):
    market = models.ForeignKey(
        Market,
        on_delete=models.PROTECT,
        related_name="purchases",
        verbose_name="mercado",
    )
    purchased_on = models.DateField("data da compra")
    created_at = models.DateTimeField("cadastrada em", auto_now_add=True)

    class Meta:
        verbose_name = "compra"
        verbose_name_plural = "compras"
        ordering = ["-purchased_on", "-id"]

    def __str__(self):
        return f"{self.market} em {self.purchased_on:%d/%m/%Y}"


class PurchaseItem(models.Model):
    purchase = models.ForeignKey(
        Purchase,
        on_delete=models.CASCADE,
        related_name="items",
        verbose_name="compra",
    )
    product = models.ForeignKey(
        Product,
        on_delete=models.PROTECT,
        related_name="purchase_items",
        verbose_name="produto",
    )
    # Três casas decimais por causa de itens pesados, como 0,485 kg de queijo.
    quantity = models.DecimalField(
        "quantidade",
        max_digits=10,
        decimal_places=3,
        default=Decimal("1"),
        validators=[MinValueValidator(Decimal("0.001"))],
    )
    unit_price = models.DecimalField(
        "preço unitário",
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))],
    )

    class Meta:
        verbose_name = "item da compra"
        verbose_name_plural = "itens da compra"
        ordering = ["id"]

    def __str__(self):
        return f"{self.product}: R$ {self.unit_price}"

    @property
    def total(self):
        return (self.quantity * self.unit_price).quantize(Decimal("0.01"))
