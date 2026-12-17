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
        "group relative flex min-h-[26rem] min-w-0 shrink-0 grow-0 basis-full items-center justify-end overflow-hidden p-6 pb-16 sm:p-12 sm:pb-16 lg:min-h-[30rem]",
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
      <div className="relative flex w-full flex-col items-start gap-4 md:w-1/2">
        {slide.eyebrow && (
          <span className="inline-flex items-center gap-2 text-xs font-black tracking-wide">
            <span aria-hidden className="size-2 rounded-full bg-accent" />
            {slide.eyebrow}
          </span>
        )}
        <h2 className="text-4xl leading-[1.2] font-black tracking-tight sm:text-5xl lg:text-6xl lg:leading-[1.2]">{slide.title}</h2>
        {slide.subtitle && <p className="max-w-sm text-sm leading-7 opacity-75 sm:text-base sm:leading-8">{slide.subtitle}</p>}
        {slide.cta && (
          <span className="transition-smooth mt-2 inline-flex h-12 items-center gap-3 rounded-full bg-primary ps-6 pe-4 text-sm font-black text-primary-fg group-hover:bg-accent group-hover:text-accent-fg">
            {slide.cta}
            <ArrowLeft className="transition-smooth size-4 group-hover:-translate-x-1" aria-hidden />
          </span>
        )}
      </div>
    </Link>
  );
}
