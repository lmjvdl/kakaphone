"use client";

import { ArrowLeft, BatteryFull, Signal, Wifi } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { MediaImage } from "@/components/ui/media-image";
import type { ProductListItem } from "@/features/catalog/schemas";
import { cn } from "@/lib/cn";
import { formatToman } from "@/lib/format";
import { strings } from "@/lib/strings";

const STORY_MS = 4500;

/** Moves to the next story on a timer; waits while someone looks closely, the tab is hidden or motion is unwanted. */
function useStoryTimer(count: number) {
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (held || count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => !document.hidden && setIndex((index + 1) % count), STORY_MS);
    return () => clearTimeout(timer);
  }, [index, held, count]);
  return { index, held, setHeld, go: (step: 1 | -1) => setIndex((index + step + count) % count) };
}

function StatusBar() {
  return (
    <div aria-hidden dir="ltr" className="flex h-11 items-center justify-between px-5 text-[0.7rem] font-bold">
      <span>9:41</span>
      <span className="flex items-center gap-1"><Signal className="size-3" /><Wifi className="size-3" /><BatteryFull className="size-4" /></span>
    </div>
  );
}

/** Newest arrivals as phone stories: a live, tappable piece of the shop. Tap the sides to move, the card to open the product. */
export function PhoneStories({ products }: { products: ProductListItem[] }) {
  const { index, held, setHeld, go } = useStoryTimer(products.length);
  const root = useRef<HTMLDivElement>(null);
  const product = products[index];
  if (!product) return null;
  const side = "absolute top-20 bottom-44 z-10 w-1/3 cursor-pointer";
  return (
    <section
      ref={root} aria-roledescription="carousel" aria-label={strings.storiesTitle} className="relative flex h-full flex-col bg-[color-mix(in_oklab,var(--accent)_12%,var(--surface))]"
      onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}
    >
      <StatusBar />
      <div aria-hidden className="flex gap-1 px-4">
        {products.map((item, position) => (
          <span key={item.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-fg/15">
            <span
              key={position === index ? `run-${index}` : "still"} style={position === index ? { animationDuration: `${STORY_MS}ms`, animationPlayState: held ? "paused" : "running" } : undefined}
              className={cn("block h-full origin-right rounded-full bg-fg", position > index && "scale-x-0", position === index && "animate-story motion-reduce:animate-none")}
            />
          </span>
        ))}
      </div>
      <p className="flex items-center gap-2 px-4 pt-3 text-xs font-extrabold">
        <span aria-hidden className="grid size-7 place-items-center rounded-full bg-fg text-[0.65rem] text-surface">ک</span>
        {strings.storiesTitle}
        <span className="rounded-full bg-accent px-1.5 py-0.5 text-[0.6rem] text-accent-fg">{strings.storiesNew}</span>
      </p>
      <button type="button" aria-label={strings.previous} onClick={() => go(-1)} className={cn(side, "start-0")} />
      <button type="button" aria-label={strings.next} onClick={() => go(1)} className={cn(side, "end-0")} />
      <Link href={`/product/${product.slug}`} aria-label={product.title} className="group flex min-h-0 flex-1 flex-col p-3 pt-2">
        <span key={product.id} className="animate-fade-up relative min-h-0 flex-1">
          <span className="absolute inset-2 overflow-hidden rounded-3xl bg-surface-raised">
            <span className="absolute inset-3"><MediaImage src={product.cover} alt="" sizes="260px" fit="contain" className="transition-smooth group-hover:scale-105" /></span>
          </span>
        </span>
        <span className="relative z-20 mb-3 flex flex-col gap-2 rounded-3xl bg-surface-raised p-3.5 shadow-card">
          <span className="line-clamp-2 min-h-10 text-xs leading-5 font-bold">{product.title}</span>
          <span className="flex items-center justify-between gap-2">
            <b className="text-sm font-black">{formatToman(product.min_final_price)}</b>
            <span className="transition-smooth grid size-8 shrink-0 place-items-center rounded-full bg-accent text-accent-fg group-hover:-translate-x-0.5"><ArrowLeft aria-hidden className="size-4" /></span>
          </span>
        </span>
      </Link>
    </section>
  );
}
