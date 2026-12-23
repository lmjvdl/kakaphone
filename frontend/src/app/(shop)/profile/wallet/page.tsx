import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { z } from "zod";

import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Pagination } from "@/components/ui/pagination";
import { getAccessToken } from "@/features/auth/lib/session";
import { paginatedSchema } from "@/features/catalog/schemas";
import { WalletView } from "@/features/wallet/components/wallet-view";
import { walletSchema, walletTransactionSchema, withdrawalSchema } from "@/features/wallet/schemas";
import { ApiError, apiGet } from "@/lib/api/server";
import { strings } from "@/lib/strings";

export const metadata: Metadata = { title: strings.wallet, robots: { index: false } };

const LOGIN = "/login?next=/profile/wallet";
const PAGE_SIZE = 20;

export default async function WalletPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const token = await getAccessToken();
  if (!token) redirect(LOGIN);
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const get = <T extends z.ZodType>(path: string, schema: T, query?: Record<string, number>) =>
    apiGet(path, schema, { token, revalidate: false, query }).catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 401) redirect(LOGIN);
      throw error;
    });
  const [wallet, transactions, withdrawals] = await Promise.all([
    get("/wallet/", walletSchema), get("/wallet/transactions/", paginatedSchema(walletTransactionSchema), { page, page_size: PAGE_SIZE }), get("/wallet/withdrawals/", paginatedSchema(withdrawalSchema)),
  ]);
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <Breadcrumbs items={[{ name: strings.profile, href: "/profile" }, { name: strings.wallet, href: "/profile/wallet" }]} />
      <h1 className="text-xl font-black">{strings.wallet}</h1>
      <WalletView wallet={wallet} transactions={transactions.results} withdrawals={withdrawals.results} />
      <Pagination page={page} totalPages={Math.ceil(transactions.count / PAGE_SIZE)} basePath="/profile/wallet" params={{}} />
    </div>
  );
}
