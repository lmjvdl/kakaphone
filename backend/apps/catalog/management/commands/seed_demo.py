import random
from datetime import timedelta

from pathlib import Path

from django.core.files.base import ContentFile
from django.core.management import call_command
from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.accounts.models import User
from apps.brands.models import Brand
from apps.owners.models import Owner
from apps.orders.models import Order, OrderItem, OrderStatus
from apps.catalog.models import ProductImage, AttributeDefinition, AttributeKind, AttributeOption, Category, Product, ProductAttributeValue
from apps.catalog.seed_data import CATEGORIES, KIND_BY_SLUG, PALETTES
from apps.inventory.models import MovementKind
from apps.inventory.services.stock import set_stock

SEED_PNG = Path(__file__).resolve().parents[2] / "seed_media" / "png"
OWNERS = ["فروشگاه", "هماهنگ تجارت", "بازرگانی پارس"]


PHONE_MODELS = {
    "samsung-phones": ["Galaxy A55", "Galaxy A35", "Galaxy S24"], "apple-iphone": ["iPhone 15", "iPhone 14", "iPhone 13"],
    "xiaomi-phones": ["Redmi Note 13", "Poco X6", "Redmi 13C"], "realme-phones": ["Realme C67", "Realme 12"],
    "honor-phones": ["Honor X8b", "Honor 90"], "huawei-phones": ["Nova 11", "Y9a"], "nokia-phones": ["Nokia G22", "Nokia C32"], "feature-phones": ["Nokia 105", "Nokia 110"],
}
PHONE_BRANDS = {"samsung-phones": "samsung", "apple-iphone": "apple", "xiaomi-phones": "xiaomi", "realme-phones": "realme", "honor-phones": "honor", "huawei-phones": "huawei", "nokia-phones": "nokia", "feature-phones": "nokia"}

MODELS = {
    "mobile-phones": ["Galaxy A55", "Galaxy A35", "Redmi Note 13", "Poco X6", "iPhone 15", "Realme C67", "Honor X8b"],
    "phone-accessories": ["پریمیوم", "ضدضربه", "نسخه‌ی ویژه", "سری کلاسیک"],
    "chargers-and-power-banks": ["۳۰ وات", "۶۵ وات", "۲۰۰۰۰ میلی‌آمپر", "۱۰۰۰۰ میلی‌آمپر"],
    "audio": ["Pro", "Lite", "Air", "Bass"],
    "smart-watches": ["Watch 2", "Band 8", "Active", "Ultra"],
    "speakers-and-gaming": ["Go 4", "Flip 6", "Pro Max", "Pulse"],
    "storage": ["32GB", "64GB", "128GB", "256GB"],
    "computer-accessories": ["K380", "M185", "Hub 4"],
    "lighting-and-filming-gear": ["LED 26", "Mini", "Pro 45"],
}


