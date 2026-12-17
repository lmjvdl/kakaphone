import Link from "next/link";

import { DiscountTimer } from "@/features/catalog/components/discount-timer";
import { ColorDot } from "@/components/ui/color-dot";
import { MediaImage } from "@/components/ui/media-image";
import { CardAddButton } from "@/features/cart/components/card-add-button";
import { Price } from "@/components/ui/price";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";
import { strings } from "@/lib/strings";
import type { ProductListItem } from "@/features/catalog/schemas";

const MAX_SWATCHES = 4;

interface ProductCardProps {
  product: ProductListItem;
  priority?: boolean;
  className?: string;
}

/** Borderless product tile: a tall sunken image field, brand label, bold title and price; the add button lives on the image. */
export function ProductCard({ product, priority, className }: ProductCardProps) {
  const productHref = `/product/${product.slug}`;
  return (
    <div className={cn("group relative flex h-full flex-col gap-3", className)}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-surface-sunken">
        <MediaImage
          src={product.cover}
          alt={product.title}
          sizes="(min-width: 1024px) 240px, 45vw"
          priority={priority}
          className="transition-smooth mix-blend-multiply group-hover:scale-105 dark:mix-blend-normal"
        />
        {product.discount_percent > 0 && (
          <span className="absolute start-2 top-2 z-10 rounded-full bg-primary px-2.5 py-1 text-xs font-black text-primary-fg">
            {formatNumber(product.discount_percent)}٪
          </span>
        )}
        {product.in_stock && (
          <CardAddButton
            productId={product.id}
            productHref={productHref}
            needsChoice={product.colors.length > 0}
            className="absolute bottom-2 end-2 z-10"
          />
        )}
        {!product.in_stock && (
          <span className="absolute inset-x-0 bottom-0 bg-fg py-1.5 text-center text-xs font-bold text-surface">{strings.outOfStock}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2 text-xs text-fg-muted">
          <span className="truncate font-bold">{product.brand.name}</span>
          {product.discount_ends_at && <DiscountTimer endsAt={product.discount_ends_at} className="shrink-0" />}
        </div>
        <h3 className="line-clamp-2 min-h-10 text-sm leading-5 font-bold">
          <Link href={productHref} className="after:absolute after:inset-0">
            {product.title}
          </Link>
        </h3>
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
        <div className="mt-auto pt-1">
          <Price price={product.min_price} finalPrice={product.min_final_price} discountPercent={product.discount_percent} from={product.price_varies} showBadge={false} />
        </div>
      </div>
    </div>
  );
}
