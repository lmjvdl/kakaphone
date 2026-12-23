from apps.accounts.models import User
from apps.orders.models import Order
from apps.wallet.models import TransactionKind, Wallet, WalletTransaction


def wallet_balance(user: User) -> int:
    """Toman the customer has in the wallet (0 before the first deposit)."""
    return Wallet.objects.filter(user=user).values_list("balance", flat=True).first() or 0


def paid_from_wallet(order: Order) -> bool:
    """Whether the order was settled from the wallet (orders older than the wallet were not)."""
    return WalletTransaction.objects.filter(order=order, kind=TransactionKind.ORDER_PAYMENT).exists()
