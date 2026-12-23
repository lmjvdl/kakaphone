import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { MediaImage } from "@/components/ui/media-image";
import type { HeroSlide } from "@/features/home/hero-slides";
import { cn } from "@/lib/cn";

/** Card colours of each tone; `dark` flips the tokens inside, so its button and text stay readable. */
const tones: Record<HeroSlide["tone"], string> = {
  primary: "bg-surface-raised text-fg",
  accent: "bg-[color-mix(in_oklab,var(--accent)_16%,var(--surface))] text-fg",
  dark: "dark bg-surface text-fg",
  orange: "bg-accent text-accent-fg",
  violet: "bg-tint-violet text-fg",
};
const buttons: Record<HeroSlide["tone"], string> = {
  primary: "bg-primary text-primary-fg",
  accent: "bg-primary text-primary-fg",
  dark: "bg-accent text-accent-fg",
  orange: "bg-accent-fg text-accent",
  violet: "bg-primary text-primary-fg",
};

/** One banner slide: a colored card with its artwork (or a photo filling it), a short message and one action. All of it comes from the admin panel. */
export function HeroSlideCard({ slide, priority }: { slide: HeroSlide; priority: boolean }) {
  return (
    <Link
      href={slide.href}
      className={cn("group relative flex h-full min-w-0 shrink-0 grow-0 basis-full items-end overflow-hidden p-5 pb-11 sm:items-center sm:p-7 sm:pb-12 @3xl:p-11 @3xl:pb-16", slide.image ? "text-on-scrim" : tones[slide.tone])}
    >
      {slide.image && (
        <>
          <MediaImage src={slide.image} alt={slide.title} sizes="(min-width: 1024px) 860px, 100vw" quality={95} priority={priority} />
          <span className="absolute inset-0 bg-[linear-gradient(to_top,var(--scrim),transparent_75%)] sm:bg-[linear-gradient(to_left,var(--scrim),transparent_80%)]" aria-hidden />
        </>
      )}
      {!slide.image && slide.artwork && (
        <span aria-hidden className="pointer-events-none absolute start-1/2 top-1 aspect-square h-[58%] translate-x-1/2 sm:start-auto sm:end-[3%] sm:top-[47%] sm:h-[90%] sm:max-w-[48%] sm:translate-x-0 sm:-translate-y-1/2">
          <MediaImage src={slide.artwork} alt="" sizes="(min-width: 1024px) 420px, 260px" quality={95} fit="contain" priority={priority} className="transition-smooth group-hover:scale-[1.03]" />
        </span>
      )}
      <div className="relative flex w-full flex-col items-start gap-1.5 sm:w-1/2 sm:gap-2.5 @3xl:gap-4">
        {slide.eyebrow && (
          <span className="inline-flex items-center gap-2 text-xs font-black tracking-wide @3xl:text-sm">
            <span aria-hidden className="size-2 rounded-full bg-current" />
            {slide.eyebrow}
          </span>
        )}
        <h2 className="line-clamp-3 text-[1.35rem] leading-snug font-black tracking-tight text-balance sm:text-2xl @3xl:text-4xl @3xl:leading-[1.4]">{slide.title}</h2>
        {slide.subtitle && <p className="line-clamp-2 max-w-sm text-xs leading-6 opacity-80 sm:line-clamp-3 @3xl:text-sm @3xl:leading-7">{slide.subtitle}</p>}
        {slide.cta && (
          <span className={cn("transition-smooth mt-1.5 inline-flex h-10 items-center gap-2 rounded-full ps-5 pe-4 text-sm font-black @3xl:mt-2 @3xl:h-12 @3xl:gap-3 @3xl:ps-6", slide.image ? buttons.primary : buttons[slide.tone])}>
            {slide.cta}
            <ArrowLeft className="transition-smooth size-4 group-hover:-translate-x-1" aria-hidden />
          </span>
        )}
      </div>
    </Link>
  );
}
