from django.db import migrations

MOBILE, LANDLINE, EMAIL = "09043148028", "03834239728", "info@kakaphone.com"
ADDRESS = "بروجن، بلوار مدرس، کوچه شمس، ریژوان موبایل (کاکافون)"
SUPPORT = "پشتیبانی"
# type key, label, description, value
CHANNELS = [
    ("mobile", SUPPORT, "تماس مستقیم برای مشاوره‌ی خرید و پیگیری سفارش.", MOBILE),
    ("phone", "فروشگاه", "تماس با تلفن ثابت فروشگاه.", LANDLINE),
    ("sms", SUPPORT, "برای ارسال پیام کوتاه و دریافت پاسخ در اولین فرصت.", MOBILE),
    ("email", SUPPORT, "برای مکاتبه، همکاری و پیگیری‌های رسمی.", EMAIL),
    ("eitaa", SUPPORT, "شماره‌ی ما را در ایتا جست‌وجو کنید و پیام بدهید.", MOBILE),
    ("rubika", SUPPORT, "شماره‌ی ما را در روبیکا جست‌وجو کنید و پیام بدهید.", MOBILE),
    ("bale", SUPPORT, "شماره‌ی ما را در بله جست‌وجو کنید و پیام بدهید.", MOBILE),
    ("whatsapp", SUPPORT, "ارسال عکس و مشخصات محصول و دریافت مشاوره‌ی سریع.", MOBILE),
    ("telegram", SUPPORT, "گفتگو با پشتیبانی در تلگرام.", MOBILE),
]


def seed(apps, schema_editor) -> None:
    """Fill the contact page once; anything the admin already entered is left alone."""
    ContactChannel = apps.get_model("contact", "ContactChannel")
    ContactPage = apps.get_model("contact", "ContactPage")
    if not ContactChannel.objects.exists():
        types = {item.key: item for item in apps.get_model("contact", "ChannelType").objects.all()}
        for order, (key, label, description, value) in enumerate(CHANNELS):
            if key in types:
                ContactChannel.objects.create(type=types[key], label=label, description=description, value=value, sort_order=order)
    page = ContactPage.objects.first() or ContactPage.objects.create()
    if not page.address:
        page.address = ADDRESS
        page.save(update_fields=["address"])


class Migration(migrations.Migration):
    dependencies = [("contact", "0005_drop_channel_kind")]
    operations = [migrations.RunPython(seed, migrations.RunPython.noop)]
