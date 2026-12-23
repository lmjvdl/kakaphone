from pathlib import Path

from django.core.files.base import ContentFile
from django.db import migrations

from apps.catalog.seed_data import CATEGORIES

ICONS = Path(__file__).resolve().parents[1] / "seed_media" / "category-icons"


def dress_category(Category, slug: str, position: int) -> None:
    category = Category.objects.filter(slug=slug).first()
    if category is None:
        return
    category.sort_order = position
    category.save(update_fields=["sort_order"])
    for field in (category.icon, category.image):
        if not field:
            field.save(f"{slug}.webp", ContentFile((ICONS / f"{slug}.webp").read_bytes()), save=True)


def dress(apps, schema_editor) -> None:
    """Every category gets its picture, and phones come first; only touches shops that already have the storefront tree."""
    Category = apps.get_model("catalog", "Category")
    for position, (_, slug, children) in enumerate(CATEGORIES, start=1):
        dress_category(Category, slug, position)
        for child_position, (_, child_slug) in enumerate(children, start=1):
            dress_category(Category, child_slug, child_position)


def drop_wrong_brand(apps, schema_editor) -> None:
    """The A12 privacy glass is not made by the brand it was filed under."""
    products = apps.get_model("catalog", "Product").objects
    products.filter(title__contains="گلس پرایوسی", title__icontains="a12").update(brand=None)


class Migration(migrations.Migration):

    dependencies = [("catalog", "0022_drop_no_warranty_text")]

    operations = [
        migrations.RunPython(dress, migrations.RunPython.noop),
        migrations.RunPython(drop_wrong_brand, migrations.RunPython.noop),
    ]
