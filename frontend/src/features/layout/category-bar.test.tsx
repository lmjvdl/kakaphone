import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { CategoryBar } from "./category-bar";

const node = (id: number, name: string) => ({ id, name, slug: `c${id}`, icon: null, image: null, depth: 0, children: [] });
const categories = [{ ...node(1, "گوشی"), children: [node(2, "سامسونگ")] }];

it("opens on hover and closes as soon as a category is chosen", () => {
  render(<CategoryBar categories={categories} />);
  const list = screen.getByText("سامسونگ").closest("ul")!;
  const root = screen.getByRole("link", { name: "گوشی" });
  for (const link of [root, screen.getByText("سامسونگ")]) {
    fireEvent.pointerEnter(root.closest("li")!, { pointerType: "mouse" });
    expect(list).toHaveAttribute("data-open", "true");
    link.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(link);
    expect(list).toHaveAttribute("data-open", "false");
    fireEvent.pointerLeave(root.closest("li")!);
  }
});
