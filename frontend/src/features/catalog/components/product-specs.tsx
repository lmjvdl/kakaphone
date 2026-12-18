import { strings } from "@/lib/strings";
import { specValue } from "@/features/catalog/lib/spec-value";
import type { ProductDetail } from "@/features/catalog/schemas";

/** Specifications table: two columns on wide screens so the rows stay short. */
export function ProductSpecs({ attributes }: { attributes: ProductDetail["attributes"] }) {
  if (attributes.length === 0) return null;
  return (
    <section id="specs" className="scroll-mt-32">
      <h2 className="mb-5 border-t border-fg pt-3 text-2xl font-black">{strings.specs}</h2>
      <dl className="grid overflow-hidden rounded-3xl border border-border bg-surface-raised px-5 lg:grid-cols-2 lg:gap-x-12">
        {attributes.map((attribute) => (
          <div key={attribute.slug} className="grid grid-cols-[8rem_1fr] gap-3 border-b border-border py-3 text-sm lg:grid-cols-[10rem_1fr]">
            <dt className="text-fg-muted">{attribute.name}</dt>
            <dd className="font-bold">{specValue(attribute.value, attribute.unit)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
