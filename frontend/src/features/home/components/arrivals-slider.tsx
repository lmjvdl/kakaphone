import Link from "next/link";

import { MediaImage } from "@/components/ui/media-image";
import { Slider } from "@/components/ui/slider";
import type { ProductListItem } from "@/features/catalog/schemas";
import { tintAt } from "@/features/home/tints";
import { cn } from "@/lib/cn";
import { formatToman } from "@/lib/format";
import { strings } from "@/lib/strings";

const AUTOPLAY_MS = 3500;

/** A new product on its own pale card: the photo in a white circle, the name and the price below. */
function ArrivalCard({ product, index }: { product: ProductListItem; index: number }) {
  return (
    <Link href={`/product/${product.slug}`} className={cn("transition-smooth group flex h-full flex-col items-center gap-2.5 rounded-3xl p-2.5 pb-3 active:scale-[0.97]", tintAt(index))}>
      <span className="relative block aspect-square w-full overflow-hidden rounded-full bg-on-scrim shadow-card">
        <span className="absolute inset-[17%]">
          <MediaImage src={product.cover} alt="" sizes="140px" fit="contain" className="transition-smooth group-hover:scale-105" />
        </span>
      </span>
      <span className="flex w-full min-w-0 flex-col gap-0.5 text-center">
        <span className="truncate text-xs font-bold">{product.title}</span>
        <span className="truncate text-[0.7rem] font-medium text-fg-muted">{formatToman(product.min_final_price)}</span>
      </span>
    </Link>
  );
}

/** Newest products as a sliding row of round-photo cards, for screens too small to show them on the phone mock-up. */
export function ArrivalsSlider({ products }: { products: ProductListItem[] }) {
  if (products.length === 0) return null;
  return (
    <section aria-label={strings.storiesTitle} className="flex flex-col gap-3 py-2 lg:hidden">
      <h2 className="flex items-center gap-2 text-base font-extrabold">
        {strings.storiesTitle}
        <span className="rounded-full bg-accent px-2 py-0.5 text-[0.65rem] font-black text-accent-fg">{strings.storiesNew}</span>
      </h2>
      <Slider slideClassName="w-[8.25rem] sm:w-40" className="-me-4 sm:me-0" autoplayMs={AUTOPLAY_MS}>
        {products.map((product, index) => <ArrivalCard key={product.id} product={product} index={index} />)}
      </Slider>
    </section>
  );
}
