from django.utils import timezone

from apps.accounting.models import Account, JournalEntry
from apps.accounting.posting.safe import try_post
from apps.accounting.services.journal import LineInput, SourceRef, post_entry

GATEWAY_CLEARING, CUSTOMER_WALLETS, REFUNDS_PAYABLE = "1104", "2107", "2106"


def post_wallet_transaction(transaction_id: int) -> JournalEntry | None:
    """Money entering or leaving customers' wallets; paying an order and its reversal are booked with the sale itself."""
    from apps.wallet.models import TransactionKind, WalletTransaction

    # kind -> (debit, credit)
    accounts = {
        TransactionKind.DEPOSIT: (GATEWAY_CLEARING, CUSTOMER_WALLETS),
        TransactionKind.PAYOUT: (CUSTOMER_WALLETS, REFUNDS_PAYABLE),
        TransactionKind.PAYOUT_RETURN: (REFUNDS_PAYABLE, CUSTOMER_WALLETS),
    }
    entry = WalletTransaction.objects.get(pk=transaction_id)
    if entry.kind not in accounts:
        return None
    source = SourceRef("wallet_transaction", str(transaction_id), "posted")

    def build() -> JournalEntry:
        debit, credit = (Account.objects.get(code=code) for code in accounts[entry.kind])
        amount = abs(entry.amount)
        return post_entry(
            entry_date=timezone.localdate(entry.created_at), description=f"کیف پول: {entry.get_kind_display()}",
            lines=[LineInput(debit, debit=amount), LineInput(credit, credit=amount)], source=source,
        )

    return try_post(source, build)
