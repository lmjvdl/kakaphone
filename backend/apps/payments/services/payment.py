from datetime import timedelta

from django.conf import settings
from django.db import transaction
from django.utils import timezone
from django.utils.crypto import constant_time_compare, salted_hmac

from apps.common import messages
from apps.common.exceptions import DomainError
from apps.errorlog.models import ErrorOperation, ErrorReason, ErrorSource
from apps.errorlog.services.record import record_error
from apps.orders.models import Order, OrderStatus
from apps.orders.services.status import cancel_pending_order, hold_partly_paid_order, mark_order_paid
from apps.payments.models import GatewayKind, Payment, PaymentGateway, PaymentStatus
from apps.payments.services.gateways import build_gateway
from apps.payments.services.steps import MIN_STEP, next_step
from apps.payments.services.types import GatewayError
from apps.wallet.selectors.wallet import wallet_balance
from apps.wallet.services.ledger import deposit_payment, pay_order

PAYMENT_SYNC_WINDOW = timedelta(hours=6)
CALLBACK_TOKEN_CHARS = 32


def callback_token(payment_id: int) -> str:
    """Unguessable part of a payment's return URL: payment ids are sequential, so the id alone proves nothing."""
    return salted_hmac("payments.callback", str(payment_id), algorithm="sha256").hexdigest()[:CALLBACK_TOKEN_CHARS]


def is_callback_token(payment_id: int, token: str) -> bool:
    return constant_time_compare(token, callback_token(payment_id))


def callback_url(payment: Payment) -> str:
    return f"{settings.BACKEND_PUBLIC_URL.rstrip('/')}/api/payments/callback/{payment.pk}/{callback_token(payment.pk)}/"


def result_url(order: Order) -> str:
    return f"{settings.FRONTEND_URL.rstrip('/')}/payment/result?order={order.number}"


def log_gateway_failure(operation: str, gateway_title: str, order: Order, error: GatewayError) -> None:
    record_error(
        source=ErrorSource.PAYMENT, operation=operation, reason=ErrorReason.HTTP_ERROR, detail=str(error),
        method_title=gateway_title, user=order.user, order_number=order.number,
    )


def _abandon(order: Order) -> None:
    """Give the goods back after a payment that did not work out; a part-paid order stays open for another try."""
    if order.reserved_until is None:
        cancel_pending_order(order.pk)


def start_payment(order: Order, gateway: PaymentGateway | None) -> str:
    """Where to send the customer to pay the next part of the order.

    The wallet pays first: when it covers the order, the order is settled at once and the result page is returned. Otherwise
    the gateway is asked for the missing amount, or for as much of it as one payment can carry.
    """
    if settle_from_wallet(order.pk).status != OrderStatus.PENDING_PAYMENT:
        return result_url(order)
    if gateway is None:
        _abandon(order)
        raise DomainError(messages.PAYMENT_GATEWAY_UNAVAILABLE, 503)
    balance = wallet_balance(order.user)
    amount = next_step(order.total - balance, gateway.max_amount)
    if balance:
        amount = max(amount, MIN_STEP)  # a tiny rest cannot be paid at a gateway; the surplus stays in the wallet
    payment = Payment.objects.create(order=order, gateway=gateway, amount=amount)
    try:
        started = build_gateway(gateway).start(payment, callback_url(payment))
    except GatewayError as error:
        payment.status = PaymentStatus.FAILED
        payment.save(update_fields=["status", "updated_at"])
        log_gateway_failure(ErrorOperation.PAYMENT_START, gateway.title, order, error)
        _abandon(order)
        raise DomainError(messages.PAYMENT_START_FAILED, 502) from None
    payment.authority = started.authority
    payment.save(update_fields=["authority", "updated_at"])
    return started.redirect_url


@transaction.atomic
def settle_from_wallet(order_id: int) -> Order:
    """Pay a waiting order out of its customer's wallet when the balance covers all of it (idempotent)."""
    order = Order.objects.select_for_update().get(pk=order_id)
    if order.status == OrderStatus.PENDING_PAYMENT and pay_order(order):
        return mark_order_paid(order.pk)
    return order


def _settle_order(payment: Payment) -> Order:
    """Put the verified money into the wallet, then settle the order from it, or keep the goods reserved while more is needed."""
    Order.objects.select_for_update().get(pk=payment.order_id)
    deposit_payment(payment)
    order = settle_from_wallet(payment.order_id)
    if order.status == OrderStatus.PENDING_PAYMENT:
        return hold_partly_paid_order(order, payment.amount, wallet_balance(order.user))
    if order.status == OrderStatus.CANCELLED:
        record_error(
            source=ErrorSource.PAYMENT, operation=ErrorOperation.PAYMENT_VERIFY, reason=ErrorReason.REJECTED,
            detail=f"payment {payment.ref_id} was settled after the order was cancelled; the money is in the customer's wallet",
            method_title=payment.gateway.title, user=order.user, order_number=order.number,
        )
    return order


@transaction.atomic
def handle_callback(payment_id: int, params: dict[str, str], *, trusted: bool = True) -> Order:
    """Verify with the gateway and settle the order (idempotent).

    An untrusted call (no callback token) can only settle a payment the gateway confirms, never fail it: otherwise anyone
    could cancel other customers' orders while they are still on the bank page.
    """
    payment = Payment.objects.select_for_update(of=("self",)).select_related("gateway", "order__user").get(pk=payment_id)
    if payment.status != PaymentStatus.PENDING:
        return payment.order
    try:
        result = build_gateway(payment.gateway).verify(payment, params)
    except GatewayError as error:
        log_gateway_failure(ErrorOperation.PAYMENT_VERIFY, payment.gateway.title, payment.order, error)
        return payment.order
    if result.ok:
        payment.status, payment.ref_id, payment.card_pan = PaymentStatus.PAID, result.ref_id, result.card_pan
        payment.purchase_type = result.purchase_type
        payment.paid_at = timezone.now()
        payment.save()
        return _settle_order(payment)
    if result.pending or not trusted:
        return payment.order
    payment.status = PaymentStatus.FAILED
    payment.save(update_fields=["status", "updated_at"])
    _abandon(Order.objects.select_for_update().get(pk=payment.order_id))
    return Order.objects.get(pk=payment.order_id)


def sync_pending_payments() -> int:
    """Ask SalamPay about recent open payments, for customers who paid but never came back. Returns how many were settled."""
    since = timezone.now() - PAYMENT_SYNC_WINDOW
    open_payments = Payment.objects.filter(status=PaymentStatus.PENDING, gateway__kind=GatewayKind.SALAMPAY, created_at__gte=since).exclude(authority="")
    payment_ids = list(open_payments.values_list("pk", flat=True))
    for payment_id in payment_ids:
        handle_callback(payment_id, {})
    return Payment.objects.filter(pk__in=payment_ids, status=PaymentStatus.PAID).count()
