import type { KpiKey } from "./api/types";

/**
 * KPI catalogue and targets. Targets are product decisions, not API data, so
 * they live here; change a number and every tile, gauge, bar and band follows.
 */

export type Status = "good" | "warn" | "bad" | "none";

export interface KpiDefinition {
  key: KpiKey;
  group: "Pupils" | "Staff";
  label: string;
  /** Short label for tight spaces (table headers). */
  short: string;
  /** Column headings in the schools / team tables when this KPI is active. */
  columns: { key: KpiKey; label: string }[];
  /** Green at or above `meeting`, amber at or above `approaching`, red below. */
  targets: { exceeds: number; meeting: number; approaching: number };
  description: string;
}

export const KPIS: KpiDefinition[] = [
  {
    key: "present",
    group: "Pupils",
    label: "Pupils Present",
    short: "Present",
    columns: [
      { key: "present", label: "Present" },
      { key: "attendanceMarked", label: "Marked" },
    ],
    targets: { exceeds: 95, meeting: 85, approaching: 70 },
    description: "Pupils marked present or late, out of attendance records taken.",
  },
  {
    key: "attendanceMarked",
    group: "Pupils",
    label: "Register Marked",
    short: "Marked",
    columns: [
      { key: "attendanceMarked", label: "Marked" },
      { key: "present", label: "Present" },
    ],
    targets: { exceeds: 98, meeting: 90, approaching: 70 },
    description: "Attendance records taken, out of active pupils for each working day.",
  },
  {
    key: "staffPresent",
    group: "Staff",
    label: "Staff Present",
    short: "Signed in",
    columns: [
      { key: "staffPresent", label: "Signed in" },
      { key: "staffOnTime", label: "On time" },
    ],
    targets: { exceeds: 98, meeting: 95, approaching: 85 },
    description:
      "Staff who signed in (on time or late), out of staff expected each working day. Days recorded as sick, leave or official duty don't count against the school. A school counts from its first staff sign-in.",
  },
  {
    key: "staffOnTime",
    group: "Staff",
    label: "Staff On Time",
    short: "On time",
    columns: [
      { key: "staffOnTime", label: "On time" },
      { key: "staffPresent", label: "Signed in" },
    ],
    targets: { exceeds: 95, meeting: 85, approaching: 70 },
    description: "Staff sign-ins before the school's start time plus its grace period, out of all sign-ins.",
  },
  {
    key: "assessments",
    group: "Staff",
    label: "Assessment Records",
    short: "Assessing",
    columns: [{ key: "assessments", label: "Assessing" }],
    targets: { exceeds: 90, meeting: 75, approaching: 50 },
    description:
      "Staff who recorded at least one assessment in the period, out of teaching staff (anyone who recorded counts as teaching staff). For an arm, pupils with at least one assessment.",
  },
];

export const KPI_BY_KEY = Object.fromEntries(KPIS.map((k) => [k.key, k])) as Record<KpiKey, KpiDefinition>;
export const KPI_GROUPS = ["Pupils", "Staff"] as const;
export const DEFAULT_KPI: KpiKey = "present";
export const isKpiKey = (v: unknown): v is KpiKey => typeof v === "string" && v in KPI_BY_KEY;

export function statusOf(key: KpiKey, value: number | null | undefined): Status {
  if (value === null || value === undefined) return "none";
  const t = KPI_BY_KEY[key].targets;
  if (value >= t.meeting) return "good";
  if (value >= t.approaching) return "warn";
  return "bad";
}

export const STATUS_LABEL: Record<Status, string> = { good: "On target", warn: "Close", bad: "Below target", none: "No data" };

export const BANDS = [
  { key: "exceeds", label: "Exceeds Expectations", status: "good" as Status },
  { key: "meeting", label: "Meeting Expectations", status: "good" as Status },
  { key: "approaching", label: "Approaching Expectations", status: "warn" as Status },
  { key: "below", label: "Below Expectations", status: "bad" as Status },
  { key: "none", label: "No Data Available", status: "none" as Status },
] as const;
export type BandKey = (typeof BANDS)[number]["key"];

export function bandOf(key: KpiKey, value: number | null | undefined): BandKey {
  if (value === null || value === undefined) return "none";
  const t = KPI_BY_KEY[key].targets;
  if (value >= t.exceeds) return "exceeds";
  if (value >= t.meeting) return "meeting";
  if (value >= t.approaching) return "approaching";
  return "below";
}

/** Tailwind classes per status: solid fill, soft badge, outline, text, chart fill. */
export const STATUS_STYLES: Record<Status, { solid: string; soft: string; outline: string; text: string; bar: string; dot: string }> = {
  good: { solid: "bg-good text-white", soft: "bg-good-soft text-good-ink", outline: "border-good/40 text-good-ink", text: "text-good", bar: "bg-good", dot: "bg-good" },
  warn: { solid: "bg-warn text-white", soft: "bg-warn-soft text-warn-ink", outline: "border-warn/40 text-warn-ink", text: "text-warn", bar: "bg-warn", dot: "bg-warn" },
  bad: { solid: "bg-bad text-white", soft: "bg-bad-soft text-bad-ink", outline: "border-bad/40 text-bad-ink", text: "text-bad", bar: "bg-bad", dot: "bg-bad" },
  none: { solid: "bg-none-fill text-muted", soft: "bg-canvas text-muted", outline: "border-line text-muted", text: "text-muted", bar: "bg-none-fill", dot: "bg-none-fill" },
};

export const formatPct = (v: number | null | undefined) => (v === null || v === undefined ? "–" : `${Math.round(v)}%`);
