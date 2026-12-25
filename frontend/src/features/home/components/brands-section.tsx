import Link from "next/link";

import { MediaImage } from "@/components/ui/media-image";
import { SectionHeader } from "@/components/ui/section-header";
import { Slider } from "@/components/ui/slider";
import type { BrandMini } from "@/features/catalog/schemas";
import { cn } from "@/lib/cn";
import { strings } from "@/lib/strings";

/** Every brand in one slider at all sizes: a logo circle above the name (the initial without a logo), logos first. */
export function BrandsSection({ brands }: { brands: BrandMini[] }) {
  if (brands.length === 0) return null;
  const items = [...brands.filter(({ icon }) => icon), ...brands.filter(({ icon }) => !icon)];
  return (
    <section className="defer-render">
      <SectionHeader title={strings.brands} index="۰۲" />
      <Slider slideClassName="w-18 sm:w-24 lg:w-28" className="md:px-12">
        {items.map((brand) => (
          <Link key={brand.id} href={`/brand/${brand.slug}`} className="group flex flex-col items-center gap-2 pt-1">
            <span className={cn("transition-smooth relative flex size-16 items-center justify-center overflow-hidden rounded-full border border-border bg-surface-raised group-hover:-translate-y-0.5 group-hover:border-accent group-active:scale-95 sm:size-18 lg:size-20", brand.icon && "dark:bg-white/90")}>
              {brand.icon ? (
                <span className="absolute inset-3.5">
                  <MediaImage src={brand.icon} alt="" sizes="80px" fit="contain" />
                </span>
              ) : (
                <span aria-hidden className="text-xl font-black text-fg-muted">{brand.name.charAt(0)}</span>
              )}
            </span>
            <span className="w-full truncate text-center text-xs font-bold text-fg-muted group-hover:text-fg">{brand.name}</span>
          </Link>
        ))}
      </Slider>
    </section>
  );
}
