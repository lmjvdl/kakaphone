"use client";

import { Home, LayoutGrid, ShoppingBag, Smartphone, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { CartBadge } from "@/features/cart/components/cart-badge";
import { cn } from "@/lib/cn";
import { strings } from "@/lib/strings";

import { useTextInputFocus } from "./use-text-input-focus";

const items = [
  { href: "/", label: strings.home, icon: Home, match: (p: string) => p === "/" },
  { href: "/categories", label: strings.categories, icon: LayoutGrid, match: (p: string) => p.startsWith("/categories") },
  { href: "/products", label: strings.products, icon: Smartphone, match: (p: string) => p.startsWith("/products") || p.startsWith("/category") },
  { href: "/cart", label: strings.cart, icon: ShoppingBag, match: (p: string) => p.startsWith("/cart") },
  { href: "/profile", label: strings.profile, icon: User, match: (p: string) => p.startsWith("/profile") || p.startsWith("/login") },
];

/** Flat mobile tab bar on a hairline: ink for the active tab with a small orange signal above it; hides while typing. */
export function BottomNav() {
  const pathname = usePathname();
  const typing = useTextInputFocus();
  return (
    <nav
      aria-label="ناوبری اصلی"
      inert={typing}
      className={cn(
        "glass fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 rounded-[1.75rem] transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none lg:hidden",
        typing && "pointer-events-none translate-y-full opacity-0",
      )}
    >
      <ul className="mx-auto flex max-w-lg">
        {items.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn("transition-smooth relative flex flex-col items-center gap-1 pt-3.5 pb-2 text-[0.68rem] active:scale-95", active ? "font-black text-fg" : "text-fg-muted")}
              >
                {active && <span aria-hidden className="absolute top-1 h-1 w-6 rounded-full bg-accent" />}
                <span className="relative">
                  <Icon className="size-5" strokeWidth={active ? 2.2 : 1.6} />
                  {href === "/cart" && <CartBadge />}
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
