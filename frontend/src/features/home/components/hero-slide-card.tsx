import { ChevronLeft } from "lucide-react";
import Link from "next/link";

import { MediaImage } from "@/components/ui/media-image";
import { cn } from "@/lib/cn";
import type { HeroSlide } from "@/features/home/hero-slides";

const tones = {
  primary: "bg-primary text-primary-fg",
  accent: "bg-accent text-accent-fg",
} as const;

/** One banner slide: flat colour canvas, composed artwork (or photo), copy and a call-to-action. */
export function HeroSlideCard({ slide, priority }: { slide: HeroSlide; priority: boolean }) {
  return (
    <Link
      href={slide.href}
      className={cn(
        "group relative flex min-h-72 min-w-0 shrink-0 grow-0 basis-full items-center overflow-hidden p-6 pb-16 sm:min-h-80 sm:p-12 sm:pb-16 lg:min-h-[26rem]",
        slide.image ? "text-on-scrim" : tones[slide.tone],
      )}
    >
      {slide.image ? (
        <>
          <MediaImage src={slide.image} alt={slide.title} sizes="(min-width: 1536px) 1100px, (min-width: 1024px) 75vw, 100vw" quality={95} priority={priority} />
          <span className="absolute inset-0 bg-[linear-gradient(to_left,var(--scrim),transparent_80%)]" aria-hidden />
        </>
      ) : (
        <>
          <span aria-hidden className="bg-dots absolute inset-0 opacity-[0.07]" />
        </>
      )}
      <div className="relative flex max-w-md flex-col items-start gap-3 sm:max-w-lg sm:gap-4">
        {slide.eyebrow && (
          <span className="inline-flex items-center gap-2 border-s-4 border-current ps-3 text-xs font-black tracking-wide">
            {slide.eyebrow}
          </span>
        )}
        <h2 className="text-4xl font-black leading-[1.15] tracking-tight sm:text-6xl sm:leading-[1.15]">{slide.title}</h2>
        {slide.subtitle && <p className="text-sm leading-7 opacity-90 sm:text-lg sm:leading-8">{slide.subtitle}</p>}
        {slide.cta && (
          <span className="transition-smooth mt-1 inline-flex min-h-12 items-center gap-2 rounded-lg bg-fg ps-6 pe-4 text-sm font-black text-surface group-hover:-translate-y-0.5">
            {slide.cta}
            <span className="flex size-8 items-center justify-center rounded-md bg-accent text-accent-fg">
              <ChevronLeft className="transition-smooth size-4 group-hover:-translate-x-0.5" aria-hidden />
            </span>
          </span>
        )}
      </div>
    </Link>
  );
}
