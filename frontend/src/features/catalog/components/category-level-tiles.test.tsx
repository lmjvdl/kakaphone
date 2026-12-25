import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { CategoryLevelTiles } from "./category-level-tiles";
import type { CategoryNode } from "@/features/catalog/schemas";
import { strings } from "@/lib/strings";

vi.mock("@/components/ui/media-image", () => ({ MediaImage: () => null }));
vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });

const node = (id: number, slug: string, name: string, children: CategoryNode[] = []) => ({ id, slug, name, icon: null, children }) as unknown as CategoryNode;
const roots = [node(1, "phones", "گوشی"), node(2, "accessories", "لوازم جانبی", [node(3, "cases", "قاب")])];
const hrefFor = (slug?: string) => (slug ? `/products?category=${slug}` : "/products");
const names = () => screen.getAllByRole("link").map((link) => link.textContent);

it("puts the subcategories in place of the main categories once one is chosen, with a way back", () => {
  const { rerender } = render(<CategoryLevelTiles categories={roots} activeSlug={undefined} hrefFor={hrefFor} />);
  expect(names()).toEqual(["همه", "گوشی", "لوازم جانبی"]);
  rerender(<CategoryLevelTiles categories={roots} activeSlug="accessories" hrefFor={hrefFor} />);
  expect(names()).toEqual([strings.categories, "همه‌ی لوازم جانبی", "قاب"]);
  expect(screen.getByRole("link", { name: strings.categories })).toHaveAttribute("href", "/products");
  expect(screen.getByRole("link", { name: "همه‌ی لوازم جانبی" })).toHaveAttribute("aria-current", "true");
});
