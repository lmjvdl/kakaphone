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

  it("puts every brand with a logo in the phone row, past the grid limit too, and leaves the others to the grid", () => {
    const mixed = [{ ...brands[0]!, id: 1, name: "بی‌لوگو", icon: null }, { ...brands[0]!, id: 2, name: "الف", icon: "/a.png" }, { ...brands[0]!, id: 3, name: "ب", icon: "/b.png" }];
    render(<BrandsSection brands={mixed} limit={2} />);
    const [plain, first, extra] = screen.getAllByRole("listitem");
    expect(plain).toHaveClass("max-sm:hidden");
    expect(first).not.toHaveClass("max-sm:hidden", "sm:hidden");
    expect(extra).toHaveClass("sm:hidden");
  });
});
