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
      <ul className="-mx-4 flex snap-x gap-2.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-3 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
        {values.map(({ icon: Icon, label }) => (
          <li key={label} className="glass flex shrink-0 snap-start items-center gap-3 rounded-full p-1.5 pe-5 text-[0.8rem] font-bold sm:rounded-2xl sm:p-3 sm:pe-5 sm:text-sm">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent/15 text-signal-ink sm:size-10">
              <Icon aria-hidden className="size-[1.15rem]" />
            </span>
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}
