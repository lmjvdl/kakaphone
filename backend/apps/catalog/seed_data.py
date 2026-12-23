"""Real storefront taxonomy for the mobile shop: categories (name, slug, children) in display order, and brands (name, slug)."""

CATEGORIES: tuple[tuple[str, str, tuple[tuple[str, str], ...]], ...] = (
    ("گوشی موبایل", "mobile-phones", (
        ("سامسونگ", "samsung-phones"), ("اپل (آیفون)", "apple-iphone"), ("شیائومی", "xiaomi-phones"), ("ریلمی", "realme-phones"),
        ("آنر", "honor-phones"), ("هوآوی", "huawei-phones"), ("نوکیا", "nokia-phones"), ("گوشی ساده و دکمه‌ای", "feature-phones"),
    )),
    ("لوازم جانبی گوشی", "phone-accessories", (
        ("قاب و کاور", "cases-and-covers"), ("گلس و محافظ صفحه", "screen-protectors"), ("کابل و مبدل", "cables-and-adapters"),
        ("هولدر و پایه نگهدارنده", "phone-holders"), ("سایر لوازم جانبی", "other-mobile-accessories"),
    )),
    ("حافظه و ذخیره‌سازی", "storage", (
        ("کارت حافظه", "memory-cards"), ("فلش مموری", "usb-flash-drives"), ("فلش OTG موبایل", "otg-flash-drives"),
        ("هارد و SSD اکسترنال", "external-drives"), ("کارت‌خوان و مبدل OTG", "card-readers"),
    )),
    ("شارژر و پاوربانک", "chargers-and-power-banks", (
        ("شارژر دیواری", "wall-chargers"), ("شارژر فندکی خودرو", "car-chargers"), ("شارژر بی‌سیم", "wireless-chargers"), ("پاوربانک", "power-banks"),
    )),
    ("هندزفری و هدفون", "audio", (
        ("هندزفری بلوتوثی و ایربادز", "bluetooth-earbuds"), ("هدفون", "headphones"), ("هندزفری سیمی", "wired-earphones"),
    )),
    ("ساعت و مچ‌بند هوشمند", "smart-watches", (
        ("ساعت هوشمند", "smartwatches"), ("مچ‌بند هوشمند", "smart-bands"), ("بند و لوازم ساعت", "watch-straps"),
    )),
    ("اسپیکر و گیمینگ", "speakers-and-gaming", (
        ("اسپیکر بلوتوثی", "bluetooth-speakers"), ("دسته بازی موبایل", "mobile-gamepads"),
    )),
    ("لوازم جانبی کامپیوتر", "computer-accessories", ()),
    ("نور و تجهیزات فیلم‌برداری", "lighting-and-filming-gear", ()),
)

# Order matters: it becomes the display order, and brands with a logo in seed_media/brands come first.
BRANDS: tuple[tuple[str, str], ...] = (
    ("سامسونگ", "samsung"), ("اپل", "apple"), ("شیائومی", "xiaomi"), ("آنر", "honor"), ("هوآوی", "huawei"), ("نوکیا", "nokia"),
    ("موتورولا", "motorola"), ("جی‌بی‌ال", "jbl"), ("سونی", "sony"), ("ساندیسک", "sandisk"), ("ریلمی", "realme"), ("پوکو", "poco"),
    ("آنکر", "anker"), ("باسئوس", "baseus"), ("انرجایزر", "energizer"),
    ("رسی", "recci"), ("ریمکس", "remax"), ("پرووان", "proone"), ("ترانیو", "tranyoo"), ("کلومن", "koluman"),
    ("لیتو", "lito"), ("ایکس‌او", "xo"),
)

# Illustration kind (see seed_media/png/<kind>-<palette>.png) used as the icon of each category and as demo product photos.
KIND_BY_SLUG: dict[str, str] = {
    "mobile-phones": "phone", "samsung-phones": "phone", "apple-iphone": "phone", "xiaomi-phones": "phone", "realme-phones": "phone",
    "honor-phones": "phone", "huawei-phones": "phone", "nokia-phones": "phone", "feature-phones": "phone",
    "phone-accessories": "case", "cases-and-covers": "case", "screen-protectors": "glass", "cables-and-adapters": "cable",
    "phone-holders": "holder", "other-mobile-accessories": "case",
    "storage": "card", "memory-cards": "card", "usb-flash-drives": "card", "otg-flash-drives": "card", "external-drives": "powerbank", "card-readers": "cable",
    "chargers-and-power-banks": "charger", "wall-chargers": "charger", "car-chargers": "charger", "wireless-chargers": "charger", "power-banks": "powerbank",
    "audio": "earbuds", "bluetooth-earbuds": "earbuds", "headphones": "headphones", "wired-earphones": "headphones",
    "smart-watches": "watch", "smartwatches": "watch", "smart-bands": "watch", "watch-straps": "watch",
    "speakers-and-gaming": "speaker", "bluetooth-speakers": "speaker", "mobile-gamepads": "gamepad",
    "computer-accessories": "cable", "lighting-and-filming-gear": "holder",
}
PALETTES = ("titanium", "midnight", "starlight", "desert")
