import { BANDS, bandOf, STATUS_STYLES, type BandKey } from "@/lib/kpis";
import type { KpiKey, ViewRow } from "@/lib/api/types";

interface Props {
  kpi: KpiKey;
  rows: ViewRow[];
  selected: BandKey | null;
  onSelect(band: BandKey | null): void;
}

/** How many rows fall in each band for the active KPI. Clicking a band filters the table. */
export function PerformanceBands({ kpi, rows, selected, onSelect }: Props) {
  const counts = Object.fromEntries(BANDS.map((b) => [b.key, 0])) as Record<BandKey, number>;
  rows.forEach((r) => counts[bandOf(kpi, r.kpis[kpi])]++);
  const max = Math.max(1, ...Object.values(counts));

  return (
    <section aria-label="Performance" className="rounded-xl border border-line bg-canvas/50 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-xs font-semibold tracking-[0.12em] text-muted uppercase">Performance</h3>
        {selected && (
          <button onClick={() => onSelect(null)} className="text-xs text-brand hover:underline">
            Clear filter
          </button>
        )}
      </div>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 2xl:grid-cols-1 2xl:gap-3">
        {BANDS.filter((b) => counts[b.key] > 0 || b.key !== "exceeds").map((band) => {
          const count = counts[band.key];
          const isSelected = selected === band.key;
          return (
            <li key={band.key}>
              <button
                type="button"
                disabled={count === 0}
                onClick={() => onSelect(isSelected ? null : band.key)}
                aria-pressed={isSelected}
                className={`w-full rounded-lg px-2 py-1.5 text-left transition hover:bg-surface disabled:cursor-default disabled:hover:bg-transparent ${isSelected ? "bg-surface ring-1 ring-brand" : ""}`}
              >
                <span className="block text-xs leading-tight text-ink/80 2xl:text-sm">{band.label}</span>
                <span className="mt-1 flex items-center gap-2">
                  <span
                    className={`h-2.5 rounded-full ${STATUS_STYLES[band.status].bar}`}
                    style={{ width: `${count === 0 ? 3 : Math.max(10, (count / max) * 100)}%`, maxWidth: "calc(100% - 3rem)" }}
                  />
                  <span className="tabular text-sm font-semibold text-ink">{count}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
