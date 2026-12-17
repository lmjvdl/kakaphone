import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { MediaImage } from "@/components/ui/media-image";
import { cn } from "@/lib/cn";
import { HeroArt } from "@/features/home/components/hero-art";
import type { HeroSlide } from "@/features/home/hero-slides";

const tones = {
  primary: "bg-surface-sunken text-fg",
  accent: "bg-primary text-primary-fg",
} as const;

/** One banner slide: tinted canvas, illustrated artwork (or admin photo), oversized title and a pill call-to-action. */
export function HeroSlideCard({ slide, priority }: { slide: HeroSlide; priority: boolean }) {
  return (
    <Link
      href={slide.href}
      className={cn(
        "group relative flex min-h-80 min-w-0 shrink-0 grow-0 basis-full items-center justify-end overflow-hidden p-6 pb-16 sm:p-12 sm:pb-16 lg:min-h-[28rem]",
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
      <div className="relative flex w-full max-w-md flex-col items-start gap-3 sm:gap-4 md:w-1/2 md:max-w-none">
        {slide.eyebrow && (
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <span aria-hidden className="size-2.5 rounded-full bg-current" />
            {slide.eyebrow}
          </span>
        )}
        <h2 className="text-4xl leading-[1.15] font-black tracking-tight sm:text-6xl">{slide.title}</h2>
        {slide.subtitle && <p className="max-w-md text-sm leading-7 opacity-80 sm:text-base sm:leading-8">{slide.subtitle}</p>}
        {slide.cta && (
          <span className="transition-smooth mt-1 inline-flex h-12 items-center gap-3 rounded-full bg-fg ps-6 pe-2 text-sm font-black text-surface group-hover:-translate-y-0.5">
            {slide.cta}
            <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-fg">
              <ArrowLeft className="transition-smooth size-4 group-hover:-translate-x-0.5" aria-hidden />
            </span>
          </span>
        )}
      </div>
    </Link>
  );
}
