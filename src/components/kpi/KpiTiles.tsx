import { KPI_GROUPS, KPIS, STATUS_LABEL, STATUS_STYLES, formatPct, statusOf } from "@/lib/kpis";
import type { KpiKey, KpiValue, Period } from "@/lib/api/types";
import { ClockIcon, PupilsIcon, TeacherIcon, TrendDown, TrendUp, UserCheckIcon } from "@/components/ui/icons";
import { Skeleton } from "@/components/ui/states";

const ICONS: Record<KpiKey, typeof PupilsIcon> = {
  present: PupilsIcon,
  attendanceMarked: UserCheckIcon,
  staffPresent: TeacherIcon,
  staffOnTime: ClockIcon,
  assessments: TrendUp,
};

const NO_DATA: KpiValue = { value: null, previous: null, series: [], detail: [] };

/** A tiny line of the period's values, drawn in the tile's status colour. */
function Sparkline({ values, className }: { values: (number | null)[]; className: string }) {
  const points = values.map((v, i) => ({ v, i })).filter((p): p is { v: number; i: number } => p.v !== null);
  if (points.length < 2) return <div className="h-7" aria-hidden />;
  const w = 96, h = 28, step = w / Math.max(1, values.length - 1);
  const d = points.map((p, k) => `${k ? "L" : "M"}${(p.i * step).toFixed(1)},${(h - 2 - (Math.min(100, p.v) / 100) * (h - 4)).toFixed(1)}`).join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden>
      <path d={d} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Change({ value, previous, label }: { value: number | null; previous: number | null; label: string | undefined }) {
  if (value === null || previous === null || !label) return <span className="text-xs text-muted">No earlier figure</span>;
  const diff = Math.round(value - previous);
  if (diff === 0) return <span className="text-xs text-muted">No change {label}</span>;
  const Icon = diff > 0 ? TrendUp : TrendDown;
  return (
    <span className="text-xs leading-snug">
      <span className={`inline-flex items-center gap-0.5 font-medium whitespace-nowrap ${diff > 0 ? "text-good" : "text-bad"}`}>
        <Icon size={13} />
        {diff > 0 ? "+" : "−"}
        {Math.abs(diff)} pts
      </span>{" "}
      <span className="text-muted">{label}</span>
    </span>
  );
}

interface Props {
  kpis: Record<KpiKey, KpiValue> | undefined;
  period: Period | undefined;
  active: KpiKey;
  onSelect(kpi: KpiKey): void;
}

/** Every KPI at a glance, grouped into Pupils and Staff. Selecting a tile opens its detail below. */
export function KpiTiles({ kpis, period, active, onSelect }: Props) {
  return (
    <div className="grid gap-4 xl:grid-cols-[2fr_3fr]">
      {KPI_GROUPS.map((group) => {
        const items = KPIS.filter((k) => k.group === group);
        return (
          <section key={group} aria-label={`${group} KPIs`}>
            <h2 className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-[0.12em] text-muted uppercase">
              {group === "Pupils" ? <PupilsIcon size={14} /> : <TeacherIcon size={14} />} {group}
            </h2>
            <div className={`grid grid-cols-2 gap-3 ${items.length === 3 ? "sm:grid-cols-3" : ""}`}>
              {items.map((k) => {
                if (!kpis) return <Skeleton key={k.key} className="h-32 rounded-2xl" />;
                // Data saved by an older version may not have every KPI yet: show it as "no data"
                const v = kpis[k.key] ?? NO_DATA;
                const status = statusOf(k.key, v.value);
                const style = STATUS_STYLES[status];
                const on = k.key === active;
                const Icon = ICONS[k.key];
                return (
                  <button
                    key={k.key}
                    type="button"
                    onClick={() => onSelect(k.key)}
                    aria-pressed={on}
                    title={k.description}
                    className={`card group relative flex flex-col gap-2 overflow-hidden p-3 text-left sm:p-4 transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                      on ? "ring-2 ring-brand" : ""
                    }`}
                  >
                    <span className={`absolute inset-x-0 top-0 h-1 ${style.bar}`} aria-hidden />
                    <span className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-2 text-[13px] leading-tight font-medium text-ink/80 sm:text-sm">
                        <span className={`hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg sm:flex ${on ? "bg-brand text-white" : "bg-brand-soft text-brand"}`}>
                          <Icon size={15} />
                        </span>
                        <span className="truncate">{k.label}</span>
                      </span>
                      <span className={`hidden shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold sm:inline ${style.soft}`}>{STATUS_LABEL[status]}</span>
                      <span className={`h-2.5 w-2.5 shrink-0 rounded-full sm:hidden ${style.dot}`} title={STATUS_LABEL[status]} aria-label={STATUS_LABEL[status]} />
                    </span>
                    <span className="flex items-end justify-between gap-2">
                      <span className="tabular text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{formatPct(v.value)}</span>
                      <Sparkline values={v.series.map((s) => s.value)} className={`hidden sm:block ${style.text}`} />
                    </span>
                    <Change value={v.value} previous={v.previous} label={period?.comparison?.label} />
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
