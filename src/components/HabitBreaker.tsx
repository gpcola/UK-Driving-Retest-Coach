import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  Send,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { HABIT_CHECKLIST_ITEMS } from '../data/habitChecklist';
import { DebriefEntry, HabitItem } from '../types/coach';

interface HabitBreakerProps {
  checkedHabitIds: string[];
  debriefHistory: DebriefEntry[];
  onToggleHabit: (id: string) => void;
  onAddDebrief: (entry: DebriefEntry) => void;
}

const GROUP_LABELS: Record<HabitItem['group'], string> = {
  observations: 'Observations, Blind Spots & Rule H2',
  control: 'Clutch, Coasting & Steering Control',
  navigation: 'Sat Nav & Modern Road Compliance',
  'test-day-car': 'Legal Car Checklist for Test Day',
};

const ROAD_CONTEXTS = [
  'Multi-lane / Spiral Roundabout',
  'Side-Road Junction & Pedestrians',
  'Dual Carriageway / Smart Motorway',
  'Sat Nav Independent Driving',
  'Reversing Manoeuvre / Car Park',
  'Country Lane / Cyclists & Horses',
];

export const HabitBreaker: React.FC<HabitBreakerProps> = ({
  checkedHabitIds,
  debriefHistory,
  onToggleHabit,
  onAddDebrief,
}) => {
  const [roadContext, setRoadContext] = useState(ROAD_CONTEXTS[0]);
  const [scenarioText, setScenarioText] = useState('');
  const [isAssessing, setIsAssessing] = useState(false);
  const [debriefError, setDebriefError] = useState<string | null>(null);

  const handleDebriefSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (scenarioText.trim().length < 8) {
      setDebriefError('Describe what happened at the junction or manoeuvre in at least a sentence.');
      return;
    }

    setIsAssessing(true);
    setDebriefError(null);
    try {
      const response = await fetch('/api/debrief/assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roadContext,
          scenarioDescription: scenarioText.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to assess practice drive.');
      }

      const entry: DebriefEntry = {
        id: `debrief-${Date.now()}`,
        timestamp: new Date().toISOString(),
        roadContext,
        scenarioDescription: scenarioText.trim(),
        classification: data.classification,
        faultCategory: data.faultCategory,
        dvsaReasoning: data.dvsaReasoning,
        habit1980sRootCause: data.habit1980sRootCause,
        actionableFix: data.actionableFix,
      };
      onAddDebrief(entry);
      setScenarioText('');
    } catch (err) {
      setDebriefError(err instanceof Error ? err.message : 'Unable to reach AI debrief examiner.');
    } finally {
      setIsAssessing(false);
    }
  };

  const renderClassificationBadge = (c: DebriefEntry['classification']) => {
    switch (c) {
      case 'PASS_SAFE':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            Pass Standard (Safe &amp; Legal)
          </span>
        );
      case 'DRIVING_FAULT':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400">
            <AlertTriangle className="w-4 h-4" />
            Driving Fault (Minor)
          </span>
        );
      case 'SERIOUS_FAULT':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700 dark:text-red-400">
            <XCircle className="w-4 h-4" />
            Serious Fault (Test Fail)
          </span>
        );
      case 'DANGEROUS_FAULT':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700 dark:text-red-400">
            <ShieldAlert className="w-4 h-4" />
            Dangerous Fault (Immediate Fail)
          </span>
        );
    }
  };

  const groups: HabitItem['group'][] = ['observations', 'control', 'navigation', 'test-day-car'];

  return (
    <div className="space-y-8" data-testid="habit-breaker">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            Practical Retest Audit · DL25 Examiner Debrief
          </p>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-100 mt-1">
            1980s Habit Breaker &amp; Mock Test Debrief
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            Experienced drivers fail most often on habitual shortcuts—missing shoulder checks, coasting, crossing lanes late, or turning up with a warning light.
          </p>
        </div>

        <div className="text-sm shrink-0">
          <span className="text-xs text-slate-500 dark:text-slate-400 block">Audit Progress</span>
          <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
            {checkedHabitIds.length} / {HABIT_CHECKLIST_ITEMS.length} verified
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Self-Audit Checklist */}
        <div className="lg:col-span-7 space-y-6">
          {groups.map((group) => {
            const items = HABIT_CHECKLIST_ITEMS.filter((i) => i.group === group);
            return (
              <section
                key={group}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
              >
                <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {GROUP_LABELS[group]}
                  </h2>
                  <ClipboardCheck className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                </div>

                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {items.map((item) => {
                    const checked = checkedHabitIds.includes(item.id);
                    return (
                      <label
                        key={item.id}
                        className="flex items-start gap-3.5 px-5 py-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleHabit(item.id)}
                          className="mt-1 h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-sky-600 focus:ring-sky-600 shrink-0"
                        />
                        <div className="min-w-0 space-y-1">
                          <span
                            className={`text-sm font-medium block ${
                              checked
                                ? 'text-emerald-800 dark:text-emerald-300'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {item.title}
                          </span>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            {item.detail}
                          </p>
                          <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
                            1980s Trap: {item.habit1987Trap}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        {/* Right: AI Mock Test Debrief */}
        <aside className="lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                AI Mock Test Debrief (DL25 Classifier)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Describe a tricky junction or mistake from your practice drive. Gemini classifies it under current DVSA marking guidelines.
              </p>
            </div>

            <form onSubmit={handleDebriefSubmit} className="space-y-3.5">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                  Road / Junction Context
                </span>
                <select
                  value={roadContext}
                  onChange={(e) => setRoadContext(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                >
                  {ROAD_CONTEXTS.map((ctx) => (
                    <option key={ctx} value={ctx}>
                      {ctx}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                  What happened on your drive?
                </span>
                <textarea
                  rows={4}
                  value={scenarioText}
                  onChange={(e) => setScenarioText(e.target.value)}
                  placeholder="e.g. On a spiral roundabout the sat nav told me to take the 3rd exit, I was in the left lane so I stayed in that lane and took the wrong exit safely instead of cutting across..."
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-sky-600"
                />
              </label>

              {debriefError && (
                <p className="text-xs text-red-600 dark:text-red-400 font-medium">{debriefError}</p>
              )}

              <button
                type="submit"
                disabled={isAssessing}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors disabled:opacity-50"
              >
                {isAssessing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {isAssessing ? 'Classifying Under DVSA Guidelines...' : 'Classify Practice Mistake'}
              </button>
            </form>
          </div>

          {/* Debrief History */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
            <div className="px-5 py-3.5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Debrief Log ({debriefHistory.length})
              </h3>
            </div>

            {debriefHistory.length === 0 ? (
              <div className="px-5 py-6 text-xs text-slate-500 dark:text-slate-400">
                No practice drive situations logged yet. Submit a junction or manoeuvre above to get your DVSA DL25 assessment.
              </div>
            ) : (
              debriefHistory.map((entry) => (
                <div key={entry.id} className="p-5 space-y-2.5" data-testid="debrief-entry">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {renderClassificationBadge(entry.classification)}
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {entry.faultCategory}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 italic">
                    &ldquo;{entry.scenarioDescription}&rdquo;
                  </p>

                  <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                    <strong>DVSA Assessment:</strong> {entry.dvsaReasoning}
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    <strong>1980s Habit Check:</strong> {entry.habit1980sRootCause}
                  </p>
                  <p className="text-xs text-sky-700 dark:text-sky-400 leading-relaxed">
                    <strong>Next Drive Fix:</strong> {entry.actionableFix}
                  </p>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
