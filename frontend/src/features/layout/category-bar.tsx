import { ChevronDown } from "lucide-react";
import Link from "next/link";

import type { CategoryNode } from "@/features/catalog/schemas";
import { cn } from "@/lib/cn";

const MAX_ROOTS = 5;
/** Roots that fit beside the logo and actions on small laptops; the rest appear from `xl` up. */
const COMPACT_ROOTS = 3;

/** Desktop category strip; each root opens a plain list of its subcategories on hover or keyboard focus. */
export function CategoryBar({ categories }: { categories: CategoryNode[] }) {
  return (
    <nav aria-label="دسته‌بندی‌ها" className="hidden min-w-0 lg:block">
      <ul className="flex h-16 items-stretch gap-0.5">
        {categories.slice(0, MAX_ROOTS).map((root, index) => (
          <li key={root.id} className={cn("group relative", index < COMPACT_ROOTS ? "flex" : "hidden xl:flex")}>
            <Link href={`/category/${root.slug}`} className="transition-smooth flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-sm font-bold hover:bg-surface-sunken">
              {root.name}
              {root.children.length > 0 && <ChevronDown aria-hidden className="size-3.5 text-fg-muted" />}
            </Link>
            {root.children.length > 0 && (
              <ul className="invisible absolute start-0 top-[calc(100%-0.25rem)] z-40 min-w-60 translate-y-1 rounded-2xl border border-border bg-surface-raised p-2 shadow-[0_24px_48px_-16px_var(--shadow-color)] opacity-0 transition-[opacity,transform,visibility] duration-150 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                {root.children.map((child) => (
                  <li key={child.id}>
                    <Link href={`/category/${child.slug}`} className="block rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-surface-sunken hover:text-signal-ink">
                      {child.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
