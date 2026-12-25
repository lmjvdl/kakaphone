import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Overlay } from "./overlay";

const usePathname = vi.hoisted(() => vi.fn(() => "/"));
vi.mock("next/navigation", () => ({ usePathname }));

const view = (onClose: () => void, open = true) => (
  <>
    <Overlay open={open} onClose={onClose} label="menu"><p>content</p></Overlay>
    <a href="#tab">tab</a>
  </>
);

describe("Overlay", () => {
  const onClose = vi.fn();
  beforeEach(() => usePathname.mockReturnValue("/"));

  it("closes when a link outside it, such as a bottom tab, is pressed", () => {
    render(view(onClose));
    onClose.mockClear();
    fireEvent.click(screen.getByText("content"));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("tab"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("is drawn in the body, so a blurred ancestor cannot confine it, and gives the scroll back when closed", () => {
    const { container, rerender } = render(view(onClose));
    expect(container).not.toContainElement(screen.getByRole("dialog"));
    expect(document.body.style.overflow).toBe("hidden");
    rerender(view(onClose, false));
    expect(document.body.style.overflow).toBe("");
  });

  it("offers a written way out when asked", () => {
    render(<Overlay open onClose={onClose} label="search" closeText="انصراف"><p>content</p></Overlay>);
    onClose.mockClear();
    fireEvent.click(screen.getByRole("button", { name: "انصراف" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes when the page changes", () => {
    const { rerender } = render(view(onClose));
    onClose.mockClear();
    usePathname.mockReturnValue("/products");
    rerender(view(onClose));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
