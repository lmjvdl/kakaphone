from django.db import transaction

from apps.accounting.posting.wallet import post_wallet_transaction
from apps.accounts.models import User
from apps.common.exceptions import DomainError
from apps.orders.models import Order
from apps.payments.models import Payment
from apps.wallet import messages
from apps.wallet.models import TransactionKind, Wallet, WalletTransaction, WalletWithdrawal

# Lock order everywhere: payment, then order, then wallet. Taking them in another order can deadlock.


def lock_wallet(user: User) -> Wallet:
    """The customer's wallet, created on first use and locked until the transaction ends."""
    Wallet.objects.get_or_create(user=user)
    return Wallet.objects.select_for_update().get(user=user)


def _move(user: User, amount: int, kind: str, **links: Payment | Order | WalletWithdrawal) -> WalletTransaction:
    """Change the balance and write its ledger row as one step; refuses to go below zero."""
    wallet = lock_wallet(user)
    balance = wallet.balance + amount
    if balance < 0:
        raise DomainError(messages.INSUFFICIENT)
    wallet.balance = balance
    wallet.save(update_fields=["balance", "updated_at"])
    entry = WalletTransaction.objects.create(wallet=wallet, kind=kind, amount=amount, balance_after=balance, **links)
    post_wallet_transaction(entry.pk)
    return entry


@transaction.atomic
def deposit_payment(payment: Payment) -> WalletTransaction:
    """Credit a verified gateway payment; repeating it for the same payment returns the first row."""
    lock_wallet(payment.order.user)
    existing = WalletTransaction.objects.filter(payment=payment, kind=TransactionKind.DEPOSIT).first()
    return existing or _move(payment.order.user, payment.amount, TransactionKind.DEPOSIT, payment=payment, order=payment.order)


@transaction.atomic
def pay_order(order: Order) -> bool:
    """Take the whole order total out of the wallet; False (and nothing changes) while the balance is too small."""
    if lock_wallet(order.user).balance < order.total:
        return False
    if order.total > 0:
        _move(order.user, -order.total, TransactionKind.ORDER_PAYMENT, order=order)
    return True


@transaction.atomic
def return_order_money(order: Order) -> None:
    """A cancelled order's money passes through the wallet on its way to the customer's bank account, so both ledgers stay complete."""
    if not WalletTransaction.objects.filter(order=order, kind=TransactionKind.ORDER_PAYMENT).exists():
        return
    _move(order.user, order.total, TransactionKind.ORDER_REFUND, order=order)
    _move(order.user, -order.total, TransactionKind.PAYOUT, order=order)


@transaction.atomic
def hold_withdrawal(withdrawal: WalletWithdrawal) -> WalletTransaction:
    return _move(withdrawal.wallet.user, -withdrawal.amount, TransactionKind.PAYOUT, withdrawal=withdrawal)


@transaction.atomic
def give_back_withdrawal(withdrawal: WalletWithdrawal) -> WalletTransaction:
    return _move(withdrawal.wallet.user, withdrawal.amount, TransactionKind.PAYOUT_RETURN, withdrawal=withdrawal)
