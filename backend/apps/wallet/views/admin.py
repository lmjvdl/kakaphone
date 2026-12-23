from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.request import Request
from rest_framework.response import Response

from apps.common.responses import success_response
from apps.rbac.mixins import PermissionByActionMixin
from apps.rbac.permissions import has_permission
from apps.wallet import messages
from apps.wallet.codenames import WALLET_MANAGE, WALLET_VIEW
from apps.wallet.models import Wallet, WalletTransaction, WalletWithdrawal
from apps.wallet.serializers.wallet import (
    PaidInputSerializer, RejectInputSerializer, WalletAdminSerializer, WalletTransactionSerializer, WithdrawalAdminSerializer,
)
from apps.wallet.services.withdrawal import mark_withdrawal_paid, reject_withdrawal

SEARCH = ("mobile", "first_name", "last_name")


class WalletAdminViewSet(viewsets.ReadOnlyModelViewSet):
    """Customers' balances; they only change through payments, orders and withdrawals, never by hand."""

    queryset = Wallet.objects.select_related("user").order_by("-balance", "-updated_at")
    serializer_class = WalletAdminSerializer
    permission_classes = [has_permission(WALLET_VIEW)]
    search_fields = tuple(f"user__{name}" for name in SEARCH)

    @action(detail=True, methods=["get"])
    def transactions(self, request: Request, pk: str | None = None) -> Response:
        rows = WalletTransaction.objects.filter(wallet=self.get_object()).select_related("order")
        return self.get_paginated_response(WalletTransactionSerializer(self.paginate_queryset(rows), many=True).data)


class WithdrawalAdminViewSet(PermissionByActionMixin, viewsets.ReadOnlyModelViewSet):
    """Staff queue of withdrawals: transfer the money and record it, or refuse and give it back."""

    queryset = WalletWithdrawal.objects.select_related("wallet__user")
    serializer_class = WithdrawalAdminSerializer
    permission_classes = [has_permission(WALLET_VIEW)]
    permission_map = {"paid": [has_permission(WALLET_MANAGE)], "reject": [has_permission(WALLET_MANAGE)]}
    filterset_fields = ("status",)
    search_fields = ("iban", "holder", *(f"wallet__user__{name}" for name in SEARCH))

    @action(detail=True, methods=["post"])
    def paid(self, request: Request, pk: str | None = None) -> Response:
        serializer = PaidInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        withdrawal = mark_withdrawal_paid(self.get_object().pk, serializer.validated_data["reference"])
        return success_response(self.get_serializer(withdrawal).data, messages.WITHDRAWAL_PAID)

    @action(detail=True, methods=["post"])
    def reject(self, request: Request, pk: str | None = None) -> Response:
        serializer = RejectInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        withdrawal = reject_withdrawal(self.get_object().pk, serializer.validated_data["response"])
        return success_response(self.get_serializer(withdrawal).data, messages.WITHDRAWAL_REJECTED)
