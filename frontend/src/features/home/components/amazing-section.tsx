import { ArrowUpLeft } from "lucide-react";
import Link from "next/link";

import { Slider } from "@/components/ui/slider";
import { ProductCard } from "@/features/catalog/components/product-card";
import type { ProductListItem } from "@/features/catalog/schemas";
import { formatNumber } from "@/lib/format";
import { strings } from "@/lib/strings";

/**
 * Time-limited offers: a full-width graphite band (the only dark moment on the page) with an intro column
 * and the product slider beside it. The `dark` scope re-themes everything inside, whatever the page theme.
 */
export function AmazingSection({ products }: { products: ProductListItem[] }) {
  if (products.length === 0) return null;
  return (
    <section className="dark defer-render full-bleed bg-surface py-14 text-fg lg:py-20">
      <div className="page-container grid gap-10 lg:grid-cols-[17rem_1fr] lg:gap-14">
        <div className="flex flex-col gap-4 border-t border-fg pt-3 lg:self-start">
          <span className="text-xs font-bold text-fg-muted">N° ۰۳</span>
          <h2 className="flex items-center gap-3 text-3xl font-black tracking-tight sm:text-4xl">
            <span aria-hidden className="size-3 rounded-full bg-accent" />
            {strings.amazing}
          </h2>
          <p className="max-w-xs text-sm leading-7 text-fg-muted">{strings.amazingIntro}</p>
          <p className="text-6xl font-black tracking-tighter tabular-nums">{formatNumber(products.length)}</p>
          <Link href="/amazing" className="transition-smooth group inline-flex h-12 w-fit items-center gap-3 rounded-full bg-accent px-6 text-sm font-black text-accent-fg hover:brightness-95">
            {strings.showAll}
            <ArrowUpLeft className="transition-smooth size-4 group-hover:-translate-y-0.5 group-hover:-translate-x-0.5" aria-hidden />
          </Link>
        </div>
        <Slider slideClassName="w-44 sm:w-56" className="min-w-0" autoplayMs={4500}>
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </Slider>
      </div>
    </section>
  );
}
