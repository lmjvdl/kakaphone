from datetime import timedelta

import pytest
from django.db.models import Sum
from django.utils import timezone

from apps.accounting.models import FiscalYear
from apps.accounting.selectors.balances import trial_balance
from apps.accounting.services.fiscal_year import create_fiscal_year
from apps.accounts.models import User
from apps.common.exceptions import DomainError
from apps.orders.models import Order, OrderStatus
from apps.orders.services.status import cancel_abandoned_orders, expire_pending_orders
from apps.payments.models import Payment, PaymentStatus
from apps.payments.services.payment import handle_callback
from apps.wallet.models import TransactionKind, Wallet, WalletTransaction
from apps.wallet.selectors.wallet import wallet_balance
from apps.wallet.services.ledger import deposit_payment, pay_order
from apps.wallet.tests.conftest import ACCOUNT, LIMIT, SHIPPING

TOTAL = 900_000_000 + SHIPPING
pytestmark = pytest.mark.django_db


def order_phone(api, address, product, quantity: int = 1) -> Order:
    api.post("/api/cart/items/", {"product_id": product.pk, "quantity": quantity}, format="json")
    response = api.post("/api/shop/checkout/", {"address_id": address.pk}, format="json")
    assert response.status_code == 201, response.json()
    return Order.objects.get(number=response.json()["data"]["order_number"])


def pay_last(order: Order, status: str = "OK") -> Payment:
    payment = Payment.objects.filter(order=order).latest("pk")
    handle_callback(payment.pk, {"Status": status})
    payment.refresh_from_db()
    order.refresh_from_db()
    return payment


def next_payment(api, order: Order) -> Payment:
    response = api.post(f"/api/shop/orders/{order.number}/pay/", {}, format="json")
    assert response.status_code == 200, response.json()
    return Payment.objects.filter(order=order).latest("pk")


def assert_ledger_is_sound(user: User) -> None:
    """The balance equals the sum of its rows and every row continues from the one before."""
    wallet = Wallet.objects.get(user=user)
    assert (wallet.transactions.aggregate(total=Sum("amount"))["total"] or 0) == wallet.balance
    running = 0
    for row in wallet.transactions.order_by("pk"):
        running += row.amount
        assert row.balance_after == running


def test_small_order_passes_through_the_wallet_unnoticed(api, user, address, phone, shipping, limited) -> None:
    phone.price = 1_000_000
    phone.save()
    order = order_phone(api, address, phone)
    assert pay_last(order).amount == order.total
    assert order.status == OrderStatus.PROCESSING and wallet_balance(user) == 0
    assert list(WalletTransaction.objects.order_by("pk").values_list("kind", "amount")) == [("deposit", order.total), ("order_payment", -order.total)]
    assert_ledger_is_sound(user)


def test_large_order_is_settled_by_itself_when_the_last_step_arrives(api, user, address, phone, shipping, limited) -> None:
    order = order_phone(api, address, phone)
    assert order.total == TOTAL
    amounts = []
    for paid_before in (0, LIMIT, 2 * LIMIT):
        assert order.status == OrderStatus.PENDING_PAYMENT and wallet_balance(user) == paid_before
        if paid_before:
            data = api.get(f"/api/shop/orders/{order.number}/").json()["data"]["payment_progress"]
            assert data["paid"] == paid_before and data["remaining"] == TOTAL - paid_before and sum(data["steps"]) == data["remaining"]
            next_payment(api, order)
        amounts.append(pay_last(order).amount)
    assert amounts == [LIMIT, LIMIT, 100_000_000 + SHIPPING] and sum(amounts) == TOTAL
    assert order.status == OrderStatus.PROCESSING and order.paid_at is not None and wallet_balance(user) == 0
    phone.refresh_from_db()
    assert phone.stock == 2 and phone.sold_count == 1
    assert api.get(f"/api/shop/orders/{order.number}/").json()["data"]["payment_progress"] is None
    assert_ledger_is_sound(user)


def test_repeated_callbacks_never_credit_twice(api, user, address, phone, shipping, limited) -> None:
    order = order_phone(api, address, phone)
    payment = pay_last(order)
    for _ in range(3):
        handle_callback(payment.pk, {"Status": "OK"})
    assert wallet_balance(user) == LIMIT
    deposit_payment(payment)
    assert wallet_balance(user) == LIMIT and WalletTransaction.objects.count() == 1


def test_failed_step_keeps_the_order_and_the_money(api, user, address, phone, shipping, limited) -> None:
    order = order_phone(api, address, phone)
    pay_last(order)
    next_payment(api, order)
    assert pay_last(order, "NOK").status == PaymentStatus.FAILED
    assert order.status == OrderStatus.PENDING_PAYMENT and wallet_balance(user) == LIMIT
    assert next_payment(api, order).amount == LIMIT


def test_two_open_steps_paid_together_leave_the_surplus_in_the_wallet(api, user, address, phone, shipping, limited) -> None:
    order = order_phone(api, address, phone)
    pay_last(order)
    first, second, third = (next_payment(api, order) for _ in range(3))
    for payment in (first, second, third):
        handle_callback(payment.pk, {"Status": "OK"})
    order.refresh_from_db()
    assert order.status == OrderStatus.PROCESSING and wallet_balance(user) == 4 * LIMIT - TOTAL
    assert_ledger_is_sound(user)


