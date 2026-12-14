import React from 'react';
import {
  BookOpen,
  Clock,
  EyeOff,
  FilePlus2,
  Highlighter,
  Lock,
  ScrollText,
  SlidersHorizontal,
  Volume2,
} from 'lucide-react';
import { EXAM_PRESETS, countKeyDepressions, countWords } from '../data/passages';
import {
  AppMode,
  BackspaceMode,
  CglThresholdMode,
  CustomDurationMinutes,
  ExamPresetId,
  ExamStrictnessConfig,
  Passage,
  PracticeDurationMinutes,
} from '../types/typing';

interface ConfigBarProps {
  mode: AppMode;
  isTestActive: boolean;
  passage: Passage;
  practiceDuration: PracticeDurationMinutes;
  examPreset: ExamPresetId;
  cglThresholdMode: CglThresholdMode;
  customDuration: CustomDurationMinutes;
  strictness: ExamStrictnessConfig;
  onChangePracticeDuration: (min: PracticeDurationMinutes) => void;
  onChangeExamPreset: (preset: ExamPresetId) => void;
  onChangeCglThreshold: (mode: CglThresholdMode) => void;
  onChangeCustomDuration: (min: CustomDurationMinutes) => void;
  onUpdateStrictness: (patch: Partial<ExamStrictnessConfig>) => void;
  onOpenPassageModal: () => void;
  onOpenCustomModal: () => void;
}

const PRACTICE_DURATIONS: PracticeDurationMinutes[] = [1, 2, 5, 10, 15];
const CUSTOM_DURATIONS: CustomDurationMinutes[] = [2, 5, 10, 15];
const PRESET_ORDER: ExamPresetId[] = ['ssc-cgl', 'ssc-chsl', 'rrb-ntpc', 'custom'];

