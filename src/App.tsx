import { useCallback, useEffect, useMemo, useState } from 'react';
import { ConfigBar } from './components/ConfigBar';
import { CustomPassageModal } from './components/CustomPassageModal';
import { ExamSimulatorView } from './components/ExamSimulatorView';
import { Header } from './components/Header';
import { PassageModal } from './components/PassageModal';
import { PracticeView } from './components/PracticeView';
import { ProgressView } from './components/ProgressView';
import { ResultScreen } from './components/ResultScreen';
import { BUILTIN_PASSAGES, EXAM_PRESETS } from './data/passages';
import {
  ActiveTab,
  AppMode,
  CglThresholdMode,
  CustomDurationMinutes,
  ExamPresetId,
  ExamStrictnessConfig,
  Passage,
  PersistedStore,
  PracticeDurationMinutes,
  TestEvaluationResult,
} from './types/typing';
import { evaluateTypingTest } from './utils/scoringEngine';
import { soundEngine } from './utils/soundEngine';
import {
  addCustomPassageToStore,
  appendSessionResult,
  loadStore,
  resetHistoryInStore,
  saveStore,
} from './utils/storage';
import { generateWeakKeyDrillPassage } from './utils/weakKeyDrill';

const DEFAULT_STRICTNESS: ExamStrictnessConfig = {
  backspaceMode: 'disabled',
  disableHighlighting: true,
  blindMode: true,
  maskTypedText: false,
  manualScrollOnly: true,
  ambientNoise: false,
};

