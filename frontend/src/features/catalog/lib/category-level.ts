import { findCategoryPath } from "@/features/catalog/lib/category-path";
import type { CategoryNode } from "@/features/catalog/schemas";

export interface CategoryLevel {
  /** Categories to choose from: the children of the chosen one, or its siblings when it has none. */
  options: CategoryNode[];
  /** Category that holds the options; null at the top level. */
  parent: CategoryNode | null;
  /** Where "back" leads: the level above, null for the top level. */
  above: CategoryNode | null;
}

/** One level of the tree around the chosen category, so choosing one always opens the next step down. */
export function categoryLevel(roots: CategoryNode[], slug: string | undefined): CategoryLevel {
  const path = slug ? findCategoryPath(roots, slug) : null;
  const chosen = path?.at(-1);
  if (!path || !chosen) return { options: roots, parent: null, above: null };
  const depth = chosen.children.length > 0 ? path.length - 1 : path.length - 2;
  const parent = path[depth] ?? null;
  return { options: parent?.children ?? roots, parent, above: path[depth - 1] ?? null };
}
