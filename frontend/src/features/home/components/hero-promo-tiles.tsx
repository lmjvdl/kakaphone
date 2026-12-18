import { ArrowUpLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { heroPromos } from "@/features/home/hero-slides";

/** Promo card beside the slider: dark panel, warm glow, product art peeking in and a round arrow button. */
export function HeroPromoTiles() {
  return (
    <div className="grid gap-3 lg:gap-4">
      {heroPromos.map(({ title, subtitle, href, icon: Icon }) => (
        <Link
          key={href + title}
          href={href}
          className="dark transition-smooth group relative isolate flex min-h-36 flex-col justify-between overflow-hidden rounded-3xl bg-surface p-5 text-fg shadow-card hover:-translate-y-0.5 lg:h-full"
        >
          <span aria-hidden className="absolute -start-10 -bottom-16 -z-10 size-64 rounded-full bg-accent/50 blur-3xl transition-opacity group-hover:opacity-90" />
          <Image src="/brand/art/phone-starlight.png" alt="" width={300} height={375} className="transition-smooth pointer-events-none absolute start-8 -bottom-3 -z-10 h-[78%] w-auto -rotate-6 group-hover:-rotate-3 lg:start-4" />
          <Image src="/brand/art/charger-desert.png" alt="" width={300} height={375} className="pointer-events-none absolute start-0 -bottom-2 -z-10 hidden h-[44%] w-auto rotate-6 lg:block" />
          <span className="flex items-center justify-between">
            <span className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold">
              <Icon aria-hidden className="size-3.5 text-accent" />
              {subtitle}
            </span>
            <span className="transition-smooth flex size-9 items-center justify-center rounded-full bg-accent text-accent-fg group-hover:-translate-y-0.5 group-hover:-translate-x-0.5">
              <ArrowUpLeft className="size-5" aria-hidden />
            </span>
          </span>
          <span className="ms-auto text-2xl leading-tight font-extrabold">{title}</span>
        </Link>
      ))}
    </div>
  );
}
