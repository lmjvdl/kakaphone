import httpx
from django.core.management.base import BaseCommand

from apps.catalog.services.woocommerce_import import BROWSER_HEADERS, import_product


class Command(BaseCommand):
    """Import products from the old WordPress shop (idempotent: existing slugs are skipped)."""

    help = "Import products from a WooCommerce site's public Store API."

    def add_arguments(self, parser) -> None:
        parser.add_argument("--site", default="https://www.kakaphone.com")

    def handle(self, *args, site: str, **options) -> None:
        url = f"{site.rstrip('/')}/wp-json/wc/store/v1/products"
        created = skipped = 0
        page = 1
        while True:
            batch = httpx.get(url, params={"per_page": 50, "page": page}, headers=BROWSER_HEADERS, timeout=60).raise_for_status().json()
            if not batch:
                break
            for data in batch:
                _, is_new = import_product(data)
                created, skipped = created + is_new, skipped + (not is_new)
            page += 1
        self.stdout.write(self.style.SUCCESS(f"imported {created}, skipped {skipped}"))
