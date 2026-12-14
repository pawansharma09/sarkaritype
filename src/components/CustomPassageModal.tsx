import React, { useState } from 'react';
import { FilePlus2, X } from 'lucide-react';
import { countKeyDepressions, countWords } from '../data/passages';
import { Passage } from '../types/typing';

interface CustomPassageModalProps {
  isOpen: boolean;
  onSave: (passage: Passage) => void;
  onClose: () => void;
}

function normalizeTextForKeyboard(raw: string): string {
  return raw
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export const CustomPassageModal: React.FC<CustomPassageModalProps> = ({
  isOpen,
  onSave,
  onClose,
}) => {
  const [title, setTitle] = useState('');
  const [rawText, setRawText] = useState('');
  const [normalizeQuotes, setNormalizeQuotes] = useState(true);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const processedText = normalizeQuotes ? normalizeTextForKeyboard(rawText) : rawText.trim();
  const wordCount = countWords(processedText);
  const kdCount = countKeyDepressions(processedText);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (wordCount < 15) {
      setError('Please enter at least 15 words so the passage can be accurately timed and scored.');
      return;
    }
    const cleanTitle = title.trim() || `Custom Passage (${wordCount} words)`;
    const passage: Passage = {
      id: `custom-${Date.now()}`,
      title: cleanTitle,
      category: 'Government Schemes & Public Policy',
      difficulty: 'Standard',
      text: processedText,
      isCustom: true,
    };
    onSave(passage);
    setTitle('');
    setRawText('');
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Paste Custom Passage"
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <FilePlus2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Paste Custom Passage
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Practice with your own editorial, court judgement, or exam paragraph
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Passage Title (Optional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Editorial Practice or Previous Year Set"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Passage Text
              </label>
              <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                {wordCount} words &middot; {kdCount.toLocaleString()} key depressions
              </span>
            </div>
            <textarea
              rows={8}
              value={rawText}
              onChange={(e) => {
                setRawText(e.target.value);
                if (error) setError('');
              }}
              placeholder="Paste or type your custom passage here..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={normalizeQuotes}
              onChange={(e) => setNormalizeQuotes(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>Convert curly quotes and typographic dashes to standard keyboard characters</span>
          </label>

          {error && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none"
            >
              Load Passage
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
