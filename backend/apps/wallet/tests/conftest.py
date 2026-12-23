from apps.orders.tests.conftest import _clear_cache, address, api, gateway, shipping, user  # noqa: F401 - shared checkout fixtures

import pytest
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.catalog.tests.factories import ProductFactory
from apps.payments.models import PaymentGateway

LIMIT = 400_000_000
SHIPPING = 40_000
ACCOUNT = {"refund_iban": "IR062960000000100324200001", "refund_holder": "علی رضایی", "owner_confirmed": True}


@pytest.fixture
def phone(db):
    """A 900M Toman phone: more than two full payments of the gateway."""
    return ProductFactory(price=900_000_000, cost_price=800_000_000, stock=3, weight_grams=1000)


@pytest.fixture
def limited(gateway) -> PaymentGateway:  # noqa: F811
    gateway.max_amount = LIMIT
    gateway.save()
    return gateway


@pytest.fixture
def admin(db) -> APIClient:
    client = APIClient()
    client.force_authenticate(User.objects.create_superuser(username="root", password="pw-123456"))
    return client
