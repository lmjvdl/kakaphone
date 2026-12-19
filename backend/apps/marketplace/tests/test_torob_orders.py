from datetime import timedelta

import pytest
from django.conf import settings
from django.utils import timezone
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.catalog.tests.factories import ProductFactory
from apps.orders.models import Order, OrderItem, OrderStatus

URL = "/api/marketplace/torob/v1/orders"
EPOCH = "2020-01-01T00:00:00.000000Z"


def get(token: str | None, params: dict | None = None, version: str = "1"):
    headers = {} if token is None else {"HTTP_X_TOROB_TOKEN": token, "HTTP_X_TOROB_TOKEN_VERSION": version}
    return APIClient().get(URL, params or {"purchase_timestamp_gt": EPOCH, "limit": 10}, **headers)


@pytest.fixture
def tracking(mp):
    mp.order_tracking_enabled = True
    mp.save()
    return mp


def make_order(number: str, status: str = OrderStatus.PAID, clid: str = "abc-123", **extra) -> Order:
    user = User.objects.get_or_create(username="09120000001", defaults={"mobile": "09120000001"})[0]
    order = Order.objects.create(
        number=number, user=user, status=status, torob_clid=clid, receiver_name="علی", receiver_mobile="09123456789", province="تهران",
        city="تهران", postal_code="1234567890", address_line="x", items_total=300_000, discount_amount=50_000, shipping_cost=40_000, total=290_000, **extra,
    )
    OrderItem.objects.create(
        order=order, product=ProductFactory(slug=f"prod-{number}"), title="t", sku="s", brand_name="b", quantity=2, original_price=150_000,
        unit_price=150_000, cost_price=90_000,
    )
    return order


def test_auth_is_required(tracking, signer):
    assert get(None).status_code == 401
    assert get(signer(aud="other.ir")).status_code == 401
    assert get(signer(), version="2").status_code == 401


def test_disabled_switch_is_403(mp, signer):
    assert get(signer()).status_code == 403


def test_bad_params_are_400(tracking, signer):
    token = signer()
    assert get(token, {"limit": 10}).status_code == 400
    assert get(token, {"purchase_timestamp_gt": "nope", "limit": 10}).status_code == 400
    assert get(token, {"purchase_timestamp_gt": EPOCH}).status_code == 400
    assert get(token, {"purchase_timestamp_gt": EPOCH, "limit": 0}).status_code == 400
    assert get(token, {"purchase_timestamp_gt": EPOCH, "limit": 1001}).status_code == 400


def test_order_payload_shape_and_no_cost_price(tracking, signer):
    order = make_order("PK1")
    body = get(signer()).json()
    row = body["data"][0]
    assert body["success"] is True
    assert row["torob_clid"] == "abc-123" and row["status"] == "completed"
    assert row["order_value"] == 250_000 and row["shipping_amount"] == 40_000 and row["phone_number"] == "09123456789"
    assert row["products"] == [{"product_url": f"{settings.FRONTEND_URL.rstrip('/')}/product/prod-PK1", "product_price": 150_000, "quantity": 2}]
    assert row["purchase_timestamp"].endswith("Z") and len(row["purchase_timestamp"]) == len("2025-09-21T10:20:30.456789Z")
    assert "cost_price" not in str(body) and "psp" not in row
    assert order.created_at.year == int(row["purchase_timestamp"][:4])


def test_only_torob_orders_and_resolved_statuses(tracking, signer):
    make_order("PK1", clid="")
    make_order("PK2", status=OrderStatus.PENDING_PAYMENT)
    make_order("PK3", status=OrderStatus.DELIVERED)
    make_order("PK4", status=OrderStatus.CANCELLED)
    rows = get(signer()).json()["data"]
    assert [r["status"] for r in rows] == ["completed", "cancelled"]


def test_cancellation_bumps_last_updated(tracking, signer):
    order = make_order("PK1")
    before = get(signer()).json()["data"][0]
    order.status = OrderStatus.CANCELLED
    order.save(update_fields=["status", "updated_at"])
    after = get(signer()).json()["data"][0]
    assert after["status"] == "cancelled"
    assert after["last_updated_timestamp"] > before["last_updated_timestamp"]
    assert after["purchase_timestamp"] == before["purchase_timestamp"]


def test_pagination_by_timestamp_and_limit(tracking, signer):
    now = timezone.now()
    for i in range(3):
        order = make_order(f"PK{i}")
        Order.objects.filter(pk=order.pk).update(created_at=now - timedelta(hours=3 - i))
    rows = get(signer(), {"purchase_timestamp_gt": EPOCH, "limit": 2}).json()["data"]
    assert len(rows) == 2 and rows[0]["purchase_timestamp"] < rows[1]["purchase_timestamp"]
    rest = get(signer(), {"purchase_timestamp_gt": rows[-1]["purchase_timestamp"], "limit": 2}).json()["data"]
    assert len(rest) == 1
