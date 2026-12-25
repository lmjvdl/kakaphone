import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { BrandMini } from "@/features/catalog/schemas";
import { BrandsSection } from "./brands-section";

vi.mock("@/components/ui/slider", () => ({ Slider: ({ children }: { children: React.ReactNode }) => <div data-testid="slider">{children}</div> }));

const brand = (id: number, icon: string | null): BrandMini => ({ id, name: `برند ${id}`, slug: `b${id}`, icon });

describe("BrandsSection", () => {
  it("puts every brand in the slider, the ones with a logo first", () => {
    render(<BrandsSection brands={[brand(1, null), brand(2, "/media/brands/a.webp"), ...Array.from({ length: 18 }, (_, index) => brand(index + 3, null))]} />);
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(20);
    expect(links[0]).toHaveAttribute("href", "/brand/b2");
    expect(screen.getByTestId("slider")).toContainElement(links[19]!);
  });

  it("renders nothing when there are no brands", () => {
    const { container } = render(<BrandsSection brands={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
