import { ArrowUpLeft } from "lucide-react";
import Link from "next/link";

import { MediaImage } from "@/components/ui/media-image";
import { SectionHeader } from "@/components/ui/section-header";
import type { CategoryNode } from "@/features/catalog/schemas";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";
import { strings } from "@/lib/strings";

const MAX_TILES = 5;

/**  */
const layouts = [
  "bg-primary-soft col-span-2 min-h-56 sm:min-h-72 lg:row-span-2",
  "bg-surface-sunken min-h-36",
  "bg-surface-sunken min-h-36",
  "bg-primary-soft min-h-36",
  "bg-surface-sunken min-h-36",
] as const;

/** Asymmetric category bento: oversized numerals and names, hover reveals the arrow. */
export function CategoriesSection({ categories }: { categories: CategoryNode[] }) {
  const tiles = categories.slice(0, MAX_TILES);
  if (tiles.length === 0) return null;
  return (
    <section>
      <SectionHeader title={strings.categories} href="/categories" />
      <div className="grid auto-rows-fr grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((category, index) => (
          <Link
            key={category.id}
            href={`/category/${category.slug}`}
            className={cn("transition-smooth group relative flex flex-col justify-between overflow-hidden rounded-card p-5 sm:p-6", layouts[index])}
          >
            <span className="relative flex items-center justify-between text-sm font-black text-fg-muted">
              {formatNumber(index + 1).padStart(2, "۰")}
              <ArrowUpLeft aria-hidden className="transition-smooth size-6 group-hover:-translate-y-0.5 group-hover:-translate-x-0.5" />
            </span>
            {category.icon && (
              <span className="absolute inset-y-10 start-3 w-2/5 transition-transform duration-300 group-hover:scale-105">
                <MediaImage src={category.icon} alt="" sizes="320px" fit="contain" quality={95} />
              </span>
            )}
            <span className={cn("relative font-black tracking-tight", index === 0 ? "text-4xl sm:text-6xl" : "text-xl sm:text-3xl")}>{category.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
