import { Search } from "lucide-react";

import { strings } from "@/lib/strings";

/** Inline desktop search: an underlined field that works as a plain GET form (also crawlable via SearchAction). */
export function SearchField() {
  return (
    <form action="/search" role="search" className="group flex h-10 w-full items-center gap-3 rounded-full border border-border bg-surface-sunken/70 px-4 transition-colors focus-within:border-accent">
      <Search aria-hidden className="size-4 shrink-0 text-fg-muted" />
      <input name="search" type="search" placeholder={strings.search} aria-label={strings.search} className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-fg-muted" />
    </form>
  );
}
