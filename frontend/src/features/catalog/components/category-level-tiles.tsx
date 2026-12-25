import { ArrowRight, LayoutGrid } from "lucide-react";
import Link from "next/link";

import { CategoryTile } from "@/features/catalog/components/category-tile";
import { ScrollRow } from "@/features/catalog/components/scroll-row";
import { categoryLevel } from "@/features/catalog/lib/category-level";
import type { CategoryNode } from "@/features/catalog/schemas";
import { cn } from "@/lib/cn";
import { strings } from "@/lib/strings";

const TILE_WIDTH = "w-20 shrink-0 snap-start sm:w-24 lg:w-28";

interface CategoryLevelTilesProps {
  categories: CategoryNode[];
  activeSlug: string | undefined;
  /** Address that shows a category; without one, the address that shows everything. */
  hrefFor: (slug?: string) => string;
}

/**
 * Category choice above a product list, one level at a time: the main categories first, then the subcategories of the
 * chosen one in their place, with a step back to the level above.
 */
export function CategoryLevelTiles({ categories, activeSlug, hrefFor }: CategoryLevelTilesProps) {
  const { options, parent, above } = categoryLevel(categories, activeSlug);
  const allActive = parent ? parent.slug === activeSlug : !options.some((option) => option.slug === activeSlug);
  return (
    <ScrollRow key={parent?.slug ?? ""} label={parent ? strings.subcategories : strings.categories}>
      {parent && <ControlTile href={hrefFor(above?.slug)} label={above?.name ?? strings.categories} icon={ArrowRight} />}
      <ControlTile href={hrefFor(parent?.slug)} label={parent ? strings.allOf(parent.name) : strings.all} icon={LayoutGrid} active={allActive} />
      {options.map((category) => (
        <CategoryTile key={category.id} category={category} compact className={TILE_WIDTH} href={hrefFor(category.slug)} active={activeSlug === category.slug} />
      ))}
    </ScrollRow>
  );
}

/** Tile with a glyph instead of a picture: "all" and "back". */
function ControlTile({ href, label, icon: Icon, active = false }: { href: string; label: string; icon: typeof LayoutGrid; active?: boolean }) {
  return (
    <Link href={href} aria-current={active ? "true" : undefined} className={cn("transition-smooth group flex flex-col items-center gap-2 rounded-2xl p-1 active:scale-95", TILE_WIDTH)}>
      <span
        className={cn(
          "transition-smooth mt-2 flex size-10 items-center justify-center rounded-full group-hover:bg-primary-soft sm:size-12 lg:size-14",
          active ? "bg-primary-soft text-primary-ink ring-2 ring-primary" : "bg-surface-sunken text-fg-muted",
        )}
      >
        <Icon className="size-5 lg:size-6" aria-hidden />
      </span>
      <span className={cn("line-clamp-2 w-full text-center text-xs leading-5 sm:text-sm", active ? "font-black text-primary-ink" : "font-medium")}>{label}</span>
    </Link>
  );
}
