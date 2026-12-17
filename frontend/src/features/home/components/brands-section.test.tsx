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
    const hrefs = screen.getAllByRole("link", { hidden: true }).map((l) => l.getAttribute("href"));
    expect(hrefs).toEqual(expect.arrayContaining(["/brand/samsung", "/brand/apple"]));
  });
  it("repeats the track once so the ticker loops without a seam", () => {
    render(<BrandsSection brands={brands} />);
    expect(screen.getAllByRole("link", { hidden: true })).toHaveLength(brands.length * 2);
  });
  it("renders nothing when there are no brands", () => {
    const { container } = render(<BrandsSection brands={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
