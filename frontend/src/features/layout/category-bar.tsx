"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import type { CategoryNode } from "@/features/catalog/schemas";
import { cn } from "@/lib/cn";

const MAX_ROOTS = 5;
/** Roots that fit beside the logo and actions on small laptops; the rest appear from `xl` up. */
const COMPACT_ROOTS = 3;

/** Desktop category strip; each root opens a plain list of its subcategories on hover or keyboard focus, and choosing a link closes it. */
export function CategoryBar({ categories }: { categories: CategoryNode[] }) {
  const [openId, setOpenId] = useState<number | null>(null);
  const close = () => setOpenId(null);
  return (
    <nav aria-label="دسته‌بندی‌ها" className="hidden min-w-0 lg:block" onKeyDown={(event) => event.key === "Escape" && close()}>
      <ul className="flex h-16 items-stretch gap-0.5">
        {categories.slice(0, MAX_ROOTS).map((root, index) => {
          const open = openId === root.id;
          return (
            <li
              key={root.id}
              className={cn("relative", index < COMPACT_ROOTS ? "flex" : "hidden xl:flex")}
              onPointerEnter={(event) => event.pointerType === "mouse" && setOpenId(root.id)}
              onPointerLeave={close}
              // Only keyboard focus opens it: a click also focuses the link and would bring the closed list back.
              onFocus={(event) => event.target.matches(":focus-visible") && setOpenId(root.id)}
              onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && close()}
            >
              <Link href={`/category/${root.slug}`} onClick={close} className="transition-smooth flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-sm font-bold hover:bg-surface-sunken">
                {root.name}
                {root.children.length > 0 && <ChevronDown aria-hidden className="size-3.5 text-fg-muted" />}
              </Link>
              {root.children.length > 0 && (
                <ul
                  data-open={open}
                  className={cn(
                    "absolute start-0 top-[calc(100%-0.25rem)] z-40 min-w-60 rounded-2xl border border-border bg-surface-raised p-2 shadow-[0_24px_48px_-16px_var(--shadow-color)] transition-[opacity,transform,visibility] duration-150",
                    open ? "visible translate-y-0 opacity-100" : "invisible translate-y-1 opacity-0",
                  )}
                >
                  {root.children.map((child) => (
                    <li key={child.id}>
                      <Link href={`/category/${child.slug}`} onClick={close} className="block rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-surface-sunken hover:text-signal-ink">
                        {child.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
