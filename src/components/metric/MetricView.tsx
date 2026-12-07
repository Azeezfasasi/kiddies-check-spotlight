import { KPI_BY_KEY, STATUS_LABEL, STATUS_STYLES, statusOf } from "@/lib/kpis";
import type { KpiKey, KpiValue, Period } from "@/lib/api/types";
import { TrendDown, TrendUp } from "@/components/ui/icons";
import { Skeleton } from "@/components/ui/states";
import { RadialGauge } from "./RadialGauge";
import { BarChart } from "./BarChart";

interface Props {
  kpi: KpiKey;
  value: KpiValue | undefined;
  period: Period | undefined;
  /** Called with the date to open when a bar is clicked. */
  onDrill(date: string, period: "day" | "week"): void;
}

function Trend({ value, previous, label }: { value: number | null; previous: number | null; label: string }) {
  if (value === null || previous === null) return <p className="text-xs text-muted">No comparison data {label}</p>;
  const diff = Math.round(value - previous);
  const Icon = diff > 0 ? TrendUp : TrendDown;
  return (
    <p className={`flex items-center gap-1 text-xs font-medium ${diff > 0 ? "text-good" : diff < 0 ? "text-bad" : "text-muted"}`}>
      {diff === 0 ? <span aria-hidden>=</span> : <Icon size={14} />}
      <span>
        {diff > 0 ? "+" : diff < 0 ? "−" : ""}
        {Math.abs(diff)} pts <span className="font-normal text-muted">{label}</span>
      </span>
    </p>
  );
}

/** The selected KPI in detail: gauge, target, comparison, sub-figures and the period's chart. */
export function MetricView({ kpi, value, period, onDrill }: Props) {
  const def = KPI_BY_KEY[kpi];
  if (!value || !period) {
    return (
      <div className="flex flex-col items-center gap-6 p-6 md:flex-row md:justify-around">
        <Skeleton className="h-32 w-72" />
        <Skeleton className="h-40 w-full max-w-lg" />
      </div>
    );
  }

  const status = statusOf(kpi, value.value);
  const bars = value.series.map((b, i) => ({
    key: b.key,
    label: b.label,
    value: b.value,
    status: statusOf(kpi, b.value),
    highlighted: period.type === "day" ? period.series[i]?.days.includes(period.date) ?? false : false,
  }));

  const drill = (key: string) => {
    const bucket = period.series.find((b) => b.key === key);
    const day = bucket?.days[0];
    if (day) onDrill(day, period.type === "term" ? "week" : "day");
  };

  return (
    <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-5">
          <RadialGauge value={value.value} status={status} />
          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-ink">{def.label}</h2>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${STATUS_STYLES[status].soft}`}>{STATUS_LABEL[status]}</span>
            </div>
            <p className="text-xs text-muted">Target {def.targets.meeting}% · Excellent {def.targets.exceeds}%+</p>
            {period.comparison ? (
              <Trend value={value.value} previous={value.previous} label={period.comparison.label} />
            ) : (
              <p className="text-xs text-muted">No earlier period to compare</p>
            )}
          </div>
        </div>
        <p className="text-sm leading-relaxed text-muted">{def.description}</p>
        {value.detail.length > 0 && (
          <ul className="grid grid-cols-2 gap-2">
            {value.detail.map((d) => (
              <li key={d.label} className="rounded-xl border border-line bg-canvas/60 px-3 py-2">
                <span className="tabular block text-base font-semibold text-ink">{d.value}</span>
                <span className="block text-xs text-muted">{d.label}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {bars.length > 0 && <BarChart bars={bars} axisLabel={period.type === "term" ? "Week" : "Day"} onSelect={drill} />}
    </div>
  );
}
