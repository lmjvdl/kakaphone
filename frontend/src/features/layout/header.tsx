import { ShoppingBag, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ThemeToggle } from "@/components/ui/theme-toggle";
import { CartBadge } from "@/features/cart/components/cart-badge";
import type { CategoryNode } from "@/features/catalog/schemas";
import { BackButton } from "@/features/layout/back-button";
import { CategoryBar } from "@/features/layout/category-bar";
import { SearchField } from "@/features/layout/search-field";
import { SearchOverlay } from "@/features/layout/search-overlay";
import { SiteMenu } from "@/features/layout/site-menu";
import { publicEnv } from "@/lib/env/public";
import { strings } from "@/lib/strings";

const ICON_LINK = "transition-smooth relative flex size-11 items-center justify-center rounded-full hover:bg-surface-sunken active:scale-90";

/** Floating glass bar: logo, category links with hover menus, compact search and actions (desktop); menu and search on the right, logo on the left (mobile). */
export function Header({ categories }: { categories: CategoryNode[] }) {
  return (
    <header className="sticky top-0 z-30 pt-2 lg:pt-4">
      <div className="page-container">
        <div className="glass relative flex h-14 items-center gap-1 rounded-full ps-2 pe-3 lg:h-16 lg:gap-4 lg:ps-6 lg:pe-4">
          <div className="flex shrink-0 items-center gap-1 empty:hidden lg:order-1">
            <BackButton />
            <div className="lg:hidden">
              <SiteMenu categories={categories} />
            </div>
          </div>
          <div className="shrink-0 lg:order-5 lg:ms-auto 2xl:hidden">
            <SearchOverlay categories={categories} />
          </div>
          <Link href="/" className="ms-auto flex w-fit shrink-0 items-center gap-2.5 lg:order-2 lg:ms-0" aria-label={publicEnv.NEXT_PUBLIC_SITE_NAME}>
            <Image src="/brand/logo-mark.png" alt="" width={44} height={44} priority className="dark:hidden" />
            <Image src="/brand/logo-mark-on-dark.png" alt="" width={44} height={44} priority className="hidden dark:block" />
            <span className="hidden text-xl font-black tracking-tight sm:block">{publicEnv.NEXT_PUBLIC_SITE_NAME}</span>
          </Link>
          <div className="min-w-0 max-lg:hidden lg:order-3">
            <CategoryBar categories={categories} />
          </div>
          <div className="order-4 ms-auto hidden w-52 shrink-0 2xl:block">
            <SearchField />
          </div>
          <div className="order-6 hidden shrink-0 items-center gap-0.5 lg:flex">
            <ThemeToggle />
            <Link href="/profile" aria-label={strings.profile} className={ICON_LINK}>
              <User aria-hidden className="size-5" />
            </Link>
            <Link href="/cart" aria-label={strings.cart} className={ICON_LINK}>
              <ShoppingBag aria-hidden className="size-5" />
              <CartBadge />
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