def test_part_paid_order_outlives_the_short_expiry_and_a_new_checkout(api, user, address, phone, shipping, limited, settings) -> None:
    order = order_phone(api, address, phone)
    pay_last(order)
    settings.ORDER_PENDING_EXPIRE_MINUTES = 0
    assert expire_pending_orders() == 0
    cancel_abandoned_orders(user)
    order.refresh_from_db()
    assert order.status == OrderStatus.PENDING_PAYMENT
    api.post("/api/cart/items/", {"product_id": phone.pk, "quantity": 1}, format="json")
    for path in ("quote/", ""):
        response = api.post(f"/api/shop/checkout/{path}", {"address_id": address.pk}, format="json")
        assert response.status_code == 400 and order.number in response.json()["message"]
    assert api.get("/api/wallet/").json()["data"] == {"balance": LIMIT, "open_order": order.number}


def test_expired_part_paid_order_leaves_the_money_for_the_next_order(api, user, address, phone, shipping, limited) -> None:
    order = order_phone(api, address, phone)
    pay_last(order)
    Order.objects.filter(pk=order.pk).update(reserved_until=timezone.now() - timedelta(minutes=1))
    assert expire_pending_orders() == 1
    order.refresh_from_db()
    phone.refresh_from_db()
    assert order.status == OrderStatus.CANCELLED and phone.stock == 3 and wallet_balance(user) == LIMIT
    again = order_phone(api, address, phone)
    assert pay_last(again).amount == LIMIT
    next_payment(api, again)
    assert pay_last(again).amount == TOTAL - 2 * LIMIT and again.status == OrderStatus.PROCESSING


def test_balance_that_covers_an_order_pays_it_without_a_gateway(api, user, address, phone, shipping, limited) -> None:
    order = order_phone(api, address, phone)
    pay_last(order)
    api.post(f"/api/shop/orders/{order.number}/cancel/", {}, format="json")
    phone.price = 1_000_000
    phone.save()
    cheap = order_phone(api, address, phone)
    assert cheap.status == OrderStatus.PROCESSING and not cheap.payments.exists()
    assert wallet_balance(user) == LIMIT - cheap.total
    assert_ledger_is_sound(user)


def test_money_for_an_already_cancelled_order_waits_in_the_wallet(api, user, address, phone, shipping, limited) -> None:
    order = order_phone(api, address, phone)
    api.post(f"/api/shop/orders/{order.number}/cancel/", {}, format="json")
    pay_last(order)
    assert order.status == OrderStatus.CANCELLED and wallet_balance(user) == LIMIT


def test_quote_announces_the_steps_and_the_wallet_share(api, user, address, phone, shipping, limited) -> None:
    api.post("/api/cart/items/", {"product_id": phone.pk, "quantity": 1}, format="json")
    quote = api.post("/api/shop/checkout/quote/", {"address_id": address.pk}, format="json").json()["data"]
    assert quote["wallet_balance"] == 0
    option = next(item for item in quote["gateways"] if item["id"] == limited.pk)
    assert option["steps"] == [LIMIT, LIMIT, 100_000_000 + SHIPPING] and option["max_amount"] == LIMIT


def test_commission_is_only_charged_on_what_goes_through_the_gateway(api, user, address, phone, shipping, limited) -> None:
    limited.fee_percent = 1
    limited.save()
    order = order_phone(api, address, phone)
    assert order.gateway_fee == 9_000_000
    pay_last(order)
    api.post(f"/api/shop/orders/{order.number}/cancel/", {}, format="json")
    again = order_phone(api, address, phone)
    assert again.gateway_fee == (TOTAL - LIMIT) // 100 and again.total == TOTAL + again.gateway_fee


def test_wallet_never_goes_below_zero(api, user, address, phone, shipping, limited) -> None:
    from apps.wallet.services.ledger import _move

    order = order_phone(api, address, phone)
    assert pay_order(order) is False
    with pytest.raises(DomainError):
        _move(user, -1, TransactionKind.PAYOUT, order=order)
    assert not WalletTransaction.objects.exists()


def test_books_match_the_wallets_through_pay_and_cancel(api, user, address, phone, shipping, limited) -> None:
    import jdatetime

    create_fiscal_year(jdatetime.date.fromgregorian(date=timezone.localdate()).year)

    def balance(code: str) -> int:
        """Debit minus credit."""
        rows = {row.account.code: row for row in trial_balance(fiscal_year_id=FiscalYear.objects.get().pk)}
        return rows[code].debit - rows[code].credit if code in rows else 0

    order = order_phone(api, address, phone)
    pay_last(order)
    assert balance("1104") == LIMIT and balance("2107") == -LIMIT
    for _ in range(2):
        next_payment(api, order)
        pay_last(order)
    assert balance("1104") == TOTAL and balance("2107") == 0 and balance("4101") == -900_000_000
    assert api.post(f"/api/shop/orders/{order.number}/cancel/", ACCOUNT, format="json").status_code == 200
    assert balance("4101") == 0 and balance("5101") == 0 and balance("2107") == 0 and balance("2106") == -TOTAL
    assert wallet_balance(user) == 0
    assert_ledger_is_sound(user)


def test_nobody_pays_someone_elses_order(api, address, phone, shipping, limited) -> None:
    from rest_framework.test import APIClient

    order = order_phone(api, address, phone)
    stranger = APIClient()
    stranger.force_authenticate(User.objects.create(username="09130000000", mobile="09130000000"))
    assert stranger.post(f"/api/shop/orders/{order.number}/pay/", {}, format="json").status_code == 404
