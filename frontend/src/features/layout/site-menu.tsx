"use client";

import { ArrowUpLeft, Menu } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";

import { Overlay } from "@/components/ui/overlay";
import type { CategoryNode } from "@/features/catalog/schemas";
import { formatNumber } from "@/lib/format";
import { strings } from "@/lib/strings";

const secondary = [
  { href: "/products", label: strings.allProducts },
  { href: "/amazing", label: strings.amazing },
  { href: "/articles", label: strings.articles },
  { href: "/tickets", label: strings.support },
] as const;

/** Menu button that opens a full-screen, numbered category index. */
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
        className="transition-smooth flex h-11 items-center gap-2 rounded-full px-3 text-sm font-bold hover:bg-surface-sunken active:scale-95"
      >
        <Menu aria-hidden className="size-5" />
        <span className="hidden sm:inline">{strings.menu}</span>
      </button>
      <Overlay open={open} onClose={close} label={strings.browseCategories}>
        <div className="grid gap-12 lg:grid-cols-[1fr_16rem]">
          <nav aria-label={strings.browseCategories}>
            <p className="mb-4 text-sm font-bold text-fg-muted">{strings.browseCategories}</p>
            <ol>
              {categories.map((category, index) => (
                <li key={category.id} className="border-t border-border last:border-b">
                  <Link
                    href={`/category/${category.slug}`}
                    onClick={close}
                    className="transition-smooth group flex items-baseline gap-4 py-4 hover:ps-3 sm:py-5"
                  >
                    <span className="w-8 text-sm font-bold text-primary-ink tabular-nums">{formatNumber(index + 1).padStart(2, "۰")}</span>
                    <span className="flex-1 text-3xl font-black tracking-tight sm:text-5xl">{category.name}</span>
                    <ArrowUpLeft aria-hidden className="transition-smooth size-6 -translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
          <nav aria-label={strings.quickLinks} className="flex flex-col gap-3">
            <p className="text-sm font-bold text-fg-muted">{strings.quickLinks}</p>
            {secondary.map((link) => (
              <Link key={link.href} href={link.href} onClick={close} className="transition-smooth w-fit border-b-2 border-transparent text-lg font-bold hover:border-primary">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </Overlay>
    </>
  );
}
