"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { prefetchView, useHighlights, useView } from "@/lib/api/hooks";
import { ApiError } from "@/lib/api/client";
import type { Breadcrumb, HighlightPick, KpiKey, Level, PeriodType, ViewRow } from "@/lib/api/types";
import { hrefFor, query, readState, type DashState, type Tab } from "@/lib/nav";
import type { BandKey } from "@/lib/kpis";
import { PageHeader, TopBar } from "./layout/TopBar";
import { Drawer } from "./layout/Drawer";
import { KpiTiles } from "./kpi/KpiTiles";
import { Highlights } from "./highlights/Highlights";
import { MetricView } from "./metric/MetricView";
import { PerformanceBands } from "./table/PerformanceBands";
import { DataTable } from "./table/DataTable";
import { InfoPanel } from "./info/InfoPanel";
import { ErrorState, Skeleton } from "./ui/states";
import { OfflineIcon } from "./ui/icons";

const ROW_TITLES = { school: "Schools", arm: "Arms", pupil: "Pupils" } as const;

/** Today as YYYY-MM-DD in the viewer's timezone, the same format as period dates. */
const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export function Dashboard({ level, id }: { level: Level; id: string | null }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { logout } = useAuth();
  const state = readState(params);

  const { data: view, error, isValidating, mutate } = useView({ level, id, period: state.period, date: state.date });
  // keepPreviousData can briefly show the previous level; only trust data for this level
  const current = view && view.level === level && (level === "network" || view.entity.id === id) ? view : undefined;
  // Stars of the week follow the week of the date on screen
  const highlights = useHighlights({ level, id, date: state.date });

  const [infoDrawer, setInfoDrawer] = useState(false);
  const [band, setBand] = useState<BandKey | null>(null);

  // Following a link inside a drawer should reveal the new view, not leave the drawer over it
  useEffect(() => {
    setInfoDrawer(false);
    setBand(null);
  }, [pathname]);

  const update = useCallback(
    (overrides: Partial<DashState>, mode: "push" | "replace" = "push") => {
      const href = `${pathname}?${query(state, overrides)}`;
      if (mode === "push") router.push(href, { scroll: false });
      else router.replace(href, { scroll: false });
    },
    [pathname, router, state]
  );

  const selectKpi = (kpi: KpiKey) => {
    setBand(null);
    update({ kpi }, "replace");
  };
  // Switching Day/Week/Term opens today when the period on screen includes today.
  // When the user has stepped back to an earlier period, it opens that period's
  // last working day instead (a week or term is keyed by its first day, which
  // would otherwise jump Day view back to a Monday or the start of term).
  const selectPeriod = (period: PeriodType) => {
    const shown = current?.period;
    const today = todayKey();
    const date = !shown || (shown.start <= today && today <= shown.end) ? null : shown.days.at(-1) ?? shown.end;
    update({ period, date });
  };
  const selectDate = (date: string) => update({ date });
  const drillToDate = (date: string, period: "day" | "week") => update({ date, period });
  const selectTab = (tab: Tab) => {
    setBand(null);
    update({ tab }, "replace");
  };

  const rowHref = (row: ViewRow) => (row.href ? hrefFor(row.href.level, row.href.id, state) : null);
  const pickHref = (p: HighlightPick) => (p.href ? hrefFor(p.href.level, p.href.id, state) : null);
  const crumbHref = (c: Breadcrumb) => hrefFor(c.level, c.id, state);
  const prefetch = (row: ViewRow) =>
    row.href && prefetchView({ level: row.href.level, id: row.href.id, period: state.period, date: state.date });

  const rowsTitle = current ? ROW_TITLES[current.rows.kind] : "Schools";
  const tableRows = current ? (state.tab === "team" ? current.team : current.rows.items) : [];
  const offline = error instanceof ApiError && error.isOffline;

  if (error && !view) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="card w-full max-w-lg">
          <ErrorState error={error} onRetry={() => mutate()} />
        </div>
      </div>
    );
  }

  const title = current ? (level === "network" ? current.breadcrumbs.at(-1)?.name ?? "All schools" : current.entity.name) : undefined;
  const subtitle = current
    ? level === "network"
      ? `${current.counts.schools ?? 0} schools · ${(current.counts.pupils ?? 0).toLocaleString("en-US")} pupils · ${current.counts.teachers ?? 0} teachers`
      : level === "school"
        ? [current.entity.headTeacher?.name ? `Head teacher ${current.entity.headTeacher.name}` : null, `${(current.counts.pupils ?? 0).toLocaleString("en-US")} pupils`, `${current.counts.arms ?? 0} arms`]
            .filter(Boolean)
            .join(" · ")
        : [current.entity.role, current.entity.headTeacher?.name ? `Class teacher ${current.entity.headTeacher.name}` : null, `${current.counts.pupils ?? 0} pupils`].filter(Boolean).join(" · ")
    : undefined;

  const infoPanel = <InfoPanel view={current} hrefFor={rowHref} />;

  return (
    <div className="flex min-h-screen flex-col pb-10">
      <TopBar
        breadcrumbs={current?.breadcrumbs}
        crumbHref={crumbHref}
        searchHref={(r) => hrefFor(r.href.level, r.href.id, state)}
        onOpenInfo={() => setInfoDrawer(true)}
        onLogout={logout}
      />

      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-3 pt-6 sm:px-6">
        <PageHeader
          title={title}
          subtitle={subtitle}
          period={current?.period}
          periodType={state.period}
          onPeriodType={selectPeriod}
          onDate={selectDate}
          refreshing={isValidating && !!current}
        />

        {error && view && (
          <p role="status" className="flex items-center gap-2 rounded-xl border border-warn/30 bg-warn-soft px-4 py-2.5 text-sm text-warn-ink">
            {offline && <OfflineIcon size={16} />}
            {offline ? "You're offline. Showing the last data loaded for this view." : `Couldn't refresh: ${error.message}`}
          </p>
        )}

        <Highlights data={highlights.data} loading={highlights.isLoading} hrefFor={pickHref} />

        <KpiTiles kpis={current?.kpis} period={current?.period} active={state.kpi} onSelect={selectKpi} />

        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <main className="card min-w-0 overflow-hidden">
            <MetricView kpi={state.kpi} value={current?.kpis[state.kpi]} period={current?.period} onDrill={drillToDate} />

            <div role="tablist" className="flex gap-1 border-y border-line bg-canvas/60 px-3 pt-2 sm:px-5">
              {(["rows", "team"] as Tab[]).map((tab) => (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={state.tab === tab}
                  onClick={() => selectTab(tab)}
                  className={`-mb-px rounded-t-lg border px-4 py-2 text-sm font-medium transition ${
                    state.tab === tab ? "border-line border-b-surface bg-surface text-brand" : "border-transparent text-muted hover:text-ink"
                  }`}
                >
                  {tab === "rows" ? rowsTitle : "Team"}
                </button>
              ))}
            </div>

            {current ? (
              <div className="flex flex-col gap-4 p-3 sm:p-5 2xl:flex-row 2xl:items-start">
                <div className="2xl:w-64 2xl:shrink-0">
                  <PerformanceBands kpi={state.kpi} rows={tableRows} selected={band} onSelect={setBand} />
                </div>
                <DataTable
                  key={`${level}-${id}-${state.tab}`}
                  title={state.tab === "team" ? "Team" : rowsTitle}
                  kind={state.tab === "team" ? "person" : current.rows.kind}
                  kpi={state.kpi}
                  rows={tableRows}
                  band={band}
                  hrefFor={rowHref}
                  onPrefetch={prefetch}
                />
              </div>
            ) : (
              <div className="flex flex-col gap-3 p-5">
                {Array.from({ length: 5 }, (_, i) => (
                  <Skeleton key={i} className="h-14" />
                ))}
              </div>
            )}
          </main>

          <div className="card scroll-thin hidden self-start xl:sticky xl:top-20 xl:block xl:max-h-[calc(100vh-6rem)] xl:overflow-y-auto">{infoPanel}</div>
        </div>
      </div>

      <Drawer open={infoDrawer} side="right" label="Info" onClose={() => setInfoDrawer(false)}>
        {infoPanel}
      </Drawer>
    </div>
  );
}
