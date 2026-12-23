import Link from "next/link";

import { MediaImage } from "@/components/ui/media-image";
import { Price } from "@/components/ui/price";
import { SectionHeader } from "@/components/ui/section-header";
import { ProductCard } from "@/features/catalog/components/product-card";
import { ProductSpotlights, isShortRow } from "@/features/catalog/components/product-spotlights";
import type { ProductListItem } from "@/features/catalog/schemas";
import { formatNumber } from "@/lib/format";
import { strings } from "@/lib/strings";

const LIST_SIZE = 6;

/** Ranked chart: the number-one product as a full plate, ranks two to seven as ruled rows with a thumbnail. */
export function BestSellersSection({ products }: { products: ProductListItem[] }) {
  const [leader, ...rest] = products;
  if (!leader) return null;
  return (
    <section className="defer-render">
      <SectionHeader title={strings.bestSellers} index="۰۴" href="/products?ordering=-sold_count" />
      {isShortRow(products) ? (
        <ProductSpotlights products={products} />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[16rem_1fr] lg:gap-6">
          <div className="relative">
            <span aria-hidden className="absolute -top-2 end-3 z-10 text-6xl leading-none font-black text-fg/15 select-none">
              ۱
            </span>
            <ProductCard product={leader} />
          </div>
          <ol className="grid gap-3 lg:grid-cols-2 lg:content-start">
            {rest.slice(0, LIST_SIZE).map((product, index) => (
              <li key={product.id}>
                <Link href={`/product/${product.slug}`} className="transition-smooth group grid grid-cols-[2rem_4.5rem_1fr_auto] items-center gap-4 glass rounded-3xl p-2.5 pe-4 hover:border-accent hover:shadow-card sm:px-2.5">
                  <span className="text-2xl font-black text-fg-muted">{formatNumber(index + 2)}</span>
                  <span className="relative size-[4.5rem] overflow-hidden rounded-2xl bg-surface-sunken">
                    <span className="absolute inset-1.5">
                      <MediaImage src={product.cover} alt="" sizes="72px" fit="contain" />
                    </span>
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    {product.brand && <span className="text-xs font-bold text-fg-muted">{product.brand.name}</span>}
                    <span className="line-clamp-2 text-sm leading-6 font-bold">{product.title}</span>
                  </span>
                  <Price price={product.min_price} finalPrice={product.min_final_price} discountPercent={product.discount_percent} from={product.price_varies} showBadge={false} />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
