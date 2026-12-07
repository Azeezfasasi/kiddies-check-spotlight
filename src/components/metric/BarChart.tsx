import { STATUS_STYLES, formatPct, type Status } from "@/lib/kpis";

export interface Bar {
  key: string;
  label: string;
  value: number | null;
  highlighted: boolean;
  status: Status;
}

const GRID = [25, 50, 75, 100];

/**
 * Percent bars for each day (or term week) of the period, coloured by status.
 * The highlighted bar (the day on screen) is full strength; the rest are softer.
 * Bars are buttons for drilling in.
 */
export function BarChart({ bars, axisLabel, onSelect }: { bars: Bar[]; axisLabel: string; onSelect?(key: string): void }) {
  const height = 150;
  const anyHighlight = bars.some((b) => b.highlighted);
  return (
    <figure className="w-full">
      <div className="flex">
        <div className="relative mr-2 w-9 shrink-0 text-right text-[11px] text-muted" style={{ height }}>
          {GRID.map((g) => (
            <span key={g} className="tabular absolute right-0 -translate-y-1/2" style={{ top: height - (g / 100) * height }}>
              {g}%
            </span>
          ))}
        </div>
        <div className="relative flex-1" style={{ height }}>
          {GRID.map((g) => (
            <div key={g} className="absolute inset-x-0 border-t border-dashed border-line" style={{ top: height - (g / 100) * height }} />
          ))}
          <div className="absolute inset-x-0 bottom-0 border-t border-line" />
          <div className="absolute inset-0 flex items-end justify-around gap-2 px-1">
            {bars.map((bar) => {
              const pct = bar.value === null ? 0 : Math.max(2, Math.min(100, bar.value));
              const faded = anyHighlight && !bar.highlighted;
              return (
                <button
                  key={bar.key}
                  type="button"
                  disabled={!onSelect}
                  onClick={() => onSelect?.(bar.key)}
                  title={`${bar.label}: ${formatPct(bar.value)}`}
                  aria-label={`${bar.label}: ${formatPct(bar.value)}`}
                  className="group relative flex h-full max-w-12 flex-1 items-end focus-visible:outline-2 focus-visible:outline-brand"
                >
                  {bar.value !== null && (
                    <span
                      className={`tabular absolute inset-x-0 text-center text-[10px] font-semibold ${bar.highlighted ? "text-ink" : "text-muted opacity-0 group-hover:opacity-100"}`}
                      style={{ bottom: `calc(${pct}% + 4px)` }}
                    >
                      {formatPct(bar.value)}
                    </span>
                  )}
                  <span
                    className={`block w-full rounded-t-md transition-[height,opacity] duration-500 group-hover:opacity-100 ${
                      bar.value === null ? "bg-transparent" : STATUS_STYLES[bar.status].bar
                    } ${faded ? "opacity-35" : ""}`}
                    style={{ height: `${pct}%` }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <figcaption className="mt-2 flex text-[11px] text-muted">
        <span className="mr-2 w-9 shrink-0 text-right">{axisLabel}</span>
        <span className="flex flex-1 justify-around gap-2 px-1">
          {bars.map((b) => (
            <span key={b.key} className={`max-w-12 flex-1 text-center ${b.highlighted ? "font-semibold text-ink" : ""}`}>
              {b.label}
            </span>
          ))}
        </span>
      </figcaption>
    </figure>
  );
}
