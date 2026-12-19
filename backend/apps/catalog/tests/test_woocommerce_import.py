from io import BytesIO

import pytest
from django.core.management import call_command
from PIL import Image

from apps.catalog.models import Product
from apps.catalog.services.woocommerce_import import html_to_text, import_product, pick_category


def _png() -> bytes:
    buffer = BytesIO()
    Image.new("RGB", (8, 8), "white").save(buffer, format="PNG")
    return buffer.getvalue()


def _payload(**overrides) -> dict:
    data = {
        "id": 77, "name": "گوشی سامسونگ A17", "slug": "%da%af%d9%88%d8%b4%db%8c-a17", "short_description": "<p>کوتاه</p>",
        "description": "<div><div>رنگ</div><div>مشکی</div></div>", "prices": {"regular_price": "20000000", "price": "18000000"},
        "categories": [{"name": "سامسونگ"}], "brands": [{"name": "samsung"}], "images": [{"src": "https://old.example/a.jpg"}], "is_in_stock": True,
    }
    return {**data, **overrides}


@pytest.mark.django_db
def test_import_maps_price_discount_images_and_stock() -> None:
    call_command("seed_catalog")
    product, created = import_product(_payload(), fetch=lambda url: _png())
    assert created and product.price == 20_000_000 and product.discount_percent == 10
    assert product.category.slug == "samsung-phones" and product.brand.slug == "samsung" and product.slug == "گوشی-a17"
    product.refresh_from_db()
    assert product.images.count() == 1 and product.stock == 1 and product.description == "رنگ\nمشکی"


@pytest.mark.django_db
def test_import_is_idempotent_and_out_of_stock_has_no_stock() -> None:
    call_command("seed_catalog")
    import_product(_payload(is_in_stock=False), fetch=lambda url: _png())
    _, created = import_product(_payload(), fetch=lambda url: _png())
    assert not created and Product.objects.count() == 1 and Product.objects.get().stock == 0


def test_text_and_category_rules() -> None:
    assert html_to_text("<div>a&nbsp;b</div><div>c</div>") == "a b\nc"
    assert pick_category("پاوربانک باسئوس", []) == "power-banks"
    assert pick_category("چیز دیگر", []) == "phone-accessories"
