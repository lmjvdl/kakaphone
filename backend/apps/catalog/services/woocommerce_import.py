"""One-off migration of the old WooCommerce catalog into this shop (reads the public WooCommerce Store API)."""
import html
import re
from collections.abc import Callable
from urllib.parse import unquote

import httpx
from django.core.files.base import ContentFile
from django.db import transaction
from django.utils.text import slugify

from apps.brands.models import Brand
from apps.catalog.models import Category, Product, ProductImage, ProductImageKind
from apps.inventory.models import MovementKind
from apps.inventory.services.stock import set_stock
from apps.owners.models import Owner

STORE_OWNER = "فروشگاه"
FALLBACK_BRAND = ("متفرقه", "misc")
IN_STOCK_QUANTITY = 1
# The old host rejects the default HTTP-library agent.
BROWSER_HEADERS = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36"}
# First matching pattern wins; titles are more reliable than the old category tree.
CATEGORY_RULES: tuple[tuple[str, str], ...] = (
    (r"گلس|محافظ صفحه", "screen-protectors"), (r"پاور ?بانک", "power-banks"), (r"هدفون|هندزفری|ایرباد", "bluetooth-earbuds"),
    (r"دسته بازی|گیمینگ|انگشتی|فن خنک", "mobile-gamepads"), (r"چند راهی|شارژر", "wall-chargers"),
    (r"کابل|مبدل|AUX|تبدیل", "cables-and-adapters"), (r"آویز", "phone-accessories"),
    (r"آیفون|iphone|اپل", "apple-iphone"), (r"سامسونگ|samsung|galaxy", "samsung-phones"),
    (r"شیائومی|redmi|poco", "xiaomi-phones"), (r"ریلمی|realme", "realme-phones"),
)
FALLBACK_CATEGORY = "phone-accessories"
BRAND_ALIASES = {"apple": "apple", "samsung": "samsung", "xiaomi": "xiaomi", "realme": "realme", "recci": "recci", "mcdodo": "mcdodo", "baseus": "baseus", "anker": "anker"}
PHONE_SLUGS = {"samsung-phones", "apple-iphone", "xiaomi-phones", "realme-phones"}


def html_to_text(value: str) -> str:
    """Flatten WooCommerce HTML (spec tables in nested divs) into readable lines."""
    value = re.sub(r"</(div|p|li|tr|h\d)>|<br\s*/?>", "\n", value)
    text = html.unescape(re.sub(r"<[^>]+>", "", value)).replace("\xa0", " ")
    return "\n".join(line.strip() for line in text.splitlines() if line.strip())


def pick_category(title: str, wc_categories: list[str]) -> str:
    haystack = f"{title} {' '.join(wc_categories)}"
    for pattern, slug in CATEGORY_RULES:
        if re.search(pattern, haystack, re.IGNORECASE):
            return slug
    return FALLBACK_CATEGORY


def pick_brand(title: str, wc_brands: list[str]) -> Brand:
    haystack = f"{' '.join(wc_brands)} {title}".lower()
    for alias, slug in BRAND_ALIASES.items():
        if alias in haystack:
            return Brand.objects.get_or_create(slug=slug, defaults={"name": alias.capitalize()})[0]
    name, slug = FALLBACK_BRAND
    return Brand.objects.get_or_create(slug=slug, defaults={"name": name})[0]


def _dimensions(category_slug: str) -> dict[str, int]:
    if category_slug in PHONE_SLUGS:
        return {"weight_grams": 300, "length_cm": 18, "width_cm": 10, "height_cm": 5}
    return {"weight_grams": 150, "length_cm": 15, "width_cm": 10, "height_cm": 4}


def download_image(url: str) -> bytes:
    return httpx.get(url, headers=BROWSER_HEADERS, timeout=60, follow_redirects=True).raise_for_status().content


@transaction.atomic
def import_product(data: dict, fetch: Callable[[str], bytes] = download_image) -> tuple[Product, bool]:
    """Create (or skip, when the slug exists) one product from a Store API payload."""
    slug = slugify(unquote(data["slug"]), allow_unicode=True)[:220]
    existing = Product.all_objects.filter(slug=slug).first()
    if existing:
        return existing, False
    title = html.unescape(data["name"])[:200]
    prices = data["prices"]
    regular, current = int(prices["regular_price"] or 0), int(prices["price"] or 0)
    discount = round((1 - current / regular) * 100) if regular and current < regular else 0
    category = Category.objects.get(slug=pick_category(title, [c["name"] for c in data["categories"]]))
    owner, _ = Owner.objects.get_or_create(name=STORE_OWNER)
    product = Product.objects.create(
        title=title, slug=slug, sku=f"WP{data['id']}", brand=pick_brand(title, [b["name"] for b in data["brands"]]), category=category, owner=owner,
        short_description=html_to_text(data["short_description"]).replace("\n", " ، ")[:300], description=html_to_text(data["description"]),
        price=regular or current, discount_percent=discount, is_active=True, **_dimensions(category.slug),
    )
    for position, image in enumerate(data["images"]):
        file = ContentFile(fetch(image["src"]), name=f"wp-{data['id']}-{position}.jpg")
        ProductImage.objects.create(product=product, image=file, kind=ProductImageKind.STORE, alt=title, sort_order=position)
    if data["is_in_stock"]:
        set_stock(product_id=product.pk, quantity=IN_STOCK_QUANTITY, kind=MovementKind.INITIAL)
    return product, True
