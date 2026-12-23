import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { PaymentProgressCard } from "@/features/wallet/components/payment-progress-card";
import { SplitPaymentNotice } from "@/features/wallet/components/split-payment-notice";
import { withdrawalFormSchema } from "@/features/wallet/schemas";

const { requestJson, notify } = vi.hoisted(() => ({ requestJson: vi.fn(), notify: vi.fn() }));
vi.mock("@/lib/api/client", () => ({ requestJson, notify }));

const M = 1_000_000;
const order = {
  number: "PK1", total: 900 * M,
  payment_progress: { paid: 400 * M, remaining: 500 * M, steps: [400 * M, 100 * M], max_amount: 400 * M, gateway: "سداد", reserved_until: "2026-12-24T10:00:00Z" },
};

describe("PaymentProgressCard", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows what is paid, what comes now and what is left", () => {
    render(<PaymentProgressCard order={order} />);
    expect(screen.getByRole("heading")).toHaveTextContent("۵۰۰٬۰۰۰٬۰۰۰ تومان باقی مانده");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "44");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByRole("button", { name: "پرداخت ۴۰۰٬۰۰۰٬۰۰۰ تومان" })).toBeEnabled();
  });

  it("asks for the next step and lets the customer retry when it fails", async () => {
    requestJson.mockResolvedValue({ ok: false, message: "x", errors: null, status: 502 });
    render(<PaymentProgressCard order={order} />);
    await userEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(notify).toHaveBeenCalled());
    expect(requestJson.mock.calls[0]?.[0]).toMatchObject({ method: "POST", path: "/shop/orders/PK1/pay/" });
    expect(screen.getByRole("button")).toBeEnabled();
  });

  it("stays away from orders that are not paid in steps", () => {
    const { container } = render(<PaymentProgressCard order={{ ...order, payment_progress: null }} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("SplitPaymentNotice", () => {
  it("explains the limit before a payment in several steps only", () => {
    const { container, rerender } = render(<SplitPaymentNotice steps={[400 * M, 400 * M, 100 * M]} limit={400 * M} />);
    expect(screen.getByRole("heading")).toHaveTextContent("پرداخت این سفارش در ۳ مرحله");
    expect(screen.getByText(/حداکثر ۴۰۰٬۰۰۰٬۰۰۰ تومان/)).toBeInTheDocument();
    rerender(<SplitPaymentNotice steps={[100 * M]} limit={400 * M} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("withdrawalFormSchema", () => {
  const values = { refund_iban: "IR820540102680020817909002", refund_holder: "علی رضایی", owner_confirmed: true };
  it("accepts an amount up to the balance", () => {
    const schema = withdrawalFormSchema(1000);
    expect(schema.parse({ ...values, amount: "1000" }).amount).toBe(1000);
    for (const amount of ["", "0", "1001"]) expect(schema.safeParse({ ...values, amount }).success).toBe(false);
  });
});
