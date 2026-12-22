import { Phone, ShoppingBag, User } from "lucide-react";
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

/** Floating glass bar: logo, category links with hover menus, compact search and actions (desktop); centred logo between menu and search (mobile). */
export function Header({ categories }: { categories: CategoryNode[] }) {
  const phone = publicEnv.NEXT_PUBLIC_CONTACT_PHONE;
  return (
    <header className="sticky top-0 z-30 pt-2 lg:pt-4">
      <div className="page-container">
        <div className="glass relative flex h-14 items-center gap-2 rounded-full ps-2 pe-3 lg:h-16 lg:gap-6 lg:ps-6 lg:pe-4">
          <div className="flex shrink-0 items-center gap-1">
            <BackButton />
            <div className="lg:hidden">
              <SiteMenu categories={categories} />
            </div>
            <Link href="/" className="absolute inset-x-0 mx-auto flex w-fit items-center gap-2.5 lg:static lg:mx-0 lg:ps-1" aria-label={publicEnv.NEXT_PUBLIC_SITE_NAME}>
              <Image src="/brand/logo-mark.png" alt="" width={44} height={44} priority className="dark:hidden" />
              <Image src="/brand/logo-mark-on-dark.png" alt="" width={44} height={44} priority className="hidden dark:block" />
              <span className="hidden text-xl font-black tracking-tight sm:block">{publicEnv.NEXT_PUBLIC_SITE_NAME}</span>
            </Link>
          </div>
          <CategoryBar categories={categories} />
          <div className="ms-auto hidden w-72 shrink-0 2xl:block">
            <SearchField />
          </div>
          <div className="ms-auto flex shrink-0 items-center gap-0.5 2xl:ms-0">
            <div className="2xl:hidden">
              <SearchOverlay categories={categories} />
            </div>
            {phone && (
              <a href={`tel:${phone}`} dir="ltr" aria-label={phone} className="transition-smooth me-1 hidden h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-bold text-primary-fg hover:bg-accent hover:text-accent-fg min-[1700px]:flex">
                <Phone aria-hidden className="size-4" />
                {phone}
              </a>
            )}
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
      </div>
    </header>
  );
}
