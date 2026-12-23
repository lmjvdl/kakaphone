from rest_framework import serializers

from apps.common.iban import RefundAccountSerializer
from apps.wallet.models import Wallet, WalletTransaction, WalletWithdrawal


class WalletTransactionSerializer(serializers.ModelSerializer):
    kind_label = serializers.CharField(source="get_kind_display", read_only=True)
    order_number = serializers.CharField(source="order.number", default="", read_only=True)

    class Meta:
        model = WalletTransaction
        fields = ("id", "kind", "kind_label", "amount", "balance_after", "order_number", "created_at")


class WalletWithdrawalSerializer(serializers.ModelSerializer):
    status_label = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = WalletWithdrawal
        fields = ("id", "amount", "iban", "holder", "status", "status_label", "reference", "response", "created_at", "decided_at")


class WithdrawalRequestSerializer(RefundAccountSerializer):
    amount = serializers.IntegerField(min_value=1)


class WalletAdminSerializer(serializers.ModelSerializer):
    mobile = serializers.CharField(source="user.mobile", default="", read_only=True)
    name = serializers.CharField(source="user.get_full_name", read_only=True)

    class Meta:
        model = Wallet
        fields = ("id", "user", "mobile", "name", "balance", "updated_at")


class WithdrawalAdminSerializer(WalletWithdrawalSerializer):
    mobile = serializers.CharField(source="wallet.user.mobile", default="", read_only=True)
    name = serializers.CharField(source="wallet.user.get_full_name", read_only=True)

    class Meta(WalletWithdrawalSerializer.Meta):
        fields = (*WalletWithdrawalSerializer.Meta.fields, "mobile", "name")


class PaidInputSerializer(serializers.Serializer):
    reference = serializers.CharField(max_length=100, required=False, allow_blank=True, default="")


class RejectInputSerializer(serializers.Serializer):
    response = serializers.CharField(max_length=500, required=False, allow_blank=True, default="")
