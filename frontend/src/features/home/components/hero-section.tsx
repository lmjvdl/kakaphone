import { BadgeCheck, CreditCard, RotateCcw, Truck } from "lucide-react";

import { HeroProductsCta } from "@/features/home/components/hero-products-cta";
import { HeroPromoTiles } from "@/features/home/components/hero-promo-tiles";
import { HeroSlider } from "@/features/home/components/hero-slider";
import type { HeroSlide } from "@/features/home/hero-slides";
import { strings } from "@/lib/strings";

const values = [
  { icon: BadgeCheck, label: strings.valueOriginal },
  { icon: Truck, label: strings.valueShipping },
  { icon: CreditCard, label: strings.valuePayment },
  { icon: RotateCcw, label: strings.valueReturn },
] as const;

/** Home hero: dynamic slider (admin banners or defaults), an all-products card and promo cards, then a promise strip. */
export function HeroSection({ slides }: { slides: HeroSlide[] }) {
  return (
    <section className="flex flex-col gap-4 lg:gap-6">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-4">
        <HeroSlider slides={slides} />
        <div className="grid gap-3 lg:grid-rows-[auto_1fr] lg:gap-4">
          <HeroProductsCta />
          <HeroPromoTiles />
        </div>
      </div>
      <ul className="glass grid grid-cols-2 overflow-hidden rounded-3xl sm:grid-cols-4 sm:divide-x sm:divide-x-reverse sm:divide-border">
        {values.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-2.5 px-1 py-4 text-sm font-bold sm:px-5">
            <Icon aria-hidden className="size-5 shrink-0 text-signal-ink" />
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}
