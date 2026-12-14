import React, { useEffect, useState } from 'react';
import { Moon, RotateCcw, Sun } from 'lucide-react';
import { DeltaQuiz } from './components/DeltaQuiz';
import { HabitBreaker } from './components/HabitBreaker';
import { HazardSimulator } from './components/HazardSimulator';
import { ReadinessDashboard } from './components/ReadinessDashboard';
import { ShowMeTellMe } from './components/ShowMeTellMe';
import {
  CoachState,
  DebriefEntry,
  ExaminerGradeResult,
  HazardAttempt,
  QuizQuestion,
  TabId,
} from './types/coach';
import { getDefaultCoachState, loadCoachState, saveCoachState } from './utils/storage';

const NAV_ITEMS: { id: TabId; label: string }[] = [
  { id: 'readiness', label: 'Readiness' },
  { id: 'quiz', label: 'Delta Quiz' },
  { id: 'hazard', label: 'Hazard Clips' },
  { id: 'show-me-tell-me', label: 'Show / Tell Me' },
  { id: 'habits', label: 'Habit Breaker' },
];

export default function App() {
  const [state, setState] = useState<CoachState>(() => loadCoachState());
  const [activeTab, setActiveTab] = useState<TabId>('readiness');
  const [autoDrillWeak, setAutoDrillWeak] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  // Persist all user progress to localStorage
  useEffect(() => {
    saveCoachState(state);
  }, [state]);

  const toggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleUpdateDates = (field: 'theoryDate' | 'practicalDate', value: string) => {
    setState((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleRecordQuizAnswer = (question: QuizQuestion, isCorrect: boolean) => {
    setState((prev) => {
      const prevCat = prev.quizStats.categoryStats[question.category] ?? {
        attempted: 0,
        correct: 0,
      };
      return {
        ...prev,
        quizStats: {
          ...prev.quizStats,
          totalAttempted: prev.quizStats.totalAttempted + 1,
          totalCorrect: prev.quizStats.totalCorrect + (isCorrect ? 1 : 0),
          categoryStats: {
            ...prev.quizStats.categoryStats,
            [question.category]: {
              attempted: prevCat.attempted + 1,
              correct: prevCat.correct + (isCorrect ? 1 : 0),
            },
          },
        },
      };
    });
  };

  const handleAppendTopics = (topics: string[]) => {
    setState((prev) => ({
      ...prev,
      quizStats: {
        ...prev.quizStats,
        recentTopics: [...topics, ...prev.quizStats.recentTopics].slice(0, 20),
      },
    }));
  };

  const handleSaveHazardAttempt = (attempt: HazardAttempt) => {
    setState((prev) => {
      const existing = prev.hazardAttempts[attempt.clipId];
      // Keep highest score attempt for readiness, or latest if tied
      const best =
        existing && existing.score > attempt.score ? existing : attempt;
      return {
        ...prev,
        hazardAttempts: {
          ...prev.hazardAttempts,
          [attempt.clipId]: best,
        },
      };
    });
  };

  const handleToggleStudied = (id: string) => {
    setState((prev) => {
      const exists = prev.studiedShowTellIds.includes(id);
      return {
        ...prev,
        studiedShowTellIds: exists
          ? prev.studiedShowTellIds.filter((x) => x !== id)
          : [...prev.studiedShowTellIds, id],
      };
    });
  };

  const handleSaveExaminerGrade = (grade: ExaminerGradeResult) => {
    setState((prev) => ({
      ...prev,
      examinerGrades: {
        ...prev.examinerGrades,
        [grade.questionId]: grade,
      },
    }));
  };

  const handleToggleHabit = (id: string) => {
    setState((prev) => {
      const exists = prev.checkedHabitIds.includes(id);
      return {
        ...prev,
        checkedHabitIds: exists
          ? prev.checkedHabitIds.filter((x) => x !== id)
          : [...prev.checkedHabitIds, id],
      };
    });
  };

  const handleAddDebrief = (entry: DebriefEntry) => {
    setState((prev) => ({
      ...prev,
      debriefHistory: [entry, ...prev.debriefHistory].slice(0, 20),
    }));
  };

  const selectTab = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleResetProgress = () => {
    const fresh = getDefaultCoachState();
    fresh.theme = state.theme;
    setState(fresh);
    setConfirmReset(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => selectTab('readiness')}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
          >
            UK Driving Retest Coach
          </button>

          {/* Zone 2: Desktop Single-Line Navigation */}
          <nav aria-label="Primary modules" className="hidden md:flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`py-1 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    active
                      ? 'border-sky-600 text-sky-700 dark:border-sky-400 dark:text-sky-400'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme Toggle Action */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${state.theme === 'dark' ? 'light' : 'dark'} mode`}
            data-testid="theme-toggle"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0 transition-colors"
          >
            {state.theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-slate-700" />
                <span>Dark Mode</span>
              </>
            )}
          </button>
        </div>

        {/* Mobile Compact Horizontal Nav Strip (keeps header + nav compact <= 15% mobile height) */}
        <nav
          aria-label="Mobile modules"
          className="md:hidden border-t border-slate-200 dark:border-slate-800 px-2 py-1.5 flex items-center justify-between gap-1 overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            const shortLabel =
              item.id === 'show-me-tell-me'
                ? 'Show / Tell'
                : item.id === 'hazard'
                  ? 'Hazards'
                  : item.id === 'habits'
                    ? 'Habits'
                    : item.label;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`px-2.5 py-1.5 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {shortLabel}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 md:py-8">
        {activeTab === 'readiness' && (
          <ReadinessDashboard
            state={state}
            onUpdateDates={handleUpdateDates}
            onNavigateTab={selectTab}
            onDrillWeakAreas={() => {
              setAutoDrillWeak(true);
              selectTab('quiz');
            }}
          />
        )}

        {activeTab === 'quiz' && (
          <DeltaQuiz
            categoryStats={state.quizStats.categoryStats}
            recentTopics={state.quizStats.recentTopics}
            autoDrillWeak={autoDrillWeak}
            onConsumeAutoDrill={() => setAutoDrillWeak(false)}
            onRecordAnswer={handleRecordQuizAnswer}
            onAppendTopics={handleAppendTopics}
          />
        )}

        {activeTab === 'hazard' && (
          <HazardSimulator
            attempts={state.hazardAttempts}
            theme={state.theme}
            onSaveAttempt={handleSaveHazardAttempt}
          />
        )}

        {activeTab === 'show-me-tell-me' && (
          <ShowMeTellMe
            studiedIds={state.studiedShowTellIds}
            examinerGrades={state.examinerGrades}
            onToggleStudied={handleToggleStudied}
            onSaveGrade={handleSaveExaminerGrade}
          />
        )}

        {activeTab === 'habits' && (
          <HabitBreaker
            checkedHabitIds={state.checkedHabitIds}
            debriefHistory={state.debriefHistory}
            onToggleHabit={handleToggleHabit}
            onAddDebrief={handleAddDebrief}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>
            UK Driving Retest Coach (1987 to 2026) · DVSA Highway Code Rules H1–H3 &amp; Practical Prep · Progress saved locally
          </span>

          <div className="flex items-center gap-3 shrink-0">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 font-medium"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Progress
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-red-600 dark:text-red-400 font-medium">Clear saved scores?</span>
                <button
                  type="button"
                  onClick={handleResetProgress}
                  className="px-2.5 py-1 rounded bg-red-600 text-white font-semibold"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
