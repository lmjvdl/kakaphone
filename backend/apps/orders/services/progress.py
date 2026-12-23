from dataclasses import dataclass
from datetime import datetime

from django.db import transaction

from apps.accounts.models import User
from apps.common.exceptions import DomainError
from apps.orders import messages
from apps.orders.models import Order, OrderStatus
from apps.payments.models import PaymentGateway
from apps.payments.selectors.gateway import active_gateway, usable_gateways
from apps.payments.services.payment import start_payment
from apps.payments.services.steps import payment_steps
from apps.wallet.selectors.wallet import wallet_balance


@dataclass(frozen=True)
class PaymentProgress:
    """How far a large order that is paid in several steps has come (Toman)."""

    paid: int
    remaining: int
    steps: list[int]
    max_amount: int | None
    gateway: str
    reserved_until: datetime


def _step_gateway(order: Order) -> PaymentGateway | None:
    """The next step goes through the gateway the order was priced for; another one only when that is switched off."""
    last = order.payments.order_by("-pk").values_list("gateway_id", flat=True).first()
    return usable_gateways().filter(pk=last).first() or active_gateway(order.user)


def payment_progress(order: Order) -> PaymentProgress | None:
    """Progress of a part-paid order; None for every other order."""
    if order.status != OrderStatus.PENDING_PAYMENT or order.reserved_until is None:
        return None
    paid = min(wallet_balance(order.user), order.total)
    gateway = _step_gateway(order)
    limit = gateway.max_amount if gateway else None
    return PaymentProgress(paid, order.total - paid, payment_steps(order.total - paid, limit), limit, gateway.title if gateway else "", order.reserved_until)


def continue_payment(user: User, number: str) -> str:
    """Start the next step of the caller's own waiting order; returns where to send the browser."""
    with transaction.atomic():
        order = Order.objects.select_for_update().filter(user=user, number=number).first()
    if order is None:
        raise DomainError(messages.ORDER_NOT_FOUND, 404)
    if order.status != OrderStatus.PENDING_PAYMENT:
        raise DomainError(messages.PAYMENT_NOT_OPEN)
    return start_payment(order, _step_gateway(order))
