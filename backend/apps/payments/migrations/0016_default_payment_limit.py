from django.db import migrations

BANK_CARD_KINDS = ("sadad", "zarinpal", "zibal")
LIMIT = 400_000_000  # Toman; the most one bank card payment can carry


def set_limit(apps, schema_editor) -> None:
    apps.get_model("payments", "PaymentGateway").objects.filter(kind__in=BANK_CARD_KINDS, max_amount__isnull=True).update(max_amount=LIMIT)


class Migration(migrations.Migration):

    dependencies = [("payments", "0015_gateway_max_amount")]

    operations = [migrations.RunPython(set_limit, migrations.RunPython.noop)]
