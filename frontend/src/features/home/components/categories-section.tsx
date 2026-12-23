import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { MediaImage } from "@/components/ui/media-image";
import { SectionHeader } from "@/components/ui/section-header";
import type { CategoryNode } from "@/features/catalog/schemas";
import { cn } from "@/lib/cn";
import { strings } from "@/lib/strings";

const href = (category: CategoryNode) => `/category/${category.slug}`;

/** A subcategory: its picture on a studio plate with the name below. */
function SubcategoryTile({ category }: { category: CategoryNode }) {
  return (
    <Link href={href(category)} className="transition-smooth group/sub flex h-full flex-col items-center gap-2 rounded-2xl p-1.5 text-center active:scale-95">
      <span className="transition-smooth relative block aspect-square w-full max-w-24 rounded-2xl bg-surface-sunken group-hover/sub:bg-accent/15">
        <span className="absolute inset-1.5"><MediaImage src={category.icon} alt="" sizes="96px" fit="contain" quality={95} className="transition-smooth group-hover/sub:-translate-y-0.5 group-hover/sub:scale-110" /></span>
      </span>
      <span className="line-clamp-2 text-[0.7rem] leading-5 font-medium sm:text-xs">{category.name}</span>
    </Link>
  );
}

function CategoryCard({ category, featured }: { category: CategoryNode; featured: boolean }) {
  return (
    <li className={cn("flex flex-col gap-4 rounded-3xl border border-border bg-surface-raised p-3 sm:p-4", featured && "lg:col-span-2 lg:flex-row lg:items-center lg:gap-6 xl:col-span-3")}>
      <Link href={href(category)} className={cn("transition-smooth group flex items-center gap-3 rounded-2xl", featured && "lg:w-72 lg:shrink-0 lg:flex-col lg:items-start xl:w-80")}>
        <span className={cn("relative size-20 shrink-0 rounded-2xl bg-surface-sunken", featured && "lg:h-52 lg:w-full")}>
          <span className="absolute inset-2"><MediaImage src={category.icon} alt="" sizes={featured ? "320px" : "80px"} fit="contain" quality={95} className="transition-smooth group-hover:scale-105" /></span>
        </span>
        <span className="flex min-w-0 flex-1 items-center justify-between gap-3 lg:w-full">
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className={cn("text-base font-extrabold", featured && "lg:text-xl")}>{category.name}</span>
            <span className="text-xs text-fg-muted">{strings.categoryOpen}</span>
          </span>
          <span className="transition-smooth grid size-10 shrink-0 place-items-center rounded-full bg-surface-sunken group-hover:bg-accent group-hover:text-accent-fg"><ArrowLeft aria-hidden className="size-4" /></span>
        </span>
      </Link>
      {category.children.length > 0 && (
        <ul className={cn("grid flex-1 grid-cols-4 gap-x-1 gap-y-2 border-t border-border pt-3", featured ? "lg:border-t-0 lg:border-s lg:ps-6 lg:pt-0 xl:grid-cols-8" : "sm:grid-cols-5 lg:grid-cols-4 xl:grid-cols-5")}>
          {category.children.map((child) => <li key={child.id}><SubcategoryTile category={child} /></li>)}
        </ul>
      )}
    </li>
  );
}

/** Every category with every subcategory, each with its picture; the first one (phones) leads across the full width. */
export function CategoriesSection({ categories }: { categories: CategoryNode[] }) {
  if (categories.length === 0) return null;
  return (
    <section>
      <SectionHeader title={strings.categories} index="۰۱" href="/categories" />
      <ul className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
        {categories.map((category, index) => <CategoryCard key={category.id} category={category} featured={index === 0} />)}
      </ul>
    </section>
  );
}
