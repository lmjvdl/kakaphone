from pathlib import Path

from django.core.files.base import ContentFile
from django.db import migrations

ICONS = Path(__file__).resolve().parents[1] / "seed_media" / "category-icons"
ROOT = ("حافظه و ذخیره‌سازی", "storage")
CHILDREN = (
    ("کارت حافظه", "memory-cards"), ("فلش مموری", "usb-flash-drives"), ("فلش OTG موبایل", "otg-flash-drives"),
    ("هارد و SSD اکسترنال", "external-drives"), ("کارت‌خوان و مبدل OTG", "card-readers"),
)


def set_path(category, parent) -> None:
    category.path = f"{parent.path if parent else '/'}{category.pk}/"
    category.depth = parent.depth + 1 if parent else 0
    category.save(update_fields=["path", "depth"])


def ensure(Category, name, slug, parent):
    category, _ = Category.objects.get_or_create(slug=slug, defaults={"name": name, "parent": parent})
    if category.parent_id != (parent.pk if parent else None):
        category.parent = parent
        category.save(update_fields=["parent"])
    if not category.icon:
        category.icon.save(f"{slug}.webp", ContentFile((ICONS / f"{slug}.webp").read_bytes()), save=True)
    set_path(category, parent)
    return category


def create_storage_tree(apps, schema_editor) -> None:
    """Only touches shops that already have the storefront tree; fresh databases get it from seed_catalog."""
    Category = apps.get_model("catalog", "Category")
    if not Category.objects.filter(slug="phone-accessories").exists():
        return
    root = ensure(Category, *ROOT, None)
    for name, slug in CHILDREN:
        ensure(Category, name, slug, root)


class Migration(migrations.Migration):
    dependencies = [("catalog", "0018_product_shipping_mode_and_more")]
    operations = [migrations.RunPython(create_storage_tree, migrations.RunPython.noop)]
