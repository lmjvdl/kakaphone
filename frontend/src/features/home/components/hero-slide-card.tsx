import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { MediaImage } from "@/components/ui/media-image";
import { cn } from "@/lib/cn";
import { HeroArt } from "@/features/home/components/hero-art";
import type { HeroSlide } from "@/features/home/hero-slides";

const tones = {
  primary: "bg-surface-raised text-fg",
  accent: "bg-[color-mix(in_oklab,var(--accent)_16%,var(--surface))] text-fg",
} as const;

/** One banner slide filling the tablet's screen: product artwork (or admin photo) on one side, type and one action on the other. */
export function HeroSlideCard({ slide, priority }: { slide: HeroSlide; priority: boolean }) {
  return (
    <Link
      href={slide.href}
      className={cn("group relative flex h-full min-w-0 shrink-0 grow-0 basis-full items-center overflow-hidden p-4 pb-10 sm:p-8 sm:pb-16 lg:p-10 lg:pb-16", slide.image ? "text-on-scrim" : tones[slide.tone])}
    >
      {slide.image ? (
        <>
          <MediaImage src={slide.image} alt={slide.title} sizes="(min-width: 1024px) 928px, 100vw" quality={95} priority={priority} />
          <span className="absolute inset-0 bg-[linear-gradient(to_left,var(--scrim),transparent_80%)]" aria-hidden />
        </>
      ) : (
        slide.icon && <HeroArt name={slide.icon} />
      )}
      <div className="relative flex w-[56%] flex-col items-start gap-1.5 sm:w-1/2 sm:gap-3.5">
        {slide.eyebrow && (
          <span className="inline-flex items-center gap-2 text-[0.7rem] font-black tracking-wide sm:text-xs">
            <span aria-hidden className="size-2 rounded-full bg-accent" />
            {slide.eyebrow}
          </span>
        )}
        <h2 className="line-clamp-3 text-base leading-snug font-extrabold tracking-tight text-balance min-[400px]:text-lg sm:text-2xl md:text-3xl md:leading-[1.4]">{slide.title}</h2>
        {slide.subtitle && <p className="line-clamp-2 max-w-sm text-[0.7rem] leading-5 opacity-75 sm:line-clamp-none sm:text-sm sm:leading-7">{slide.subtitle}</p>}
        {slide.cta && (
          <span className="transition-smooth mt-1 inline-flex h-9 items-center gap-2 rounded-full bg-primary ps-4 pe-3 text-xs font-black text-primary-fg group-hover:bg-accent group-hover:text-accent-fg sm:mt-2 sm:h-12 sm:gap-3 sm:ps-6 sm:pe-4 sm:text-sm">
            {slide.cta}
            <ArrowLeft className="transition-smooth size-4 group-hover:-translate-x-1" aria-hidden />
          </span>
        )}
      </div>
    </Link>
  );
}
