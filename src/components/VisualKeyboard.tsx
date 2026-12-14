import React, { useMemo } from 'react';

interface VisualKeyboardProps {
  weakKeys: Record<string, number>;
}

interface KeyDef {
  id: string;
  label: string;
  subLabel?: string;
  widthClass?: string;
  aliases?: string[];
}

const KEY_ROWS: KeyDef[][] = [
  [
    { id: '`', label: '`', subLabel: '~', aliases: ['~'] },
    { id: '1', label: '1', subLabel: '!', aliases: ['!'] },
    { id: '2', label: '2', subLabel: '@', aliases: ['@'] },
    { id: '3', label: '3', subLabel: '#', aliases: ['#'] },
    { id: '4', label: '4', subLabel: '$', aliases: ['$'] },
    { id: '5', label: '5', subLabel: '%', aliases: ['%'] },
    { id: '6', label: '6', subLabel: '^', aliases: ['^'] },
    { id: '7', label: '7', subLabel: '&', aliases: ['&'] },
    { id: '8', label: '8', subLabel: '*', aliases: ['*'] },
    { id: '9', label: '9', subLabel: '(', aliases: ['('] },
    { id: '0', label: '0', subLabel: ')', aliases: [')'] },
    { id: '-', label: '-', subLabel: '_', aliases: ['_'] },
    { id: '=', label: '=', subLabel: '+', aliases: ['+'] },
  ],
  [
    { id: 'q', label: 'Q' },
    { id: 'w', label: 'W' },
    { id: 'e', label: 'E' },
    { id: 'r', label: 'R' },
    { id: 't', label: 'T' },
    { id: 'y', label: 'Y' },
    { id: 'u', label: 'U' },
    { id: 'i', label: 'I' },
    { id: 'o', label: 'O' },
    { id: 'p', label: 'P' },
    { id: '[', label: '[', subLabel: '{', aliases: ['{'] },
    { id: ']', label: ']', subLabel: '}', aliases: ['}'] },
    { id: '\\', label: '\\', subLabel: '|', aliases: ['|'] },
  ],
  [
    { id: 'a', label: 'A' },
    { id: 's', label: 'S' },
    { id: 'd', label: 'D' },
    { id: 'f', label: 'F' },
    { id: 'g', label: 'G' },
    { id: 'h', label: 'H' },
    { id: 'j', label: 'J' },
    { id: 'k', label: 'K' },
    { id: 'l', label: 'L' },
    { id: ';', label: ';', subLabel: ':', aliases: [':'] },
    { id: "'", label: "'", subLabel: '"', aliases: ['"'] },
  ],
  [
    { id: 'Shift', label: 'Shift', widthClass: 'w-20 sm:w-24' },
    { id: 'z', label: 'Z' },
    { id: 'x', label: 'X' },
    { id: 'c', label: 'C' },
    { id: 'v', label: 'V' },
    { id: 'b', label: 'B' },
    { id: 'n', label: 'N' },
    { id: 'm', label: 'M' },
    { id: ',', label: ',', subLabel: '<', aliases: ['<'] },
    { id: '.', label: '.', subLabel: '>', aliases: ['>'] },
    { id: '/', label: '/', subLabel: '?', aliases: ['?'] },
    { id: 'Shift-R', label: 'Shift', widthClass: 'w-20 sm:w-24', aliases: ['Shift'] },
  ],
  [{ id: 'Space', label: 'Spacebar', widthClass: 'w-56 sm:w-72' }],
];

