import { SectionHeader } from "@/components/ui/section-header";
import { Slider } from "@/components/ui/slider";
import { ProductCard } from "@/features/catalog/components/product-card";
import type { ProductListItem } from "@/features/catalog/schemas";
import { formatNumber } from "@/lib/format";
import { strings } from "@/lib/strings";

export function BestSellersSection({ products }: { products: ProductListItem[] }) {
  if (products.length === 0) return null;
  return (
    <section className="defer-render">
      <SectionHeader title={strings.bestSellers} href="/products?ordering=-sold_count" />
      <Slider slideClassName="w-40 sm:w-48" autoplayMs={5000}>
        {products.map((product, index) => (
          <div key={product.id} className="relative pt-8">
            <span aria-hidden className="absolute -top-1 start-0 text-8xl leading-none font-black text-border select-none">
              {formatNumber(index + 1)}
            </span>
            <ProductCard product={product} className="relative" />
          </div>
        ))}
      </Slider>
    </section>
  );
}
