from uuid import uuid4

from django.db.models import Q, Sum

from apps.common import messages
from apps.common.exceptions import DomainError
from apps.errorlog.models import ErrorOperation, ErrorReason, ErrorSource
from apps.errorlog.services.record import record_error
from apps.orders.models import Order
from apps.payments.models import GatewayKind, Payment, PaymentRefund, PaymentStatus, RefundStatus
from apps.payments.services.digipay import REFUNDABLE_PURCHASE_TYPES, DigipayGateway
from apps.payments.services.payment import log_gateway_failure
from apps.payments.services.salampay import SalampayGateway, new_reference
from apps.payments.services.types import GatewayError, GatewayRejected, RefundOutcome

REFUNDABLE = Q(gateway__kind=GatewayKind.DIGIPAY, purchase_type__in=REFUNDABLE_PURCHASE_TYPES) | Q(gateway__kind=GatewayKind.SALAMPAY)


def _refund_client(payment: Payment) -> DigipayGateway | SalampayGateway:
    return SalampayGateway(payment.gateway) if payment.gateway.kind == GatewayKind.SALAMPAY else DigipayGateway(payment.gateway)


def _new_provider_id(payment: Payment) -> str:
    """Our id of a refund request, in the form the gateway accepts."""
    return str(new_reference()) if payment.gateway.kind == GatewayKind.SALAMPAY else f"refund-{payment.pk}-{uuid4().hex[:16]}"


def _refundable_payments(order: Order) -> list[tuple[Payment, int]]:
    """The order's DigiPay/SalamPay payments with the Toman that can still be sent back through each."""
    payments = Payment.objects.select_related("gateway").filter(REFUNDABLE, order=order, status=PaymentStatus.PAID).order_by("pk")
    sent = Sum("refunds__amount", filter=~Q(refunds__status=RefundStatus.FAILED), default=0)
    return [(payment, payment.amount - payment.sent) for payment in payments.annotate(sent=sent) if payment.amount > payment.sent]


def _send_refund(payment: Payment, amount: int) -> PaymentRefund:
    """Ask the gateway to return `amount`. A refusal raises GatewayRejected; an unknown outcome stays pending for `sync_refund`."""
    refund = PaymentRefund.objects.create(payment=payment, provider_id=_new_provider_id(payment), amount=amount)
    try:
        refund.tracking_code = _refund_client(payment).refund(payment, refund.provider_id, amount)
    except GatewayRejected as error:
        log_gateway_failure(ErrorOperation.PAYMENT_REFUND, payment.gateway.title, payment.order, error)
        refund.status, refund.failure_reason = RefundStatus.FAILED, str(error)[:200]
        refund.save(update_fields=["status", "failure_reason", "updated_at"])
        raise
    except GatewayError as error:
        log_gateway_failure(ErrorOperation.PAYMENT_REFUND, payment.gateway.title, payment.order, error)
    refund.save(update_fields=["tracking_code", "updated_at"])
    return refund


def refund_order_payment(order: Order, amount: int) -> list[PaymentRefund]:
    """Return up to `amount` Toman through the credit gateways that took the order's payments, never more than each one took.

    Whatever is not covered (bank card payments, money that was already in the wallet) is refunded by hand. A refusal raises
    DomainError only while nothing was sent yet: later it is recorded, because money that is already on its way cannot be undone.
    """
    refunds: list[PaymentRefund] = []
    for payment, available in _refundable_payments(order):
        part = min(amount, available)
        if part <= 0:
            break
        try:
            refunds.append(_send_refund(payment, part))
        except GatewayRejected:
            if not refunds:
                raise DomainError(messages.PAYMENT_REFUND_REJECTED, 502) from None
        amount -= part
    return refunds


def refund_reference(order: Order, amount: int, manual_reference: str, missing_message: str) -> str:
    """Send back what the gateways can return and give the reference(s) of the whole refund.

    A bank transfer reference is required as soon as a part of the money has to be returned by hand.
    """
    by_gateway = sum(available for _, available in _refundable_payments(order))
    manual = manual_reference.strip()
    if amount > by_gateway and not manual:
        raise DomainError(missing_message)
    codes = [refund.tracking_code or refund.provider_id for refund in refund_order_payment(order, amount)]
    return " / ".join([*codes, *([manual] if manual else [])])[:100]


def sync_refund(refund: PaymentRefund) -> PaymentRefund:
    """Ask the gateway for the final state of a pending refund and store it."""
    payment = refund.payment
    try:
        outcome = _refund_client(payment).refund_status(payment, refund.provider_id)
    except GatewayError as error:
        log_gateway_failure(ErrorOperation.PAYMENT_REFUND, payment.gateway.title, payment.order, error)
        return refund
    if outcome == RefundOutcome.SUCCESS:
        refund.status = RefundStatus.SUCCESS
    elif outcome == RefundOutcome.FAILED:
        refund.status, refund.failure_reason = RefundStatus.FAILED, "gateway reported the refund as failed"
        record_error(
            source=ErrorSource.PAYMENT, operation=ErrorOperation.PAYMENT_REFUND, reason=ErrorReason.REJECTED, detail=refund.failure_reason,
            method_title=payment.gateway.title, user=payment.order.user, order_number=payment.order.number,
        )
    else:
        return refund
    refund.save(update_fields=["status", "failure_reason", "updated_at"])
    return refund


def sync_pending_refunds() -> int:
    """Settle every pending refund the gateway has finished. Returns how many were still pending."""
    pending = PaymentRefund.objects.select_related("payment__gateway", "payment__order__user").filter(status=RefundStatus.PENDING)
    return sum(1 for refund in pending if sync_refund(refund).status == RefundStatus.PENDING)
