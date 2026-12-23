import { ArrowLeft, LayoutGrid } from "lucide-react";
import Link from "next/link";

import { MediaImage } from "@/components/ui/media-image";
import type { ProductListItem } from "@/features/catalog/schemas";
import { formatNumber } from "@/lib/format";
import { strings } from "@/lib/strings";

const PREVIEWS = 5;

/** The way into the whole catalogue: a full-width entry right under the hero with a peek at what is inside. */
export function AllProductsBar({ products, count }: { products: ProductListItem[]; count: number }) {
  return (
    <Link href="/products" className="transition-smooth group flex min-h-20 items-center gap-3 rounded-3xl bg-primary p-3 ps-4 text-primary-fg hover:bg-accent hover:text-accent-fg active:translate-y-px sm:gap-5 sm:p-4 sm:ps-6">
      <span className="hidden size-12 shrink-0 place-items-center rounded-2xl bg-primary-fg/12 min-[400px]:grid"><LayoutGrid aria-hidden className="size-6" /></span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-base font-extrabold sm:text-xl">{strings.shopAllProducts}</span>
        <span className="text-xs opacity-75 sm:text-sm">{count > 0 ? strings.shopAllProductsCount(formatNumber(count)) : strings.shopAllProductsHint}</span>
      </span>
      <span aria-hidden className="hidden items-center md:flex">
        {products.slice(0, PREVIEWS).map((product) => (
          <span key={product.id} className="transition-smooth relative -ms-3 size-14 overflow-hidden rounded-full border-2 border-primary bg-surface-raised first:ms-0 group-hover:border-accent">
            <span className="absolute inset-1.5"><MediaImage src={product.cover} alt="" sizes="56px" fit="contain" /></span>
          </span>
        ))}
      </span>
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-fg text-primary sm:size-12"><ArrowLeft aria-hidden className="transition-smooth size-5 group-hover:-translate-x-1" /></span>
    </Link>
  );
}
