import Link from "next/link";

import { MediaImage } from "@/components/ui/media-image";
import { Price } from "@/components/ui/price";
import { CardAddButton } from "@/features/cart/components/card-add-button";
import type { ProductListItem } from "@/features/catalog/schemas";
import { tintAt } from "@/features/home/tints";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";
import { strings } from "@/lib/strings";

/** One place of the chart: a pale plate with a big rank and a large picture, then brand, full title and price. */
export function BestSellerCard({ product, rank }: { product: ProductListItem; rank: number }) {
  const href = `/product/${product.slug}`;
  return (
    <article className="group relative flex h-full flex-col gap-3">
      <div className={cn("relative isolate aspect-[4/5] overflow-hidden rounded-3xl", tintAt(rank - 1))}>
        <span aria-label={strings.bestSellerRank(formatNumber(rank))} className="absolute start-4 top-3 text-5xl leading-none font-black sm:text-6xl">{formatNumber(rank)}</span>
        {product.discount_percent > 0 && <span className="absolute end-3 top-3 rounded-full bg-accent px-2.5 py-1 text-xs font-black text-accent-fg">−{formatNumber(product.discount_percent)}٪</span>}
        {/* Multiply melts the white studio background of product photos into the plate; dark plates show the photo as it is. */}
        <span className="transition-smooth absolute inset-x-4 top-[24%] bottom-4 overflow-hidden rounded-2xl mix-blend-multiply group-hover:-translate-y-1 group-hover:scale-[1.04] dark:mix-blend-normal">
          <MediaImage src={product.cover} alt="" sizes="(min-width: 1280px) 260px, 224px" fit="contain" />
        </span>
        {product.in_stock
          ? <CardAddButton productId={product.id} productHref={href} needsChoice={product.has_variants || product.colors.length > 0} className="absolute end-3 bottom-3 z-10" />
          : <span className="absolute end-3 bottom-3 rounded-full bg-surface-raised px-2.5 py-1 text-xs font-bold">{strings.outOfStock}</span>}
      </div>
      <div className="flex flex-1 flex-col gap-1 px-1">
        {product.brand && <span className="text-xs font-medium text-fg-muted">{product.brand.name}</span>}
        <h3 className="line-clamp-2 text-sm leading-6 font-bold">
          <Link href={href} className="transition-smooth after:absolute after:inset-0 group-hover:text-signal-ink">{product.title}</Link>
        </h3>
        <div className="mt-auto pt-1">
          <Price price={product.min_price} finalPrice={product.min_final_price} discountPercent={product.discount_percent} from={product.price_varies} showBadge={false} />
        </div>
      </div>
    </article>
  );
}