export const VisualKeyboard: React.FC<VisualKeyboardProps> = ({ weakKeys }) => {
  const { physicalCounts, maxCount, topWeakList } = useMemo(() => {
    const counts: Record<string, number> = {};

    const aliasLookup: Record<string, string> = {};
    for (const row of KEY_ROWS) {
      for (const k of row) {
        if (k.aliases) {
          for (const al of k.aliases) {
            if (k.id !== 'Shift-R') aliasLookup[al] = k.id;
          }
        }
      }
    }

    for (const [rawKey, val] of Object.entries(weakKeys)) {
      if (!val || val <= 0) continue;
      const mapped = aliasLookup[rawKey] || rawKey;
      counts[mapped] = (counts[mapped] || 0) + val;
    }

    let max = 0;
    for (const v of Object.values(counts)) {
      if (v > max) max = v;
    }

    const top = Object.entries(weakKeys)
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    return { physicalCounts: counts, maxCount: max, topWeakList: top };
  }, [weakKeys]);

  const getKeyStyle = (keyDef: KeyDef) => {
    const lookupId = keyDef.id === 'Shift-R' ? 'Shift' : keyDef.id;
    const count = physicalCounts[lookupId] || 0;
    if (count === 0 || maxCount === 0) {
      return {
        count: 0,
        classes:
          'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700/80 dark:bg-slate-800/70 dark:text-slate-300',
      };
    }

    const ratio = count / maxCount;
    if (ratio >= 0.65) {
      return {
        count,
        classes:
          'border-rose-500 bg-rose-500 text-white shadow-sm shadow-rose-500/25 dark:border-rose-500 dark:bg-rose-600',
      };
    }
    if (ratio >= 0.35) {
      return {
        count,
        classes:
          'border-amber-400 bg-amber-100 text-amber-950 dark:border-amber-600 dark:bg-amber-950/70 dark:text-amber-200',
      };
    }
    return {
      count,
      classes:
        'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/35 dark:text-amber-300',
    };
  };

  return (
    <div className="space-y-4">
      {/* Top Weak Key Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Top Mistyped Keys:
        </span>
        {topWeakList.length === 0 ? (
          <span className="text-xs text-emerald-600 font-medium dark:text-emerald-400">
            Zero key-level mistakes detected in this session.
          </span>
        ) : (
          topWeakList.map(([keyLabel, cnt]) => (
            <span
              key={keyLabel}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 font-mono text-xs font-semibold text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300"
            >
              <span>{keyLabel === ' ' ? 'Space' : keyLabel}</span>
              <span className="rounded bg-rose-200/70 px-1 text-[10px] text-rose-900 dark:bg-rose-900/80 dark:text-rose-100">
                {cnt}
              </span>
            </span>
          ))
        )}
      </div>

      {/* QWERTY Heatmap */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex min-w-full flex-col items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100/70 p-3 sm:p-4 dark:border-slate-800 dark:bg-slate-950/70">
          {KEY_ROWS.map((row, rIdx) => (
            <div key={rIdx} className="flex items-center justify-center gap-1 sm:gap-1.5">
              {row.map((keyDef) => {
                const { count, classes } = getKeyStyle(keyDef);
                return (
                  <div
                    key={keyDef.id}
                    title={
                      count > 0
                        ? `Key "${keyDef.label}": ${count} mistype${count === 1 ? '' : 's'}`
                        : `Key "${keyDef.label}": 0 mistypes`
                    }
                    className={`relative flex h-9 sm:h-10 ${
                      keyDef.widthClass || 'w-8 sm:w-10'
                    } flex-col items-center justify-center rounded-lg border font-mono text-xs font-semibold transition-colors select-none ${classes}`}
                  >
                    {keyDef.subLabel && (
                      <span className="text-[9px] leading-none opacity-65">{keyDef.subLabel}</span>
                    )}
                    <span className="leading-none">{keyDef.label}</span>
                    {count > 0 && keyDef.id !== 'Shift-R' && (
                      <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-slate-900 px-1 text-[9px] font-bold text-white dark:bg-white dark:text-slate-900">
                        {count}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-end gap-4 text-[11px] text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800" />
          Clean
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-amber-300 dark:bg-amber-700" />
          Occasional Slip
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" />
          High Mistake Key
        </span>
      </div>
    </div>
  );
};
