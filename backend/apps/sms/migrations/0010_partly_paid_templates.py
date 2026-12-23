from django.db import migrations

from apps.sms.default_templates import DEFAULT_TEMPLATES

KEYS = ("order_partly_paid", "order_partly_paid_expired")


def seed_templates(apps, schema_editor) -> None:
    template_model = apps.get_model("sms", "SmsTemplate")
    for key in KEYS:
        title, audience, body = DEFAULT_TEMPLATES[key]
        template_model.objects.get_or_create(key=key, defaults={"title": title, "audience": audience, "body": body})


class Migration(migrations.Migration):

    dependencies = [("sms", "0009_order_refunded_template")]

    operations = [migrations.RunPython(seed_templates, migrations.RunPython.noop)]
