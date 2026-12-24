from datetime import timedelta

from django.test import TestCase
from django.urls import reverse
from django.utils import timezone

from .models import Market, Product, Purchase


class PurchasesApiTests(TestCase):
    def buy(self, market="Mercado A", day="2026-11-01", items=None):
        if items is None:
            items = [{"product": "Arroz 5kg", "quantity": 1, "unit_price": 20}]
        return self.client.post(
            reverse("purchase_list"),
            {"market": market, "purchased_on": day, "items": items},
            content_type="application/json",
        )

    def test_creates_purchase_with_items_and_total(self):
        response = self.buy(
            items=[
                {"product": "Arroz 5kg", "quantity": 2, "unit_price": 25.90},
                {"product": "Queijo", "quantity": 0.485, "unit_price": 49.90},
            ]
        )

        self.assertEqual(response.status_code, 201, response.content)
        data = response.json()
        self.assertEqual([item["total"] for item in data["items"]], [51.80, 24.20])
        self.assertEqual(data["total"], 76.00)

    def test_reuses_market_and_product_ignoring_case_and_spaces(self):
        self.buy()
        self.buy(
            market="  mercado   a ",
            items=[{"product": "ARROZ  5KG", "unit_price": 22}],
        )

        self.assertEqual(Market.objects.count(), 1)
        self.assertEqual(Product.objects.count(), 1)

    def test_reuses_accented_names_ignoring_case(self):
        self.buy(market="São João", items=[{"product": "Café Pilão", "unit_price": 20}])
        self.buy(market="SÃO JOÃO", items=[{"product": "CAFÉ PILÃO", "unit_price": 22}])

        self.assertEqual(Market.objects.get().name, "São João")
        self.assertEqual(Product.objects.get().name, "Café Pilão")

    def test_rejects_invalid_purchases_without_saving_anything(self):
        tomorrow = (timezone.localdate() + timedelta(days=1)).isoformat()

        self.assertEqual(self.buy(items=[]).status_code, 400)
        self.assertEqual(self.buy(day=tomorrow).status_code, 400)
        self.assertEqual(
            self.buy(items=[{"product": "Arroz", "unit_price": 0}]).status_code, 400
        )
        self.assertEqual(Purchase.objects.count(), 0)
        self.assertEqual(Product.objects.count(), 0)

    def test_deletes_purchase(self):
        purchase_id = self.buy().json()["id"]

        response = self.client.delete(reverse("purchase_detail", args=[purchase_id]))

        self.assertEqual(response.status_code, 204)
        self.assertEqual(self.client.get(reverse("product_list")).json(), [])

    def test_product_list_shows_how_much_the_price_changed(self):
        # A compra mais nova é cadastrada primeiro: o que vale é a data da compra.
        self.buy(market="Mercado B", day="2026-12-01", items=[{"product": "Arroz 5kg", "unit_price": 25}])
        self.buy(day="2026-11-01")

        product = self.client.get(reverse("product_list")).json()[0]

        self.assertEqual(product["first_price"], 20)
        self.assertEqual(product["last_price"], 25)
        self.assertEqual(product["last_market"], "Mercado B")
        self.assertEqual(product["times_bought"], 2)
        self.assertEqual(product["change_percentage"], 25)

    def test_product_history_is_grouped_by_market(self):
        self.buy(day="2026-11-01")
        self.buy(market="Mercado B", day="2026-12-01")
        product = Product.objects.get()

        data = self.client.get(reverse("product_history", args=[product.pk])).json()

        self.assertEqual([item["store"] for item in data["stores"]], ["Mercado A", "Mercado B"])
        self.assertEqual(
            data["stores"][0]["history"],
            [{"price": 20.0, "recorded_at": "2026-11-01T12:00:00-03:00"}],
        )

    def test_unknown_product_returns_404(self):
        response = self.client.get(reverse("product_history", args=[9999]))

        self.assertEqual(response.status_code, 404)
