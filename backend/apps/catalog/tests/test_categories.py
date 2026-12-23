import pytest

from apps.catalog.models import Category
from apps.catalog.services.category import refresh_category_path
from apps.catalog.tests.factories import CategoryFactory, ProductFactory


@pytest.mark.django_db
def test_paths_and_depth_for_nested_tree() -> None:
    root = CategoryFactory()
    child = CategoryFactory(parent=root)
    grandchild = CategoryFactory(parent=child)
    assert (root.depth, child.depth, grandchild.depth) == (0, 1, 2)
    assert grandchild.path == f"/{root.pk}/{child.pk}/{grandchild.pk}/"


@pytest.mark.django_db
def test_moving_category_updates_descendants() -> None:
    a, b = CategoryFactory(), CategoryFactory()
    child = CategoryFactory(parent=a)
    grandchild = CategoryFactory(parent=child)
    child.parent = b
    child.save()
    refresh_category_path(child)
    grandchild.refresh_from_db()
    assert grandchild.path.startswith(b.path)
    assert grandchild.depth == 2


@pytest.mark.django_db
def test_public_tree_nested_and_hides_inactive(client) -> None:
    root = CategoryFactory()
    CategoryFactory(parent=root)
    CategoryFactory(parent=root, is_active=False)
    tree = client.get("/api/catalog/categories/").json()["data"]
    assert len(tree) == 1 and len(tree[0]["children"]) == 1


@pytest.mark.django_db
def test_admin_creates_deep_tree_and_rejects_cycle(admin_client) -> None:
    root = admin_client.post("/api/admin/catalog/categories/", {"name": "الف", "slug": "alef"}, format="json").json()["data"]
    child = admin_client.post("/api/admin/catalog/categories/", {"name": "ب", "slug": "be", "parent": root["id"]}, format="json").json()["data"]
    assert child["depth"] == 1
    response = admin_client.patch(f"/api/admin/catalog/categories/{root['id']}/", {"parent": child["id"]}, format="json")
    assert response.status_code == 400
    assert Category.objects.count() == 2


@pytest.mark.django_db
def test_admin_toggles_category_active_and_tree_reports_it(admin_client) -> None:
    category = CategoryFactory()
    response = admin_client.patch(f"/api/admin/catalog/categories/{category.pk}/", {"is_active": False}, format="json")
    assert response.status_code == 200
    tree = admin_client.get("/api/admin/catalog/categories/tree/").json()["data"]
    assert tree[0]["is_active"] is False


@pytest.mark.django_db
def test_delete_is_refused_with_children_or_products(admin_client) -> None:
    parent = CategoryFactory()
    child = CategoryFactory(parent=parent)
    ProductFactory(category=child)
    assert admin_client.delete(f"/api/admin/catalog/categories/{parent.pk}/").status_code == 400
    assert admin_client.delete(f"/api/admin/catalog/categories/{child.pk}/").status_code == 400
    assert Category.objects.count() == 2


@pytest.mark.django_db
def test_delete_empty_leaf_category(admin_client) -> None:
    leaf = CategoryFactory()
    assert admin_client.delete(f"/api/admin/catalog/categories/{leaf.pk}/").status_code == 200
    assert not Category.objects.filter(pk=leaf.pk).exists()


@pytest.mark.django_db
def test_every_category_of_the_tree_has_a_picture() -> None:
    from apps.catalog.selectors.categories import category_tree

    root = CategoryFactory(icon="categories/icons/a.webp")
    CategoryFactory(parent=root)
    bare = CategoryFactory(name="ب")
    CategoryFactory(parent=bare, image="categories/images/b.webp")
    first, second = sorted(category_tree(only_active=False), key=lambda node: node["id"])
    assert first["icon"].endswith("a.webp") and first["children"][0]["icon"] == first["icon"]
    assert second["children"][0]["icon"].endswith("b.webp") and second["icon"] == second["children"][0]["icon"]


@pytest.mark.django_db
def test_data_migration_puts_phones_first_and_unbrands_the_privacy_glass() -> None:
    from importlib import import_module

    from django.apps import apps

    from apps.catalog.models import Category
    from apps.catalog.tests.factories import ProductFactory

    migration = import_module("apps.catalog.migrations.0023_category_pictures_and_order")
    CategoryFactory(slug="storage", name="آ")
    CategoryFactory(slug="mobile-phones", name="ی")
    CategoryFactory(slug="computer-accessories", name="الف")
    glass, other = ProductFactory(title="گلس پرایوسی مدل A12 و A13"), ProductFactory(title="گلس شفاف A12")
    migration.dress(apps, None)
    migration.drop_wrong_brand(apps, None)
    assert list(Category.objects.filter(parent=None, slug__contains="-").order_by("sort_order").values_list("slug", flat=True))[-2:] == ["mobile-phones", "computer-accessories"]
    assert all(category.icon and category.image for category in Category.objects.filter(slug__in=("storage", "mobile-phones", "computer-accessories")))
    glass.refresh_from_db()
    other.refresh_from_db()
    assert glass.brand is None and other.brand is not None
