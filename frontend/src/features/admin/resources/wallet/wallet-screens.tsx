"use client";

import Link from "next/link";
import { useCallback, useState } from "react";

import { ResourceList } from "@/features/admin/components/forms/resource-list";
import type { Column } from "@/features/admin/components/ui/data-table";
import { DataTable } from "@/features/admin/components/ui/data-table";
import { FilterSelect } from "@/features/admin/components/ui/filter-select";
import { Modal } from "@/features/admin/components/ui/modal";
import { PageHeader } from "@/features/admin/components/ui/page-header";
import { Pager } from "@/features/admin/components/ui/pager";
import { ToneBadge, type Tone } from "@/features/admin/components/ui/tone-badge";
import { adminAction, type Row } from "@/features/admin/lib/api";
import { useListParam } from "@/features/admin/lib/list-url";
import { num, str } from "@/features/admin/lib/row";
import { useAdminList } from "@/features/admin/lib/use-admin-list";
import { TextActionModal } from "@/features/admin/resources/community/text-action-modal";
import { formatDateTime, formatToman } from "@/lib/format";

const PAGE_SIZE = 20;
const customer = (row: Row) => <span className="flex flex-col"><span>{str(row, "name") || "—"}</span><span className="font-mono text-xs text-fg-muted">{str(row, "mobile")}</span></span>;

function StatementModal({ wallet, onClose }: { wallet: Row; onClose: () => void }) {
  const [page, setPage] = useState(1);
  const { rows, count, loading } = useAdminList(`wallet/wallets/${num(wallet, "id")}/transactions/`, { page: page > 1 ? String(page) : undefined });
  const columns: Column[] = [
    { key: "created_at", label: "زمان", render: (r) => formatDateTime(str(r, "created_at")) },
    { key: "kind_label", label: "شرح", render: (r) => <span>{str(r, "kind_label")} <span className="font-mono text-xs text-fg-muted">{str(r, "order_number")}</span></span> },
    { key: "amount", label: "مبلغ", render: (r) => <b className={num(r, "amount") > 0 ? "text-success" : "text-danger"}>{num(r, "amount") > 0 ? "+" : "−"}{formatToman(Math.abs(num(r, "amount")))}</b> },
    { key: "balance_after", label: "مانده", render: (r) => formatToman(num(r, "balance_after")) },
  ];
  return (
    <Modal open wide onClose={onClose} title={`گردش کیف پول ${str(wallet, "mobile")}`}>
      <DataTable columns={columns} rows={rows} loading={loading} />
      <Pager page={page} count={count} pageSize={PAGE_SIZE} onChange={setPage} />
    </Modal>
  );
}

/** Customers' balances and their statements; nobody can change a balance by hand. */
export function WalletsScreen() {
  const [viewing, setViewing] = useState<Row | null>(null);
  const columns: Column[] = [
    { key: "mobile", label: "مشتری", render: customer },
    { key: "balance", label: "موجودی", render: (r) => <b>{formatToman(num(r, "balance"))}</b> },
    { key: "updated_at", label: "آخرین تغییر", render: (r) => formatDateTime(str(r, "updated_at")) },
  ];
  return (
    <div>
      <PageHeader
        title="کیف پول مشتریان" description="همه‌ی پرداخت‌های آنلاین اول به کیف پول مشتری می‌نشیند و سفارش از همان‌جا تسویه می‌شود. موجودی فقط با پرداخت، سفارش و برداشت تغییر می‌کند."
        actions={<Link href="/admin/wallet/withdrawals" className="text-sm font-medium text-primary-ink underline underline-offset-4">درخواست‌های برداشت</Link>}
      />
      <ResourceList endpoint="wallet/wallets/" columns={columns} searchable onRowClick={setViewing} />
      {viewing && <StatementModal wallet={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}

const statuses = [{ value: "pending", label: "در انتظار واریز" }, { value: "paid", label: "واریز شد" }, { value: "rejected", label: "رد شد" }];
const tones: Record<string, Tone> = { pending: "warning", paid: "success", rejected: "danger" };

interface Decision { row: Row; action: "paid" | "reject"; reload: () => void }

/** Withdrawals to customers' bank accounts: register the transfer, or refuse and give the money back to the wallet. */
export function WithdrawalsScreen() {
  const [status, setStatus] = useListParam("status");
  const [decision, setDecision] = useState<Decision | null>(null);
  const close = useCallback(() => setDecision(null), []);
  const columns = (reload: () => void): Column[] => [
    { key: "mobile", label: "مشتری", render: customer },
    { key: "amount", label: "مبلغ", render: (r) => <b>{formatToman(num(r, "amount"))}</b> },
    { key: "iban", label: "شبا و صاحب حساب", render: (r) => <span className="flex flex-col"><span dir="ltr" className="text-start font-mono text-xs select-all">{str(r, "iban")}</span><span className="text-xs">{str(r, "holder")}</span></span> },
    { key: "created_at", label: "زمان", render: (r) => formatDateTime(str(r, "created_at")) },
    {
      key: "status", label: "وضعیت",
      render: (r) => str(r, "status") !== "pending" ? <ToneBadge tone={tones[str(r, "status")] ?? "neutral"}>{str(r, "status_label")}</ToneBadge> : (
        <span className="flex flex-wrap gap-1">
          <button type="button" onClick={() => setDecision({ row: r, action: "paid", reload })} className="min-h-9 rounded-lg bg-primary px-3 text-xs text-primary-fg">ثبت واریز</button>
          <button type="button" onClick={() => setDecision({ row: r, action: "reject", reload })} className="min-h-9 rounded-lg px-3 text-xs text-danger hover:bg-danger/10">رد</button>
        </span>
      ),
    },
  ];
  const submit = async (text: string): Promise<boolean> => {
    if (!decision) return false;
    const { row, action, reload } = decision;
    const result = await adminAction("POST", `wallet/withdrawals/${num(row, "id")}/${action}/`, action === "paid" ? { reference: text } : { response: text });
    if (result.ok) reload();
    return result.ok;
  };
  const paid = decision?.action === "paid";
  return (
    <div>
      <PageHeader title="درخواست‌های برداشت" description="مبلغ همان لحظه‌ی درخواست از کیف پول کم شده است. پیش از واریز مطمئن شوید حساب به نام خود مشتری است." />
      <ResourceList
        endpoint="wallet/withdrawals/" columns={columns} params={{ status: status || undefined }} searchable
        filters={<FilterSelect label="وضعیت" value={status} options={statuses} onChange={setStatus} />}
      />
      {decision && (
        <TextActionModal
          key={`${num(decision.row, "id")}-${decision.action}`} open onClose={close} title={paid ? "ثبت واریز" : "رد درخواست و برگشت به کیف پول"}
          label={paid ? "کد پیگیری واریز" : "دلیل رد (به مشتری نمایش داده می‌شود)"} submitLabel={paid ? "ثبت" : "رد درخواست"} maxLength={paid ? 100 : 500} onSubmit={submit}
        />
      )}
    </div>
  );
}
