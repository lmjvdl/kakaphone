import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { BrandMini } from "@/features/catalog/schemas";
import { BrandsSection } from "./brands-section";

const brands: BrandMini[] = [
  { id: 1, name: "سامسونگ", slug: "samsung", icon: null },
  { id: 2, name: "اپل", slug: "apple", icon: "/media/brands/apple.webp" },
];

describe("BrandsSection", () => {
  it("lists every brand, with or without a logo, as a link to its page", () => {
    render(<BrandsSection brands={brands} />);
    const hrefs = screen.getAllByRole("link").map((l) => l.getAttribute("href"));
    expect(hrefs).toEqual(expect.arrayContaining(["/brand/samsung", "/brand/apple"]));
  });
  it("caps the grid at twelve brands", () => {
    const many: BrandMini[] = Array.from({ length: 20 }, (_, i) => ({ id: i + 1, name: `برند ${i + 1}`, slug: `b${i + 1}`, icon: null }));
    render(<BrandsSection brands={many} />);
    expect(screen.getAllByRole("link")).toHaveLength(12);
  });
  it("renders nothing when there are no brands", () => {
    const { container } = render(<BrandsSection brands={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
