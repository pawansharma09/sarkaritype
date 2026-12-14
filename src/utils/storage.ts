import { Passage, PersistedStore, SavedSessionSummary, TestEvaluationResult, ThemeMode } from '../types/typing';

const STORE_KEY = 'sarkaritype_store_v1';
const THEME_KEY = 'sarkaritype_theme';

function getDefaultTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

export function loadStore(): PersistedStore {
  const defaultStore: PersistedStore = {
    theme: getDefaultTheme(),
    soundEnabled: true,
    history: [],
    weakKeyTotals: {},
    customPassages: [],
  };

  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultStore;
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;
    return {
      theme: parsed.theme === 'dark' || parsed.theme === 'light' ? parsed.theme : defaultStore.theme,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      history: Array.isArray(parsed.history) ? parsed.history : [],
      weakKeyTotals: parsed.weakKeyTotals && typeof parsed.weakKeyTotals === 'object' ? parsed.weakKeyTotals : {},
      customPassages: Array.isArray(parsed.customPassages) ? parsed.customPassages : [],
    };
  } catch {
    return defaultStore;
  }
}

export function saveStore(store: PersistedStore): void {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
    localStorage.setItem(THEME_KEY, store.theme);
  } catch {
    // Ignore quota or private-mode errors gracefully
  }
}

export function appendSessionResult(store: PersistedStore, result: TestEvaluationResult): PersistedStore {
  const summary: SavedSessionSummary = {
    id: result.id,
    timestamp: result.timestamp,
    mode: result.mode,
    examPreset: result.examPreset,
    passageTitle: result.passageTitle,
    netWpm: Number(result.netWpm.toFixed(1)),
    grossWpm: Number(result.grossWpm.toFixed(1)),
    accuracyPercent: Number(result.accuracyPercent.toFixed(1)),
    errorPercent: Number(result.errorPercent.toFixed(2)),
    keyDepressions: result.totalKeyDepressions,
    elapsedSeconds: result.elapsedSeconds,
    qualified: result.qualified,
    weakKeys: result.weakKeys,
  };

  const nextWeakTotals = { ...store.weakKeyTotals };
  for (const [key, count] of Object.entries(result.weakKeys)) {
    nextWeakTotals[key] = (nextWeakTotals[key] || 0) + count;
  }

  const nextStore: PersistedStore = {
    ...store,
    history: [...store.history, summary].slice(-200),
    weakKeyTotals: nextWeakTotals,
  };

  saveStore(nextStore);
  return nextStore;
}

export function resetHistoryInStore(store: PersistedStore): PersistedStore {
  const nextStore: PersistedStore = {
    ...store,
    history: [],
    weakKeyTotals: {},
  };
  saveStore(nextStore);
  return nextStore;
}

export function addCustomPassageToStore(store: PersistedStore, passage: Passage): PersistedStore {
  const nextStore: PersistedStore = {
    ...store,
    customPassages: [passage, ...store.customPassages.filter((p) => p.id !== passage.id)].slice(0, 20),
  };
  saveStore(nextStore);
  return nextStore;
}
