import { render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import type { ProductListItem } from "@/features/catalog/schemas";
import { BestSellersSection } from "@/features/home/components/best-sellers-section";
import { strings } from "@/lib/strings";

vi.mock("@/components/ui/slider", () => ({ Slider: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
vi.mock("@/components/ui/media-image", () => ({ MediaImage: () => null }));
vi.mock("@/features/cart/components/card-add-button", () => ({ CardAddButton: () => <button type="button">add</button> }));

const product = (id: number, patch: Partial<ProductListItem> = {}) =>
  ({ id, slug: `p${id}`, title: `کالا ${id}`, cover: null, brand: null, colors: [], has_variants: false, in_stock: true, discount_percent: 0, min_price: 1000, min_final_price: 1000, price_varies: false, ...patch }) as ProductListItem;

it("ranks up to ten products in order", () => {
  render(<BestSellersSection products={Array.from({ length: 12 }, (_, index) => product(index + 1))} />);
  const cards = screen.getAllByRole("article");
  expect(cards).toHaveLength(10);
  expect(within(cards[1]!).getByLabelText(strings.bestSellerRank("۲"))).toBeInTheDocument();
  expect(within(cards[1]!).getByRole("link")).toHaveAttribute("href", "/product/p2");
});

it("shows the discount, and no add button for a sold-out product", () => {
  render(<BestSellersSection products={[product(1, { discount_percent: 15, in_stock: false }), product(2), product(3), product(4)]} />);
  const [first] = screen.getAllByRole("article");
  expect(within(first!).getByText("−۱۵٪")).toBeInTheDocument();
  expect(within(first!).getByText(strings.outOfStock)).toBeInTheDocument();
  expect(within(first!).queryByRole("button")).toBeNull();
});
