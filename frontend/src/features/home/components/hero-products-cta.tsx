import { ArrowUpLeft } from "lucide-react";
import Link from "next/link";

import { strings } from "@/lib/strings";

/** Index card to the full catalogue: ink fill, small print, one arrow. */
export function HeroProductsCta() {
  return (
    <Link
      href="/products"
      className="transition-smooth group relative flex min-h-24 rounded-3xl items-center justify-between gap-4 bg-primary p-5 text-primary-fg hover:bg-accent hover:text-accent-fg active:translate-y-px lg:min-h-44 lg:flex-col lg:items-start lg:justify-between"
    >
      <ArrowUpLeft aria-hidden className="transition-smooth size-6 group-hover:-translate-y-1 group-hover:-translate-x-1 lg:self-end" />
      <span className="flex min-w-0 flex-1 flex-col gap-1 lg:w-full lg:flex-none">
        <span className="text-lg font-extrabold lg:text-xl">{strings.shopAllProducts}</span>
        <span className="text-xs opacity-70">{strings.shopAllProductsHint}</span>
      </span>
    </Link>
  );
}
