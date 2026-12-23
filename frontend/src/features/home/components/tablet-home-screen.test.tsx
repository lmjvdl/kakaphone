import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { TabletHomeScreen } from "@/features/home/components/tablet-home-screen";
import { emptyHeroSlide, isDarkSlide } from "@/features/home/hero-slides";
import { formatTime } from "@/lib/format";
import { strings } from "@/lib/strings";

it("shows the offers over a dock whose buttons all have a visible title", () => {
  render(<TabletHomeScreen><p>offers</p></TabletHomeScreen>);
  expect(screen.getByText("offers")).toBeInTheDocument();
  const links = screen.getAllByRole("link");
  expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
    [strings.products, "/products"], [strings.categories, "/categories"], [strings.amazing, "/amazing"],
    [strings.searchTitle, "/search"], [strings.cart, "/cart"], [strings.profile, "/profile"],
  ]);
});

it("runs on the visitor's clock", () => {
  render(<TabletHomeScreen>{null}</TabletHomeScreen>);
  expect(screen.getByText(formatTime(new Date().toISOString()))).toBeInTheDocument();
});

it("asks for light controls on dark slides and photos only", () => {
  expect(isDarkSlide(emptyHeroSlide)).toBe(true);
  expect(isDarkSlide({ ...emptyHeroSlide, tone: "orange" })).toBe(false);
  expect(isDarkSlide({ ...emptyHeroSlide, tone: "orange", image: "/a.webp" })).toBe(true);
});
