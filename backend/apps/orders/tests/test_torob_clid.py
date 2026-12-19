import pytest

from apps.orders.services.checkout import valid_torob_clid
from apps.payments.models import Payment


@pytest.mark.parametrize("raw,expected", [("abc-1_X", "abc-1_X"), ("", ""), ("a" * 65, ""), ("bad id", ""), ("x;y", ""), ("é", "")])
def test_valid_torob_clid(raw, expected):
    assert valid_torob_clid(raw) == expected


def test_checkout_saves_the_click_id_from_the_header(api, address, product, shipping, gateway):
    api.post("/api/cart/items/", {"product_id": product.pk, "quantity": 1}, format="json")
    response = api.post("/api/shop/checkout/", {"address_id": address.pk}, format="json", HTTP_X_TOROB_CLID="click-42")
    assert response.status_code == 201, response.content
    from apps.orders.models import Order

    assert Order.objects.get().torob_clid == "click-42"
    assert Payment.objects.count() == 1
