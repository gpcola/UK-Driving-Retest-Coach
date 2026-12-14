import React from 'react';
import { ArrowRight, Calendar, CheckCircle2, Clock, Compass, ShieldCheck, Target } from 'lucide-react';
import { CoachState, TabId } from '../types/coach';
import {
  buildStudyPlan,
  calculateReadiness,
  getWeakCategories,
} from '../utils/scoring';
import { SHOW_TELL_QUESTIONS } from '../data/showTellData';
import { HABIT_CHECKLIST_ITEMS } from '../data/habitChecklist';
import { HAZARD_CLIPS } from '../data/hazardClips';

interface ReadinessDashboardProps {
  state: CoachState;
  onUpdateDates: (field: 'theoryDate' | 'practicalDate', value: string) => void;
  onNavigateTab: (tab: TabId) => void;
  onDrillWeakAreas: () => void;
}

export const ReadinessDashboard: React.FC<ReadinessDashboardProps> = ({
  state,
  onUpdateDates,
  onNavigateTab,
  onDrillWeakAreas,
}) => {
  const readiness = calculateReadiness(
    state,
    SHOW_TELL_QUESTIONS.length,
    HABIT_CHECKLIST_ITEMS.length,
    HAZARD_CLIPS.length
  );
  const weakAreas = getWeakCategories(state.quizStats.categoryStats);
  const plan = buildStudyPlan(
    state.theoryDate,
    state.practicalDate,
    new Date(),
    readiness,
    weakAreas
  );

  const pillars = [
    {
      label: '1987 vs. 2026 Delta Quiz',
      weight: '35% weight',
      scorePct: readiness.quizScorePct,
      detail: `${state.quizStats.totalCorrect}/${state.quizStats.totalAttempted} correct`,
      tab: 'quiz' as TabId,
    },
    {
      label: 'Hazard Perception Timing',
      weight: '25% weight',
      scorePct: readiness.hazardScorePct,
      detail: `${readiness.hazardAverageOutOf5}/5 avg (${readiness.clipsCompleted}/${HAZARD_CLIPS.length} clips)`,
      tab: 'hazard' as TabId,
    },
    {
      label: 'Show Me, Tell Me Mastery',
      weight: '15% weight',
      scorePct: readiness.showTellScorePct,
      detail: `${state.studiedShowTellIds.length}/${SHOW_TELL_QUESTIONS.length} cards studied`,
      tab: 'show-me-tell-me' as TabId,
    },
    {
      label: '1980s Habit Breaker & Car Check',
      weight: '25% weight',
      scorePct: readiness.habitScorePct,
      detail: `${state.checkedHabitIds.length}/${HABIT_CHECKLIST_ITEMS.length} checks verified`,
      tab: 'habits' as TabId,
    },
  ];

  const formatCountdown = (days: number | null) => {
    if (days === null) return 'Not scheduled';
    if (days < 0) return `${Math.abs(days)}d ago`;
    if (days === 0) return 'Test day today';
    return `${days} day${days === 1 ? '' : 's'} left`;
  };

  return (
    <div className="space-y-8" data-testid="readiness-dashboard">
      {/* Hero Readiness Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              DVSA Retest Preparation · Passed 1987 → Retaking 2026
            </p>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mt-1.5 text-balance">
              First-Time Pass Readiness Score
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-xl leading-relaxed">
              Combines modern Highway Code delta accuracy, hazard perception restraint, Show Me / Tell Me recall, and breaking ingrained 1980s driving habits.
            </p>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-6 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div>
              <div className="flex items-baseline gap-2">
                <span
                  className="text-5xl font-extrabold font-mono-tabular tracking-tight text-slate-900 dark:text-slate-100"
                  data-testid="overall-readiness-score"
                >
                  {readiness.overallScore}%
                </span>
                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  / 100%
                </span>
              </div>
              <div className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 dark:text-sky-400">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Status: {readiness.tierLabel}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onDrillWeakAreas}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <Target className="w-4 h-4" />
                Drill Weak Areas
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('hazard')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
              >
                Practise Hazard Clips
              </button>
            </div>
          </div>
        </div>

        {/* Target Test Dates & Countdown */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100">
              <Calendar className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
              <h2 className="text-base font-semibold">Target DVSA Test Countdown</h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Dates save automatically in your browser to tailor daily study intensity.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                Theory Test Date
              </span>
              <input
                type="date"
                value={state.theoryDate}
                onChange={(e) => onUpdateDates('theoryDate', e.target.value)}
                aria-label="Target Theory Test Date"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 font-mono-tabular focus:outline-2 focus:outline-sky-600"
              />
              <span
                className="text-xs font-mono-tabular text-sky-700 dark:text-sky-400 block"
                data-testid="theory-countdown"
              >
                {formatCountdown(plan.theoryDaysLeft)}
              </span>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                Practical Test Date
              </span>
              <input
                type="date"
                value={state.practicalDate}
                onChange={(e) => onUpdateDates('practicalDate', e.target.value)}
                aria-label="Target Practical Test Date"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 font-mono-tabular focus:outline-2 focus:outline-sky-600"
              />
              <span
                className="text-xs font-mono-tabular text-sky-700 dark:text-sky-400 block"
                data-testid="practical-countdown"
              >
                {formatCountdown(plan.practicalDaysLeft)}
              </span>
            </label>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              {plan.urgencyLabel}
            </span>
            <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
              {plan.dailyMinutes} mins / day
            </span>
          </div>
        </div>
      </section>

      {/* 4-Column Readiness Pillars */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {pillars.map((pillar) => (
          <button
            key={pillar.label}
            type="button"
            onClick={() => onNavigateTab(pillar.tab)}
            className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-sky-500/60 transition-colors flex flex-col justify-between gap-4"
          >
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{pillar.weight}</p>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                {pillar.label}
              </h3>
            </div>
            <div className="space-y-2 w-full">
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold font-mono-tabular text-slate-900 dark:text-slate-100">
                  {pillar.scorePct}%
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                  {pillar.detail}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-sky-600 dark:bg-sky-500 transition-[width] duration-300"
                  style={{ width: `${pillar.scorePct}%` }}
                />
              </div>
            </div>
          </button>
        ))}
      </section>

      {/* Daily Study Plan + 1987-vs-2026 Delta Accuracy */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Today&apos;s Guided Study Plan
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Prioritised automatically from your weakest scores and upcoming dates
              </p>
            </div>
            <Compass className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" />
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {plan.todayTasks.map((item) => (
              <div
                key={item.id}
                className="py-3.5 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
                    {item.moduleLabel}
                  </p>
                  <p className="text-sm text-slate-800 dark:text-slate-200 mt-0.5">
                    {item.task}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab(item.targetTab)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  Open
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              2026 Syllabus Category Mastery
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Target 80%+ across all post-1987 rule changes
            </p>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {weakAreas.map((area) => (
              <div
                key={area.category}
                className="py-3 flex items-center justify-between gap-4 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
                    {area.category}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                    {area.attempted === 0
                      ? 'Not yet tested'
                      : `${area.correct} / ${area.attempted} correct`}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  {area.accuracyPct !== null ? (
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-mono-tabular font-semibold ${
                        area.accuracyPct >= 80
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {area.accuracyPct >= 80 && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {area.accuracyPct}%
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400 dark:text-slate-500">Pending</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
