import Link from "next/link";

import { DiscountTimer } from "@/features/catalog/components/discount-timer";
import { ColorDot } from "@/components/ui/color-dot";
import { MediaImage } from "@/components/ui/media-image";
import { CardAddButton } from "@/features/cart/components/card-add-button";
import { Price } from "@/components/ui/price";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";
import { strings } from "@/lib/strings";
import { InstallmentLine } from "@/features/catalog/components/installment-note";
import type { ProductListItem } from "@/features/catalog/schemas";

const MAX_SWATCHES = 4;

interface ProductCardProps {
  product: ProductListItem;
  priority?: boolean;
  className?: string;
}

/**
 * Catalogue plate: the device floats on a sunken studio field with the brand and discount as small print in the
 * corners, then title, colours and a ruled price line below. The add button is a square that turns orange on hover.
 */
export function ProductCard({ product, priority, className }: ProductCardProps) {
  const productHref = `/product/${product.slug}`;
  return (
    <div className={cn("group relative flex h-full flex-col rounded-3xl border border-border bg-surface-raised p-2 text-fg transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-card", className)}>
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-surface-sunken">
        <span className="absolute inset-3">
          <MediaImage
            src={product.cover}
            alt={product.title}
            sizes="(min-width: 1024px) 240px, 45vw"
            fit="contain"
            priority={priority}
            className="transition-smooth group-hover:scale-[1.04]"
          />
        </span>
        {product.brand && <span className="absolute start-2 top-2 border border-border bg-surface-raised rounded-full px-2.5 py-0.5 text-[0.7rem] font-bold text-fg-muted">{product.brand.name}</span>}
        {product.discount_percent > 0 && (
          <span className="absolute end-2 top-2 rounded-full bg-accent px-2 py-0.5 text-xs font-black text-accent-fg">−{formatNumber(product.discount_percent)}٪</span>
        )}
        {product.in_stock && (
          <CardAddButton productId={product.id} productHref={productHref} needsChoice={product.has_variants || product.colors.length > 0} className="absolute end-2 bottom-2 z-10" />
        )}
        {!product.in_stock && <span className="absolute start-2 bottom-2 border border-border bg-surface-raised rounded-full px-2.5 py-0.5 text-[0.7rem] font-bold">{strings.outOfStock}</span>}
      </div>
      <div className="flex flex-1 flex-col gap-2 px-2 pt-3 pb-1">
        <h3 className="line-clamp-2 min-h-10 text-sm leading-5 font-bold">
          <Link href={productHref} className="transition-smooth after:absolute after:inset-0 group-hover:text-signal-ink">
            {product.title}
          </Link>
        </h3>
        <div className="flex min-h-4 items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
          {product.options.length > 1 && <span className="text-xs text-fg-muted">{formatNumber(product.options.length)} {product.option_title || strings.variety}</span>}
          {product.colors.length > 0 && (
            <ul className="flex items-center gap-1" aria-label={strings.color}>
              {product.colors.slice(0, MAX_SWATCHES).map((color) => (
                <li key={color.name} title={color.name}>
                  <ColorDot hex={color.hex_code} />
                </li>
              ))}
              {product.colors.length > MAX_SWATCHES && <li className="text-xs text-fg-muted">{`+${formatNumber(product.colors.length - MAX_SWATCHES)}`}</li>}
            </ul>
          )}
          </div>
          {product.discount_ends_at && <DiscountTimer endsAt={product.discount_ends_at} className="shrink-0" />}
        </div>
        <div className={cn("mt-auto border-t border-border pt-2", !product.in_stock && "opacity-55")}>
          <Price price={product.min_price} finalPrice={product.min_final_price} discountPercent={product.discount_percent} from={product.price_varies} showBadge={false} />
          {product.in_stock && <InstallmentLine offers={product.installments} />}
        </div>
      </div>
    </div>
  );
}
