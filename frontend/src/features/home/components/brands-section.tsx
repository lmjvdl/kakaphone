import Link from "next/link";

import { MediaImage } from "@/components/ui/media-image";
import { SectionHeader } from "@/components/ui/section-header";
import type { BrandMini } from "@/features/catalog/schemas";
import { strings } from "@/lib/strings";

const MAX_BRANDS = 12;

/** Brand grid: frosted tiles with the logo above the name (name only when a brand has no logo). */
export function BrandsSection({ brands }: { brands: BrandMini[] }) {
  if (brands.length === 0) return null;
  return (
    <section className="defer-render">
      <SectionHeader title={strings.brands} index="۰۲" />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {brands.slice(0, MAX_BRANDS).map((brand) => (
          <li key={brand.id}>
            <Link href={`/brand/${brand.slug}`} className="transition-smooth glass group flex h-28 flex-col items-center justify-center gap-2.5 rounded-2xl px-3 hover:-translate-y-0.5 hover:border-accent lg:h-32">
              {brand.icon && (
                <span className="relative h-10 w-28 dark:rounded-lg dark:bg-white/90 dark:p-1 lg:h-12">
                  <MediaImage src={brand.icon} alt="" sizes="96px" fit="contain" className="transition-smooth opacity-80 group-hover:opacity-100" />
                </span>
              )}
              <span className={brand.icon ? "truncate text-xs font-bold text-fg-muted" : "truncate text-lg font-black"}>{brand.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
