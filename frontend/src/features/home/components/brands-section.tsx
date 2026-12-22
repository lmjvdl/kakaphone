import Link from "next/link";

import { MediaImage } from "@/components/ui/media-image";
import { SectionHeader } from "@/components/ui/section-header";
import type { BrandMini } from "@/features/catalog/schemas";
import { cn } from "@/lib/cn";
import { strings } from "@/lib/strings";

const MAX_BRANDS = 12;

/** Brand grid: small logo circles above the name (the initial when a brand has no logo). */
export function BrandsSection({ brands }: { brands: BrandMini[] }) {
  if (brands.length === 0) return null;
  return (
    <section className="defer-render">
      <SectionHeader title={strings.brands} index="۰۲" />
      <ul className="grid grid-cols-4 gap-x-3 gap-y-5 sm:grid-cols-6 lg:grid-cols-12">
        {brands.slice(0, MAX_BRANDS).map((brand) => (
          <li key={brand.id} className="min-w-0">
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
