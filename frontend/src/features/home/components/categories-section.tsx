import { ArrowUpLeft } from "lucide-react";
import Link from "next/link";

import { MediaImage } from "@/components/ui/media-image";
import type { CategoryNode } from "@/features/catalog/schemas";
import { formatNumber } from "@/lib/format";
import { strings } from "@/lib/strings";

const MAX_ROWS = 6;

/**
 * Table-of-contents index: a sticky heading column and one ruled row per root category, with its subcategories
 * listed as small print and a studio thumbnail at the end. Rows invert to ink on hover.
 */
export function CategoriesSection({ categories }: { categories: CategoryNode[] }) {
  const rows = categories.slice(0, MAX_ROWS);
  if (rows.length === 0) return null;
  return (
    <section className="grid gap-8 lg:grid-cols-[17rem_1fr] lg:gap-16">
      <div className="flex flex-col gap-4 border-t border-fg pt-3 lg:sticky lg:top-40 lg:self-start">
        <span className="text-xs font-bold text-fg-muted">N° ۰۱</span>
        <h2 className="text-2xl font-black tracking-tight sm:text-4xl">{strings.categories}</h2>
        <p className="max-w-xs text-sm leading-7 text-fg-muted">{strings.categoriesIntro}</p>
        <Link href="/categories" className="transition-smooth group flex w-fit items-center gap-1 border-b border-fg pb-0.5 text-sm font-bold hover:border-accent hover:text-signal-ink">
          {strings.showAll}
          <ArrowUpLeft className="transition-smooth size-4 group-hover:-translate-y-0.5 group-hover:-translate-x-0.5" aria-hidden />
        </Link>
      </div>
      <ol className="border-t border-fg">
        {rows.map((category, index) => (
          <li key={category.id} className="border-b border-border">
            <Link href={`/category/${category.slug}`} className="transition-smooth group grid grid-cols-[2.25rem_1fr_auto] items-center gap-3 py-4 hover:bg-fg hover:text-surface sm:grid-cols-[3rem_1fr_auto] sm:gap-5 sm:px-3">
              <span className="text-sm font-bold text-fg-muted group-hover:text-surface/70">{formatNumber(index + 1).padStart(2, "۰")}</span>
              <span className="flex min-w-0 flex-col gap-1">
                <span className="text-2xl font-black tracking-tight sm:text-4xl">{category.name}</span>
                {category.children.length > 0 && (
                  <span className="line-clamp-1 text-xs text-fg-muted group-hover:text-surface/70">{category.children.map((child) => child.name).join(" · ")}</span>
                )}
              </span>
              <span className="relative size-16 shrink-0 bg-surface-sunken sm:size-20">
                {category.icon && (
                  <span className="absolute inset-1.5">
                    <MediaImage src={category.icon} alt="" sizes="96px" fit="contain" quality={95} className="transition-smooth group-hover:scale-110" />
                  </span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
