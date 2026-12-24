from django.contrib import admin

from .models import Market, Product, Purchase, PurchaseItem


class PurchaseItemInline(admin.TabularInline):
    model = PurchaseItem
    extra = 1


@admin.register(Purchase)
class PurchaseAdmin(admin.ModelAdmin):
    list_display = ["market", "purchased_on"]
    list_filter = ["market"]
    date_hierarchy = "purchased_on"
    inlines = [PurchaseItemInline]


@admin.register(Market)
class MarketAdmin(admin.ModelAdmin):
    search_fields = ["name"]


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    search_fields = ["name"]
