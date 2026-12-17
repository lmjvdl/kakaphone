import Link from "next/link";

import { MediaImage } from "@/components/ui/media-image";
import { SectionHeader } from "@/components/ui/section-header";
import type { BrandMini } from "@/features/catalog/schemas";
import { strings } from "@/lib/strings";

const MAX_BRANDS = 12;

/** Brand index: a hairline-ruled grid of names (with the logo when one exists) that inverts to ink on hover. */
export function BrandsSection({ brands }: { brands: BrandMini[] }) {
  if (brands.length === 0) return null;
  return (
    <section className="defer-render">
      <SectionHeader title={strings.brands} index="۰۲" />
      <ul className="grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-3 lg:grid-cols-6">
        {brands.slice(0, MAX_BRANDS).map((brand) => (
          <li key={brand.id} className="bg-surface">
            <Link href={`/brand/${brand.slug}`} className="transition-smooth flex h-24 items-center justify-center gap-3 px-4 text-lg font-black hover:bg-fg hover:text-surface lg:h-28">
              {brand.icon && (
                <span className="relative size-9 shrink-0">
                  <MediaImage src={brand.icon} alt="" sizes="48px" fit="contain" />
                </span>
              )}
              <span className="truncate">{brand.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
