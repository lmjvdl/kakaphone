"""Real parallel requests; only meaningful on PostgreSQL, where rows are locked (CI runs there)."""
from concurrent.futures import ThreadPoolExecutor

import pytest
from django.db import connection, connections

from apps.orders.models import Order, OrderStatus
from apps.payments.models import Payment, PaymentGateway
from apps.payments.services.payment import handle_callback
from apps.wallet.models import WalletTransaction
from apps.wallet.selectors.wallet import wallet_balance
from apps.wallet.services.withdrawal import request_withdrawal
from apps.wallet.tests.test_split_payment import assert_ledger_is_sound

pytestmark = [pytest.mark.django_db(transaction=True, serialized_rollback=True), pytest.mark.skipif(connection.vendor != "postgresql", reason="needs row locks")]


def in_parallel(function, arguments: list) -> list:
    def call(argument):
        try:
            return function(argument)
        except Exception as error:  # noqa: BLE001 - the outcome of every thread is inspected
            return error
        finally:
            connections.close_all()

    with ThreadPoolExecutor(len(arguments)) as pool:
        return list(pool.map(call, arguments))


@pytest.fixture
def order(user) -> Order:
    return Order.objects.create(number="PK1", user=user, receiver_mobile="09120000000", items_total=1000, total=1000, shipping_is_pickup=True)


@pytest.fixture
def payments(order) -> list[Payment]:
    gateway = PaymentGateway.objects.create(kind="fake", title="f")
    return [Payment.objects.create(order=order, gateway=gateway, amount=400) for _ in range(3)]


def test_parallel_callbacks_credit_each_payment_once_and_settle_once(user, order, payments) -> None:
    outcomes = in_parallel(lambda pk: handle_callback(pk, {"Status": "OK"}), [payment.pk for payment in payments] * 4)
    assert not [outcome for outcome in outcomes if isinstance(outcome, Exception)]
    order.refresh_from_db()
    assert order.status == OrderStatus.PAID and wallet_balance(user) == 200
    assert WalletTransaction.objects.filter(kind="deposit").count() == 3 and WalletTransaction.objects.filter(kind="order_payment").count() == 1
    assert_ledger_is_sound(user)


def test_parallel_withdrawals_cannot_overdraw(user, order, payments) -> None:
    for payment in payments:
        handle_callback(payment.pk, {"Status": "OK"})
    outcomes = in_parallel(lambda amount: request_withdrawal(user, amount, "IR", "x"), [150] * 6)
    assert len([outcome for outcome in outcomes if not isinstance(outcome, Exception)]) == 1
    assert wallet_balance(user) == 50
    assert_ledger_is_sound(user)
