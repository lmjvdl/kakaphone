from django.db import migrations

from apps.brands.profiles import fill_brand_profiles


def fill(apps, schema_editor) -> None:
    fill_brand_profiles(apps.get_model("brands", "Brand"))


class Migration(migrations.Migration):
    """Give the brands that already exist a description, search texts and a logo where these are empty."""

    dependencies = [("brands", "0003_replace_brand_list")]

    operations = [migrations.RunPython(fill, migrations.RunPython.noop)]
