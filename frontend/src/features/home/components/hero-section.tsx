import { BadgeCheck, CreditCard, RotateCcw, Truck } from "lucide-react";

import type { ProductListItem } from "@/features/catalog/schemas";
import { AllProductsBar } from "@/features/home/components/all-products-bar";
import { ArrivalsSlider } from "@/features/home/components/arrivals-slider";
import { PhoneFrame, TabletFrame } from "@/features/home/components/device-frames";
import { HeroSlider } from "@/features/home/components/hero-slider";
import { PhoneStories } from "@/features/home/components/phone-stories";
import { TabletHomeScreen } from "@/features/home/components/tablet-home-screen";
import type { HeroSlide } from "@/features/home/hero-slides";
import { strings } from "@/lib/strings";

const values = [
  { icon: BadgeCheck, label: strings.valueOriginal },
  { icon: Truck, label: strings.valueShipping },
  { icon: CreditCard, label: strings.valuePayment },
  { icon: RotateCcw, label: strings.valueReturn },
] as const;

interface HeroSectionProps {
  slides: HeroSlide[];
  /** Newest products, shown as stories on the phone. */
  arrivals: ProductListItem[];
  productCount: number;
}

/** Soft contact shadow, so a device stands on the desk instead of floating. */
const Ground = () => <span aria-hidden className="absolute inset-x-[6%] -bottom-3 -z-10 h-6 rounded-[50%] bg-device-ground blur-lg max-sm:hidden" />;

/** Home hero: the offers play on a tablet's home screen and the newest arrivals on an iPhone beside it, then the way into all products. */
export function HeroSection({ slides, arrivals, productCount }: HeroSectionProps) {
  return (
    <section className="flex flex-col gap-4">
      <div className="isolate flex flex-col items-center gap-8 sm:overflow-hidden sm:rounded-3xl sm:bg-surface-sunken sm:px-8 sm:pt-8 sm:pb-12 lg:flex-row lg:items-end lg:justify-center lg:gap-10">
        <div className="relative w-full min-w-0 lg:w-auto lg:max-w-[58rem] lg:flex-1">
          <TabletFrame className="h-[25rem] w-full sm:aspect-[16/10.4] sm:h-auto"><TabletHomeScreen><HeroSlider slides={slides} /></TabletHomeScreen></TabletFrame>
          <Ground />
        </div>
        {arrivals.length > 0 && (
          <div className="relative hidden w-[15rem] shrink-0 lg:block xl:w-[16.5rem]">
            <PhoneFrame><PhoneStories products={arrivals} /></PhoneFrame>
            <Ground />
          </div>
        )}
      </div>
      <ArrivalsSlider products={arrivals} />
      <AllProductsBar products={arrivals} count={productCount} />
      <ul className="-mx-4 flex snap-x gap-2.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-3 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
        {values.map(({ icon: Icon, label }) => (
          <li key={label} className="glass flex shrink-0 snap-start items-center gap-3 rounded-full p-1.5 pe-5 text-[0.8rem] font-bold sm:rounded-2xl sm:p-2 sm:pe-4 sm:text-sm">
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
