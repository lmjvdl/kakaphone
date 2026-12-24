import pytest
from django.apps import apps
from django.core.files.base import ContentFile

from apps.brands.models import Brand
from apps.brands.profiles import LOGOS, PROFILES, fill_brand_profiles

TITLE_LIMIT, DESCRIPTION_LIMIT = 70, 200


@pytest.mark.django_db
def test_empty_brands_are_completed(settings, tmp_path) -> None:
    settings.MEDIA_ROOT = tmp_path
    Brand.objects.create(name="هوکو", slug="hoco")
    fill_brand_profiles(Brand)
    brand = Brand.objects.get()
    assert brand.english_name == "Hoco" and brand.description and "هوکو" in brand.meta_title and "Hoco" in brand.meta_description
    assert brand.icon.name.endswith(".webp") and brand.icon.size > 0


@pytest.mark.django_db
def test_what_staff_entered_is_kept(settings, tmp_path) -> None:
    settings.MEDIA_ROOT = tmp_path
    own = Brand(name="آنکر", slug="anker", meta_title="عنوان خودم")
    own.icon.save("mine.webp", ContentFile((LOGOS / "hoco.webp").read_bytes()), save=True)
    before = own.icon.name
    unknown = Brand.objects.create(name="ناشناس", slug="unknown")
    fill_brand_profiles(Brand)
    own.refresh_from_db()
    unknown.refresh_from_db()
    assert own.meta_title == "عنوان خودم" and own.icon.name == before and own.meta_description
    assert unknown.meta_title == "" and not unknown.icon


@pytest.mark.django_db
def test_every_text_fits_its_column_and_the_search_results(settings, tmp_path) -> None:
    settings.MEDIA_ROOT = tmp_path
    model = apps.get_model("brands", "Brand")
    model.objects.bulk_create(model(name=profile.english_name, slug=slug) for slug, profile in PROFILES.items())
    fill_brand_profiles(model)
    for brand in model.objects.all():
        brand.full_clean()
        assert len(brand.meta_title) <= TITLE_LIMIT and len(brand.meta_description) <= DESCRIPTION_LIMIT, brand.slug
    titles = list(model.objects.values_list("meta_title", flat=True))
    assert len(set(titles)) == len(titles)


def test_every_logo_belongs_to_a_known_brand() -> None:
    assert {path.stem for path in LOGOS.iterdir()} <= set(PROFILES)
