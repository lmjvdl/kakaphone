from django.apps import AppConfig


class WalletConfig(AppConfig):
    """Customer wallets: every online payment lands here first and settles orders from here."""

    name = "apps.wallet"
