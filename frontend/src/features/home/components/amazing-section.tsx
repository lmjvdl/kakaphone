import { ArrowUpLeft } from "lucide-react";
import Link from "next/link";

import { Slider } from "@/components/ui/slider";
import { ProductCard } from "@/features/catalog/components/product-card";
import { ProductSpotlights, isShortRow } from "@/features/catalog/components/product-spotlights";
import type { ProductListItem } from "@/features/catalog/schemas";
import { formatNumber } from "@/lib/format";
import { strings } from "@/lib/strings";

/**
 * Time-limited offers: a warm accent panel with light product cards that pop against it.
 * The heading is one compact row above the cards, and a column beside them on desktop.
 */
export function AmazingSection({ products }: { products: ProductListItem[] }) {
  if (products.length === 0) return null;
  return (
    <section className="defer-render">
      <div className="relative isolate overflow-hidden rounded-3xl bg-[linear-gradient(135deg,var(--accent),color-mix(in_oklab,var(--accent)_62%,var(--signal-ink)))] p-4 text-accent-fg sm:p-6">
        <span aria-hidden className="absolute -start-20 -top-24 -z-10 size-80 rounded-full bg-surface-raised/30 blur-3xl" />
        <span aria-hidden className="absolute -end-16 -bottom-24 -z-10 size-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="grid gap-4 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-8">
          <div className="flex items-center justify-between gap-3 lg:flex-col lg:items-start lg:justify-center lg:gap-5">
            <div className="flex min-w-0 flex-col gap-0.5 lg:gap-2">
              <h2 className="text-xl leading-tight font-extrabold tracking-tight sm:text-2xl lg:text-3xl">{strings.amazing}</h2>
              <p className="text-xs font-bold opacity-80 lg:text-sm">{formatNumber(products.length)} {strings.amazingCountLabel}</p>
            </div>
            <Link href="/amazing" className="transition-smooth inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-primary ps-4 pe-2 text-xs font-black text-primary-fg hover:-translate-y-0.5 lg:gap-3 lg:ps-6 lg:pe-3 lg:text-sm">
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
