import { LayoutGrid, Search, ShoppingBag, Smartphone, Sparkles, UserRound } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { DeviceStatusBar } from "@/features/home/components/device-status-bar";
import { cn } from "@/lib/cn";
import { strings } from "@/lib/strings";

const DOCK = [
  { href: "/products", label: strings.products, icon: Smartphone, tone: "bg-primary text-primary-fg" },
  { href: "/categories", label: strings.categories, icon: LayoutGrid, tone: "bg-tint-sky" },
  { href: "/amazing", label: strings.amazing, icon: Sparkles, tone: "bg-accent text-accent-fg" },
  { href: "/search", label: strings.searchTitle, icon: Search, tone: "bg-tint-mint" },
  { href: "/cart", label: strings.cart, icon: ShoppingBag, tone: "bg-tint-sun" },
  { href: "/profile", label: strings.profile, icon: UserRound, tone: "bg-tint-violet" },
] as const;

/**
 * The tablet's home screen: status bar, the offers as one large widget and a dock of titled apps, all of them real links.
 * It is laid out by the size of the screen itself; on a phone only the large widget is left, as a plain banner.
 */
export function TabletHomeScreen({ children }: { children: ReactNode }) {
  return (
    <div className="@container relative h-full sm:bg-[radial-gradient(circle_at_85%_10%,var(--tint-coral),transparent_55%),radial-gradient(circle_at_10%_90%,var(--tint-violet),transparent_55%),radial-gradient(circle_at_15%_10%,var(--tint-sky),transparent_50%)]">
      <div className="flex h-full flex-col sm:gap-2 sm:px-3 sm:pb-3 @3xl:gap-3 @3xl:px-5 @3xl:pb-4">
        <DeviceStatusBar tablet className="h-7 shrink-0 px-1 text-[0.7rem] max-sm:hidden @3xl:h-8 @3xl:text-xs" />
        <div className="min-h-0 flex-1 overflow-hidden rounded-3xl sm:rounded-[1.3rem] sm:shadow-card @3xl:rounded-[1.6rem]">{children}</div>
        <nav aria-label={strings.quickLinks} className="mx-auto shrink-0 rounded-[1.3rem] border border-fg/10 bg-surface-raised/60 px-2.5 pt-2 pb-1.5 backdrop-blur-xl max-sm:hidden @3xl:rounded-[1.6rem] @3xl:px-4 @3xl:pt-2.5 @3xl:pb-2">
          <ul className="flex gap-1 @3xl:gap-2">
            {DOCK.map(({ href, label, icon: Icon, tone }) => (
              <li key={href}>
                <Link href={href} className="group/app flex w-16 flex-col items-center gap-1 @3xl:w-20">
                  <span className={cn("transition-smooth grid size-9 place-items-center rounded-[28%] group-hover/app:-translate-y-1 group-active/app:scale-90 @3xl:size-12", tone)}>
                    <Icon aria-hidden className="size-4.5 @3xl:size-6" />
                  </span>
                  <span className="whitespace-nowrap text-[0.65rem] font-bold @3xl:text-xs">{label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <span aria-hidden className="pointer-events-none absolute start-1/2 bottom-1 h-[3px] w-[18%] translate-x-1/2 rounded-full bg-fg/60 max-sm:hidden" />
    </div>
  );
}
