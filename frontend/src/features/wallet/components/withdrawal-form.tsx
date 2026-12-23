"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { PriceInput } from "@/components/ui/price-input";
import { fieldClass } from "@/features/community/lib/field-class";
import { RefundAccountFields } from "@/features/refund-account/components/refund-account-fields";
import { withdrawalFormSchema, withdrawalSchema, type WithdrawalFormInput, type WithdrawalFormValues } from "@/features/wallet/schemas";
import { notify, requestJson } from "@/lib/api/client";
import { formatToman } from "@/lib/format";
import { strings } from "@/lib/strings";

const EMPTY: WithdrawalFormInput = { amount: "", refund_iban: "", refund_holder: "", owner_confirmed: false };

/** Send wallet money back to the customer's own bank account. */
export function WithdrawalForm({ balance }: { balance: number }) {
  const router = useRouter();
  const schema = useMemo(() => withdrawalFormSchema(balance), [balance]);
  const { register, control, handleSubmit, reset, setValue, formState } = useForm<WithdrawalFormInput, unknown, WithdrawalFormValues>({ resolver: zodResolver(schema), defaultValues: EMPTY });
  const iban = useWatch({ control, name: "refund_iban" });
  const submit = handleSubmit(async (values) => {
    const result = await requestJson({ method: "POST", path: "/wallet/withdrawals/", body: values, schema: withdrawalSchema });
    notify(result);
    if (!result.ok) return;
    reset(EMPTY);
    router.refresh();
  });
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div>
        <label htmlFor="withdraw_amount" className="mb-1 block text-xs text-fg-muted">{strings.withdrawAmount} *</label>
        <div className="flex gap-2">
          <Controller control={control} name="amount" render={({ field }) => <PriceInput id="withdraw_amount" value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} aria-invalid={Boolean(formState.errors.amount)} className={fieldClass} />} />
          <Button variant="soft" onClick={() => setValue("amount", String(balance), { shouldValidate: true })} className="shrink-0 px-4">{strings.withdrawAll}</Button>
        </div>
        {formState.errors.amount && <p role="alert" className="mt-1 text-xs text-danger">{formState.errors.amount.message}</p>}
        <p className="mt-1 text-xs text-fg-muted">{strings.walletBalance}: {formatToman(balance)}</p>
      </div>
      <RefundAccountFields register={register} iban={iban} errors={formState.errors} />
      <Button type="submit" disabled={formState.isSubmitting} className="self-start">{strings.withdrawSubmit}</Button>
    </form>
  );
}
