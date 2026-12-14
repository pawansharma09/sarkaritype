import React from 'react';
import { BarChart3, Keyboard, Moon, ShieldCheck, Sun, Volume2, VolumeX } from 'lucide-react';
import { ActiveTab, AppMode, ThemeMode } from '../types/typing';

interface HeaderProps {
  mode: AppMode;
  activeTab: ActiveTab;
  theme: ThemeMode;
  soundEnabled: boolean;
  onSelectMode: (mode: AppMode) => void;
  onSelectTab: (tab: ActiveTab) => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  mode,
  activeTab,
  theme,
  soundEnabled,
  onSelectMode,
  onSelectTab,
  onToggleTheme,
  onToggleSound,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0B0F17]/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => onSelectTab('workspace')}
          className="flex items-center gap-2.5 text-left focus:outline-none group"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20 transition-transform group-hover:scale-[1.03]">
            <Keyboard className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Sarkari<span className="text-blue-600 dark:text-blue-400">Type</span>
            </span>
          </div>
        </button>

        {/* Prominent Center Mode Switcher */}
        <nav
          aria-label="Primary Mode Switcher"
          className="flex items-center rounded-xl border border-slate-200 bg-slate-100/90 p-1 dark:border-slate-800 dark:bg-slate-900/90"
        >
          <button
            type="button"
            onClick={() => {
              onSelectTab('workspace');
              onSelectMode('practice');
            }}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all ${
              activeTab === 'workspace' && mode === 'practice'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Keyboard className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <span>Practice Mode</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectTab('workspace');
              onSelectMode('exam');
            }}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all ${
              activeTab === 'workspace' && mode === 'exam'
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/25'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Gov Exam Mode</span>
          </button>
        </nav>

        {/* Right Controls: Progress Tab, Sound, Theme */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectTab(activeTab === 'progress' ? 'workspace' : 'progress')}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
              activeTab === 'progress'
                ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-300'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            <span className="hidden sm:inline">Progress</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? 'Mute key-click audio' : 'Enable key-click audio'}
            aria-label={soundEnabled ? 'Mute key-click audio' : 'Enable key-click audio'}
            className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
              soundEnabled
                ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                : 'border-slate-200 bg-slate-100 text-slate-400 hover:text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-500'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to Light theme' : 'Switch to Dark theme'}
            aria-label={theme === 'dark' ? 'Switch to Light theme' : 'Switch to Dark theme'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
