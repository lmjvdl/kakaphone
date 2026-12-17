import Link from "next/link";

import { buildHref } from "@/features/catalog/lib/listing-params";
import { cn } from "@/lib/cn";
import { sortOptions, strings } from "@/lib/strings";

interface SortTabsProps {
  basePath: string;
  params: Record<string, string>;
}

/** Crawlable sort links. */
export function SortTabs({ basePath, params }: SortTabsProps) {
  const active = params.ordering ?? sortOptions[0].value;
  return (
    <div className="flex items-center gap-5 overflow-x-auto border-b border-border" role="tablist" aria-label={strings.sortLabel}>
      {sortOptions.map((option) => (
        <Link
          key={option.value}
          href={buildHref(basePath, params, { ordering: option.value, page: null })}
          role="tab"
          aria-selected={active === option.value}
          rel="nofollow"
          className={cn(
            "transition-smooth -mb-px shrink-0 border-b-2 py-2 text-sm",
            active === option.value ? "border-primary font-black text-primary-ink" : "border-transparent text-fg-muted hover:text-fg",
          )}
        >
          {option.label}
        </Link>
      ))}
    </div>
  );
}
