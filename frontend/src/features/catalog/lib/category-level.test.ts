import { expect, it } from "vitest";

import { categoryLevel } from "./category-level";
import type { CategoryNode } from "@/features/catalog/schemas";

const node = (slug: string, children: CategoryNode[] = []) => ({ id: slug.length, slug, name: slug, icon: null, children }) as unknown as CategoryNode;
const cases = node("cases", [node("silicone"), node("leather")]);
const roots = [node("phones"), node("accessories", [cases, node("chargers")])];
const names = (slug?: string) => {
  const { options, parent, above } = categoryLevel(roots, slug);
  return { options: options.map((option) => option.slug), parent: parent?.slug, above: above?.slug };
};

it("starts with the main categories", () => {
  expect(names()).toEqual({ options: ["phones", "accessories"], parent: undefined, above: undefined });
  expect(names("missing").options).toEqual(["phones", "accessories"]);
});

it("replaces them with the children of the chosen category", () => {
  expect(names("accessories")).toEqual({ options: ["cases", "chargers"], parent: "accessories", above: undefined });
  expect(names("cases")).toEqual({ options: ["silicone", "leather"], parent: "cases", above: "accessories" });
});

it("keeps the siblings of a category without children", () => {
  expect(names("leather")).toEqual({ options: ["silicone", "leather"], parent: "cases", above: "accessories" });
  expect(names("phones").options).toEqual(["phones", "accessories"]);
});
