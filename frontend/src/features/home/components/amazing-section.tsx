import { ArrowUpLeft } from "lucide-react";
import Link from "next/link";

import { Slider } from "@/components/ui/slider";
import { ProductCard } from "@/features/catalog/components/product-card";
import { ProductSpotlights, isShortRow } from "@/features/catalog/components/product-spotlights";
import type { ProductListItem } from "@/features/catalog/schemas";
import { formatNumber } from "@/lib/format";
import { strings } from "@/lib/strings";

/**
 * Time-limited offers: a warm accent panel with a frosted intro column and light product cards that pop against it.
 */
export function AmazingSection({ products }: { products: ProductListItem[] }) {
  if (products.length === 0) return null;
  return (
    <section className="defer-render">
      <div className="relative isolate overflow-hidden rounded-3xl bg-[linear-gradient(135deg,var(--accent),color-mix(in_oklab,var(--accent)_62%,var(--signal-ink)))] p-5 text-accent-fg sm:p-6">
        <span aria-hidden className="absolute -start-20 -top-24 -z-10 size-80 rounded-full bg-surface-raised/30 blur-3xl" />
        <span aria-hidden className="absolute -end-16 -bottom-24 -z-10 size-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-8">
          <div className="flex flex-col items-start gap-4 lg:justify-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent-fg/15 bg-surface-raised/35 px-3 py-1 text-xs font-bold backdrop-blur-md">
              <span aria-hidden className="size-2 rounded-full bg-accent-fg" />
              {formatNumber(products.length)} {strings.amazingCountLabel}
            </span>
            <h2 className="text-2xl leading-tight font-extrabold tracking-tight sm:text-3xl">{strings.amazing}</h2>
            <p className="max-w-xs text-sm leading-7 font-medium ">{strings.amazingIntro}</p>
            <Link href="/amazing" className="transition-smooth group inline-flex h-11 items-center gap-3 rounded-full bg-primary ps-6 pe-4 text-sm font-black text-primary-fg hover:-translate-y-0.5">
              {strings.showAll}
              <span className="flex size-7 items-center justify-center rounded-full bg-accent text-accent-fg">
                <ArrowUpLeft className="size-4" aria-hidden />
              </span>
            </Link>
          </div>
          {isShortRow(products) ? (
            <div className="min-w-0 lg:self-center"><ProductSpotlights products={products} /></div>
          ) : (
            <Slider slideClassName="w-44 sm:w-48" className="min-w-0" autoplayMs={4500}>
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </Slider>
          )}
        </div>
      </div>
    </section>
  );
}
