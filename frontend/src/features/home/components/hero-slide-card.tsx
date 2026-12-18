import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { MediaImage } from "@/components/ui/media-image";
import { cn } from "@/lib/cn";
import { HeroArt } from "@/features/home/components/hero-art";
import type { HeroSlide } from "@/features/home/hero-slides";

const tones = {
  primary: "bg-surface-sunken text-fg",
  accent: "bg-[color-mix(in_oklab,var(--accent)_16%,var(--surface))] text-fg",
} as const;

/** One banner slide: studio-tinted plate, product artwork (or admin photo) on one side, type and one action on the other. */
export function HeroSlideCard({ slide, priority }: { slide: HeroSlide; priority: boolean }) {
  return (
    <Link
      href={slide.href}
      className={cn(
        "group relative flex min-h-[24rem] min-w-0 shrink-0 grow-0 basis-full flex-col justify-end overflow-hidden p-5 pb-14 md:min-h-[26rem] md:flex-row md:items-center md:p-12 md:pb-16 lg:min-h-[30rem]",
        slide.image ? "text-on-scrim" : tones[slide.tone],
      )}
    >
      {slide.image ? (
        <>
          <MediaImage src={slide.image} alt={slide.title} sizes="(min-width: 1536px) 1100px, (min-width: 1024px) 75vw, 100vw" quality={95} priority={priority} />
          <span className="absolute inset-0 bg-[linear-gradient(to_left,var(--scrim),transparent_80%)]" aria-hidden />
        </>
      ) : (
        slide.icon && <HeroArt name={slide.icon} />
      )}
      <div className="relative flex w-full flex-col items-start gap-2.5 md:w-1/2 md:gap-4">
        {slide.eyebrow && (
          <span className="inline-flex items-center gap-2 text-xs font-black tracking-wide">
            <span aria-hidden className="size-2 rounded-full bg-accent" />
            {slide.eyebrow}
          </span>
        )}
        <h2 className="text-xl leading-snug font-extrabold tracking-tight text-balance sm:text-2xl md:text-3xl md:leading-[1.35] lg:text-4xl lg:leading-[1.35]">{slide.title}</h2>
        {slide.subtitle && <p className="max-w-sm text-xs leading-6 opacity-75 md:text-sm md:leading-7">{slide.subtitle}</p>}
        {slide.cta && (
          <span className="transition-smooth mt-1 inline-flex h-10 items-center gap-3 rounded-full bg-primary ps-5 md:mt-2 md:h-12 md:ps-6 pe-4 text-sm font-black text-primary-fg group-hover:bg-accent group-hover:text-accent-fg">
            {slide.cta}
            <ArrowLeft className="transition-smooth size-4 group-hover:-translate-x-1" aria-hidden />
          </span>
        )}
      </div>
    </Link>
  );
}
