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

/** Floating ink pill for mobile: icons only, the active tab expands into an orange capsule with its label. */
export function BottomNav() {
  const pathname = usePathname();
  const typing = useTextInputFocus();
  return (
    <nav
      aria-label="ناوبری اصلی"
      inert={typing}
      className={cn(
        "fixed inset-x-0 bottom-[max(0.875rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-4 transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none lg:hidden",
        typing && "pointer-events-none translate-y-[200%] opacity-0",
      )}
    >
      <ul className="flex items-center gap-1 rounded-full bg-fg p-1.5 text-surface shadow-card">
        {items.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                aria-label={label}
                className={cn(
                  "transition-smooth flex h-11 items-center justify-center gap-2 rounded-full text-xs font-black active:scale-90",
                  active ? "bg-primary px-4 text-primary-fg" : "w-11 opacity-80",
                )}
              >
                <span className="relative">
                  <Icon className="size-5" strokeWidth={active ? 2.4 : 1.8} />
                  {href === "/cart" && <CartBadge />}
                </span>
                {active && label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