export const ConfigBar: React.FC<ConfigBarProps> = ({
  mode,
  isTestActive,
  passage,
  practiceDuration,
  examPreset,
  cglThresholdMode,
  customDuration,
  strictness,
  onChangePracticeDuration,
  onChangeExamPreset,
  onChangeCglThreshold,
  onChangeCustomDuration,
  onUpdateStrictness,
  onOpenPassageModal,
  onOpenCustomModal,
}) => {
  const wordsCount = countWords(passage.text);
  const kdCount = countKeyDepressions(passage.text);

  return (
    <section
      aria-label="Session Configuration"
      className={`rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition-opacity dark:border-slate-800 dark:bg-slate-900/70 ${
        isTestActive ? 'opacity-65 pointer-events-none select-none' : ''
      }`}
    >
      <div className="flex flex-col gap-3.5">
        {/* Top Row: Preset/Duration + Passage Picker */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {mode === 'practice' ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
                <Clock className="h-3.5 w-3.5" />
                Timer
              </span>
              <div className="flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-800 dark:bg-slate-950">
                {PRACTICE_DURATIONS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => onChangePracticeDuration(mins)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors ${
                      practiceDuration === mins
                        ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-800 dark:text-blue-400'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              {PRESET_ORDER.map((id) => {
                const meta = EXAM_PRESETS[id];
                const active = examPreset === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onChangeExamPreset(id)}
                    className={`flex flex-col rounded-xl border px-3 py-2 text-left transition-all ${
                      active
                        ? 'border-blue-600 bg-blue-50/70 text-blue-900 shadow-sm dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-100'
                        : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-slate-100/70 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <span className="text-xs font-semibold">{meta.name}</span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {id === 'custom'
                        ? `${customDuration} mins · Custom`
                        : `${meta.durationMinutes} mins · ${meta.targetDescription.split('(')[0].trim()}`}
                    </span>
                  </button>
                );
              })}

              {examPreset === 'ssc-cgl' && (
                <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-950">
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Threshold:
                  </span>
                  <button
                    type="button"
                    onClick={() => onChangeCglThreshold('strict')}
                    className={`rounded-md px-2 py-0.5 text-xs font-semibold transition-colors ${
                      cglThresholdMode === 'strict'
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                    }`}
                  >
                    CPT &le;5%
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeCglThreshold('standard')}
                    className={`rounded-md px-2 py-0.5 text-xs font-semibold transition-colors ${
                      cglThresholdMode === 'standard'
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                    }`}
                  >
                    Standard &le;20%
                  </button>
                </div>
              )}

              {examPreset === 'custom' && (
                <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-950">
                  {CUSTOM_DURATIONS.map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => onChangeCustomDuration(mins)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors ${
                        customDuration === mins
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                      }`}
                    >
                      {mins}m
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Passage Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenPassageModal}
              className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left transition-colors hover:border-blue-400 hover:bg-blue-50/40 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-blue-600"
            >
              <BookOpen className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <div className="min-w-0">
                <div className="max-w-[230px] truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {passage.title}
                </div>
                <div className="text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                  {wordsCount} words &middot; {kdCount.toLocaleString()} key depressions
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenCustomModal}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <FilePlus2 className="h-4 w-4 text-slate-500" />
              <span>Paste Custom</span>
            </button>
          </div>
        </div>

        {/* Gov Exam Mode Strictness Row */}
        {mode === 'exam' && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800/80">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Exam Strictness
              </span>

              {/* Backspace Control */}
              <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-800 dark:bg-slate-950">
                <span className="flex items-center gap-1 px-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <Lock className="h-3 w-3" />
                  Backspace:
                </span>
                {(
                  [
                    { id: 'disabled', label: 'Disabled' },
                    { id: 'current-word', label: 'Current Word' },
                    { id: 'allowed', label: 'Allowed' },
                  ] as { id: BackspaceMode; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateStrictness({ backspaceMode: opt.id })}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                      strictness.backspaceMode === opt.id
                        ? 'bg-slate-900 text-white dark:bg-blue-600'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {/* Disable Word Highlighting */}
              <button
                type="button"
                onClick={() =>
                  onUpdateStrictness({ disableHighlighting: !strictness.disableHighlighting })
                }
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  strictness.disableHighlighting
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-blue-500 dark:bg-blue-600'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400'
                }`}
              >
                <Highlighter className="h-3 w-3" />
                <span>No Word Highlight</span>
              </button>

              {/* Blind Mode */}
              <button
                type="button"
                onClick={() => onUpdateStrictness({ blindMode: !strictness.blindMode })}
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  strictness.blindMode
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-blue-500 dark:bg-blue-600'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400'
                }`}
              >
                <EyeOff className="h-3 w-3" />
                <span>Blind Reveal</span>
              </button>

              {strictness.blindMode && (
                <button
                  type="button"
                  onClick={() => onUpdateStrictness({ maskTypedText: !strictness.maskTypedText })}
                  title="Mask typed characters as dots until submission"
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    strictness.maskTypedText
                      ? 'border-amber-600 bg-amber-50 text-amber-800 dark:border-amber-500/60 dark:bg-amber-950/40 dark:text-amber-300'
                      : 'border-slate-200 bg-white text-slate-500 hover:text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400'
                  }`}
                >
                  Mask Input: {strictness.maskTypedText ? 'On' : 'Off'}
                </button>
              )}

              {/* Manual Scroll Only */}
              <button
                type="button"
                onClick={() =>
                  onUpdateStrictness({ manualScrollOnly: !strictness.manualScrollOnly })
                }
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  strictness.manualScrollOnly
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-blue-500 dark:bg-blue-600'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400'
                }`}
              >
                <ScrollText className="h-3 w-3" />
                <span>Manual Scroll Only</span>
              </button>
            </div>

            {/* Optional Exam-Hall Ambient Noise */}
            <button
              type="button"
              onClick={() => onUpdateStrictness({ ambientNoise: !strictness.ambientNoise })}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                strictness.ambientNoise
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-500/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400'
              }`}
            >
              <Volume2 className="h-3 w-3" />
              <span>Exam-Hall Audio: {strictness.ambientNoise ? 'On' : 'Off'}</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
