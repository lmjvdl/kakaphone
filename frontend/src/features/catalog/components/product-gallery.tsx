"use client";

import { useMemo, useState } from "react";

import { MediaImage } from "@/components/ui/media-image";
import { cn } from "@/lib/cn";
import { ProductLightbox } from "@/features/catalog/components/product-lightbox";
import { BuyerPhotoUpload } from "@/features/buyer-photos/components/buyer-photo-upload";
import type { BuyerPhoto } from "@/features/buyer-photos/schemas";
import { buildSlides } from "@/features/catalog/lib/gallery";
import type { ProductDetail } from "@/features/catalog/schemas";

interface ProductGalleryProps {
  slug: string;
  images: ProductDetail["images"];
  buyerPhotos: readonly BuyerPhoto[];
  title: string;
}

/**
 * Main image with thumbnail switcher over the journal, store and buyer photos (in that order);
 * clicking the image opens the full-screen gallery, where the groups are tabs.
 */
export function ProductGallery({ slug, images, buyerPhotos, title }: ProductGalleryProps) {
  const slides = useMemo(() => buildSlides(images, buyerPhotos, title), [images, buyerPhotos, title]);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const current = slides[active];
  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => current && setOpen(true)}
        aria-label={`مشاهده‌ی تصویر ${title}`}
        className="relative mx-auto aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-3xl border border-border bg-surface-sunken sm:aspect-square"
      >
        <span className="absolute inset-6 sm:inset-10">
          <MediaImage src={current?.src} alt={current?.alt || title} sizes="(min-width: 1024px) 480px, 100vw" fit="contain" priority />
        </span>
      </button>
      {slides.length > 1 && (
        <div className="flex gap-3 overflow-x-auto p-1">
          {slides.map((slide, index) => (
            <button
              key={slide.key}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`${title} ${index + 1}`}
              className={cn(
                "transition-smooth relative size-16 shrink-0 overflow-hidden rounded-2xl bg-surface-sunken ring-offset-2 ring-offset-surface",
                index === active ? "ring-2 ring-fg" : "opacity-70 hover:opacity-100",
              )}
            >
              <MediaImage src={slide.src} alt="" sizes="64px" fit="contain" />
            </button>
          ))}
        </div>
      )}
      <BuyerPhotoUpload slug={slug} />
      {open && <ProductLightbox slides={slides} title={title} startIndex={active} onClose={() => setOpen(false)} />}
    </div>
  );
}
