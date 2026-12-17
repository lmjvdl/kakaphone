import { ArrowLeft, BadgeCheck, CreditCard, RotateCcw, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { strings } from "@/lib/strings";

const values = [
  { icon: BadgeCheck, label: strings.valueOriginal },
  { icon: Truck, label: strings.valueShipping },
  { icon: CreditCard, label: strings.valuePayment },
  { icon: RotateCcw, label: strings.valueReturn },
] as const;

/** Orange disc, a tilted outline phone behind and the logo phone in front: the whole hero artwork is the brand mark. */
function HeroArtwork() {
  return (
    <div aria-hidden className="relative mx-auto hidden aspect-square w-full max-w-[30rem] md:block">
      <span className="absolute inset-[6%] rounded-full bg-primary" />
      <span className="absolute start-[14%] top-[10%] h-[80%] w-[48%] rotate-[10deg] rounded-[2.75rem] border-2 border-fg" />
      <Image src="/brand/mark.svg" alt="" width={280} height={464} priority className="absolute inset-y-[4%] end-[16%] h-[92%] w-auto -rotate-[7deg] drop-shadow-2xl dark:hidden" />
      <Image src="/brand/mark-on-dark.svg" alt="" width={280} height={464} priority className="absolute inset-y-[4%] end-[16%] hidden h-[92%] w-auto -rotate-[7deg] drop-shadow-2xl dark:block" />
    </div>
  );
}

/** Editorial home hero: oversized three-line headline, two actions, a row of promises and the brand artwork. */
export function HeroSection() {
  return (
    <section className="grid items-center gap-8 pt-2 pb-4 md:grid-cols-[1.15fr_1fr] lg:gap-16 lg:py-10">
      <div className="flex flex-col items-start gap-6 lg:gap-8">
        <p className="inline-flex items-center gap-2 text-sm font-bold text-fg-muted">
          <span aria-hidden className="size-2.5 rounded-full bg-primary" />
          {strings.heroEyebrow}
        </p>
        <h2 className="text-6xl leading-[1.05] font-black tracking-tighter sm:text-7xl lg:text-[6.5rem]">
          {strings.heroLine1}
          <br />
          <span className="relative inline-block">
            <span aria-hidden className="absolute inset-x-0 -bottom-[0.02em] -z-10 h-[0.2em] bg-primary" />
            {strings.heroLine2}
          </span>
          <br />
          {strings.heroLine3}
        </h2>
        <p className="max-w-lg text-base leading-8 text-fg-muted lg:text-lg">{strings.heroText}</p>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/products" className="transition-smooth group inline-flex h-14 items-center gap-3 rounded-full bg-fg ps-7 pe-3 text-base font-black text-surface hover:opacity-90 active:scale-95">
            {strings.heroCta}
            <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-fg">
              <ArrowLeft aria-hidden className="transition-smooth size-5 group-hover:-translate-x-0.5" />
            </span>
          </Link>
          <Link href="/amazing" className="transition-smooth inline-flex h-14 items-center rounded-full border-2 border-fg/25 px-7 text-base font-black hover:border-fg active:scale-95">
            {strings.heroCtaSecondary}
          </Link>
        </div>
        <ul className="mt-2 grid w-full grid-cols-2 gap-x-6 gap-y-3 border-t border-border pt-6 sm:grid-cols-4">
          {values.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-2 text-sm font-bold">
              <Icon aria-hidden className="size-5 shrink-0 text-primary-ink" />
              {label}
            </li>
          ))}
        </ul>
      </div>
      <HeroArtwork />
    </section>
  );
}
