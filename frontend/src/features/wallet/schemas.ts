import { z } from "zod";

import { refundAccountShape } from "@/features/refund-account/schemas";
import { toAsciiDigits } from "@/features/auth/schemas";

export const walletSchema = z.object({ balance: z.number(), open_order: z.string().nullable() });
export type Wallet = z.infer<typeof walletSchema>;

export const walletTransactionSchema = z.object({
  id: z.number(), kind: z.string(), kind_label: z.string(), amount: z.number(), balance_after: z.number(), order_number: z.string(), created_at: z.string(),
});
export type WalletTransaction = z.infer<typeof walletTransactionSchema>;

export const withdrawalSchema = z.object({
  id: z.number(), amount: z.number(), iban: z.string(), holder: z.string(), status: z.enum(["pending", "paid", "rejected"]), status_label: z.string(),
  reference: z.string(), response: z.string(), created_at: z.string(),
});
export type Withdrawal = z.infer<typeof withdrawalSchema>;

/** Withdrawal form; the amount may not exceed what is in the wallet. */
export const withdrawalFormSchema = (balance: number) => z.object({
  ...refundAccountShape,
  amount: z.string().transform((value) => Number(toAsciiDigits(value) || 0)).pipe(z.number().int().positive("مبلغ را وارد کنید.").max(balance, "مبلغ از موجودی کیف پول بیشتر است.")),
});
export type WithdrawalFormInput = z.input<ReturnType<typeof withdrawalFormSchema>>;
export type WithdrawalFormValues = z.output<ReturnType<typeof withdrawalFormSchema>>;
