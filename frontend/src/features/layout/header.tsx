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

/** Masthead: a slim notice strip, then logo / inline search / actions, then the category bar (desktop). */
export function Header({ categories }: { categories: CategoryNode[] }) {
  const phone = publicEnv.NEXT_PUBLIC_CONTACT_PHONE;
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-glass backdrop-blur-xl backdrop-saturate-150">
      <div className="hidden border-b border-border text-xs text-fg-muted lg:block">
        <div className="page-container flex h-8 items-center justify-between">
          <span>{strings.mastheadNotice}</span>
          {phone && (
            <a href={`tel:${phone}`} dir="ltr" className="transition-smooth flex items-center gap-1.5 font-bold hover:text-fg">
              <Phone aria-hidden className="size-3" />
              {phone}
            </a>
          )}
        </div>
      </div>
      <div className="border-b border-border lg:border-b-0">
        <div className="page-container grid h-16 grid-cols-[auto_1fr_auto] items-center gap-4 lg:h-[4.5rem] lg:gap-10">
          <div className="flex items-center gap-1">
            <BackButton />
            <div className="lg:hidden">
              <SiteMenu categories={categories} />
            </div>
            <Link href="/" className="flex items-center gap-2.5" aria-label={publicEnv.NEXT_PUBLIC_SITE_NAME}>
              <Image src="/brand/logo.png" alt="" width={34} height={34} priority className="dark:hidden" />
              <Image src="/brand/logo-on-dark.png" alt="" width={34} height={34} priority className="hidden dark:block" />
              <span className="hidden text-xl font-black tracking-tight sm:block">{publicEnv.NEXT_PUBLIC_SITE_NAME}</span>
            </Link>
          </div>
          <div className="hidden lg:block lg:max-w-xl lg:justify-self-center lg:w-full">
            <SearchField />
          </div>
          <div className="col-start-3 flex items-center gap-0.5 justify-self-end lg:col-start-auto">
            <div className="lg:hidden">
              <SearchOverlay categories={categories} />
            </div>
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
      <CategoryBar categories={categories} />
      <div className="hidden h-px bg-border lg:block" />
    </header>
  );
}
