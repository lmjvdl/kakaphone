"""Real storefront taxonomy for the mobile shop: categories (name, slug, children) and brands (name, slug)."""

CATEGORIES: tuple[tuple[str, str, tuple[tuple[str, str], ...]], ...] = (
    ("گوشی موبایل", "mobile-phones", (
        ("سامسونگ", "samsung-phones"), ("اپل (آیفون)", "apple-iphone"), ("شیائومی", "xiaomi-phones"), ("ریلمی", "realme-phones"),
        ("آنر", "honor-phones"), ("هوآوی", "huawei-phones"), ("نوکیا", "nokia-phones"), ("گوشی ساده و دکمه‌ای", "feature-phones"),
    )),
    ("لوازم جانبی گوشی", "phone-accessories", (
        ("قاب و کاور", "cases-and-covers"), ("گلس و محافظ صفحه", "screen-protectors"), ("کابل و مبدل", "cables-and-adapters"),
        ("هولدر و پایه نگهدارنده", "phone-holders"), ("کارت حافظه", "memory-cards"),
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
)

BRANDS: tuple[tuple[str, str], ...] = (
    ("سامسونگ", "samsung"), ("اپل", "apple"), ("شیائومی", "xiaomi"), ("ریلمی", "realme"), ("آنر", "honor"), ("هوآوی", "huawei"),
    ("نوکیا", "nokia"), ("پوکو", "poco"), ("موتورولا", "motorola"), ("آنکر", "anker"), ("باسئوس", "baseus"), ("انرجایزر", "energizer"),
    ("جی‌بی‌ال", "jbl"), ("رسی", "recci"), ("ریمکس", "remax"), ("پرووان", "proone"), ("ترانیو", "tranyoo"), ("کلومن", "koluman"),
    ("لیتو", "lito"), ("ایکس‌او", "xo"), ("سونی", "sony"), ("ساندیسک", "sandisk"),
)
