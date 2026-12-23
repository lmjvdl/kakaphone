import pytest
from django.core.management import call_command
from rest_framework.test import APIClient

from apps.banners.models import Banner

pytestmark = pytest.mark.django_db


@pytest.fixture(autouse=True)
def media(settings, tmp_path) -> None:
    settings.MEDIA_ROOT = tmp_path


def test_a_new_shop_gets_three_banners_with_uploaded_artwork() -> None:
    call_command("seed_catalog")
    banners = APIClient().get("/api/content/banners/").json()["data"]
    assert [b["tone"] for b in banners] == ["dark", "orange", "violet"]
    assert all(b["eyebrow"] and b["cta"] and "/banners/" in b["artwork"] and b["image"] is None for b in banners)
    for banner in Banner.objects.all():
        assert banner.artwork.storage.exists(banner.artwork.name)


def test_banners_of_the_staff_are_never_touched() -> None:
    Banner.objects.create(title="mine", is_active=False)
    call_command("seed_catalog")
    assert list(Banner.objects.values_list("title", flat=True)) == ["mine"]
