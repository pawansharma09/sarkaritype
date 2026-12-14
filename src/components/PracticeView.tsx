import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CornerDownLeft, RotateCcw, Sparkles } from 'lucide-react';
import { Passage, PracticeDurationMinutes } from '../types/typing';
import { soundEngine } from '../utils/soundEngine';

interface PracticeViewProps {
  passage: Passage;
  durationMinutes: PracticeDurationMinutes;
  soundEnabled: boolean;
  isTestActive: boolean;
  onActiveChange: (active: boolean) => void;
  onComplete: (payload: {
    typedText: string;
    elapsedSeconds: number;
    totalKeyDepressions: number;
    liveWeakKeys: Record<string, number>;
  }) => void;
}

function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function normalizeWeakChar(ch: string): string {
  if (ch === ' ') return 'Space';
  if (/^[A-Z]$/.test(ch)) return ch.toLowerCase();
  return ch;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  passage,
  durationMinutes,
  soundEnabled,
  onActiveChange,
  onComplete,
}) => {
  const words = useMemo(() => passage.text.trim().split(/\s+/), [passage.text]);
  const totalDurationSeconds = durationMinutes * 60;

  const [committedWords, setCommittedWords] = useState<string[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [started, setStarted] = useState(false);
  const [isFocused, setIsFocused] = useState(true);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(totalDurationSeconds);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [tabArmed, setTabArmed] = useState(false);

  const [totalKeyDepressions, setTotalKeyDepressions] = useState(0);
  const [correctKeys, setCorrectKeys] = useState(0);
  const [wrongKeys, setWrongKeys] = useState(0);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const wordsInnerRef = useRef<HTMLDivElement | null>(null);
  const activeCaretAnchorRef = useRef<HTMLSpanElement | null>(null);
  const tabTimeoutRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const finishedRef = useRef(false);

  // Refs holding latest values for clean timeout auto-submit
  const committedWordsRef = useRef<string[]>([]);
  const currentInputRef = useRef<string>('');
  const totalKDRef = useRef(0);
  const liveWeakKeysRef = useRef<Record<string, number>>({});

  committedWordsRef.current = committedWords;
  currentInputRef.current = currentInput;
  totalKDRef.current = totalKeyDepressions;

  const [caretPos, setCaretPos] = useState({ x: 0, y: 8, height: 26 });
  const [scrollOffset, setScrollOffset] = useState(0);

  const resetSession = useCallback(() => {
    finishedRef.current = false;
    startTimeRef.current = null;
    committedWordsRef.current = [];
    currentInputRef.current = '';
    totalKDRef.current = 0;
    liveWeakKeysRef.current = {};

    setCommittedWords([]);
    setCurrentInput('');
    setStarted(false);
    setRemainingSeconds(totalDurationSeconds);
    setElapsedSeconds(0);
    setTotalKeyDepressions(0);
    setCorrectKeys(0);
    setWrongKeys(0);
    setScrollOffset(0);
    setTabArmed(false);
    onActiveChange(false);

    window.setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true });
    }, 10);
  }, [totalDurationSeconds, onActiveChange]);

  // Reset cleanly whenever passage or timer changes
  useEffect(() => {
    resetSession();
  }, [passage.id, passage.text, durationMinutes, resetSession]);

  const finishSession = useCallback(
    (overrideTypedText?: string, overrideElapsed?: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      onActiveChange(false);

      const finalTyped =
        overrideTypedText !== undefined
          ? overrideTypedText
          : [...committedWordsRef.current, currentInputRef.current]
              .filter((w, idx, arr) => idx < arr.length - 1 || w.length > 0)
              .join(' ');

      const actualElapsed =
        overrideElapsed !== undefined
          ? overrideElapsed
          : startTimeRef.current
          ? Math.min(totalDurationSeconds, Math.max(1, (performance.now() - startTimeRef.current) / 1000))
          : 1;

      onComplete({
        typedText: finalTyped,
        elapsedSeconds: actualElapsed,
        totalKeyDepressions: Math.max(totalKDRef.current, finalTyped.length),
        liveWeakKeys: { ...liveWeakKeysRef.current },
      });
    },
    [onActiveChange, onComplete, totalDurationSeconds]
  );

  // Accurate performance.now() countdown loop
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
        finishSession(undefined, totalDurationSeconds);
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [started, totalDurationSeconds, finishSession]);

  // Update gliding caret position and smooth line scrolling
  useLayoutEffect(() => {
    const anchor = activeCaretAnchorRef.current;
    const container = wordsInnerRef.current;
    if (!anchor || !container) return;

    const x = anchor.offsetLeft;
    const y = anchor.offsetTop;
    const height = Math.max(24, anchor.offsetHeight - 8);

    setCaretPos({ x, y: y + 4, height });

    const LINE_HEIGHT = 44;
    setScrollOffset((prev) => {
      if (y - prev >= LINE_HEIGHT * 2) {
        return y - LINE_HEIGHT;
      }
      if (y < prev) {
        return Math.max(0, y - LINE_HEIGHT);
      }
      return prev;
    });
  }, [committedWords.length, currentInput, passage.id]);

  // Focus input on mount without scrolling page
  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
    return () => {
      if (tabTimeoutRef.current) window.clearTimeout(tabTimeoutRef.current);
    };
  }, []);

  const ensureStarted = () => {
    if (!started) {
      startTimeRef.current = performance.now();
      setStarted(true);
      onActiveChange(true);
    }
  };

  const commitCurrentWord = (wordVal: string) => {
    const nextCommitted = [...committedWordsRef.current, wordVal];
    committedWordsRef.current = nextCommitted;
    setCommittedWords(nextCommitted);
    currentInputRef.current = '';
    setCurrentInput('');

    // Log space keystroke
    totalKDRef.current += 1;
    setTotalKeyDepressions((c) => c + 1);
    setCorrectKeys((c) => c + 1);

    if (soundEnabled) soundEngine.playKeyClick('space');

    if (nextCommitted.length >= words.length) {
      const elapsed = startTimeRef.current
        ? Math.max(1, (performance.now() - startTimeRef.current) / 1000)
        : 1;
      finishSession(nextCommitted.join(' '), elapsed);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      setTabArmed(true);
      if (tabTimeoutRef.current) window.clearTimeout(tabTimeoutRef.current);
      tabTimeoutRef.current = window.setTimeout(() => {
        setTabArmed(false);
      }, 2200);
      return;
    }

    if (e.key === 'Enter' && tabArmed) {
      e.preventDefault();
      if (tabTimeoutRef.current) window.clearTimeout(tabTimeoutRef.current);
      resetSession();
      return;
    }

    if (tabArmed && e.key !== 'Shift' && e.key !== 'Control' && e.key !== 'Alt') {
      setTabArmed(false);
    }

    if ((e.ctrlKey || e.metaKey) && ['v', 'c', 'x'].includes(e.key.toLowerCase())) {
      e.preventDefault();
      return;
    }

    if (e.key === ' ') {
      e.preventDefault();
      if (currentInputRef.current.length === 0) return;
      ensureStarted();
      commitCurrentWord(currentInputRef.current);
      return;
    }

    if (e.key === 'Backspace') {
      if (currentInputRef.current.length === 0 && committedWordsRef.current.length > 0) {
        e.preventDefault();
        const prevWords = [...committedWordsRef.current];
        const last = prevWords.pop() || '';
        committedWordsRef.current = prevWords;
        currentInputRef.current = last;
        setCommittedWords(prevWords);
        setCurrentInput(last);
        if (soundEnabled) soundEngine.playKeyClick('normal');
      } else if (currentInputRef.current.length > 0 && soundEnabled) {
        soundEngine.playKeyClick('normal');
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;

    // Handle space-delimited segments (supports virtual keyboards, IME, or multi-word input)
    if (rawVal.includes(' ')) {
      const parts = rawVal.split(' ');
      const prev = currentInputRef.current;

      for (let p = 0; p < parts.length - 1; p++) {
        const segment = parts[p];
        const wordIdx = committedWordsRef.current.length;
        const expectedWord = words[wordIdx] || '';
        const startOffset = p === 0 ? prev.length : 0;

        if (segment.length > 0 || p > 0) {
          ensureStarted();
          for (let pos = startOffset; pos < segment.length; pos++) {
            const typedCh = segment[pos];
            const expectedCh = expectedWord[pos];
            totalKDRef.current += 1;
            setTotalKeyDepressions((c) => c + 1);
            if (expectedCh !== undefined && typedCh === expectedCh) {
              setCorrectKeys((c) => c + 1);
            } else {
              setWrongKeys((c) => c + 1);
              if (expectedCh !== undefined) {
                if (/[A-Z]/.test(expectedCh) && typedCh === expectedCh.toLowerCase()) {
                  liveWeakKeysRef.current['Shift'] = (liveWeakKeysRef.current['Shift'] || 0) + 1;
                }
                const label = normalizeWeakChar(expectedCh);
                liveWeakKeysRef.current[label] = (liveWeakKeysRef.current[label] || 0) + 1;
              }
            }
          }
          if (segment.length > 0) {
            commitCurrentWord(segment);
          }
        }
        if (finishedRef.current) return;
      }

      const trailing = parts[parts.length - 1];
      if (trailing.length > 0) {
        ensureStarted();
        const currentIdx = committedWordsRef.current.length;
        const expectedWord = words[currentIdx] || '';
        const capped = trailing.slice(0, Math.max(expectedWord.length + 14, 24));
        for (let pos = 0; pos < capped.length; pos++) {
          const typedCh = capped[pos];
          const expectedCh = expectedWord[pos];
          totalKDRef.current += 1;
          setTotalKeyDepressions((c) => c + 1);
          if (expectedCh !== undefined && typedCh === expectedCh) {
            setCorrectKeys((c) => c + 1);
          } else {
            setWrongKeys((c) => c + 1);
          }
        }
        currentInputRef.current = capped;
        setCurrentInput(capped);
      }
      return;
    }

    const prev = currentInputRef.current;
    const currentIdx = committedWordsRef.current.length;
    const expectedWord = words[currentIdx] || '';
    const maxLen = Math.max(expectedWord.length + 14, 24);
    const nextVal = rawVal.slice(0, maxLen);

    if (nextVal.length > prev.length) {
      ensureStarted();
      const added = nextVal.slice(prev.length);
      let newCorrect = 0;
      let newWrong = 0;
      let hasErrorInBatch = false;

      for (let k = 0; k < added.length; k++) {
        const pos = prev.length + k;
        const typedCh = added[k];
        const expectedCh = expectedWord[pos];

        if (expectedCh !== undefined && typedCh === expectedCh) {
          newCorrect++;
        } else {
          newWrong++;
          hasErrorInBatch = true;
          if (expectedCh !== undefined) {
            if (/[A-Z]/.test(expectedCh) && typedCh === expectedCh.toLowerCase()) {
              liveWeakKeysRef.current['Shift'] = (liveWeakKeysRef.current['Shift'] || 0) + 1;
            }
            const label = normalizeWeakChar(expectedCh);
            liveWeakKeysRef.current[label] = (liveWeakKeysRef.current[label] || 0) + 1;
          }
        }
      }

      totalKDRef.current += added.length;
      setTotalKeyDepressions((c) => c + added.length);
      if (newCorrect > 0) setCorrectKeys((c) => c + newCorrect);
      if (newWrong > 0) setWrongKeys((c) => c + newWrong);

      if (soundEnabled) {
        soundEngine.playKeyClick(hasErrorInBatch ? 'error' : 'normal');
      }

      currentInputRef.current = nextVal;
      setCurrentInput(nextVal);

      // Auto-complete cleanly if user finished the exact final word
      if (currentIdx === words.length - 1 && nextVal === expectedWord) {
        const elapsed = startTimeRef.current
          ? Math.max(1, (performance.now() - startTimeRef.current) / 1000)
          : 1;
        finishSession([...committedWordsRef.current, nextVal].join(' '), elapsed);
      }
    } else {
      currentInputRef.current = nextVal;
      setCurrentInput(nextVal);
    }
  };

  // Live Metrics
  const liveWpm =
    started && elapsedSeconds >= 1
      ? Math.round((correctKeys / 5 / (elapsedSeconds / 60)))
      : 0;
  const totalAttemptedKeys = correctKeys + wrongKeys;
  const liveAccuracy =
    totalAttemptedKeys > 0 ? Math.round((correctKeys / totalAttemptedKeys) * 100) : 100;

  const currentWordIndex = committedWords.length;
  // Render a rolling window of words for rock-solid performance on long passages
  const renderEndIdx = Math.min(words.length, Math.max(120, currentWordIndex + 85));

  return (
    <div className="space-y-4">
      {/* Live Telemetry Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-5 py-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Live WPM
            </div>
            <div className="text-2xl font-bold text-blue-600 tabular-nums dark:text-blue-400">
              {liveWpm}
            </div>
          </div>

          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />

          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Accuracy
            </div>
            <div className="text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
              {liveAccuracy}%
            </div>
          </div>

          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />

          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Key Depressions
            </div>
            <div className="text-2xl font-bold text-slate-700 tabular-nums dark:text-slate-200">
              {totalKeyDepressions.toLocaleString()}
            </div>
          </div>

          {passage.isWeakKeyDrill && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              Targeted Weak-Key Drill
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`rounded-xl border px-3.5 py-1.5 font-mono text-xl font-bold tabular-nums ${
              remainingSeconds <= 15 && started
                ? 'border-rose-300 bg-rose-50 text-rose-600 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-400'
                : 'border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-white'
            }`}
          >
            {formatClock(remainingSeconds)}
          </div>

          {started && (
            <button
              type="button"
              onClick={() => finishSession()}
              className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700"
            >
              Finish Early
            </button>
          )}

          <button
            type="button"
            onClick={resetSession}
            title="Restart Practice (Tab + Enter)"
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      {/* Main Inline Typing Surface */}
      <div
        onClick={() => inputRef.current?.focus()}
        className={`relative cursor-text rounded-2xl border bg-white p-6 sm:p-8 shadow-sm transition-all dark:bg-slate-900/90 ${
          isFocused
            ? 'border-blue-300 ring-2 ring-blue-500/10 dark:border-blue-500/50'
            : 'border-slate-200 dark:border-slate-800'
        }`}
      >
        {/* Accessible hidden input capturing keyboard + shifted characters cleanly */}
        <input
          ref={inputRef}
          type="text"
          value={currentInput}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onPaste={(e) => e.preventDefault()}
          onCopy={(e) => e.preventDefault()}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          spellCheck={false}
          autoCorrect="off"
          autoComplete="off"
          autoCapitalize="off"
          aria-label="Practice typing input"
          className="pointer-events-none absolute left-6 top-6 h-px w-px opacity-0"
        />

        {/* Focus Lost Prompt */}
        {!isFocused && (
          <div className="absolute inset-0 z-20 flex items-center justify-center rounded-2xl bg-white/75 backdrop-blur-[2px] dark:bg-slate-950/70">
            <div className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-lg dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
              Click anywhere here to resume typing
            </div>
          </div>
        )}

        {/* 4-Line Viewport */}
        <div className="relative h-[178px] overflow-hidden select-none">
          <div
            ref={wordsInnerRef}
            style={{
              transform: `translate3d(0, -${scrollOffset}px, 0)`,
              transition: 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="relative flex flex-wrap gap-x-[0.55em] font-mono text-[20px] leading-[44px]"
          >
            {/* Gliding Smooth Caret */}
            <span
              aria-hidden="true"
              style={{
                transform: `translate3d(${caretPos.x}px, ${caretPos.y}px, 0)`,
                height: `${caretPos.height}px`,
                transition: 'transform 65ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className={`pointer-events-none absolute left-0 top-0 z-10 w-[2.5px] rounded-full bg-blue-600 dark:bg-blue-400 ${
                !started ? 'caret-blink' : ''
              }`}
            />

            {words.slice(0, renderEndIdx).map((word, wIdx) => {
              const isPast = wIdx < currentWordIndex;
              const isCurrent = wIdx === currentWordIndex;
              const typedForWord = isPast
                ? committedWords[wIdx] || ''
                : isCurrent
                ? currentInput
                : '';

              const isPastWrong = isPast && typedForWord !== word;
              const extraChars =
                (isPast || isCurrent) && typedForWord.length > word.length
                  ? typedForWord.slice(word.length)
                  : '';

              return (
                <span
                  key={wIdx}
                  className={`inline-flex items-baseline rounded px-0.5 ${
                    isCurrent
                      ? 'bg-blue-50/90 dark:bg-blue-950/35'
                      : isPastWrong
                      ? 'underline decoration-rose-500/80 decoration-2 underline-offset-4'
                      : ''
                  }`}
                >
                  {word.split('').map((ch, cIdx) => {
                    const isCaretTarget =
                      isCurrent && currentInput.length === cIdx;

                    let colorClass = 'text-slate-400 dark:text-slate-500';
                    if (isPast || (isCurrent && cIdx < typedForWord.length)) {
                      const tCh = typedForWord[cIdx];
                      if (tCh === undefined) {
                        colorClass = 'text-rose-400/80 dark:text-rose-500/70';
                      } else if (tCh === ch) {
                        colorClass = 'text-slate-900 dark:text-slate-100';
                      } else {
                        colorClass =
                          'text-rose-600 bg-rose-100/70 rounded-[2px] dark:text-rose-400 dark:bg-rose-950/60';
                      }
                    }

                    return (
                      <span
                        key={cIdx}
                        ref={isCaretTarget ? activeCaretAnchorRef : undefined}
                        className={colorClass}
                      >
                        {ch}
                      </span>
                    );
                  })}

                  {/* Extra overflow characters typed beyond expected word length */}
                  {extraChars.split('').map((ech, eIdx) => (
                    <span
                      key={`ex-${eIdx}`}
                      className="text-rose-600 bg-rose-100/80 rounded-[2px] dark:text-rose-400 dark:bg-rose-950/70"
                    >
                      {ech}
                    </span>
                  ))}

                  {/* Caret anchor at end of active word when typed >= expected length */}
                  {isCurrent && currentInput.length >= word.length && (
                    <span
                      ref={activeCaretAnchorRef}
                      className="inline-block w-0 h-[1em]"
                      aria-hidden="true"
                    />
                  )}
                </span>
              );
            })}
          </div>
        </div>

        {/* Bottom Shortcut & Guidance Bar */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
          <div className="flex items-center gap-2">
            {!started ? (
              <span>Start typing any character to begin the timer.</span>
            ) : (
              <span>
                Progress: Word {Math.min(currentWordIndex + 1, words.length)} of {words.length}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {tabArmed ? (
              <span className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white">
                <CornerDownLeft className="h-3.5 w-3.5" />
                Press Enter now to restart
              </span>
            ) : (
              <span>
                Shortcut:{' '}
                <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  Tab
                </kbd>{' '}
                +{' '}
                <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  Enter
                </kbd>{' '}
                to quick restart
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
