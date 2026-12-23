import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import type { ProductListItem } from "@/features/catalog/schemas";
import { ArrivalsSlider } from "@/features/home/components/arrivals-slider";
import { HeroSlideCard } from "@/features/home/components/hero-slide-card";
import { emptyHeroSlide } from "@/features/home/hero-slides";
import { formatToman } from "@/lib/format";

vi.mock("embla-carousel-react", () => ({ default: () => [() => undefined, undefined] }));
vi.mock("@/components/ui/media-image", () => ({ MediaImage: ({ src }: { src: string | null }) => <span data-testid="picture">{src}</span> }));

const products = [1, 2].map((id) => ({ id, slug: `p${id}`, title: `کالا ${id}`, cover: `/c${id}.png`, min_final_price: id * 1000 })) as ProductListItem[];

it("slides the new arrivals with their name and price", () => {
  render(<ArrivalsSlider products={products} />);
  const links = screen.getAllByRole("link");
  expect(links.map((link) => link.getAttribute("href"))).toEqual(["/product/p1", "/product/p2"]);
  expect(links[0]).toHaveTextContent(formatToman(1000));
});

it("shows no arrivals row without products", () => {
  const { container } = render(<ArrivalsSlider products={[]} />);
  expect(container).toBeEmptyDOMElement();
});

it("draws the banner's artwork, and only the photo when it has one", () => {
  const slide = { ...emptyHeroSlide, artwork: "/art.webp" };
  const { rerender } = render(<HeroSlideCard slide={slide} priority />);
  expect(screen.getByTestId("picture")).toHaveTextContent("/art.webp");
  rerender(<HeroSlideCard slide={{ ...slide, image: "/photo.webp" }} priority />);
  expect(screen.getByTestId("picture")).toHaveTextContent("/photo.webp");
});
