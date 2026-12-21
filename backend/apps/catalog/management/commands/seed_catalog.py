from pathlib import Path

from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand

from apps.brands.models import Brand
from apps.catalog.models import Category
from apps.catalog.seed_data import BRANDS, CATEGORIES
from apps.catalog.services.category import refresh_category_path


SEED_MEDIA = Path(__file__).resolve().parents[2] / "seed_media"
SEED_ICONS = SEED_MEDIA / "category-icons"
SEED_BRANDS = SEED_MEDIA / "brands"


def ensure_category(name: str, slug: str, parent: Category | None) -> Category:
    category, _ = Category.objects.get_or_create(slug=slug, defaults={"name": name, "parent": parent})
    if category.parent != parent:
        category.parent = parent
        category.save(update_fields=["parent"])
    if not category.icon:
        category.icon.save(f"{slug}.webp", ContentFile((SEED_ICONS / f"{slug}.webp").read_bytes()), save=True)
    return refresh_category_path(category)


class Command(BaseCommand):
    """Create the real mobile-shop categories and brands (idempotent; safe to run in production)."""

    help = "Create the storefront category tree and brands."

    def handle(self, *args, **options) -> None:
        for name, slug, children in CATEGORIES:
            root = ensure_category(name, slug, None)
            for child_name, child_slug in children:
                ensure_category(child_name, child_slug, root)
        for position, (name, slug) in enumerate(BRANDS):
            brand, _ = Brand.objects.get_or_create(slug=slug, defaults={"name": name, "sort_order": position})
            logo = SEED_BRANDS / f"{slug}.png"
            if not brand.icon and logo.exists():
                brand.icon.save(f"{slug}.png", ContentFile(logo.read_bytes()), save=True)
        self.stdout.write(self.style.SUCCESS("catalog ready"))
