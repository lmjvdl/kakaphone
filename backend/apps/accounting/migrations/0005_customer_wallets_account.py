from django.db import migrations

CODE = "2107"


def add_account(apps, schema_editor) -> None:
    """Liability account for the money customers keep in their wallets."""
    account = apps.get_model("accounting", "Account").objects
    account.get_or_create(code=CODE, defaults={
        "name": "کیف پول مشتریان", "parent": account.filter(code="21").first(), "kind": "liability", "nature": "credit", "is_postable": True, "is_system": True,
    })


class Migration(migrations.Migration):

    dependencies = [("accounting", "0004_taxsettings_postingfailure")]

    operations = [migrations.RunPython(add_account, migrations.RunPython.noop)]
