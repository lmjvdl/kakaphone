import { LineChart } from "@/features/admin/components/charts/line-chart";
import { Delta } from "@/features/admin/components/ui/stat-card";
import { num, str } from "@/features/admin/lib/row";
import type { Dashboard } from "@/features/admin/lib/use-dashboard";
import { formatNumber, formatToman } from "@/lib/format";

/** Sales of the chosen period: the revenue leads, its trend fills the panel, the other figures stand beside it. */
export function SalesPanel({ summary, delta, series }: Pick<Dashboard, "summary" | "delta" | "series">) {
  const figures = [
    { label: `سود ناخالص (حاشیه ${formatNumber(num(summary, "margin"))}٪)`, value: formatToman(num(summary, "profit")), change: delta("profit") },
    { label: "سفارش‌ها", value: formatNumber(num(summary, "orders")), change: delta("orders") },
    { label: "کالای فروخته‌شده", value: formatNumber(num(summary, "units")), change: delta("units") },
    { label: "میانگین سبد", value: formatToman(num(summary, "aov")), change: null },
    { label: "تخفیف داده‌شده", value: formatToman(num(summary, "discount")), change: null },
  ];
  return (
    <section aria-label="فروش" className="grid overflow-hidden rounded-3xl border border-border bg-surface-raised lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="p-4 sm:p-6">
        <h2 className="text-sm text-fg-muted">فروش کالا</h2>
        <p className="mt-1 mb-5 flex flex-wrap items-baseline gap-x-3 text-3xl font-black tracking-tight sm:text-4xl">
          {formatToman(num(summary, "revenue"))}
          <Delta value={delta("revenue")} />
        </p>
        {series.length > 0 ? (
          <LineChart
            points={series.map((row) => ({ label: str(row, "label"), values: [num(row, "revenue"), num(row, "profit")] }))}
            series={[{ name: "فروش", tone: "primary" }, { name: "سود", tone: "accent" }]}
            format={formatToman}
          />
        ) : <p className="py-10 text-center text-sm text-fg-muted">در این بازه فروشی ثبت نشده است.</p>}
      </div>
      <dl className="grid grid-cols-2 border-t border-border sm:grid-cols-3 lg:grid-cols-1 lg:border-s lg:border-t-0">
        {figures.map(({ label, value, change }) => (
          <div key={label} className="flex flex-col justify-center gap-1 px-4 py-3 sm:px-6">
            <dt className="text-xs text-fg-muted">{label}</dt>
            <dd className="flex flex-wrap items-baseline gap-x-2 text-lg font-black">{value}<Delta value={change} /></dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
