"use client";

import Link from "next/link";
import { useState } from "react";
import type { HighlightAward, HighlightPick, Highlights as HighlightsData } from "@/lib/api/types";
import { ChevronRight, InfoIcon, MedalIcon, PersonIcon, PupilsIcon, SchoolIcon, StarIcon, TrophyIcon } from "@/components/ui/icons";
import { Skeleton } from "@/components/ui/states";

type Kind = "school" | "teacher" | "student";

const KIND: Record<Kind, { title: string; Icon: typeof SchoolIcon; accent: string; ring: string; chip: string }> = {
  school: { title: "School of the week", Icon: SchoolIcon, accent: "from-[#1e3a8a] to-[#2f5fb8]", ring: "#1e3a8a", chip: "bg-brand-soft text-brand" },
  teacher: { title: "Teacher of the week", Icon: PersonIcon, accent: "from-[#b7791f] to-[#f5b83d]", ring: "#e0a326", chip: "bg-warn-soft text-warn-ink" },
  student: { title: "Student of the week", Icon: PupilsIcon, accent: "from-[#15803d] to-[#34a853]", ring: "#16a34a", chip: "bg-good-soft text-good-ink" },
};

function ScoreRing({ score, color }: { score: number; color: string }) {
  const size = 64, stroke = 6, r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const filled = Math.max(0, Math.min(100, score)) / 100;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`Score ${Math.round(score)} out of 100`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} stroke="#e4e8ef" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} stroke={color} strokeLinecap="round" strokeDasharray={`${c * filled} ${c}`} />
      </svg>
      <span className="tabular absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="text-lg font-semibold text-ink">{Math.round(score)}</span>
        <span className="text-[9px] tracking-wide text-muted uppercase">score</span>
      </span>
    </div>
  );
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
}

function AwardCard({ kind, award, hrefFor }: { kind: Kind; award: HighlightAward; hrefFor(p: HighlightPick): string | null }) {
  const [showRule, setShowRule] = useState(false);
  const meta = KIND[kind];
  const winner = award.winner;
  const href = winner ? hrefFor(winner) : null;
  return (
    <article className="card relative flex w-[86%] shrink-0 snap-start flex-col overflow-hidden md:w-auto">
      <header className={`flex items-center justify-between gap-2 bg-gradient-to-r px-4 py-2.5 text-white ${meta.accent}`}>
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <TrophyIcon size={16} /> {meta.title}
        </h3>
        <button
          type="button"
          onClick={() => setShowRule((v) => !v)}
          aria-expanded={showRule}
          className="flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-medium hover:bg-white/25"
        >
          <InfoIcon size={12} /> How it&apos;s chosen
        </button>
      </header>

      {showRule && <p className="border-b border-line bg-canvas px-4 py-2.5 text-xs leading-relaxed text-muted">{award.rule}</p>}

      {winner ? (
        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="flex items-center gap-3">
            <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand">
              {kind === "school" ? <SchoolIcon size={22} /> : initials(winner.name)}
              <span className="absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-white ring-2 ring-white">
                <StarIcon size={11} fill="currentColor" />
              </span>
            </span>
            <div className="min-w-0 flex-1">
              {href ? (
                <Link href={href} className="block truncate text-base font-semibold text-ink hover:text-brand hover:underline">
                  {winner.name}
                </Link>
              ) : (
                <p className="truncate text-base font-semibold text-ink">{winner.name}</p>
              )}
              {winner.subtitle && <p className="truncate text-xs text-muted">{winner.subtitle}</p>}
            </div>
            <ScoreRing score={winner.score} color={meta.ring} />
          </div>

          <ul className="flex flex-wrap gap-1.5">
            {winner.reasons.map((r) => (
              <li key={r.label} className={`rounded-full px-2.5 py-1 text-[11px] ${meta.chip}`}>
                <span className="font-semibold">{r.value}</span> {r.label.toLowerCase()}
              </li>
            ))}
          </ul>

          {award.runnersUp.length > 0 && (
            <div className="mt-auto border-t border-line pt-3">
              <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-muted uppercase">Runners-up</p>
              <ol className="flex flex-col gap-1">
                {award.runnersUp.map((p, i) => {
                  const link = hrefFor(p);
                  const body = (
                    <>
                      <MedalIcon size={14} className={i === 0 ? "text-[#94a3b8]" : "text-[#b7791f]"} />
                      <span className="min-w-0 flex-1 truncate">
                        {p.name}
                        {p.subtitle && <span className="text-muted"> · {p.subtitle}</span>}
                      </span>
                      <span className="tabular font-semibold text-ink">{Math.round(p.score)}</span>
                      {link && <ChevronRight size={14} className="text-muted" />}
                    </>
                  );
                  return (
                    <li key={p.id}>
                      {link ? (
                        <Link href={link} className="flex items-center gap-2 rounded-md px-1.5 py-1 text-xs hover:bg-canvas">
                          {body}
                        </Link>
                      ) : (
                        <span className="flex items-center gap-2 px-1.5 py-1 text-xs">{body}</span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-8 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-canvas text-muted">
            <meta.Icon size={22} />
          </span>
          <p className="text-sm font-medium text-ink">Not enough data yet</p>
          <p className="max-w-xs text-xs text-muted">{award.empty}</p>
        </div>
      )}
    </article>
  );
}

/** The week's best school (all-schools view only), teacher and student. */
export function Highlights({ data, loading, hrefFor }: { data: HighlightsData | undefined; loading: boolean; hrefFor(p: HighlightPick): string | null }) {
  const awards: [Kind, HighlightAward][] = data
    ? ([
        ...(data.school ? [["school", data.school] as [Kind, HighlightAward]] : []),
        ["teacher", data.teacher],
        ["student", data.student],
      ] as [Kind, HighlightAward][])
    : [];
  return (
    <section aria-labelledby="stars-title">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="stars-title" className="flex items-center gap-2 text-xs font-semibold tracking-[0.12em] text-muted uppercase">
          <StarIcon size={14} /> Stars of the week
        </h2>
        {data && <p className="text-xs text-muted">{data.week.label}</p>}
      </div>
      {!data ? (
        <div className="grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className={`h-48 rounded-2xl ${loading ? "" : "opacity-50"}`} />
          ))}
        </div>
      ) : (
        // Phones: a row of cards to swipe through; wider screens: side by side
        <div className={`-mx-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-3 pb-1 [scrollbar-width:none] md:mx-0 md:grid md:gap-4 md:overflow-visible md:px-0 md:pb-0 ${awards.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
          {awards.map(([kind, award]) => (
            <AwardCard key={kind} kind={kind} award={award} hrefFor={hrefFor} />
          ))}
        </div>
      )}
    </section>
  );
}
