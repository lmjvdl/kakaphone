import { ChevronDown } from "lucide-react";
import Link from "next/link";

import type { CategoryNode } from "@/features/catalog/schemas";

const MAX_ROOTS = 7;

/** Desktop category strip; each root opens a plain list of its subcategories on hover or keyboard focus. */
export function CategoryBar({ categories }: { categories: CategoryNode[] }) {
  return (
    <nav aria-label="دسته‌بندی‌ها" className="hidden border-t border-border lg:block">
      <ul className="page-container flex h-11 items-stretch gap-1">
        {categories.slice(0, MAX_ROOTS).map((root) => (
          <li key={root.id} className="group relative flex">
            <Link href={`/category/${root.slug}`} className="transition-smooth flex items-center gap-1 px-3 text-sm font-bold hover:text-signal-ink">
              {root.name}
              {root.children.length > 0 && <ChevronDown aria-hidden className="size-3.5 text-fg-muted" />}
            </Link>
            {root.children.length > 0 && (
              <ul className="invisible absolute start-0 top-full z-40 min-w-56 translate-y-1 border border-border bg-surface-raised py-2 opacity-0 shadow-card transition-[opacity,transform,visibility] duration-150 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                {root.children.map((child) => (
                  <li key={child.id}>
                    <Link href={`/category/${child.slug}`} className="block px-4 py-2 text-sm hover:bg-surface-sunken hover:text-signal-ink">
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
