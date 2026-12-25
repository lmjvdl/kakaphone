"use client";

import { ArrowUpLeft, Search } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { Overlay } from "@/components/ui/overlay";
import type { CategoryNode } from "@/features/catalog/schemas";
import { strings } from "@/lib/strings";

/** Search trigger plus a full-screen search sheet (GET form, so it also works without JS). */
export function SearchOverlay({ categories }: { categories: CategoryNode[] }) {
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);
  return (
    <>
      <button
        type="button"
        aria-label={strings.searchTitle}
        onClick={() => setOpen(true)}
        className="transition-smooth flex size-11 items-center justify-center rounded-full hover:bg-surface-sunken active:scale-90"
      >
        <Search aria-hidden className="size-5" />
      </button>
      <Overlay open={open} onClose={close} label={strings.searchTitle} closeText={strings.cancel}>
        <form action="/search" role="search" className="mx-auto flex max-w-4xl items-center gap-3 border-b-2 border-fg pb-3 sm:gap-4">
          <Search aria-hidden className="size-7 shrink-0" />
          <input
            ref={input}
            name="search"
            type="search"
            placeholder={strings.search}
            aria-label={strings.search}
            className="min-w-0 flex-1 bg-transparent text-lg font-bold outline-none placeholder:text-fg-muted/60 sm:text-4xl"
          />
          <button type="submit" className="transition-smooth h-11 shrink-0 rounded-xl bg-primary px-5 sm:px-6 text-sm font-black text-primary-fg hover:bg-accent hover:text-accent-fg">
            {strings.searchSubmit}
          </button>
        </form>
        <div className="mx-auto mt-10 max-w-4xl">
          <p className="mb-4 text-sm font-bold text-fg-muted">{strings.browseCategories}</p>
          <ul className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  href={`/category/${category.slug}`}
                  onClick={close}
                  className="transition-smooth inline-flex h-11 items-center gap-2 rounded-full border border-border px-5 text-sm font-bold hover:border-fg hover:bg-fg hover:text-surface"
                >
                  {category.name}
                  <ArrowUpLeft aria-hidden className="size-4" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Overlay>
    </>
  );
}
