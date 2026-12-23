from pathlib import Path

from django.core.files.base import ContentFile

ARTWORK = Path(__file__).resolve().parent / "seed_media"

FIRST_BANNERS = (
    {
        "eyebrow": "گوشی موبایل",
        "title": "گوشی بعدی‌ات همین‌جاست",
        "subtitle": "سامسونگ، آیفون، شیائومی و بیشتر؛ اصل، با قیمت شفاف و ارسال به سراسر کشور",
        "cta": "دیدن گوشی‌ها",
        "href": "/category/mobile-phones",
        "tone": "dark",
        "artwork": "phones.webp",
    },
    {
        "eyebrow": "تخفیف داغ",
        "title": "تا داغ است، بردارش!",
        "subtitle": "تخفیف‌های محدود با زمان‌شمار؛ وقتش که تمام شود، قیمت برمی‌گردد",
        "cta": "دیدن تخفیف‌ها",
        "href": "/amazing",
        "tone": "orange",
        "artwork": "hot-deals.webp",
    },
    {
        "eyebrow": "لوازم جانبی",
        "title": "هر چه گوشی‌ات لازم دارد",
        "subtitle": "قاب، شارژر، هندزفری، پاوربانک و کابل؛ همه یک‌جا",
        "cta": "چیدن لوازم جانبی",
        "href": "/category/phone-accessories",
        "tone": "violet",
        "artwork": "accessories.webp",
    },
)


def create_first_banners(Banner) -> None:
    """Give a shop without any banner its first three, artwork uploaded to the media storage; staff edit them from the admin panel."""
    if Banner.objects.exists():
        return
    for position, data in enumerate(FIRST_BANNERS, start=1):
        fields = {**data, "sort_order": position}
        artwork = fields.pop("artwork")
        banner = Banner(**fields)
        banner.artwork.save(artwork, ContentFile((ARTWORK / artwork).read_bytes()), save=True)
