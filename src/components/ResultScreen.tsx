import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Calculator,
  CheckCircle2,
  Flame,
  Info,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { EXAM_PRESETS } from '../data/passages';
import { TestEvaluationResult, WordDiffItem } from '../types/typing';
import { VisualKeyboard } from './VisualKeyboard';

interface ResultScreenProps {
  result: TestEvaluationResult;
  onRetrySamePassage: () => void;
  onPracticeWeakKeys: (weakKeys: Record<string, number>) => void;
  onChooseAnotherPassage: () => void;
}

type DiffFilter = 'all' | 'mistakes' | 'full' | 'half';

function formatElapsed(seconds: number): string {
  const s = Math.round(seconds);
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${String(rem).padStart(2, '0')}s`;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  result,
  onRetrySamePassage,
  onPracticeWeakKeys,
  onChooseAnotherPassage,
}) => {
  const [diffFilter, setDiffFilter] = useState<DiffFilter>('all');
  const [showUnreached, setShowUnreached] = useState(false);
  const [inspectedItem, setInspectedItem] = useState<WordDiffItem | null>(null);

  const visibleDiffItems = useMemo(() => {
    return result.diffItems.filter((item) => {
      if (item.status === 'unreached' && !showUnreached) return false;
      if (diffFilter === 'all') return true;
      if (diffFilter === 'mistakes') {
        return item.status !== 'exact' && item.status !== 'unreached' || Boolean(item.hasTrailingSpaceError);
      }
      if (diffFilter === 'full') return item.fullPenalty > 0;
      if (diffFilter === 'half') return item.halfPenalty > 0 || Boolean(item.hasTrailingSpaceError);
      return true;
    });
  }, [result.diffItems, diffFilter, showUnreached]);

  const unreachedCount = useMemo(
    () => result.diffItems.filter((d) => d.status === 'unreached').length,
    [result.diffItems]
  );

  const presetLabel =
    result.mode === 'practice'
      ? 'Practice Mode'
      : EXAM_PRESETS[result.examPreset].name;

  const isPass = result.qualified;

  return (
    <div className="space-y-6 pb-8">
      {/* 1. Official Verdict Banner */}
      <section
        className={`overflow-hidden rounded-2xl border shadow-sm ${
          isPass
            ? 'border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-emerald-50/40 dark:border-emerald-900/60 dark:from-emerald-950/40 dark:via-slate-900 dark:to-slate-900'
            : 'border-rose-200 bg-gradient-to-br from-rose-50 via-white to-rose-50/40 dark:border-rose-900/60 dark:from-rose-950/35 dark:via-slate-900 dark:to-slate-900'
        }`}
      >
        <div className="p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold tracking-wide uppercase ${
                    isPass
                      ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20'
                      : 'bg-rose-600 text-white shadow-sm shadow-rose-600/20'
                  }`}
                >
                  {isPass ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <XCircle className="h-4 w-4" />
                  )}
                  {result.verdictTitle}
                </span>
                <span className="rounded-lg border border-slate-200 bg-white/80 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200">
                  {presetLabel}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {result.passageTitle} &middot; {formatElapsed(result.elapsedSeconds)}
                </span>
              </div>
              <p className="max-w-3xl text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {result.verdictSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onRetrySamePassage}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Retry Passage</span>
              </button>
              <button
                type="button"
                onClick={onChooseAnotherPassage}
                className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Next Passage</span>
              </button>
            </div>
          </div>

          {/* Primary KPI Grid */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-xl border border-slate-200/80 bg-white/90 p-3.5 dark:border-slate-800 dark:bg-slate-950/70">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Net WPM
              </div>
              <div className="mt-1 text-2xl font-bold text-blue-600 tabular-nums dark:text-blue-400">
                {result.netWpm.toFixed(1)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white/90 p-3.5 dark:border-slate-800 dark:bg-slate-950/70">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Gross WPM
              </div>
              <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
                {result.grossWpm.toFixed(1)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white/90 p-3.5 dark:border-slate-800 dark:bg-slate-950/70">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Key Depressions
              </div>
              <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
                {result.totalKeyDepressions.toLocaleString()}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white/90 p-3.5 dark:border-slate-800 dark:bg-slate-950/70">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                KDPH Rate
              </div>
              <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
                {result.kdph.toLocaleString()}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white/90 p-3.5 dark:border-slate-800 dark:bg-slate-950/70">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Accuracy
              </div>
              <div className="mt-1 text-2xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                {result.accuracyPercent.toFixed(1)}%
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white/90 p-3.5 dark:border-slate-800 dark:bg-slate-950/70">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Error Rate
              </div>
              <div
                className={`mt-1 text-2xl font-bold tabular-nums ${
                  result.accuracyCheckPassed
                    ? 'text-slate-900 dark:text-white'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {result.errorPercent.toFixed(2)}%
              </div>
            </div>
          </div>

          {/* Qualifying Gate Checks */}
          <div className="mt-4 flex flex-wrap gap-3">
            <div
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium ${
                result.speedCheckPassed
                  ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300'
                  : 'border-rose-200 bg-rose-50/70 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300'
              }`}
            >
              {result.speedCheckPassed ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0" />
              )}
              <span>Speed Target: {result.speedRequirementLabel}</span>
            </div>

            <div
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium ${
                result.accuracyCheckPassed
                  ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300'
                  : 'border-rose-200 bg-rose-50/70 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300'
              }`}
            >
              {result.accuracyCheckPassed ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0" />
              )}
              <span>Accuracy Target: {result.accuracyRequirementLabel}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Official Mistake Breakdown & Penalty Math */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Full Mistakes */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Full Mistakes</h3>
            <span className="rounded-lg bg-rose-100 px-2.5 py-0.5 font-mono text-sm font-bold text-rose-700 tabular-nums dark:bg-rose-950/70 dark:text-rose-300">
              {result.fullMistakes}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Counted as 1.0 full mistake per occurrence
          </p>

          <dl className="mt-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
              <dt className="text-slate-600 dark:text-slate-300">Omitted Words</dt>
              <dd className="font-mono font-semibold text-slate-900 tabular-nums dark:text-white">
                {result.omittedCount}
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
              <dt className="text-slate-600 dark:text-slate-300">Substituted / Misspelled</dt>
              <dd className="font-mono font-semibold text-slate-900 tabular-nums dark:text-white">
                {result.substitutedCount}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-600 dark:text-slate-300">Added Extra Words</dt>
              <dd className="font-mono font-semibold text-slate-900 tabular-nums dark:text-white">
                {result.extraWordCount}
              </dd>
            </div>
          </dl>
        </div>

        {/* Half Mistakes */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Half Mistakes</h3>
            <span className="rounded-lg bg-amber-100 px-2.5 py-0.5 font-mono text-sm font-bold text-amber-800 tabular-nums dark:bg-amber-950/70 dark:text-amber-300">
              {result.halfMistakes}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Counted as 0.5 mistake penalty per occurrence
          </p>

          <dl className="mt-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
              <dt className="text-slate-600 dark:text-slate-300">Capitalization Errors</dt>
              <dd className="font-mono font-semibold text-slate-900 tabular-nums dark:text-white">
                {result.capitalizationErrorCount}
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
              <dt className="text-slate-600 dark:text-slate-300">Punctuation Errors</dt>
              <dd className="font-mono font-semibold text-slate-900 tabular-nums dark:text-white">
                {result.punctuationErrorCount}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-600 dark:text-slate-300">Spacing Errors</dt>
              <dd className="font-mono font-semibold text-slate-900 tabular-nums dark:text-white">
                {result.spacingErrorCount}
              </dd>
            </div>
          </dl>
        </div>

        {/* Exact Penalty Calculation Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Scoring &amp; Penalty Math
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Official calculation steps applied to your transcript
          </p>

          <dl className="mt-4 space-y-2 text-xs">
            {result.penaltySteps.map((step, idx) => (
              <div
                key={idx}
                className={`flex flex-col gap-0.5 rounded-lg px-2.5 py-1.5 ${
                  step.highlight
                    ? 'bg-blue-50/80 text-blue-950 dark:bg-blue-950/40 dark:text-blue-100'
                    : 'bg-slate-50 text-slate-700 dark:bg-slate-950/60 dark:text-slate-300'
                }`}
              >
                <dt className="text-[11px] font-medium opacity-80">{step.label}</dt>
                <dd className="font-mono font-semibold tabular-nums">{step.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 3. Interactive Word-by-Word Diff Review */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Word-by-Word Transcript Review
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hover or click any highlighted word to inspect expected vs. typed text
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-800 dark:bg-slate-950">
              {(
                [
                  { id: 'all', label: 'All Evaluated' },
                  { id: 'mistakes', label: 'Mistakes Only' },
                  { id: 'full', label: 'Full Mistakes' },
                  { id: 'half', label: 'Half Mistakes' },
                ] as { id: DiffFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDiffFilter(tab.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    diffFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {unreachedCount > 0 && (
              <button
                type="button"
                onClick={() => setShowUnreached((v) => !v)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
              >
                {showUnreached ? 'Hide' : 'Show'} {unreachedCount} Unreached Words
              </button>
            )}
          </div>
        </div>

        {/* Legend */}
        <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] font-medium text-slate-600 dark:text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/80" /> Exact
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" /> Misspelled / Omitted / Extra (Full)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" /> Caps / Punct / Spacing (Half)
          </span>
        </div>

        {/* Interactive Inspector Bar */}
        {inspectedItem && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-xs dark:border-blue-900/60 dark:bg-blue-950/40">
            <div className="flex flex-wrap items-center gap-2 text-slate-800 dark:text-slate-100">
              <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span className="font-semibold">{inspectedItem.reason}</span>
              {inspectedItem.hasTrailingSpaceError && (
                <span className="rounded bg-amber-200/80 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900 dark:bg-amber-900/60 dark:text-amber-200">
                  + Extra consecutive space after word
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setInspectedItem(null)}
              className="text-xs font-medium text-blue-700 hover:underline dark:text-blue-300"
            >
              Clear
            </button>
          </div>
        )}

        {/* Word Flow Container */}
        <div className="mt-4 max-h-[320px] overflow-y-auto rounded-xl border border-slate-100 bg-slate-50/60 p-4 font-mono text-sm leading-[2.2] dark:border-slate-800 dark:bg-slate-950/60">
          {visibleDiffItems.length === 0 ? (
            <div className="py-8 text-center font-sans text-xs text-slate-500 dark:text-slate-400">
              No words match this filter.
            </div>
          ) : (
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              {visibleDiffItems.map((item) => {
                if (item.status === 'unreached') {
                  return (
                    <span
                      key={item.id}
                      title="Remaining passage after timer stopped"
                      className="text-slate-400/60 dark:text-slate-600"
                    >
                      {item.expected}
                    </span>
                  );
                }

                if (item.status === 'exact' && !item.hasTrailingSpaceError) {
                  return (
                    <span
                      key={item.id}
                      onClick={() => setInspectedItem(item)}
                      title="Exact match"
                      className="cursor-pointer rounded px-0.5 text-slate-800 hover:bg-emerald-100/70 dark:text-slate-200 dark:hover:bg-emerald-950/40"
                    >
                      {item.expected}
                    </span>
                  );
                }

                if (item.status === 'exact' && item.hasTrailingSpaceError) {
                  return (
                    <span
                      key={item.id}
                      onClick={() => setInspectedItem(item)}
                      title="Extra space typed after this word (Half Mistake)"
                      className="cursor-pointer inline-flex items-center gap-1 rounded border border-amber-300 bg-amber-50 px-1 text-slate-800 dark:border-amber-700 dark:bg-amber-950/40 dark:text-slate-100"
                    >
                      <span>{item.expected}</span>
                      <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300">
                        [space]
                      </span>
                    </span>
                  );
                }

                if (item.status === 'omitted') {
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setInspectedItem(item)}
                      title={item.reason}
                      className="group relative rounded border border-dashed border-rose-400 bg-rose-50 px-1.5 text-rose-700 hover:bg-rose-100 dark:border-rose-700 dark:bg-rose-950/50 dark:text-rose-300"
                    >
                      <span className="text-[10px] uppercase font-bold mr-1 opacity-75">miss:</span>
                      <span>{item.expected}</span>
                    </button>
                  );
                }

                if (item.status === 'extra') {
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setInspectedItem(item)}
                      title={item.reason}
                      className="rounded border border-rose-300 bg-rose-100/70 px-1.5 text-rose-800 line-through hover:bg-rose-200/70 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                    >
                      +{item.typed}
                    </button>
                  );
                }

                if (item.status === 'substituted') {
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setInspectedItem(item)}
                      title={item.reason}
                      className="inline-flex items-center gap-1 rounded border border-rose-300 bg-rose-50 px-1.5 text-rose-800 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
                    >
                      <span className="line-through opacity-75">{item.typed}</span>
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        {item.expected}
                      </span>
                    </button>
                  );
                }

                // Half mistake styles (capitalization, punctuation, spacing merge/split)
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setInspectedItem(item)}
                    title={item.reason}
                    className="inline-flex items-center gap-1 rounded border border-amber-300 bg-amber-50 px-1.5 text-amber-900 hover:bg-amber-100 dark:border-amber-700/80 dark:bg-amber-950/50 dark:text-amber-200"
                  >
                    <span className="underline decoration-amber-500 decoration-wavy underline-offset-2">
                      {item.typed}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      ({item.expected})
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 4. Weak-Keys Visual Keyboard & Quick Drill CTA */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-amber-500" />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Weak-Keys Diagnostic Heatmap
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Highlights the exact keys and Shift combinations responsible for errors in this attempt
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onPracticeWeakKeys(result.weakKeys)}
            className="flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-sm transition-colors hover:bg-amber-400"
          >
            <Flame className="h-4 w-4" />
            <span>Practice Weak Keys (2 min)</span>
          </button>
        </div>

        <VisualKeyboard weakKeys={result.weakKeys} />
      </section>
    </div>
  );
};
