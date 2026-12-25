"use client";

import { BarList } from "@/features/admin/components/charts/bar-list";
import { AppGrid } from "@/features/admin/components/dashboard/app-grid";
import { CommunityCards } from "@/features/admin/components/dashboard/community-cards";
import { QuickActions } from "@/features/admin/components/dashboard/quick-actions";
import { RecentOrders } from "@/features/admin/components/dashboard/recent-orders";
import { SalesPanel } from "@/features/admin/components/dashboard/sales-panel";
import { DateRangeBar } from "@/features/admin/components/date-range-bar";
import { Card } from "@/features/admin/components/ui/card";
import { PageHeader } from "@/features/admin/components/ui/page-header";
import { num, str } from "@/features/admin/lib/row";
import { useDashboard } from "@/features/admin/lib/use-dashboard";
import { visibleWorkItems } from "@/features/admin/lib/work-items";
import { cn } from "@/lib/cn";
import { formatToman } from "@/lib/format";

/** Admin home laid out like a phone: icons with badges for waiting work, then the sales panel and details for those who may see them. */
export function DashboardView() {
  const { can, showsSales, range, setRange, loading, live, summary, delta, series, statuses, community, topProducts, recentOrders } = useDashboard();
  return (
    <div className="flex flex-col gap-5">
      <div className="-mb-5"><PageHeader title="داشبورد" actions={<QuickActions can={can} />} /></div>
      <AppGrid items={visibleWorkItems(can)} live={live} />
      {showsSales && (
        <div>
          <DateRangeBar value={range} onChange={setRange} showGranularity />
          <div className={cn("transition-opacity", loading && "opacity-60")}><SalesPanel summary={summary} delta={delta} series={series} /></div>
        </div>
      )}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        {recentOrders && <RecentOrders orders={recentOrders} />}
        {statuses.length > 0 && <Card title="وضعیت سفارش‌ها در این بازه"><BarList items={statuses.map((row) => ({ label: str(row, "label"), value: num(row, "count") }))} /></Card>}
        {topProducts.length > 0 && <Card title="پرسودترین محصولات"><BarList items={topProducts.map((row) => ({ label: str(row, "title"), value: num(row, "profit") }))} format={formatToman} /></Card>}
        <CommunityCards community={community} />
      </div>
    </div>
  );
}
