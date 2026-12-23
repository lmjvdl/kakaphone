from django.db import migrations

from apps.banners.seed import create_first_banners


def seed(apps, schema_editor) -> None:
    """Only shops that already have the storefront tree; a new one gets its banners from `seed_catalog`."""
    if apps.get_model("catalog", "Category").objects.filter(slug="mobile-phones").exists():
        create_first_banners(apps.get_model("banners", "Banner"))


class Migration(migrations.Migration):

    dependencies = [("banners", "0004_banner_artwork_and_texts"), ("catalog", "0023_category_pictures_and_order")]

    operations = [migrations.RunPython(seed, migrations.RunPython.noop)]
