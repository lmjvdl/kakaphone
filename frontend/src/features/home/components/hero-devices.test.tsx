import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { CategoryNode, ProductListItem } from "@/features/catalog/schemas";
import { CategoryCards } from "@/features/catalog/components/category-cards";
import { AllProductsBar } from "@/features/home/components/all-products-bar";
import { CategoriesSection } from "@/features/home/components/categories-section";
import { PhoneStories } from "@/features/home/components/phone-stories";
import { strings } from "@/lib/strings";

vi.mock("@/components/ui/media-image", () => ({ MediaImage: ({ src }: { src: string | null }) => <span data-testid="picture">{src}</span> }));

const products = [1, 2, 3].map((id) => ({ id, slug: `p${id}`, title: `کالا ${id}`, cover: `/c${id}.png`, min_final_price: id * 1000 })) as ProductListItem[];
const story = () => screen.getByRole("link").getAttribute("href");

describe("PhoneStories", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("plays the newest products one after another and starts over", () => {
    render(<PhoneStories products={products} />);
    expect(story()).toBe("/product/p1");
    act(() => vi.advanceTimersByTime(4500));
    expect(story()).toBe("/product/p2");
    fireEvent.click(screen.getByRole("button", { name: strings.previous }));
    fireEvent.click(screen.getByRole("button", { name: strings.previous }));
    expect(story()).toBe("/product/p3");
  });

  it("waits while the pointer is on the phone", () => {
    render(<PhoneStories products={products} />);
    fireEvent.pointerEnter(screen.getByRole("region"));
    act(() => vi.advanceTimersByTime(20_000));
    expect(story()).toBe("/product/p1");
  });
});

it("opens the whole catalogue from the bar under the hero", () => {
  render(<AllProductsBar products={products} count={47} />);
  expect(screen.getByRole("link", { name: new RegExp(strings.shopAllProducts) })).toHaveAttribute("href", "/products");
  expect(screen.getByText(/۴۷ کالا/)).toBeInTheDocument();
});

const node = (id: number, children: CategoryNode[] = []): CategoryNode => ({ id, name: `دسته ${id}`, slug: `c${id}`, icon: `/i${id}.webp`, image: null, depth: 0, children });
const tree = [node(1, [node(2), node(3)]), node(4)];

function expectPictures(ids: number[]) {
  expect(screen.getAllByTestId("picture")).toHaveLength(ids.length);
  for (const id of ids) {
    const link = screen.getByRole("link", { name: new RegExp(`دسته ${id}`) });
    expect(link).toHaveAttribute("href", `/category/c${id}`);
    expect(within(link).getByTestId("picture")).toHaveTextContent(`/i${id}.webp`);
  }
}

it("shows only the root categories on the home page", () => {
  render(<CategoriesSection categories={tree} />);
  expectPictures([1, 4]);
});

it("shows every category and subcategory with its picture on the categories page", () => {
  render(<CategoryCards categories={tree} />);
  expectPictures([1, 2, 3, 4]);
});
