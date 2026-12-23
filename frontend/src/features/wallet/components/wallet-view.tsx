import { ArrowDownLeft, ArrowUpRight, Wallet as WalletIcon } from "lucide-react";
import Link from "next/link";

import { WithdrawalForm } from "@/features/wallet/components/withdrawal-form";
import type { Wallet, WalletTransaction, Withdrawal } from "@/features/wallet/schemas";
import { cn } from "@/lib/cn";
import { formatDateTime, formatToman } from "@/lib/format";
import { strings } from "@/lib/strings";

const panel = "rounded-card border border-border bg-surface-raised p-4 sm:p-5";
const statusTone: Record<Withdrawal["status"], string> = { pending: "bg-warning/20", paid: "bg-success/20", rejected: "bg-danger/15 text-danger" };

function Statement({ rows }: { rows: WalletTransaction[] }) {
  if (rows.length === 0) return <p className="text-sm text-fg-muted">{strings.walletEmpty}</p>;
  return (
    <ul className="divide-y divide-border">
      {rows.map((row) => {
        const incoming = row.amount > 0;
        const Icon = incoming ? ArrowDownLeft : ArrowUpRight;
        return (
          <li key={row.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
            <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", incoming ? "bg-success/15 text-success" : "bg-surface-sunken text-fg-muted")}><Icon aria-hidden className="size-4" /></span>
            <span className="min-w-0 flex-1 text-sm">
              <span className="block font-medium">{row.kind_label}</span>
              <span className="block text-xs text-fg-muted">
                {formatDateTime(row.created_at)}
                {row.order_number && <> · <Link href={`/orders/${row.order_number}`} dir="ltr" className="underline underline-offset-2">{row.order_number}</Link></>}
              </span>
            </span>
            <span className="text-end text-sm">
              <b className={cn("block", incoming && "text-success")}>{incoming ? "+" : "−"}{formatToman(Math.abs(row.amount))}</b>
              <span className="block text-xs text-fg-muted">{strings.walletBalanceAfter} {formatToman(row.balance_after)}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function Withdrawals({ rows }: { rows: Withdrawal[] }) {
  if (rows.length === 0) return null;
  return (
    <section className={panel}>
      <h2 className="mb-3 font-bold">{strings.withdrawals}</h2>
      <ul className="flex flex-col gap-3">
        {rows.map((row) => (
          <li key={row.id} className="flex flex-col gap-1 rounded-xl border border-border p-3 text-sm">
            <span className="flex items-center justify-between gap-3">
              <b>{formatToman(row.amount)}</b>
              <span className={cn("rounded-md px-2.5 py-1 text-xs font-bold", statusTone[row.status])}>{row.status_label}</span>
            </span>
            <span dir="ltr" className="text-start font-mono text-xs text-fg-muted">{row.iban}</span>
            {row.reference && <span className="text-xs">{strings.trackingCode}: <b dir="ltr">{row.reference}</b></span>}
            {row.response && <span className="text-xs text-danger">{row.response}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The customer's wallet: balance, what it is waiting for, getting it back, and the statement. */
export function WalletView({ wallet, transactions, withdrawals }: { wallet: Wallet; transactions: WalletTransaction[]; withdrawals: Withdrawal[] }) {
  return (
    <div className="flex flex-col gap-4">
      <section className="dark relative isolate overflow-hidden rounded-3xl bg-surface p-6 text-fg">
        <span aria-hidden className="absolute -start-16 -top-20 -z-10 size-64 rounded-full bg-accent/30 blur-3xl" />
        <p className="flex items-center gap-2 text-sm text-fg-muted"><WalletIcon aria-hidden className="size-5" />{strings.walletBalance}</p>
        <p className="mt-2 text-3xl font-black">{formatToman(wallet.balance)}</p>
        <p className="mt-3 max-w-prose text-sm leading-7 text-fg-muted">{strings.walletIntro}</p>
      </section>
      {wallet.open_order ? (
        <Link href={`/orders/${wallet.open_order}`} className="transition-smooth rounded-card border border-accent/60 bg-surface-raised p-4 text-sm leading-7 hover:shadow-card">
          {strings.walletReserved} <b className="text-signal-ink">{strings.walletReservedAction}</b>
        </Link>
      ) : wallet.balance > 0 && (
        <details className={cn(panel, "[&[open]>summary]:mb-4")}>
          <summary className="min-h-8 cursor-pointer font-bold">{strings.withdrawTitle}</summary>
          <WithdrawalForm balance={wallet.balance} />
        </details>
      )}
      <Withdrawals rows={withdrawals} />
      <section className={panel}>
        <h2 className="mb-3 font-bold">{strings.walletStatement}</h2>
        <Statement rows={transactions} />
      </section>
    </div>
  );
}
