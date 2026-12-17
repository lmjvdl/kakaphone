from pathlib import Path

from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand

from apps.brands.models import Brand
from apps.catalog.models import Category
from apps.catalog.seed_data import BRANDS, CATEGORIES, KIND_BY_SLUG
from apps.catalog.services.category import refresh_category_path


SEED_PNG = Path(__file__).resolve().parents[2] / "seed_media" / "png"


def ensure_category(name: str, slug: str, parent: Category | None) -> Category:
    category, _ = Category.objects.get_or_create(slug=slug, defaults={"name": name, "parent": parent})
    if not category.icon:
        category.icon.save(f"{slug}.png", ContentFile((SEED_PNG / f"{KIND_BY_SLUG[slug]}-titanium.png").read_bytes()), save=True)
    return refresh_category_path(category)


class Command(BaseCommand):
    """Create the real mobile-shop categories and brands (idempotent; safe to run in production)."""

    help = "Create the storefront category tree and brands."

    def handle(self, *args, **options) -> None:
        for name, slug, children in CATEGORIES:
            root = ensure_category(name, slug, None)
            for child_name, child_slug in children:
                ensure_category(child_name, child_slug, root)
        for name, slug in BRANDS:
            Brand.objects.get_or_create(slug=slug, defaults={"name": name})
        self.stdout.write(self.style.SUCCESS("catalog ready"))
