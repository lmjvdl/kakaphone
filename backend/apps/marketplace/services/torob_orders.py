from datetime import datetime
from typing import Any

from django.db.models import QuerySet
from django.utils import timezone

from apps.marketplace.services.torob_items import torob_page_url
from apps.orders.models import Order, OrderStatus

COMPLETED_STATUSES = (OrderStatus.PAID, OrderStatus.PROCESSING, OrderStatus.PACKING, OrderStatus.SHIPPED, OrderStatus.DELIVERED)
STATUS_MAP = {**{status: "completed" for status in COMPLETED_STATUSES}, OrderStatus.CANCELLED: "cancelled"}


def torob_timestamp(value: datetime) -> str:
    """ISO 8601 in UTC with microseconds and a Z suffix, as Torob expects."""
    return value.astimezone(timezone.UTC).strftime("%Y-%m-%dT%H:%M:%S.%fZ")


def torob_orders(after: datetime, limit: int) -> QuerySet[Order]:
    """Torob-attributed orders that are resolved (unpaid ones wait), oldest first; the id keeps equal timestamps stable."""
    return (
        Order.objects.exclude(torob_clid="")
        .filter(status__in=list(STATUS_MAP), created_at__gt=after)
        .prefetch_related("items__product")
        .order_by("created_at", "id")[:limit]
    )


def build_torob_order(order: Order) -> dict[str, Any]:
    products = [
        {"product_url": torob_page_url(item.product.slug, item.variant_id), "product_price": item.unit_price, "quantity": item.quantity}
        for item in order.items.all()
        if item.product is not None
    ]
    return {
        "purchase_timestamp": torob_timestamp(order.created_at),
        "last_updated_timestamp": torob_timestamp(order.updated_at),
        "torob_clid": order.torob_clid,
        "status": STATUS_MAP[order.status],
        "order_value": order.items_total - order.discount_amount,
        "shipping_amount": order.shipping_cost,
        "phone_number": order.receiver_mobile,
        "products": products,
    }
