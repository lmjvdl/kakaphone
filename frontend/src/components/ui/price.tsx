import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";

interface PriceProps {
  price: number;
  finalPrice: number;
  discountPercent: number;
  size?: "sm" | "lg";
  /** Prefix the price with "از" when it is the lowest of several. */
  from?: boolean;
  /** Show the percentage badge next to the old price (cards show it on the photo instead). */
  showBadge?: boolean;
}

/** Shows the original price struck through with a discount badge when discounted. */
export function Price({ price, finalPrice, discountPercent, size = "sm", from = false, showBadge = true }: PriceProps) {
  const discounted = discountPercent > 0;
  return (
    <div className="flex flex-col gap-0.5">
      {discounted && (
        <div className="flex items-center gap-2">
          {showBadge && (
            <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-black text-primary-fg">
              {formatNumber(discountPercent)}٪
            </span>
          )}
          <span className="text-xs text-fg-muted line-through">{formatNumber(price)}</span>
        </div>
      )}
      <div className={cn("flex items-baseline gap-1 font-bold", size === "lg" ? "text-3xl font-black" : "text-base font-black")}>
        {from && <span className="text-xs font-normal text-fg-muted">از</span>}
        <span>{formatNumber(finalPrice)}</span>
        <span className="text-xs font-normal text-fg-muted">تومان</span>
      </div>
    </div>
  );
}
