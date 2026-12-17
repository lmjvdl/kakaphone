import { ShoppingBag, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ThemeToggle } from "@/components/ui/theme-toggle";
import { CartBadge } from "@/features/cart/components/cart-badge";
import type { CategoryNode } from "@/features/catalog/schemas";
import { BackButton } from "@/features/layout/back-button";
import { HeaderNav } from "@/features/layout/header-nav";
import { SearchOverlay } from "@/features/layout/search-overlay";
import { SiteMenu } from "@/features/layout/site-menu";
import { publicEnv } from "@/lib/env/public";
import { strings } from "@/lib/strings";

const ICON_LINK = "transition-smooth relative flex size-11 items-center justify-center rounded-full hover:bg-surface-sunken active:scale-90";

/** Quiet paper bar: menu and links at the start, centred logo, search and actions at the end. */
export function Header({ categories }: { categories: CategoryNode[] }) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-glass backdrop-blur-md">
      <div className="page-container grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-3 lg:h-[4.75rem]">
        <div className="flex items-center gap-1 justify-self-start">
          <BackButton />
          <SiteMenu categories={categories} />
          <HeaderNav />
        </div>
        <Link href="/" className="flex items-center gap-2.5" aria-label={publicEnv.NEXT_PUBLIC_SITE_NAME}>
          <Image src="/brand/logo.png" alt="" width={36} height={36} priority className="rounded-lg dark:hidden" />
          <Image src="/brand/logo-on-dark.png" alt="" width={36} height={36} priority className="hidden rounded-lg dark:block" />
          <span className="text-2xl font-black tracking-tight">{publicEnv.NEXT_PUBLIC_SITE_NAME}</span>
        </Link>
        <div className="flex items-center gap-1 justify-self-end">
          <SearchOverlay categories={categories} />
          <div className="hidden lg:block">
            <ThemeToggle />
          </div>
          <Link href="/profile" aria-label={strings.profile} className={`${ICON_LINK} hidden lg:flex`}>
            <User aria-hidden className="size-5" />
          </Link>
          <Link href="/cart" aria-label={strings.cart} className={`${ICON_LINK} hidden lg:flex`}>
            <ShoppingBag aria-hidden className="size-5" />
            <CartBadge />
          </Link>
        </div>
      </div>
    </header>
  );
}
