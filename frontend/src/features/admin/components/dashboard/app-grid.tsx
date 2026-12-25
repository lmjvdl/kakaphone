import Link from "next/link";

import type { Row } from "@/features/admin/lib/api";
import { num } from "@/features/admin/lib/row";
import type { WorkItem } from "@/features/admin/lib/work-items";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";

/** Work waiting for staff as a phone's home screen: one icon per section, a badge where something is waiting. */
export function AppGrid({ items, live }: { items: WorkItem[]; live: Row }) {
  return (
    <nav aria-label="کارهای در انتظار" className="rounded-3xl bg-surface-sunken p-3 sm:p-5">
      <ul className="grid grid-cols-4 gap-x-1 gap-y-4 sm:grid-cols-[repeat(auto-fit,minmax(5.5rem,1fr))]">
        {items.map(({ key, label, short, href, icon: Icon }) => {
          const count = num(live, key);
          return (
            <li key={key}>
              <Link href={href} aria-label={`${formatNumber(count)} ${label}`} className="group flex flex-col items-center gap-1.5 rounded-2xl text-center">
                <span className={cn("transition-smooth relative grid size-14 place-items-center rounded-2xl group-hover:-translate-y-0.5 group-active:scale-95", count > 0 ? "bg-primary text-primary-fg" : "bg-surface-raised text-fg-muted")}>
                  <Icon aria-hidden className="size-6" strokeWidth={1.75} />
                  {count > 0 && (
                    <span className="absolute -end-1.5 -top-1.5 grid h-6 min-w-6 place-items-center rounded-full bg-accent px-1.5 text-xs font-black text-accent-fg ring-2 ring-surface-sunken">{formatNumber(count)}</span>
                  )}
                </span>
                <span className={cn("text-xs leading-5", count > 0 ? "font-bold" : "text-fg-muted")}>{short}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
