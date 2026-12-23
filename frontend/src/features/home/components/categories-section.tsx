import Link from "next/link";

import { MediaImage } from "@/components/ui/media-image";
import { SectionHeader } from "@/components/ui/section-header";
import type { CategoryNode } from "@/features/catalog/schemas";
import { formatNumber } from "@/lib/format";
import { strings } from "@/lib/strings";

const MAX_ROWS = 6;

/** Index of the root categories: compact cards, each with its subcategories in small print and a studio thumbnail. */
export function CategoriesSection({ categories }: { categories: CategoryNode[] }) {
  const rows = categories.slice(0, MAX_ROWS);
  if (rows.length === 0) return null;
  return (
    <section>
      <SectionHeader title={strings.categories} index="۰۱" href="/categories" />
      <ol className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((category, index) => (
          <li key={category.id}>
            <Link href={`/category/${category.slug}`} className="transition-smooth glass group grid h-full grid-cols-[1.75rem_1fr_auto] items-center gap-3 rounded-3xl p-3 ps-4 hover:border-accent hover:shadow-card">
              <span className="text-sm font-bold text-fg-muted ">{formatNumber(index + 1).padStart(2, "۰")}</span>
              <span className="flex min-w-0 flex-col gap-1">
                <span className="text-base font-extrabold">{category.name}</span>
                {category.children.length > 0 && (
                  <span className="line-clamp-2 text-xs leading-5 text-fg-muted">{category.children.map((child) => child.name).join(" · ")}</span>
                )}
              </span>
              <span className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-surface-sunken">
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
