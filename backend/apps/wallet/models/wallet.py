from django.conf import settings
from django.db import models
from django.db.models import Q

from apps.common.models import TimeStampedModel


class Wallet(TimeStampedModel):
    """Money the shop holds for a customer (integer Toman). The balance only changes together with a ledger row."""

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="wallet")
    balance = models.BigIntegerField(default=0)

    class Meta:
        constraints = [models.CheckConstraint(condition=Q(balance__gte=0), name="wallet_balance_non_negative")]

    def __str__(self) -> str:
        return f"wallet of {self.user_id}"


class TransactionKind(models.TextChoices):
    DEPOSIT = "deposit", "واریز از درگاه پرداخت"
    ORDER_PAYMENT = "order_payment", "پرداخت سفارش"
    ORDER_REFUND = "order_refund", "بازگشت وجه سفارش لغو‌شده"
    PAYOUT = "payout", "برداشت به حساب بانکی"
    PAYOUT_RETURN = "payout_return", "برگشت درخواست برداشت"


class WalletTransaction(models.Model):
    """One immutable ledger row: a signed amount and the balance right after it.

    The unique constraints make each business event count once, however often its callback or task is repeated.
    """

    wallet = models.ForeignKey(Wallet, on_delete=models.PROTECT, related_name="transactions")
    kind = models.CharField(max_length=15, choices=TransactionKind.choices)
    amount = models.BigIntegerField(help_text="Positive when money enters the wallet, negative when it leaves.")
    balance_after = models.BigIntegerField()
    payment = models.ForeignKey("payments.Payment", null=True, blank=True, on_delete=models.PROTECT, related_name="wallet_transactions")
    order = models.ForeignKey("orders.Order", null=True, blank=True, on_delete=models.PROTECT, related_name="wallet_transactions")
    withdrawal = models.ForeignKey("wallet.WalletWithdrawal", null=True, blank=True, on_delete=models.PROTECT, related_name="transactions")
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ("-id",)
        constraints = [
            models.CheckConstraint(condition=~Q(amount=0), name="wallet_tx_amount_not_zero"),
            models.CheckConstraint(condition=Q(balance_after__gte=0), name="wallet_tx_balance_non_negative"),
            models.UniqueConstraint(fields=["payment"], condition=Q(kind="deposit"), name="uniq_wallet_deposit_per_payment"),
            models.UniqueConstraint(fields=["order", "kind"], condition=Q(order__isnull=False) & ~Q(kind="deposit"), name="uniq_wallet_tx_per_order_kind"),
            models.UniqueConstraint(fields=["withdrawal", "kind"], condition=Q(withdrawal__isnull=False), name="uniq_wallet_tx_per_withdrawal_kind"),
        ]


class WithdrawalStatus(models.TextChoices):
    PENDING = "pending", "در انتظار واریز"
    PAID = "paid", "واریز شد"
    REJECTED = "rejected", "رد شد"


class WalletWithdrawal(TimeStampedModel):
    """A customer's request to get wallet money back; the amount leaves the wallet at once so it cannot be spent twice."""

    wallet = models.ForeignKey(Wallet, on_delete=models.PROTECT, related_name="withdrawals")
    amount = models.BigIntegerField()
    iban = models.CharField(max_length=26)
    holder = models.CharField(max_length=100)
    status = models.CharField(max_length=10, choices=WithdrawalStatus.choices, default=WithdrawalStatus.PENDING, db_index=True)
    reference = models.CharField(max_length=100, blank=True)
    response = models.CharField(max_length=500, blank=True, help_text="Shown to the customer when the request is refused.")
    decided_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ("-created_at",)
        constraints = [models.CheckConstraint(condition=Q(amount__gt=0), name="withdrawal_amount_positive")]
