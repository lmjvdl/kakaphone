from django.db import transaction
from django.utils import timezone

from apps.accounts.models import User
from apps.common.exceptions import DomainError
from apps.common.realtime import publish_event
from apps.orders.models import Order, OrderStatus
from apps.wallet import messages
from apps.wallet.models import WalletWithdrawal, WithdrawalStatus
from apps.wallet.services.ledger import give_back_withdrawal, hold_withdrawal, lock_wallet


@transaction.atomic
def request_withdrawal(user: User, amount: int, iban: str, holder: str) -> WalletWithdrawal:
    """Ask for wallet money back; refused while a part-paid order is counting on the balance."""
    if amount <= 0:
        raise DomainError(messages.AMOUNT_INVALID)
    wallet = lock_wallet(user)
    if Order.objects.filter(user=user, status=OrderStatus.PENDING_PAYMENT, reserved_until__isnull=False).exists():
        raise DomainError(messages.WITHDRAWAL_ORDER_OPEN)
    if wallet.balance < amount:
        raise DomainError(messages.INSUFFICIENT)
    withdrawal = WalletWithdrawal.objects.create(wallet=wallet, amount=amount, iban=iban, holder=holder)
    hold_withdrawal(withdrawal)
    transaction.on_commit(lambda: publish_event("pending_withdrawals", f"درخواست برداشت {amount:,} تومان از کیف پول ثبت شد."))
    return withdrawal


def _pending(withdrawal_id: int) -> WalletWithdrawal:
    withdrawal = WalletWithdrawal.objects.select_for_update().get(pk=withdrawal_id)
    if withdrawal.status != WithdrawalStatus.PENDING:
        raise DomainError(messages.WITHDRAWAL_DONE)
    return withdrawal


@transaction.atomic
def mark_withdrawal_paid(withdrawal_id: int, reference: str) -> WalletWithdrawal:
    """Staff transferred the money to the customer's account."""
    if not reference.strip():
        raise DomainError(messages.REFERENCE_REQUIRED)
    withdrawal = _pending(withdrawal_id)
    withdrawal.status, withdrawal.reference, withdrawal.decided_at = WithdrawalStatus.PAID, reference.strip(), timezone.now()
    withdrawal.save(update_fields=["status", "reference", "decided_at", "updated_at"])
    return withdrawal


@transaction.atomic
def reject_withdrawal(withdrawal_id: int, response: str) -> WalletWithdrawal:
    """Refuse the request and put its amount back into the wallet."""
    if not response.strip():
        raise DomainError(messages.REASON_REQUIRED)
    withdrawal = _pending(withdrawal_id)
    withdrawal.status, withdrawal.response, withdrawal.decided_at = WithdrawalStatus.REJECTED, response.strip(), timezone.now()
    withdrawal.save(update_fields=["status", "response", "decided_at", "updated_at"])
    give_back_withdrawal(withdrawal)
    return withdrawal
