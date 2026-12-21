import pytest
from django.core.management import call_command

from apps.brands.models import Brand
from apps.catalog.models import Category
from apps.catalog.seed_data import BRANDS, CATEGORIES

pytestmark = pytest.mark.django_db


def test_seed_catalog_creates_the_tree_and_brands():
    call_command("seed_catalog")
    assert Category.objects.filter(parent__isnull=True).count() == len(CATEGORIES)
    assert Category.objects.count() == len(CATEGORIES) + sum(len(children) for _n, _s, children in CATEGORIES)
    assert Brand.objects.count() == len(BRANDS)


def test_seed_catalog_is_idempotent_and_sets_paths():
    call_command("seed_catalog")
    call_command("seed_catalog")
    assert Category.objects.count() == len(CATEGORIES) + sum(len(children) for _n, _s, children in CATEGORIES)
    child = Category.objects.get(slug="power-banks")
    assert child.depth == 1 and child.path.startswith(child.parent.path)


def test_memory_cards_live_under_storage_and_move_when_already_seeded():
    call_command("seed_catalog")
    legacy_parent = Category.objects.get(slug="phone-accessories")
    cards = Category.objects.get(slug="memory-cards")
    cards.parent = legacy_parent
    cards.save(update_fields=["parent"])
    call_command("seed_catalog")
    cards.refresh_from_db()
    assert cards.parent.slug == "storage" and cards.path.startswith(cards.parent.path)
    assert Category.objects.get(slug="storage").children.count() == 5
