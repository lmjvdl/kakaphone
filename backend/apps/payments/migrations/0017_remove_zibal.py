from django.db import migrations, models


def drop_zibal(apps, schema_editor) -> None:
    """Delete Zibal gateways; one that already took payments stays for the records but can no longer be used."""
    zibal = apps.get_model("payments", "PaymentGateway").objects.filter(kind="zibal")
    zibal.filter(payments__isnull=True).delete()
    zibal.update(is_active=False, is_default=False)


class Migration(migrations.Migration):

    # Rows and a column definition change together; PostgreSQL refuses that in one transaction when triggers are pending.
    atomic = False

    dependencies = [("payments", "0016_default_payment_limit")]

    operations = [
        migrations.RunPython(drop_zibal, migrations.RunPython.noop),
        migrations.AlterField(
            model_name="paymentgateway",
            name="kind",
            field=models.CharField(
                choices=[
                    ("zarinpal", "زرین\u200cپال"), ("digipay", "دیجی\u200cپی (اعتباری و اقساطی)"), ("sadad", "سداد (بانک ملی)"),
                    ("salampay", "سلام\u200cپی"), ("fake", "درگاه آزمایشی"),
                ],
                max_length=20,
            ),
        ),
    ]
