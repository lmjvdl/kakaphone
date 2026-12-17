import Link from "next/link";

import type { BrandMini } from "@/features/catalog/schemas";

/** Endless typographic ticker of brand names; the list is repeated so the loop has no seam. Pauses on hover. */
export function BrandsSection({ brands }: { brands: BrandMini[] }) {
  if (brands.length === 0) return null;
  const track = (hidden: boolean) => (
    <ul aria-hidden={hidden} className="flex shrink-0 items-center gap-10 pe-10">
      {brands.map((brand) => (
        <li key={brand.id} className="flex items-center gap-10">
          <Link
            href={`/brand/${brand.slug}`}
            tabIndex={hidden ? -1 : undefined}
            className="transition-smooth text-4xl font-black tracking-tight text-transparent [-webkit-text-stroke:1.5px_var(--fg)] hover:text-primary hover:[-webkit-text-stroke-color:var(--primary)] sm:text-6xl"
          >
            {brand.name}
          </Link>
          <span aria-hidden className="size-3 rounded-full bg-primary" />
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label="برندها" className="defer-render group overflow-hidden border-y border-border py-6">
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        {track(false)}
        {track(true)}
      </div>
    </section>
  );
}
