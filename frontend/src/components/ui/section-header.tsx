import { ArrowUpLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { strings } from "@/lib/strings";

interface SectionHeaderProps {
  title: string;
  /** Plate number shown above the title, like a catalogue index ("۰۲"). */
  index?: string;
  icon?: ReactNode;
  href?: string;
}

/** Catalogue section head: ink rule on top, small index, a restrained title and a plain "show all" link. */
export function SectionHeader({ title, index, icon, href }: SectionHeaderProps) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4 border-t border-fg pt-3 lg:mb-5">
      <div className="flex flex-col gap-1.5">
        {index && <span className="text-xs font-bold text-fg-muted">N° {index}</span>}
        <h2 className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight sm:text-2xl">
          {icon}
          {title}
        </h2>
      </div>
      {href && (
        <Link href={href} className="transition-smooth group flex shrink-0 items-center gap-1 border-b border-fg pb-0.5 text-sm font-bold hover:border-accent hover:text-signal-ink">
          {strings.showAll}
          <ArrowUpLeft className="transition-smooth size-4 group-hover:-translate-y-0.5 group-hover:-translate-x-0.5" aria-hidden />
        </Link>
      )}
    </div>
  );
}
