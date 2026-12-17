import { ArrowUpLeft } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/cn";
import { heroPromos } from "@/features/home/hero-slides";

const tones = {
  primary: "bg-fg text-surface",
  accent: "bg-primary text-primary-fg",
} as const;

/** Secondary promo cards shown beside the slider. */
export function HeroPromoTiles() {
  return (
    <div className="grid gap-3 lg:gap-4">
      {heroPromos.map(({ title, subtitle, href, icon: Icon, tone }) => (
        <Link
          key={href + title}
          href={href}
          className={cn("transition-smooth group flex min-h-28 flex-col justify-between rounded-card p-4 hover:-translate-y-0.5 lg:h-full lg:p-5", tones[tone])}
        >
          <span className="flex items-center justify-between">
            <span className="flex size-11 items-center justify-center rounded-full border border-current/40">
              <Icon className="size-5" aria-hidden />
            </span>
            <ArrowUpLeft className="transition-smooth size-5 group-hover:-translate-y-0.5 group-hover:-translate-x-0.5" aria-hidden />
          </span>
          <span>
            <span className="block text-xl font-black">{title}</span>
            <span className="block text-xs opacity-75">{subtitle}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
