import { SectionHeader } from "@/components/ui/section-header";
import { Slider } from "@/components/ui/slider";
import { ProductSpotlights, isShortRow } from "@/features/catalog/components/product-spotlights";
import type { ProductListItem } from "@/features/catalog/schemas";
import { BestSellerCard } from "@/features/home/components/best-seller-card";
import { strings } from "@/lib/strings";

const CHART_SIZE = 10;

/** The sales chart: equal ranked cards in one swipeable row. */
export function BestSellersSection({ products }: { products: ProductListItem[] }) {
  if (products.length === 0) return null;
  return (
    <section className="defer-render">
      <SectionHeader title={strings.bestSellers} index="۰۴" href="/products?ordering=-sold_count" />
      {isShortRow(products) ? (
        <ProductSpotlights products={products} />
      ) : (
        <Slider slideClassName="w-44 sm:w-56 xl:w-[calc((100%-3rem)/5)]">
          {products.slice(0, CHART_SIZE).map((product, index) => <BestSellerCard key={product.id} product={product} rank={index + 1} />)}
        </Slider>
      )}
    </section>
  );
}
