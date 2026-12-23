import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { PaymentGateway } from "@/features/checkout/schemas";

import { FooterPayments } from "./footer-payments";

const SEAL = "https://trustseal.enamad.ir/?id=1&Code=abc";
const gateway = (id: number, kind: string, title: string): PaymentGateway => ({ id, kind, title, is_default: id === 1, icon: null, fee_percent: "0.00" });

describe("FooterPayments", () => {
  it("shows a tile for every gateway but the bank one, including one it has no logo for", () => {
    render(<FooterPayments enamad={undefined} gateways={[gateway(1, "sadad", "سداد"), gateway(2, "digipay", "دیجی‌پی (اعتباری و اقساطی)"), gateway(3, "newpay", "نیوپی")]} />);
    const tiles = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(tiles.map((tile) => tile.textContent)).toEqual(["دیجی‌پی", "نیوپی"]);
    expect(screen.getByRole("link", { name: "روش‌های پرداخت" })).toHaveAttribute("href", "/payment-methods");
  });

  it("shows the official seal, or a text link for an unrecognised URL", () => {
    const { rerender } = render(<FooterPayments enamad={SEAL} gateways={[]} />);
    expect(screen.getByRole("img", { name: "نماد اعتماد الکترونیکی" })).toBeInTheDocument();
    rerender(<FooterPayments enamad="https://example.com/seal" gateways={[]} />);
    expect(screen.getByRole("link", { name: "نماد اعتماد الکترونیکی" })).toHaveAttribute("href", "https://example.com/seal");
  });

  it("disappears when there is nothing to show", () => {
    const { container } = render(<FooterPayments enamad={undefined} gateways={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
