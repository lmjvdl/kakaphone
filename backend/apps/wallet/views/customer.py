from rest_framework import mixins, status, viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.throttling import UserRateThrottle
from rest_framework.views import APIView

from apps.common.responses import success_response
from apps.common.throttles import WriteThrottleMixin
from apps.orders.models import Order, OrderStatus
from apps.wallet import messages
from apps.wallet.models import WalletTransaction, WalletWithdrawal
from apps.wallet.selectors.wallet import wallet_balance
from apps.wallet.serializers.wallet import WalletTransactionSerializer, WalletWithdrawalSerializer, WithdrawalRequestSerializer
from apps.wallet.services.withdrawal import request_withdrawal


class WithdrawalThrottle(UserRateThrottle):
    """Caps how many withdrawals one user can request per hour."""

    scope = "returns"


class MyWalletView(APIView):
    """The caller's balance and the part-paid order it is waiting for, if any."""

    permission_classes = [IsAuthenticated]

    def get(self, request: Request) -> Response:
        open_order = Order.objects.filter(user=request.user, status=OrderStatus.PENDING_PAYMENT, reserved_until__isnull=False).first()
        return success_response({"balance": wallet_balance(request.user), "open_order": open_order.number if open_order else None})


class MyTransactionViewSet(mixins.ListModelMixin, viewsets.GenericViewSet):
    """The caller's wallet statement, newest first."""

    permission_classes = [IsAuthenticated]
    serializer_class = WalletTransactionSerializer

    def get_queryset(self):
        return WalletTransaction.objects.filter(wallet__user=self.request.user).select_related("order")


class MyWithdrawalViewSet(WriteThrottleMixin, mixins.ListModelMixin, viewsets.GenericViewSet):
    """The caller's withdrawals to their own bank account."""

    permission_classes = [IsAuthenticated]
    serializer_class = WalletWithdrawalSerializer
    write_throttle = WithdrawalThrottle

    def get_queryset(self):
        return WalletWithdrawal.objects.filter(wallet__user=self.request.user)

    def create(self, request: Request) -> Response:
        serializer = WithdrawalRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        withdrawal = request_withdrawal(request.user, data["amount"], data["refund_iban"], data["refund_holder"])
        return success_response(self.get_serializer(withdrawal).data, messages.WITHDRAWAL_CREATED, status.HTTP_201_CREATED)
