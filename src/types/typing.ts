export type AppMode = 'practice' | 'exam';
export type ActiveTab = 'workspace' | 'progress';
export type ThemeMode = 'light' | 'dark';

export type ExamPresetId = 'ssc-cgl' | 'ssc-chsl' | 'rrb-ntpc' | 'custom';
export type CglThresholdMode = 'strict' | 'standard'; // strict <= 5% (CPT), standard <= 20%
export type BackspaceMode = 'disabled' | 'current-word' | 'allowed';
export type CustomDurationMinutes = 2 | 5 | 10 | 15;
export type PracticeDurationMinutes = 1 | 2 | 5 | 10 | 15;

export interface ExamStrictnessConfig {
  backspaceMode: BackspaceMode;
  disableHighlighting: boolean;
  blindMode: boolean; // Hides all live stats & live error feedback until timeout/submit
  maskTypedText: boolean; // Optional sub-toggle inside blind mode to mask typed chars as dots
  manualScrollOnly: boolean;
  ambientNoise: boolean;
}

export interface ExamPresetMeta {
  id: ExamPresetId;
  name: string;
  shortName: string;
  durationMinutes: number;
  targetDescription: string;
  speedRequirementText: string;
  errorThresholdText: string;
  minNetWpm: number;
  minKeyDepressions?: number;
  minWordsTyped?: number;
}

export type PassageCategory =
  | 'Government Schemes & Public Policy'
  | 'Indian Economy, Banking & Union Budget'
  | 'Railways, Infrastructure & Digital India'
  | 'Indian Constitution, Polity & Governance'
  | 'Science, Environment & Current Affairs'
  | 'Hard Exam Traps';

export interface Passage {
  id: string;
  title: string;
  category: PassageCategory;
  difficulty: 'Standard' | 'Moderate' | 'Trap Heavy';
  text: string;
  isCustom?: boolean;
  isWeakKeyDrill?: boolean;
}

export type WordDiffStatus =
  | 'exact'
  | 'omitted'
  | 'extra'
  | 'substituted'
  | 'half-capitalization'
  | 'half-punctuation'
  | 'half-cap-punct'
  | 'half-spacing-merge'
  | 'half-spacing-split'
  | 'unreached';

export interface WordDiffItem {
  id: string;
  status: WordDiffStatus;
  expected: string;
  typed: string;
  fullPenalty: number; // 0 or 1
  halfPenalty: number; // 0, 1, or 2
  reason: string;
  hasTrailingSpaceError?: boolean; // Extra consecutive spaces typed after this token
}

export interface PenaltyBreakdownStep {
  label: string;
  value: string;
  highlight?: boolean;
}

export interface TestEvaluationResult {
  id: string;
  timestamp: number;
  mode: AppMode;
  examPreset: ExamPresetId;
  cglThresholdMode: CglThresholdMode;
  passageId: string;
  passageTitle: string;
  durationAllocatedSeconds: number;
  elapsedSeconds: number;

  // Core typing metrics
  totalKeyDepressions: number;
  kdph: number; // Key Depressions Per Hour
  grossWpm: number; // (keystrokes / 5) / minutes
  wordGrossWpm: number; // typedWords / minutes
  netWpm: number;
  accuracyPercent: number;
  errorPercent: number;

  // Word counts
  referenceWordsTotal: number;
  evaluatedReferenceWords: number;
  typedWordsTotal: number;
  exactWordsCount: number;

  // Mistake counts
  fullMistakes: number;
  omittedCount: number;
  substitutedCount: number;
  extraWordCount: number;

  halfMistakes: number;
  capitalizationErrorCount: number;
  punctuationErrorCount: number;
  spacingErrorCount: number;

  totalWeightedMistakes: number; // full + 0.5 * half
  rrbExemptMistakes?: number;
  rrbChargeableMistakes?: number;
  rrbWordsDeducted?: number;

  // Qualification Verdict
  qualified: boolean;
  verdictTitle: string;
  verdictSubtitle: string;
  speedCheckPassed: boolean;
  accuracyCheckPassed: boolean;
  speedRequirementLabel: string;
  accuracyRequirementLabel: string;
  penaltySteps: PenaltyBreakdownStep[];

  // Detailed review & weak keys
  diffItems: WordDiffItem[];
  weakKeys: Record<string, number>;
  strictnessUsed?: ExamStrictnessConfig;
}

export interface SavedSessionSummary {
  id: string;
  timestamp: number;
  mode: AppMode;
  examPreset: ExamPresetId;
  passageTitle: string;
  netWpm: number;
  grossWpm: number;
  accuracyPercent: number;
  errorPercent: number;
  keyDepressions: number;
  elapsedSeconds: number;
  qualified: boolean;
  weakKeys: Record<string, number>;
}

export interface PersistedStore {
  theme: ThemeMode;
  soundEnabled: boolean;
  history: SavedSessionSummary[];
  weakKeyTotals: Record<string, number>;
  customPassages: Passage[];
}
