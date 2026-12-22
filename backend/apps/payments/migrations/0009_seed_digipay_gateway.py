from django.db import migrations

DIGIPAY_FEE_PERCENT = 9  # the highest commission DigiPay charges across its purchase types


def seed_digipay(apps, schema_editor) -> None:
    """Add the DigiPay gateway; customers only see it once its credentials are in the env."""
    gateway_model = apps.get_model("payments", "PaymentGateway")
    if not gateway_model.objects.filter(kind="digipay").exists():
        gateway_model.objects.create(kind="digipay", title="دیجی‌پی (اعتباری و اقساطی)", is_active=True, fee_percent=DIGIPAY_FEE_PERCENT)


class Migration(migrations.Migration):
    dependencies = [("payments", "0008_paymentrefund")]
    operations = [migrations.RunPython(seed_digipay, migrations.RunPython.noop)]