class Command(BaseCommand):
    """Populate demo categories, brands and products for local development."""

    help = "Create demo catalog data (development only)."

    def handle(self, *args, **options) -> None:
        random.seed(7)
        call_command("seed_catalog")
        brands = list(Brand.objects.all())
        leaves: list[tuple[Category, str]] = []
        for _name, root_slug, children in CATEGORIES:
            for _child_name, child_slug in children:
                leaves.append((Category.objects.get(slug=child_slug), root_slug))
        storage, _ = AttributeDefinition.objects.get_or_create(slug="storage", defaults={"name": "حافظه داخلی", "kind": AttributeKind.NUMBER, "unit": "گیگابایت"})
        color, _ = AttributeDefinition.objects.get_or_create(slug="color", defaults={"name": "رنگ", "kind": AttributeKind.CHOICE})
        options = [AttributeOption.objects.get_or_create(attribute=color, value=v)[0] for v in ["سفید", "نقره‌ای", "مشکی", "آبی"]]
        owners = [Owner.objects.get_or_create(name=n)[0] for n in OWNERS]
        now = timezone.now()
        for i in range(1, 61):
            leaf, root_slug = random.choice(leaves)
            discount = random.choice([0, 0, 10, 15, 20, 30])
            price = random.randrange(50, 900) * 10_000
            brand = Brand.objects.get(slug=PHONE_BRANDS[leaf.slug]) if leaf.slug in PHONE_BRANDS else random.choice(brands)
            title = f"گوشی {brand.name} {random.choice(PHONE_MODELS[leaf.slug])}" if leaf.slug in PHONE_BRANDS else f"{leaf.name} {brand.name} {random.choice(MODELS[root_slug])}"
            product, created = Product.objects.get_or_create(
                sku=f"DEMO{i:03d}",
                defaults={
                    "title": title, "slug": f"demo-{i}", "brand": brand, "owner": random.choice(owners), "category": leaf,
                    "price": price, "cost_price": int(price * 0.65), "discount_percent": discount,
                    "discount_ends_at": now + timedelta(days=7) if discount else None,
                    "insurance_cost": random.choice([0, 500, 1000]), "weight_grams": random.randrange(1, 8) * 100,
                    "length_cm": random.randrange(8, 20), "width_cm": random.randrange(4, 12), "height_cm": random.randrange(1, 6),
                    "sold_count": random.randrange(0, 300), "short_description": f"{leaf.name} با کیفیت عالی",
                    "description": "توضیحات نمونه برای محصول آزمایشی.",
                },
            )
            if created:
                art = SEED_PNG / f"{KIND_BY_SLUG[leaf.slug]}-{random.choice(PALETTES)}.png"
                ProductImage.objects.create(product=product, image=ContentFile(art.read_bytes(), name=f"demo-{i}.png"), alt=product.title)
                set_stock(product_id=product.pk, quantity=random.choice([0, 5, 40, 200]), kind=MovementKind.INITIAL)
                ProductAttributeValue.objects.create(product=product, attribute=storage, value_number=random.choice([64, 128, 256, 512]))
                ProductAttributeValue.objects.create(product=product, attribute=color, option=random.choice(options))
        self.seed_orders(now)
        self.stdout.write(self.style.SUCCESS("demo data ready"))

    def seed_orders(self, now) -> None:
        """Create ~90 days of paid demo orders so the reports have data."""
        if Order.objects.filter(number__startswith="DM").exists():
            return
        products = list(Product.objects.filter(sku__startswith="DEMO").select_related("brand", "owner"))
        users = [User.objects.get_or_create(username=f"0912000{i:04d}", defaults={"mobile": f"0912000{i:04d}"})[0] for i in range(12)]
        provinces = ["تهران", "اصفهان", "فارس", "خراسان رضوی", "آذربایجان شرقی"]
        for n in range(1, 121):
            paid_at = now - timedelta(days=random.randrange(0, 90), hours=random.randrange(0, 24))
            lines = random.sample(products, random.randrange(1, 4))
            items_total = 0
            order = Order.objects.create(
                number=f"DM{n:07d}", user=random.choice(users), status=random.choice([OrderStatus.PAID, OrderStatus.PROCESSING, OrderStatus.SHIPPED, OrderStatus.DELIVERED, OrderStatus.DELIVERED, OrderStatus.CANCELLED]),
                receiver_name="مشتری نمونه", receiver_mobile="09120000000", province=random.choice(provinces), city="شهر",
                postal_code="1234567890", address_line="نشانی نمونه", items_total=0, total=0, paid_at=paid_at,
            )
            for product in lines:
                qty = random.randrange(1, 6)
                unit = product.price - product.price * product.discount_percent // 100
                items_total += unit * qty
                OrderItem.objects.create(
                    order=order, product=product, title=product.title, sku=product.sku, brand_name=product.brand.name, owner_name=product.owner.name, quantity=qty,
                    original_price=product.price, discount_percent=product.discount_percent, unit_price=unit, cost_price=product.cost_price,
                )
            order.items_total, order.shipping_cost = items_total, 30_000
            order.total = items_total + 30_000
            order.save()
            Order.objects.filter(pk=order.pk).update(created_at=paid_at)
