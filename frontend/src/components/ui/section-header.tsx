import { ArrowUpLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { strings } from "@/lib/strings";

interface SectionHeaderProps {
  title: string;
  icon?: ReactNode;
  href?: string;
}

/** Oversized section title with an optional outlined "show all" pill. */
export function SectionHeader({ title, icon, href }: SectionHeaderProps) {
  return (
    <div className="mb-6 flex items-end justify-between gap-3 lg:mb-8">
      <h2 className="flex items-center gap-3 text-3xl font-black tracking-tight sm:text-5xl">
        {icon}
        {title}
        <span aria-hidden className="mt-3 size-3 shrink-0 rounded-full bg-primary" />
      </h2>
      {href && (
        <Link
          href={href}
          className="transition-smooth group flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-fg/25 px-4 text-sm font-bold hover:border-fg hover:bg-fg hover:text-surface"
        >
          {strings.showAll}
          <ArrowUpLeft className="transition-smooth size-4 group-hover:-translate-y-0.5 group-hover:-translate-x-0.5" aria-hidden />
        </Link>
      )}
    </div>
  );
}