export function App() {
  const [store, setStore] = useState<PersistedStore>(() => loadStore());
  const [mode, setMode] = useState<AppMode>('practice');
  const [activeTab, setActiveTab] = useState<ActiveTab>('workspace');

  const [practiceDuration, setPracticeDuration] = useState<PracticeDurationMinutes>(2);
  const [examPreset, setExamPreset] = useState<ExamPresetId>('ssc-cgl');
  const [cglThresholdMode, setCglThresholdMode] = useState<CglThresholdMode>('strict');
  const [customDuration, setCustomDuration] = useState<CustomDurationMinutes>(5);
  const [strictness, setStrictness] = useState<ExamStrictnessConfig>(DEFAULT_STRICTNESS);

  const [selectedPassage, setSelectedPassage] = useState<Passage>(BUILTIN_PASSAGES[0]);
  const [isTestActive, setIsTestActive] = useState(false);
  const [lastResult, setLastResult] = useState<TestEvaluationResult | null>(null);
  const [sessionKey, setSessionKey] = useState(0);

  const [passageModalOpen, setPassageModalOpen] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);

  const allPassages = useMemo(
    () => [...store.customPassages, ...BUILTIN_PASSAGES],
    [store.customPassages]
  );

  // Sync dark class cleanly
  useEffect(() => {
    document.documentElement.classList.toggle('dark', store.theme === 'dark');
  }, [store.theme]);

  // Stop ambient noise if leaving exam workspace
  useEffect(() => {
    if (mode !== 'exam' || activeTab !== 'workspace' || lastResult !== null) {
      soundEngine.stopAmbientHallNoise();
    }
  }, [mode, activeTab, lastResult]);

  const handleToggleTheme = () => {
    setStore((prev) => {
      const next: PersistedStore = {
        ...prev,
        theme: prev.theme === 'dark' ? 'light' : 'dark',
      };
      saveStore(next);
      return next;
    });
  };

  const handleToggleSound = () => {
    setStore((prev) => {
      const next: PersistedStore = {
        ...prev,
        soundEnabled: !prev.soundEnabled,
      };
      saveStore(next);
      return next;
    });
  };

  const handleSelectMode = (nextMode: AppMode) => {
    soundEngine.stopAmbientHallNoise();
    setMode(nextMode);
    setLastResult(null);
    setIsTestActive(false);
    setSessionKey((k) => k + 1);
  };

  const handleSelectTab = (tab: ActiveTab) => {
    if (tab !== 'workspace') {
      soundEngine.stopAmbientHallNoise();
      setIsTestActive(false);
    }
    setActiveTab(tab);
  };

  const handleUpdateStrictness = (patch: Partial<ExamStrictnessConfig>) => {
    setStrictness((prev) => ({ ...prev, ...patch }));
  };

  const activeExamDurationMinutes =
    examPreset === 'custom' ? customDuration : EXAM_PRESETS[examPreset].durationMinutes;

  const handleCompleteTest = useCallback(
    (payload: {
      typedText: string;
      elapsedSeconds: number;
      totalKeyDepressions: number;
      liveWeakKeys?: Record<string, number>;
    }) => {
      soundEngine.stopAmbientHallNoise();
      const durationAllocatedSeconds =
        mode === 'practice' ? practiceDuration * 60 : activeExamDurationMinutes * 60;

      const evaluated = evaluateTypingTest({
        mode,
        examPreset,
        cglThresholdMode,
        passageId: selectedPassage.id,
        passageTitle: selectedPassage.title,
        referenceText: selectedPassage.text,
        typedText: payload.typedText,
        durationAllocatedSeconds,
        elapsedSeconds: payload.elapsedSeconds,
        totalKeyDepressions: payload.totalKeyDepressions,
        liveWeakKeys: payload.liveWeakKeys,
        strictnessUsed: mode === 'exam' ? { ...strictness } : undefined,
      });

      setIsTestActive(false);
      setLastResult(evaluated);
      setStore((prev) => appendSessionResult(prev, evaluated));
    },
    [
      mode,
      practiceDuration,
      activeExamDurationMinutes,
      examPreset,
      cglThresholdMode,
      selectedPassage,
      strictness,
    ]
  );

  const handleRetrySamePassage = () => {
    setLastResult(null);
    setIsTestActive(false);
    setSessionKey((k) => k + 1);
  };

  const handleChooseAnotherPassage = () => {
    const idx = BUILTIN_PASSAGES.findIndex((p) => p.id === selectedPassage.id);
    const nextPassage =
      idx >= 0 ? BUILTIN_PASSAGES[(idx + 1) % BUILTIN_PASSAGES.length] : BUILTIN_PASSAGES[0];
    setSelectedPassage(nextPassage);
    setLastResult(null);
    setIsTestActive(false);
    setSessionKey((k) => k + 1);
  };

  const handlePracticeWeakKeys = (weakKeys: Record<string, number>) => {
    const drill = generateWeakKeyDrillPassage(weakKeys);
    setSelectedPassage(drill);
    setMode('practice');
    setPracticeDuration(2);
    setActiveTab('workspace');
    setLastResult(null);
    setIsTestActive(false);
    setSessionKey((k) => k + 1);
  };

  const handleSaveCustomPassage = (passage: Passage) => {
    setStore((prev) => addCustomPassageToStore(prev, passage));
    setSelectedPassage(passage);
    setLastResult(null);
    setIsTestActive(false);
    setSessionKey((k) => k + 1);
  };

  const handleResetHistory = () => {
    setStore((prev) => resetHistoryInStore(prev));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#0B0F17] dark:text-slate-100">
      <Header
        mode={mode}
        activeTab={activeTab}
        theme={store.theme}
        soundEnabled={store.soundEnabled}
        onSelectMode={handleSelectMode}
        onSelectTab={handleSelectTab}
        onToggleTheme={handleToggleTheme}
        onToggleSound={handleToggleSound}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        {activeTab === 'progress' ? (
          <ProgressView
            history={store.history}
            weakKeyTotals={store.weakKeyTotals}
            onResetHistory={handleResetHistory}
            onPracticeWeakKeys={handlePracticeWeakKeys}
            onStartTyping={() => {
              setActiveTab('workspace');
              setLastResult(null);
            }}
          />
        ) : lastResult ? (
          <ResultScreen
            result={lastResult}
            onRetrySamePassage={handleRetrySamePassage}
            onPracticeWeakKeys={handlePracticeWeakKeys}
            onChooseAnotherPassage={handleChooseAnotherPassage}
          />
        ) : (
          <div className="space-y-4">
            <ConfigBar
              mode={mode}
              isTestActive={isTestActive}
              passage={selectedPassage}
              practiceDuration={practiceDuration}
              examPreset={examPreset}
              cglThresholdMode={cglThresholdMode}
              customDuration={customDuration}
              strictness={strictness}
              onChangePracticeDuration={(m) => {
                setPracticeDuration(m);
                setSessionKey((k) => k + 1);
              }}
              onChangeExamPreset={(p) => {
                setExamPreset(p);
                setSessionKey((k) => k + 1);
              }}
              onChangeCglThreshold={setCglThresholdMode}
              onChangeCustomDuration={(m) => {
                setCustomDuration(m);
                setSessionKey((k) => k + 1);
              }}
              onUpdateStrictness={handleUpdateStrictness}
              onOpenPassageModal={() => setPassageModalOpen(true)}
              onOpenCustomModal={() => setCustomModalOpen(true)}
            />

            {mode === 'practice' ? (
              <PracticeView
                key={`practice-${sessionKey}-${selectedPassage.id}-${practiceDuration}`}
                passage={selectedPassage}
                durationMinutes={practiceDuration}
                soundEnabled={store.soundEnabled}
                isTestActive={isTestActive}
                onActiveChange={setIsTestActive}
                onComplete={handleCompleteTest}
              />
            ) : (
              <ExamSimulatorView
                key={`exam-${sessionKey}-${selectedPassage.id}-${examPreset}-${activeExamDurationMinutes}`}
                passage={selectedPassage}
                examPreset={examPreset}
                durationMinutes={activeExamDurationMinutes}
                strictness={strictness}
                soundEnabled={store.soundEnabled}
                onUpdateStrictness={handleUpdateStrictness}
                onActiveChange={setIsTestActive}
                onComplete={handleCompleteTest}
              />
            )}
          </div>
        )}
      </main>

      <PassageModal
        isOpen={passageModalOpen}
        passages={allPassages}
        selectedPassageId={selectedPassage.id}
        onSelect={(p) => {
          setSelectedPassage(p);
          setLastResult(null);
          setIsTestActive(false);
          setSessionKey((k) => k + 1);
        }}
        onClose={() => setPassageModalOpen(false)}
      />

      <CustomPassageModal
        isOpen={customModalOpen}
        onSave={handleSaveCustomPassage}
        onClose={() => setCustomModalOpen(false)}
      />
    </div>
  );
}

export default App;
