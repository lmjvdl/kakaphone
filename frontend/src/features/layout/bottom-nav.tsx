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

/** Floating ink tab bar with an orange pill behind the active tab; hides while typing. */
export function BottomNav() {
  const pathname = usePathname();
  const typing = useTextInputFocus();
  return (
    <nav
      aria-label="ناوبری اصلی"
      inert={typing}
      className={cn(
        "fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 rounded-[1.75rem] bg-primary text-primary-fg shadow-[0_18px_40px_-12px_var(--shadow-color)] ring-1 ring-fg/10 transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none lg:hidden",
        typing && "pointer-events-none translate-y-full opacity-0",
      )}
    >
      <ul className="mx-auto flex max-w-lg gap-1 p-1.5">
        {items.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn("transition-smooth relative flex flex-col items-center gap-1 rounded-[1.25rem] py-2 text-[0.68rem] active:scale-95", active ? "bg-accent font-black text-accent-fg" : "text-primary-fg/70")}
              >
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
