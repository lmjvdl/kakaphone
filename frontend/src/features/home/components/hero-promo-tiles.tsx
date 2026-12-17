import { ArrowUpLeft } from "lucide-react";
import Link from "next/link";

import { heroPromos } from "@/features/home/hero-slides";

/** Promo cards beside the slider: a warm accent gradient with a frosted icon chip and an oversized ghost glyph. */
export function HeroPromoTiles() {
  return (
    <div className="grid gap-3 lg:gap-4">
      {heroPromos.map(({ title, subtitle, href, icon: Icon }) => (
        <Link
          key={href + title}
          href={href}
          className="transition-smooth group relative flex min-h-32 flex-col justify-between overflow-hidden rounded-3xl bg-[linear-gradient(150deg,var(--accent),color-mix(in_oklab,var(--accent)_60%,var(--signal-ink)))] p-5 text-accent-fg shadow-card hover:-translate-y-0.5 lg:h-full"
        >
          <Icon aria-hidden strokeWidth={1.2} className="pointer-events-none absolute -start-6 -bottom-6 size-40 -rotate-12 opacity-15" />
          <span className="relative flex items-center justify-between">
            <span className="flex size-10 items-center justify-center rounded-full border border-accent-fg/15 bg-surface-raised/35 backdrop-blur-md">
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="transition-smooth flex size-10 items-center justify-center rounded-full bg-accent-fg text-accent group-hover:-translate-y-0.5 group-hover:-translate-x-0.5">
              <ArrowUpLeft className="size-5" aria-hidden />
            </span>
          </span>
          <span className="relative">
            <span className="block text-2xl font-black">{title}</span>
            <span className="block text-sm font-medium opacity-75">{subtitle}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
