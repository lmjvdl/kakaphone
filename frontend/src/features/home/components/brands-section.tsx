import Link from "next/link";

import { MediaImage } from "@/components/ui/media-image";
import { SectionHeader } from "@/components/ui/section-header";
import type { BrandMini } from "@/features/catalog/schemas";
import { cn } from "@/lib/cn";
import { strings } from "@/lib/strings";

const HOME_LIMIT = 12;

/**
 * Brands as small logo circles above the name (the initial when a brand has no logo).
 * Phones get one swipeable row with every brand that has a logo; larger screens get a grid of the first `limit` brands.
 */
export function BrandsSection({ brands, limit = HOME_LIMIT }: { brands: BrandMini[]; limit?: number }) {
  if (brands.length === 0) return null;
  const hasLogos = brands.some(({ icon }) => icon);
  const items = brands
    .map((brand, index) => ({ brand, inRow: hasLogos ? Boolean(brand.icon) : index < limit, inGrid: index < limit }))
    .filter(({ inRow, inGrid }) => inRow || inGrid);
  return (
    <section className="defer-render">
      <SectionHeader title={strings.brands} index="۰۲" />
      <ul className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-6 sm:gap-y-5 sm:overflow-visible sm:px-0 lg:grid-cols-12 [&::-webkit-scrollbar]:hidden">
        {items.map(({ brand, inRow, inGrid }) => (
          <li key={brand.id} className={cn("w-18 min-w-0 shrink-0 snap-start sm:w-auto", !inRow && "max-sm:hidden", !inGrid && "sm:hidden")}>
            <Link href={`/brand/${brand.slug}`} className="group flex flex-col items-center gap-2">
              <span className={cn("transition-smooth relative flex size-16 items-center justify-center overflow-hidden rounded-full border border-border bg-surface-raised group-hover:-translate-y-0.5 group-hover:border-accent group-active:scale-95 lg:size-18", brand.icon && "dark:bg-white/90")}>
                {brand.icon ? (
                  <span className="absolute inset-3.5">
                    <MediaImage src={brand.icon} alt="" sizes="72px" fit="contain" />
                  </span>
                ) : (
                  <span aria-hidden className="text-xl font-black text-fg-muted">{brand.name.charAt(0)}</span>
                )}
              </span>
              <span className="w-full truncate text-center text-xs font-bold text-fg-muted group-hover:text-fg">{brand.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
