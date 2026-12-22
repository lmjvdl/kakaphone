"use client";

import { ChevronLeft, Headset, LayoutGrid, Menu, Newspaper, Zap } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";

import { MediaImage } from "@/components/ui/media-image";
import { Overlay } from "@/components/ui/overlay";
import type { CategoryNode } from "@/features/catalog/schemas";
import { strings } from "@/lib/strings";

const secondary = [
  { href: "/products", label: strings.allProducts, icon: LayoutGrid },
  { href: "/amazing", label: strings.amazing, icon: Zap },
  { href: "/articles", label: strings.articles, icon: Newspaper },
  { href: "/tickets", label: strings.support, icon: Headset },
] as const;

/** Menu button that opens a full-screen sheet: quick-link tiles with icons, then one frosted row per category. */
export function SiteMenu({ categories }: { categories: CategoryNode[] }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button
        type="button"
        aria-label={strings.menu}
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="transition-smooth flex size-11 items-center justify-center rounded-full hover:bg-surface-sunken active:scale-90"
      >
        <Menu aria-hidden className="size-5" />
      </button>
      <Overlay open={open} onClose={close} label={strings.browseCategories}>
        <div className="mx-auto flex max-w-2xl flex-col gap-6">
          <nav aria-label={strings.quickLinks} className="grid grid-cols-2 gap-2">
            {secondary.map((link) => (
              <Link key={link.href} href={link.href} onClick={close} className="transition-smooth glass flex min-h-16 items-center gap-3 rounded-2xl p-2 pe-3 text-sm font-bold hover:border-accent active:scale-[0.98]">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-fg">
                  <link.icon aria-hidden className="size-5" />
                </span>
                <span className="min-w-0 leading-5">{link.label}</span>
              </Link>
            ))}
          </nav>
          <nav aria-label={strings.browseCategories} className="flex flex-col gap-2">
            <p className="px-1 text-xs font-bold text-fg-muted">{strings.browseCategories}</p>
            <ol className="flex flex-col gap-2">
              {categories.map((category) => (
                <li key={category.id}>
                  <Link href={`/category/${category.slug}`} onClick={close} className="transition-smooth glass group flex items-center gap-3 rounded-2xl p-2 pe-4 hover:border-accent active:scale-[0.98]">
                    <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-surface-sunken">
                      {category.icon && (
                        <span className="absolute inset-1">
                          <MediaImage src={category.icon} alt="" sizes="48px" fit="contain" />
                        </span>
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[0.95rem] font-black">{category.name}</span>
                      {category.children.length > 0 && (
                        <span className="block truncate text-xs text-fg-muted">{category.children.map((child) => child.name).join(" · ")}</span>
                      )}
                    </span>
                    <ChevronLeft aria-hidden className="size-4 shrink-0 text-fg-muted" />
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </Overlay>
    </>
  );
}
