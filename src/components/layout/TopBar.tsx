"use client";

import Image from "next/image";
import Link from "next/link";
import type { Breadcrumb, Period, PeriodType, SearchResult } from "@/lib/api/types";
import { useMe } from "@/lib/api/hooks";
import { SearchBox } from "./SearchBox";
import { CalendarIcon, ChevronLeft, ChevronRight, InfoIcon, LogoutIcon } from "@/components/ui/icons";

interface Props {
  breadcrumbs: Breadcrumb[] | undefined;
  crumbHref(crumb: Breadcrumb): string;
  searchHref(result: SearchResult): string;
  onOpenInfo(): void;
  onLogout(): void;
}

/** App bar: brand, where you are, search and your account. */
export function TopBar(props: Props) {
  const { breadcrumbs } = props;
  const { data: me } = useMe();
  const initials = me ? `${me.user.firstName?.[0] ?? ""}${me.user.lastName?.[0] ?? ""}`.toUpperCase() : "";
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] items-center gap-3 px-3 py-2.5 sm:px-6">
        <Link href="/" aria-label="Kiddies Check Spotlight home" className="flex shrink-0 items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-brand">
          <Image src="/kiddieschecklogo.png" alt="Kiddies Check" width={614} height={245} priority className="h-8 w-auto sm:h-9" />
          <span className="hidden h-7 w-px bg-line sm:block" aria-hidden />
          <span className="hidden text-sm font-semibold tracking-wide text-brand sm:block">Spotlight</span>
        </Link>

        <span className="hidden text-line md:block" aria-hidden>/</span>
        <nav aria-label="Breadcrumb" className="hidden min-w-0 flex-1 md:block">
          <ol className="flex min-w-0 items-center gap-1 text-sm">
            {breadcrumbs?.map((crumb, i) => {
              const last = i === breadcrumbs.length - 1;
              return (
                <li key={`${crumb.level}-${crumb.id}`} className="flex min-w-0 items-center gap-1">
                  {i > 0 && <ChevronRight size={14} className="shrink-0 text-muted" />}
                  {last ? (
                    <span aria-current="page" className="truncate font-medium text-ink">{crumb.name}</span>
                  ) : (
                    <Link href={props.crumbHref(crumb)} className="truncate text-muted hover:text-brand">
                      {crumb.name}
                    </Link>
                  )}
                </li>
              );
            }) ?? <li className="h-4 w-40 animate-pulse rounded bg-line" />}
          </ol>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden sm:block">
            <SearchBox hrefFor={props.searchHref} />
          </div>
          <button onClick={props.onOpenInfo} aria-label="Open info" className="rounded-lg p-2 text-muted hover:bg-canvas hover:text-ink xl:hidden">
            <InfoIcon size={20} />
          </button>
          {me && (
            <span className="hidden items-center gap-2 border-l border-line pl-3 lg:flex" title={me.user.email}>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white">{initials}</span>
              <span className="leading-tight">
                <span className="block max-w-36 truncate text-sm font-medium text-ink">{me.user.firstName} {me.user.lastName}</span>
                <span className="block text-[11px] text-muted">{me.user.roleLabel}</span>
              </span>
            </span>
          )}
          <button onClick={props.onLogout} aria-label="Sign out" title="Sign out" className="rounded-lg p-2 text-muted hover:bg-canvas hover:text-ink">
            <LogoutIcon size={19} />
          </button>
        </div>
      </div>
      {/* Phones: search gets its own row */}
      <div className="px-3 pb-2.5 sm:hidden">
        <SearchBox hrefFor={props.searchHref} />
      </div>
    </header>
  );
}

const TYPES: { key: PeriodType; label: string }[] = [
  { key: "day", label: "Day" },
  { key: "week", label: "Week" },
  { key: "term", label: "Term" },
];

/** The title of the view, with Day / Week / Term and previous / next. */
export function PageHeader({
  title,
  subtitle,
  period,
  periodType,
  onPeriodType,
  onDate,
  refreshing,
}: {
  title: string | undefined;
  subtitle: string | undefined;
  period: Period | undefined;
  periodType: PeriodType;
  onPeriodType(type: PeriodType): void;
  onDate(date: string): void;
  refreshing: boolean;
}) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        {title ? (
          <h1 className="truncate text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{title}</h1>
        ) : (
          <div className="h-8 w-64 animate-pulse rounded-lg bg-line" />
        )}
        <p className="mt-1 flex items-center gap-2 text-sm text-muted">
          {subtitle}
          {refreshing && <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-brand" title="Updating" />}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Period" className="flex rounded-xl border border-line bg-surface p-1 shadow-[var(--shadow-card)]">
          {TYPES.map((t) => (
            <button
              key={t.key}
              onClick={() => onPeriodType(t.key)}
              aria-pressed={periodType === t.key}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium transition ${periodType === t.key ? "bg-brand text-white shadow-sm" : "text-muted hover:text-ink"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex items-center rounded-xl border border-line bg-surface shadow-[var(--shadow-card)]">
          <button
            onClick={() => period?.prevDate && onDate(period.prevDate)}
            disabled={!period?.prevDate}
            aria-label="Previous period"
            className="rounded-l-xl p-2 text-muted hover:bg-canvas hover:text-ink disabled:opacity-30"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="flex min-w-48 items-center justify-center gap-2 border-x border-line px-3 py-1.5 text-sm font-medium text-ink" aria-live="polite">
            <CalendarIcon size={15} className="text-muted" />
            {period?.label ?? "…"}
          </span>
          <button
            onClick={() => period?.nextDate && onDate(period.nextDate)}
            disabled={!period?.nextDate}
            aria-label="Next period"
            className="rounded-r-xl p-2 text-muted hover:bg-canvas hover:text-ink disabled:opacity-30"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
