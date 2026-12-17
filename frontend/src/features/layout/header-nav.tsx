"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/cn";
import { strings } from "@/lib/strings";

const links = [
  { href: "/products", label: strings.products },
  { href: "/amazing", label: strings.amazing },
  { href: "/articles", label: strings.articles },
] as const;

/** Desktop text links; the active one carries an orange underline. */
export function HeaderNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="ناوبری اصلی" className="hidden items-center gap-1 lg:flex">
      {links.map((link) => {
        const active = pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "transition-smooth relative px-3 py-2 text-sm font-bold hover:text-primary-ink",
              active && "after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:bg-primary",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
