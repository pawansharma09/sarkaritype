import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Flame, History, Trash2, TrendingUp, XCircle } from 'lucide-react';
import { EXAM_PRESETS } from '../data/passages';
import { SavedSessionSummary } from '../types/typing';
import { VisualKeyboard } from './VisualKeyboard';

interface ProgressViewProps {
  history: SavedSessionSummary[];
  weakKeyTotals: Record<string, number>;
  onResetHistory: () => void;
  onPracticeWeakKeys: (weakKeys: Record<string, number>) => void;
  onStartTyping: () => void;
}

function formatDateShort(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function formatDateFull(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  history,
  weakKeyTotals,
  onResetHistory,
  onPracticeWeakKeys,
  onStartTyping,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const stats = useMemo(() => {
    if (history.length === 0) {
      return {
        totalSessions: 0,
        bestNetWpm: 0,
        avgAccuracy: 0,
        totalKD: 0,
      };
    }

    let bestNetWpm = 0;
    let sumAcc = 0;
    let totalKD = 0;

    for (const s of history) {
      if (s.netWpm > bestNetWpm) bestNetWpm = s.netWpm;
      sumAcc += s.accuracyPercent;
      totalKD += s.keyDepressions;
    }

    return {
      totalSessions: history.length,
      bestNetWpm,
      avgAccuracy: sumAcc / history.length,
      totalKD,
    };
  }, [history]);

  // Last 25 sessions for clean readable SVG trend chart
  const chartData = useMemo(() => history.slice(-25), [history]);

  const svgLayout = useMemo(() => {
    const width = 760;
    const height = 240;
    const padLeft = 44;
    const padRight = 44;
    const padTop = 20;
    const padBottom = 34;

    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const maxWpmVal = Math.max(50, ...chartData.map((d) => Math.ceil(d.netWpm / 10) * 10 + 10));

    const points = chartData.map((d, idx) => {
      const x =
        chartData.length === 1
          ? padLeft + plotW / 2
          : padLeft + (idx / (chartData.length - 1)) * plotW;
      const yWpm = padTop + plotH - (d.netWpm / maxWpmVal) * plotH;
      const yAcc = padTop + plotH - (Math.max(0, Math.min(100, d.accuracyPercent)) / 100) * plotH;
      return { x, yWpm, yAcc, data: d };
    });

    const wpmPath = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.yWpm.toFixed(1)}`)
      .join(' ');
    const accPath = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.yAcc.toFixed(1)}`)
      .join(' ');

    const wpmArea =
      points.length > 1
        ? `${wpmPath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
        : '';

    return { width, height, padLeft, padRight, padTop, padBottom, plotW, plotH, maxWpmVal, points, wpmPath, accPath, wpmArea };
  }, [chartData]);

  const activeHoverPoint =
    hoverIdx !== null && svgLayout.points[hoverIdx] ? svgLayout.points[hoverIdx] : null;

  return (
    <div className="space-y-6 pb-8">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Performance &amp; Accuracy Analytics
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Saved locally on this browser across Practice and Gov Exam tests
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {history.length > 0 && !confirmReset && (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 dark:border-rose-900/60 dark:bg-slate-900 dark:text-rose-400 dark:hover:bg-rose-950/40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Reset History</span>
            </button>
          )}

          {confirmReset && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3 py-1.5 dark:border-rose-800 dark:bg-rose-950/60">
              <span className="text-xs font-semibold text-rose-800 dark:text-rose-200">
                Clear all saved stats?
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetHistory();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-rose-700"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Best Net WPM</span>
            <Award className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="mt-2 text-3xl font-bold text-blue-600 tabular-nums dark:text-blue-400">
            {stats.bestNetWpm.toFixed(1)}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Average Accuracy</span>
            <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 text-3xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
            {stats.avgAccuracy.toFixed(1)}%
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Tests Completed</span>
            <History className="h-4 w-4 text-slate-500" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900 tabular-nums dark:text-white">
            {stats.totalSessions}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Total Keystrokes</span>
            <Flame className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900 tabular-nums dark:text-white">
            {stats.totalKD.toLocaleString()}
          </div>
        </div>
      </div>

      {history.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900/50">
          <TrendingUp className="mx-auto h-10 w-10 text-slate-400" />
          <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
            No completed sessions yet
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Complete a Practice drill or a Gov Exam test to see your WPM trend, accuracy curve, and weak-key diagnostics.
          </p>
          <button
            type="button"
            onClick={onStartTyping}
            className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            Start First Session
          </button>
        </div>
      ) : (
        <>
          {/* Net WPM & Accuracy Line Chart */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Net WPM &amp; Accuracy Trend
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Last {chartData.length} saved attempts (hover points for details)
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-medium">
                <span className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-600 dark:bg-blue-400" />
                  Net WPM
                </span>
                <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                  <span className="h-0.5 w-4 bg-emerald-500" />
                  Accuracy (%)
                </span>
              </div>
            </div>

            {activeHoverPoint && (
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs dark:border-slate-800 dark:bg-slate-950">
                <span className="font-semibold text-slate-900 dark:text-white">
                  {activeHoverPoint.data.passageTitle}
                </span>
                <div className="flex items-center gap-4 tabular-nums">
                  <span className="font-semibold text-blue-600 dark:text-blue-400">
                    {activeHoverPoint.data.netWpm} Net WPM
                  </span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {activeHoverPoint.data.accuracyPercent}% Accuracy
                  </span>
                  <span className="text-slate-500">{formatDateFull(activeHoverPoint.data.timestamp)}</span>
                </div>
              </div>
            )}

            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${svgLayout.width} ${svgLayout.height}`}
                className="h-60 w-full min-w-[520px] select-none"
                role="img"
                aria-label="Net WPM and Accuracy line chart"
              >
                <defs>
                  <linearGradient id="wpmGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563EB" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Horizontal Grid Lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((t, idx) => {
                  const y = svgLayout.padTop + svgLayout.plotH * (1 - t);
                  const wpmTick = Math.round(svgLayout.maxWpmVal * t);
                  const accTick = Math.round(100 * t);
                  return (
                    <g key={idx}>
                      <line
                        x1={svgLayout.padLeft}
                        y1={y}
                        x2={svgLayout.width - svgLayout.padRight}
                        y2={y}
                        className="stroke-slate-200 dark:stroke-slate-800"
                        strokeDasharray={t === 0 ? undefined : '4 4'}
                      />
                      <text
                        x={svgLayout.padLeft - 8}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-slate-400 text-[10px] font-mono"
                      >
                        {wpmTick}
                      </text>
                      <text
                        x={svgLayout.width - svgLayout.padRight + 8}
                        y={y + 4}
                        textAnchor="start"
                        className="fill-emerald-600/70 dark:fill-emerald-400/70 text-[10px] font-mono"
                      >
                        {accTick}%
                      </text>
                    </g>
                  );
                })}

                {/* Area fill under WPM */}
                {svgLayout.wpmArea && <path d={svgLayout.wpmArea} fill="url(#wpmGrad)" />}

                {/* Accuracy Line */}
                {svgLayout.points.length > 1 && (
                  <path
                    d={svgLayout.accPath}
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                  />
                )}

                {/* WPM Line */}
                {svgLayout.points.length > 1 && (
                  <path
                    d={svgLayout.wpmPath}
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* Points & Interactive Targets */}
                {svgLayout.points.map((pt, idx) => {
                  const isHovered = hoverIdx === idx;
                  return (
                    <g
                      key={pt.data.id}
                      onMouseEnter={() => setHoverIdx(idx)}
                      onMouseLeave={() => setHoverIdx(null)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={pt.x}
                        cy={pt.yAcc}
                        r={isHovered ? 4.5 : 3}
                        className="fill-emerald-500 stroke-white dark:stroke-slate-900"
                        strokeWidth="1.5"
                      />
                      <circle
                        cx={pt.x}
                        cy={pt.yWpm}
                        r={isHovered ? 5.5 : 4}
                        className="fill-blue-600 stroke-white dark:stroke-slate-900"
                        strokeWidth="2"
                      />
                      <circle cx={pt.x} cy={pt.yWpm} r={14} fill="transparent" />

                      {(idx === 0 ||
                        idx === svgLayout.points.length - 1 ||
                        idx % Math.max(1, Math.floor(svgLayout.points.length / 6)) === 0) && (
                        <text
                          x={pt.x}
                          y={svgLayout.height - 10}
                          textAnchor="middle"
                          className="fill-slate-400 text-[10px]"
                        >
                          {formatDateShort(pt.data.timestamp)}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </section>

          {/* Cumulative Weak Keys Heatmap */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Cumulative Weak-Key Profile
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Aggregated mistyped keys across all your saved tests
                </p>
              </div>
              <button
                type="button"
                onClick={() => onPracticeWeakKeys(weakKeyTotals)}
                className="flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-sm hover:bg-amber-400"
              >
                <Flame className="h-4 w-4" />
                <span>Practice Weak Keys (2 min)</span>
              </button>
            </div>
            <VisualKeyboard weakKeys={weakKeyTotals} />
          </section>

          {/* Recent History Table */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
            <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Recent Test History
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                  <tr>
                    <th className="whitespace-nowrap px-3 py-3">Date</th>
                    <th className="whitespace-nowrap px-3 py-3">Mode</th>
                    <th className="whitespace-nowrap px-3 py-3">Passage</th>
                    <th className="whitespace-nowrap px-3 py-3 text-right">Net WPM</th>
                    <th className="whitespace-nowrap px-3 py-3 text-right">Acc %</th>
                    <th className="whitespace-nowrap px-3 py-3 text-right">Keystrokes</th>
                    <th className="whitespace-nowrap px-3 py-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {[...history].reverse().map((row) => (
                    <tr
                      key={row.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="whitespace-nowrap px-3 py-3 text-slate-500 dark:text-slate-400">
                        {formatDateFull(row.timestamp)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-medium text-slate-800 dark:text-slate-200">
                        {row.mode === 'practice'
                          ? 'Practice'
                          : EXAM_PRESETS[row.examPreset].shortName}
                      </td>
                      <td className="max-w-[155px] truncate px-3 py-3 text-slate-700 dark:text-slate-300" title={row.passageTitle}>
                        {row.passageTitle}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-right font-mono font-bold text-blue-600 tabular-nums dark:text-blue-400">
                        {row.netWpm.toFixed(1)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-right font-mono font-semibold text-slate-900 tabular-nums dark:text-white">
                        {row.accuracyPercent.toFixed(1)}%
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-slate-600 tabular-nums dark:text-slate-300">
                        {row.keyDepressions.toLocaleString()}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-center">
                        {row.qualified ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" />
                            {row.mode === 'practice' ? 'Target Met' : 'Qualified'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                            <XCircle className="h-3 w-3" />
                            {row.mode === 'practice' ? 'Below Target' : 'Not Qualified'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
