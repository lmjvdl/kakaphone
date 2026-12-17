import { ArrowUpLeft } from "lucide-react";
import Link from "next/link";

import { heroPromos } from "@/features/home/hero-slides";

/** Secondary promo cards beside the slider: hairline frame, orange signal dot, plain type. */
export function HeroPromoTiles() {
  return (
    <div className="grid gap-3 lg:gap-4">
      {heroPromos.map(({ title, subtitle, href, icon: Icon }) => (
        <Link
          key={href + title}
          href={href}
          className="transition-smooth group flex min-h-28 flex-col justify-between border border-fg p-5 hover:bg-fg hover:text-surface lg:h-full"
        >
          <span className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-black">
              <span aria-hidden className="size-2 rounded-full bg-accent" />
              <Icon className="size-4" aria-hidden />
            </span>
            <ArrowUpLeft className="transition-smooth size-5 group-hover:-translate-y-0.5 group-hover:-translate-x-0.5" aria-hidden />
          </span>
          <span>
            <span className="block text-xl font-black">{title}</span>
            <span className="block text-xs opacity-70">{subtitle}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
