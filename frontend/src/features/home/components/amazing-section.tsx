import { Zap } from "lucide-react";

import { SectionHeader } from "@/components/ui/section-header";
import { Slider } from "@/components/ui/slider";
import { ProductCard } from "@/features/catalog/components/product-card";
import type { ProductListItem } from "@/features/catalog/schemas";
import { strings } from "@/lib/strings";

/** "شگفت‌انگیز" discounted products on a soft orange band. */
export function AmazingSection({ products }: { products: ProductListItem[] }) {
  if (products.length === 0) return null;
  return (
    <section className="defer-render -mx-4 bg-primary-soft px-4 py-10 sm:mx-0 sm:rounded-card sm:px-10 sm:py-12">
      <SectionHeader title={strings.amazing} href="/amazing" icon={<Zap className="size-8 fill-primary text-primary sm:size-11" aria-hidden />} />
      <Slider slideClassName="w-44 sm:w-56" autoplayMs={4000}>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </Slider>
    </section>
  );
}
