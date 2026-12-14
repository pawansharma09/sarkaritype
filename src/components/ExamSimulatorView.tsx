import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  EyeOff,
  Lock,
  RotateCcw,
  ShieldCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { EXAM_PRESETS } from '../data/passages';
import { ExamPresetId, ExamStrictnessConfig, Passage } from '../types/typing';
import { soundEngine } from '../utils/soundEngine';

interface ExamSimulatorViewProps {
  passage: Passage;
  examPreset: ExamPresetId;
  durationMinutes: number;
  strictness: ExamStrictnessConfig;
  soundEnabled: boolean;
  onUpdateStrictness: (patch: Partial<ExamStrictnessConfig>) => void;
  onActiveChange: (active: boolean) => void;
  onComplete: (payload: {
    typedText: string;
    elapsedSeconds: number;
    totalKeyDepressions: number;
  }) => void;
}

function formatExamTimer(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const ExamSimulatorView: React.FC<ExamSimulatorViewProps> = ({
  passage,
  examPreset,
  durationMinutes,
  strictness,
  soundEnabled,
  onUpdateStrictness,
  onActiveChange,
  onComplete,
}) => {
  const totalDurationSeconds = durationMinutes * 60;
  const presetMeta = EXAM_PRESETS[examPreset];

  const [typedText, setTypedText] = useState('');
  const [started, setStarted] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(totalDurationSeconds);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [totalKeyDepressions, setTotalKeyDepressions] = useState(0);
  const [clipboardBlockedNotice, setClipboardBlockedNotice] = useState(false);

  const passagePaneRef = useRef<HTMLDivElement | null>(null);
  const activeWordSpanRef = useRef<HTMLSpanElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const finishedRef = useRef(false);

  const typedTextRef = useRef('');
  const totalKDRef = useRef(0);
  typedTextRef.current = typedText;
  totalKDRef.current = totalKeyDepressions;

  const refWords = useMemo(() => passage.text.trim().split(/\s+/), [passage.text]);

  const resetExam = useCallback(() => {
    finishedRef.current = false;
    startTimeRef.current = null;
    typedTextRef.current = '';
    totalKDRef.current = 0;

    setTypedText('');
    setStarted(false);
    setRemainingSeconds(totalDurationSeconds);
    setElapsedSeconds(0);
    setTotalKeyDepressions(0);
    setClipboardBlockedNotice(false);
    onActiveChange(false);

    if (passagePaneRef.current) {
      passagePaneRef.current.scrollTop = 0;
    }

    window.setTimeout(() => {
      textareaRef.current?.focus({ preventScroll: true });
    }, 10);
  }, [totalDurationSeconds, onActiveChange]);

  useEffect(() => {
    resetExam();
  }, [passage.id, passage.text, examPreset, durationMinutes, resetExam]);

  // Manage optional Exam-Hall Ambient Noise lifecycle
  useEffect(() => {
    if (strictness.ambientNoise && started && !finishedRef.current) {
      soundEngine.startAmbientHallNoise();
    } else if (strictness.ambientNoise && !started) {
      // Allow user to preview/hear ambient noise once toggled on in exam mode
      soundEngine.startAmbientHallNoise();
    } else {
      soundEngine.stopAmbientHallNoise();
    }

    return () => {
      soundEngine.stopAmbientHallNoise();
    };
  }, [strictness.ambientNoise, started]);

  const submitExam = useCallback(
    (overrideElapsed?: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      soundEngine.stopAmbientHallNoise();
      onActiveChange(false);

      const finalTyped = typedTextRef.current;
      const actualElapsed =
        overrideElapsed !== undefined
          ? overrideElapsed
          : startTimeRef.current
          ? Math.min(
              totalDurationSeconds,
              Math.max(1, (performance.now() - startTimeRef.current) / 1000)
            )
          : 1;

      onComplete({
        typedText: finalTyped,
        elapsedSeconds: actualElapsed,
        totalKeyDepressions: Math.max(totalKDRef.current, finalTyped.length),
      });
    },
    [onActiveChange, onComplete, totalDurationSeconds]
  );

  // Accurate clock countdown starting on first keypress
  useEffect(() => {
    if (!started) return;

    const interval = window.setInterval(() => {
      if (!startTimeRef.current || finishedRef.current) return;
      const elapsed = (performance.now() - startTimeRef.current) / 1000;
      const rem = Math.max(0, totalDurationSeconds - elapsed);
      setElapsedSeconds(elapsed);
      setRemainingSeconds(rem);

      if (rem <= 0) {
        window.clearInterval(interval);
        submitExam(totalDurationSeconds);
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [started, totalDurationSeconds, submitExam]);

  // Auto-scroll reference passage ONLY when manualScrollOnly is disabled
  const typedWordCountEstimate = useMemo(() => {
    const trimmed = typedText.trimStart();
    if (!trimmed) return 0;
    const matches = trimmed.match(/\S+/g);
    const count = matches ? matches.length : 0;
    return /\s$/.test(typedText) ? count : Math.max(0, count - 1);
  }, [typedText]);

  useEffect(() => {
    if (strictness.manualScrollOnly || strictness.disableHighlighting) return;
    if (activeWordSpanRef.current && passagePaneRef.current) {
      activeWordSpanRef.current.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }, [typedWordCountEstimate, strictness.manualScrollOnly, strictness.disableHighlighting]);

  const showBlockedFlash = () => {
    setClipboardBlockedNotice(true);
    window.setTimeout(() => setClipboardBlockedNotice(false), 1600);
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    const selStart = el.selectionStart ?? typedText.length;
    const selEnd = el.selectionEnd ?? typedText.length;

    // Strictly block copy / paste / cut / undo / redo shortcuts
    if ((e.ctrlKey || e.metaKey) && ['c', 'v', 'x', 'z', 'y', 'a'].includes(e.key.toLowerCase())) {
      e.preventDefault();
      if (['c', 'v', 'x'].includes(e.key.toLowerCase())) {
        showBlockedFlash();
      }
      return;
    }

    if (strictness.backspaceMode === 'disabled') {
      if (
        e.key === 'Backspace' ||
        e.key === 'Delete' ||
        (e.ctrlKey && e.key === 'Backspace') ||
        (e.altKey && e.key === 'Backspace')
      ) {
        e.preventDefault();
        return;
      }

      // Prevent typing over selected historical characters or inserting mid-text
      if (selStart !== selEnd || selStart < typedText.length) {
        const isNav = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(
          e.key
        );
        if (!isNav && e.key.length === 1) {
          // Force strict forward-only append at end of input
          el.setSelectionRange(typedText.length, typedText.length);
        } else if (e.key === 'Enter') {
          el.setSelectionRange(typedText.length, typedText.length);
        }
      }
    } else if (strictness.backspaceMode === 'current-word') {
      const lastSpaceIdx = Math.max(typedText.lastIndexOf(' '), typedText.lastIndexOf('\n'));

      if (e.key === 'Backspace') {
        if ((e.ctrlKey || e.metaKey || e.altKey) && lastSpaceIdx >= 0) {
          // Prevent Ctrl+Backspace from jumping across previous committed word
          e.preventDefault();
          return;
        }
        // Only allow deleting characters strictly inside the current active word
        if (selStart !== selEnd) {
          if (selStart <= lastSpaceIdx) {
            e.preventDefault();
            return;
          }
        } else if (selStart <= lastSpaceIdx + 1) {
          e.preventDefault();
          return;
        }
      }

      if (e.key === 'Delete') {
        if (selStart <= lastSpaceIdx) {
          e.preventDefault();
          return;
        }
      }

      if ((e.key.length === 1 || e.key === 'Enter') && selStart <= lastSpaceIdx) {
        // Prevent modifying committed words before the active word
        e.preventDefault();
        el.setSelectionRange(typedText.length, typedText.length);
        return;
      }
    }

    if (soundEnabled && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (e.key === ' ' || e.key === 'Enter') {
        soundEngine.playKeyClick('space');
      } else if (e.key.length === 1 || e.key === 'Backspace') {
        soundEngine.playKeyClick('normal');
      }
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const nextVal = e.target.value;

    // Enforce strictness guards even against non-keyboard deletions/IME mutations
    if (strictness.backspaceMode === 'disabled' && nextVal.length < typedText.length) {
      return;
    }

    if (strictness.backspaceMode === 'current-word') {
      const prevBoundary = Math.max(typedText.lastIndexOf(' '), typedText.lastIndexOf('\n'));
      const lockedPrefix = prevBoundary >= 0 ? typedText.slice(0, prevBoundary + 1) : '';
      if (lockedPrefix.length > 0 && !nextVal.startsWith(lockedPrefix)) {
        return;
      }
    }

    if (!started && nextVal.length > 0) {
      startTimeRef.current = performance.now();
      setStarted(true);
      onActiveChange(true);
    }

    if (nextVal.length > typedText.length) {
      const addedLen = nextVal.length - typedText.length;
      setTotalKeyDepressions((c) => c + addedLen);
    }

    setTypedText(nextVal);
  };

  const scrollReferencePane = (delta: number) => {
    if (passagePaneRef.current) {
      passagePaneRef.current.scrollBy({ top: delta, behavior: 'smooth' });
    }
  };

  const liveWpm =
    started && elapsedSeconds >= 1
      ? Math.round(totalKeyDepressions / 5 / (elapsedSeconds / 60))
      : 0;
  const typedWordCount = typedText.trim() ? typedText.trim().split(/\s+/).length : 0;

  // Render paragraphs cleanly in the reference pane
  const paragraphs = useMemo(() => passage.text.trim().split(/\n\s*\n/), [passage.text]);

  let globalWordCursor = 0;

  return (
    <div className="space-y-3">
      {/* TCS iON Style Exam Status Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-300/90 bg-slate-900 px-5 py-3 text-white shadow-sm dark:border-slate-700 dark:bg-slate-950">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-blue-400" />
            <div>
              <div className="text-sm font-bold tracking-tight">{presetMeta.name}</div>
              <div className="text-[11px] text-slate-300">{presetMeta.targetDescription}</div>
            </div>
          </div>

          <div className="hidden h-7 w-px bg-slate-700 sm:block" />

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2 py-0.5 text-slate-200">
              <Lock className="h-3 w-3 text-amber-400" />
              Backspace:{' '}
              {strictness.backspaceMode === 'disabled'
                ? 'Locked'
                : strictness.backspaceMode === 'current-word'
                ? 'Word Only'
                : 'Allowed'}
            </span>
            {strictness.blindMode && (
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2 py-0.5 text-slate-200">
                <EyeOff className="h-3 w-3 text-blue-400" />
                Blind Mode
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Live Stats: Strictly hidden when Blind Mode is enabled */}
          {!strictness.blindMode ? (
            <div className="flex items-center gap-4 rounded-xl bg-slate-800/90 px-3.5 py-1.5 text-xs">
              <div>
                <span className="text-slate-400">WPM: </span>
                <span className="font-mono font-bold text-blue-300 tabular-nums">{liveWpm}</span>
              </div>
              <div>
                <span className="text-slate-400">KD: </span>
                <span className="font-mono font-bold text-white tabular-nums">
                  {totalKeyDepressions}
                </span>
              </div>
              <div>
                <span className="text-slate-400">Words: </span>
                <span className="font-mono font-bold text-white tabular-nums">
                  {typedWordCount}
                </span>
              </div>
            </div>
          ) : (
            <div className="hidden items-center gap-1.5 rounded-xl bg-slate-800/80 px-3 py-1.5 text-xs text-slate-300 md:flex">
              <EyeOff className="h-3.5 w-3.5 text-slate-400" />
              <span>Live stats hidden until submit</span>
            </div>
          )}

          {/* Exam Hall Ambient Audio Quick Toggle */}
          <button
            type="button"
            onClick={() => onUpdateStrictness({ ambientNoise: !strictness.ambientNoise })}
            title="Toggle Exam-Hall Ambient Keyboard Audio"
            className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              strictness.ambientNoise
                ? 'border-emerald-500/60 bg-emerald-950/60 text-emerald-300'
                : 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {strictness.ambientNoise ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">Hall Audio</span>
          </button>

          {/* Countdown Clock */}
          <div
            className={`rounded-xl px-3.5 py-1.5 font-mono text-lg font-bold tabular-nums ${
              remainingSeconds <= 15 && started
                ? 'bg-rose-600 text-white animate-pulse'
                : remainingSeconds <= 60 && started
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-800 text-white'
            }`}
          >
            {formatExamTimer(remainingSeconds)}
          </div>

          <button
            type="button"
            onClick={resetExam}
            title="Reset Exam"
            className="rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => submitExam()}
            disabled={!started && typedText.length === 0}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Submit Test</span>
          </button>
        </div>
      </div>

      {/* Split-Screen TCS iON Interface */}
      <div className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {/* Top Pane Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100/90 px-4 py-2 dark:border-slate-800 dark:bg-slate-950/80">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <span>Reference Passage</span>
            <span className="text-slate-400">&middot;</span>
            <span className="font-normal text-slate-500 dark:text-slate-400">
              {passage.title} ({refWords.length} words)
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {strictness.manualScrollOnly && (
              <span className="mr-2 hidden text-[11px] font-medium text-slate-500 sm:inline dark:text-slate-400">
                Manual Scroll Only
              </span>
            )}
            <button
              type="button"
              onClick={() => scrollReferencePane(-90)}
              aria-label="Scroll passage up"
              className="rounded-md border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => scrollReferencePane(90)}
              aria-label="Scroll passage down"
              className="rounded-md border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Top Scrollable Reference Passage (Copy & Select Disabled) */}
        <div
          ref={passagePaneRef}
          onCopy={(e) => {
            e.preventDefault();
            showBlockedFlash();
          }}
          onCut={(e) => e.preventDefault()}
          onContextMenu={(e) => {
            e.preventDefault();
            showBlockedFlash();
          }}
          onDragStart={(e) => e.preventDefault()}
          className="exam-no-select h-[240px] sm:h-[260px] overflow-y-auto border-b-2 border-slate-300 bg-[#FAFAF8] p-5 font-mono text-[16px] leading-[1.85] text-slate-900 dark:border-slate-700 dark:bg-[#0E1420] dark:text-slate-100"
        >
          {paragraphs.map((para, pIdx) => {
            const paraWords = para.trim().split(/\s+/);
            return (
              <p key={pIdx} className={pIdx < paragraphs.length - 1 ? 'mb-4' : ''}>
                {paraWords.map((word, wIdx) => {
                  const currentGlobalIdx = globalWordCursor;
                  globalWordCursor += 1;
                  const isActiveEstimate =
                    !strictness.disableHighlighting && currentGlobalIdx === typedWordCountEstimate;

                  return (
                    <React.Fragment key={wIdx}>
                      <span
                        ref={isActiveEstimate ? activeWordSpanRef : undefined}
                        className={
                          isActiveEstimate
                            ? 'rounded bg-blue-100 px-1 py-0.5 font-semibold text-blue-900 dark:bg-blue-900/60 dark:text-blue-100'
                            : undefined
                        }
                      >
                        {word}
                      </span>
                      {wIdx < paraWords.length - 1 ? ' ' : ''}
                    </React.Fragment>
                  );
                })}
              </p>
            );
          })}
        </div>

        {/* Bottom Pane Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100/90 px-4 py-2 dark:border-slate-800 dark:bg-slate-950/80">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <span>Candidate Typing Box</span>
            {!started && (
              <span className="font-normal text-blue-600 dark:text-blue-400">
                &mdash; Timer begins on your first keypress
              </span>
            )}
          </div>

          {clipboardBlockedNotice && (
            <span className="inline-flex items-center gap-1 rounded-md bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
              <AlertTriangle className="h-3 w-3" />
              Copy / Paste / Right-Click Disabled
            </span>
          )}
        </div>

        {/* Bottom Unassisted Textarea */}
        <div className="relative bg-white dark:bg-slate-900">
          <textarea
            ref={textareaRef}
            value={typedText}
            onChange={handleTextareaChange}
            onKeyDown={handleTextareaKeyDown}
            onPaste={(e) => {
              e.preventDefault();
              showBlockedFlash();
            }}
            onCopy={(e) => {
              e.preventDefault();
              showBlockedFlash();
            }}
            onCut={(e) => {
              e.preventDefault();
              showBlockedFlash();
            }}
            onDrop={(e) => e.preventDefault()}
            onContextMenu={(e) => {
              e.preventDefault();
              showBlockedFlash();
            }}
            spellCheck={false}
            autoCorrect="off"
            autoComplete="off"
            autoCapitalize="off"
            data-gramm="false"
            data-gramm_editor="false"
            data-enable-grammarly="false"
            placeholder="Click here and start typing the passage above exactly as printed..."
            aria-label="Exam typing area"
            className={`h-[220px] w-full resize-none bg-transparent p-5 font-mono text-[16px] leading-[1.8] focus:outline-none placeholder:text-slate-400 dark:placeholder:text-slate-600 ${
              strictness.blindMode && strictness.maskTypedText
                ? 'text-transparent caret-blue-600 dark:caret-blue-400 selection:bg-transparent'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          />

          {/* Cross-browser Masked Overlay when Blind Mask Input is enabled */}
          {strictness.blindMode && strictness.maskTypedText && typedText.length > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden whitespace-pre-wrap break-words p-5 font-mono text-[16px] leading-[1.8] text-slate-600 dark:text-slate-300"
            >
              {typedText.replace(/[^\s]/g, '\u2022')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
