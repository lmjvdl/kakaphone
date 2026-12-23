import Link from "next/link";

import { MediaImage } from "@/components/ui/media-image";
import { SectionHeader } from "@/components/ui/section-header";
import type { CategoryNode } from "@/features/catalog/schemas";
import { tintAt } from "@/features/home/tints";
import { cn } from "@/lib/cn";
import { strings } from "@/lib/strings";

/** One root category: a pale coloured disc with the picture standing in it and rising above its edge. */
function CategoryDisc({ category, tint }: { category: CategoryNode; tint: string }) {
  return (
    <Link href={`/category/${category.slug}`} className="group flex flex-col items-center gap-3 rounded-3xl px-1 pt-7 pb-2 text-center sm:pt-9">
      <span className={cn("transition-smooth relative block aspect-square w-full max-w-24 rounded-full group-active:scale-95 sm:max-w-32", tint)}>
        <span className="transition-smooth absolute -inset-x-[9%] -top-[28%] bottom-[2%] block group-hover:-translate-y-1.5 group-hover:scale-105">
          <MediaImage src={category.icon} alt="" sizes="160px" fit="contain" quality={95} />
        </span>
      </span>
      <span className="transition-smooth line-clamp-2 text-xs leading-5 font-bold group-hover:text-signal-ink sm:text-sm">{category.name}</span>
    </Link>
  );
}

/** The root categories at a glance; the categories page holds the subcategories. */
export function CategoriesSection({ categories }: { categories: CategoryNode[] }) {
  if (categories.length === 0) return null;
  return (
    <section>
      <SectionHeader title={strings.categories} index="۰۱" href="/categories" />
      <ul className="flex flex-wrap justify-center gap-y-3">
        {categories.map((category, index) => (
          <li key={category.id} className="basis-1/3 md:basis-1/5 xl:min-w-0 xl:flex-1">
            <CategoryDisc category={category} tint={tintAt(index)} />
          </li>
        ))}
      </ul>
    </section>
  );
}
