import pytest

from apps.reports.selectors.others import live_counters
from apps.wallet import messages
from apps.wallet.models import WalletWithdrawal
from apps.wallet.selectors.wallet import wallet_balance
from apps.wallet.tests.conftest import ACCOUNT, LIMIT
from apps.wallet.tests.test_split_payment import assert_ledger_is_sound, order_phone, pay_last

pytestmark = pytest.mark.django_db
URL = "/api/wallet/withdrawals/"


@pytest.fixture
def order(api, address, phone, shipping, limited):
    """A part-paid order: 400M Toman is in the wallet."""
    order = order_phone(api, address, phone)
    pay_last(order)
    return order


@pytest.fixture
def free_balance(api, order) -> None:
    api.post(f"/api/shop/orders/{order.number}/cancel/", {}, format="json")


def ask(api, amount: int, **changes):
    return api.post(URL, {"amount": amount, **ACCOUNT, **changes}, format="json")


def test_money_promised_to_an_open_order_cannot_be_withdrawn(api, order) -> None:
    assert ask(api, 1_000).json()["message"] == messages.WITHDRAWAL_ORDER_OPEN


def test_withdrawal_holds_the_amount_at_once(api, user, free_balance) -> None:
    assert ask(api, LIMIT + 1).status_code == 400
    assert ask(api, 100, refund_iban="IR12").status_code == 400
    assert ask(api, 100, owner_confirmed=False).status_code == 400
    assert ask(api, 300_000_000).status_code == 201
    assert wallet_balance(user) == 100_000_000 and ask(api, 200_000_000).status_code == 400
    assert live_counters()["pending_withdrawals"] == 1
    assert_ledger_is_sound(user)


def test_staff_pay_or_refuse_once(api, admin, user, free_balance) -> None:
    ask(api, 100_000_000)
    ask(api, 50_000_000)
    second, first = WalletWithdrawal.objects.all()
    base = "/api/admin/wallet/withdrawals/"
    assert admin.post(f"{base}{first.pk}/paid/", {}, format="json").status_code == 400
    assert admin.post(f"{base}{first.pk}/paid/", {"reference": "T1"}, format="json").status_code == 200
    assert admin.post(f"{base}{first.pk}/reject/", {"response": "x"}, format="json").status_code == 400
    assert admin.post(f"{base}{second.pk}/reject/", {"response": "شبا به نام شما نیست"}, format="json").status_code == 200
    assert admin.post(f"{base}{second.pk}/reject/", {"response": "x"}, format="json").status_code == 400
    assert wallet_balance(user) == LIMIT - 100_000_000
    assert_ledger_is_sound(user)


def test_statements_are_private_and_wallets_are_read_only_for_staff(api, admin, user, order) -> None:
    rows = api.get("/api/wallet/transactions/").json()["data"]["results"]
    assert [(row["kind"], row["amount"], row["order_number"]) for row in rows] == [("deposit", LIMIT, order.number)]
    wallets = admin.get("/api/admin/wallet/wallets/").json()["data"]["results"]
    assert wallets[0]["balance"] == LIMIT and wallets[0]["mobile"] == user.mobile
    assert admin.get(f"/api/admin/wallet/wallets/{wallets[0]['id']}/transactions/").json()["data"]["count"] == 1
    assert admin.patch(f"/api/admin/wallet/wallets/{wallets[0]['id']}/", {"balance": 1}, format="json").status_code == 405
    assert api.get("/api/admin/wallet/wallets/").status_code == 403
