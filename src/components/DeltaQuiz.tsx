import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Loader2,
  RotateCcw,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import { CURATED_DELTA_QUIZ_BANK } from '../data/quizBank';
import {
  CategoryStat,
  DELTA_CATEGORIES,
  DeltaCategory,
  QuizQuestion,
} from '../types/coach';
import { getWeakCategories } from '../utils/scoring';

interface DeltaQuizProps {
  categoryStats: Record<DeltaCategory, CategoryStat>;
  recentTopics: string[];
  autoDrillWeak?: boolean;
  onConsumeAutoDrill?: () => void;
  onRecordAnswer: (question: QuizQuestion, isCorrect: boolean) => void;
  onAppendTopics: (topics: string[]) => void;
}

export const DeltaQuiz: React.FC<DeltaQuizProps> = ({
  categoryStats,
  recentTopics,
  autoDrillWeak,
  onConsumeAutoDrill,
  onRecordAnswer,
  onAppendTopics,
}) => {
  const weakAreas = useMemo(() => getWeakCategories(categoryStats), [categoryStats]);

  const buildCuratedSet = (filterCat: DeltaCategory | 'All', focusWeak: boolean): QuizQuestion[] => {
    if (filterCat !== 'All') {
      const catMatches = CURATED_DELTA_QUIZ_BANK.filter((q) => q.category === filterCat);
      const others = CURATED_DELTA_QUIZ_BANK.filter((q) => q.category !== filterCat);
      return [...catMatches, ...others].slice(0, 10);
    }
    if (focusWeak) {
      const weakCats = new Set(weakAreas.filter((w) => w.needsWork).map((w) => w.category));
      const prioritized = CURATED_DELTA_QUIZ_BANK.filter((q) => weakCats.has(q.category));
      const rest = CURATED_DELTA_QUIZ_BANK.filter((q) => !weakCats.has(q.category));
      return [...prioritized, ...rest].slice(0, 10);
    }
    // Balanced 10-question diagnostic (2 from each of the 5 categories)
    const balanced: QuizQuestion[] = [];
    for (const cat of DELTA_CATEGORIES) {
      balanced.push(...CURATED_DELTA_QUIZ_BANK.filter((q) => q.category === cat).slice(0, 2));
    }
    return balanced;
  };

  const [selectedCategory, setSelectedCategory] = useState<DeltaCategory | 'All'>('All');
  const [questions, setQuestions] = useState<QuizQuestion[]>(() =>
    buildCuratedSet('All', Boolean(autoDrillWeak))
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [sessionAnswers, setSessionAnswers] = useState<Record<string, number>>({});
  const [quizModeLabel, setQuizModeLabel] = useState<string>(
    autoDrillWeak ? 'Weak Areas Drill (Curated)' : '10-Question 1987 vs. 2026 Diagnostic'
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [isComplete, setIsComplete] = useState(false);

  React.useEffect(() => {
    if (autoDrillWeak) {
      setQuestions(buildCuratedSet('All', true));
      setCurrentIndex(0);
      setSelectedOption(null);
      setSessionAnswers({});
      setIsComplete(false);
      setQuizModeLabel('Weak Areas Drill');
      onConsumeAutoDrill?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoDrillWeak]);

  const activeQuestion = questions[currentIndex];
  const hasAnswered = selectedOption !== null;

  const handleSelectCategory = (cat: DeltaCategory | 'All') => {
    setSelectedCategory(cat);
    setAiError(null);
    setQuestions(buildCuratedSet(cat, false));
    setCurrentIndex(0);
    setSelectedOption(null);
    setSessionAnswers({});
    setIsComplete(false);
    setQuizModeLabel(cat === 'All' ? '10-Question 1987 vs. 2026 Diagnostic' : `${cat} Focus Drill`);
  };

  const handleAnswer = (optionIdx: number) => {
    if (hasAnswered || !activeQuestion) return;
    setSelectedOption(optionIdx);
    setSessionAnswers((prev) => ({ ...prev, [activeQuestion.id]: optionIdx }));
    onRecordAnswer(activeQuestion, optionIdx === activeQuestion.correctIndex);
  };

  const handleNext = () => {
    if (currentIndex + 1 >= questions.length) {
      setIsComplete(true);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    }
  };

  const handleGenerateAiQuiz = async (focusWeakAreas: boolean) => {
    setIsGenerating(true);
    setAiError(null);
    try {
      const targetCategories = focusWeakAreas
        ? weakAreas.filter((w) => w.needsWork).map((w) => w.category)
        : selectedCategory === 'All'
          ? DELTA_CATEGORIES
          : [selectedCategory];

      const response = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          focusCategories: targetCategories.length > 0 ? targetCategories : DELTA_CATEGORIES,
          count: 10,
          previousTopics: recentTopics,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not generate AI questions.');
      }
      if (!Array.isArray(data.questions) || data.questions.length === 0) {
        throw new Error('No questions returned from the server.');
      }

      setQuestions(data.questions);
      setCurrentIndex(0);
      setSelectedOption(null);
      setSessionAnswers({});
      setIsComplete(false);
      setQuizModeLabel(
        focusWeakAreas ? 'AI Adaptive Weak-Area Drill (Gemini)' : 'Fresh AI 10-Question Mock (Gemini)'
      );
      onAppendTopics(data.questions.map((q: QuizQuestion) => q.question.slice(0, 70)));
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to connect to AI quiz generator.');
    } finally {
      setIsGenerating(false);
    }
  };

  const sessionCorrectCount = questions.filter(
    (q) => sessionAnswers[q.id] === q.correctIndex
  ).length;

  return (
    <div className="space-y-6" data-testid="delta-quiz">
      {/* Header & AI Generation Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            1987 vs. 2026 Delta Diagnostic · UK Highway Code Rules H1–H3 &amp; Modern Driving
          </p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mt-1">
            Modern Rules &amp; Habit Delta Quiz
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            Tests rules, markings, and manoeuvres introduced or changed after 1987, contrasting current DVSA standards with 1980s habits.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={isGenerating}
            onClick={() => handleGenerateAiQuiz(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <Target className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            Drill My Weak Areas (AI)
          </button>
          <button
            type="button"
            disabled={isGenerating}
            onClick={() => handleGenerateAiQuiz(false)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            {isGenerating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            {isGenerating ? 'Generating 10 Questions...' : 'Generate Fresh AI Quiz'}
          </button>
        </div>
      </div>

      {/* Category Filter Segmented Bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        {(['All', ...DELTA_CATEGORIES] as const).map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => handleSelectCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {cat === 'All' ? 'All Delta Topics' : cat}
            </button>
          );
        })}
      </div>

      {aiError && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 flex items-start gap-3 text-sm text-red-800 dark:text-red-200"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">AI Quiz Generation Unavailable</p>
            <p className="text-xs mt-0.5">{aiError} You can continue using the curated 1987-vs-2026 diagnostic bank below.</p>
          </div>
        </div>
      )}

      {/* Main Quiz Stage + Weak Area Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          {isComplete ? (
            <div
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6"
              data-testid="quiz-summary"
            >
              <div>
                <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
                  {quizModeLabel} · Complete
                </p>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1 font-mono-tabular">
                  Score: {sessionCorrectCount} / {questions.length} (
                  {Math.round((sessionCorrectCount / Math.max(1, questions.length)) * 100)}%)
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                  The DVSA Theory Test pass mark is 43 out of 50 (86%). Any category below 80% is highlighted on the right for targeted drilling.
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleSelectCategory(selectedCategory)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-4 h-4" />
                  Restart Curated Set
                </button>
                <button
                  type="button"
                  onClick={() => handleGenerateAiQuiz(true)}
                  disabled={isGenerating}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
                >
                  <Target className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  Drill Weak Areas With AI
                </button>
              </div>
            </div>
          ) : activeQuestion ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {activeQuestion.category} · {activeQuestion.highwayCodeRef} · {quizModeLabel}
                </span>
                <span className="font-mono-tabular font-semibold text-slate-700 dark:text-slate-300">
                  Question {currentIndex + 1} of {questions.length}
                </span>
              </div>

              <h2
                className="text-lg md:text-xl font-semibold text-slate-900 dark:text-slate-100 leading-snug"
                data-testid="quiz-question-text"
              >
                {activeQuestion.question}
              </h2>

              <div className="space-y-2.5">
                {activeQuestion.options.map((opt, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrectOpt = idx === activeQuestion.correctIndex;
                  let btnStyle =
                    'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200';
                  if (hasAnswered) {
                    if (isCorrectOpt) {
                      btnStyle =
                        'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100';
                    } else if (isSelected && !isCorrectOpt) {
                      btnStyle =
                        'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-100';
                    } else {
                      btnStyle =
                        'border-slate-200 dark:border-slate-800 opacity-60 text-slate-600 dark:text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={hasAnswered}
                      onClick={() => handleAnswer(idx)}
                      className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm transition-colors flex items-start gap-3 ${btnStyle}`}
                    >
                      <span className="font-mono-tabular font-semibold text-xs pt-0.5 shrink-0">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span className="flex-1 leading-relaxed">{opt}</span>
                      {hasAnswered && isCorrectOpt && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      )}
                      {hasAnswered && isSelected && !isCorrectOpt && (
                        <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {hasAnswered && (
                <div
                  className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4"
                  data-testid="quiz-feedback"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                      <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        2026 Highway Code Rule ({activeQuestion.highwayCodeRef})
                      </p>
                      <p className="text-xs text-slate-700 dark:text-slate-300 mt-1.5 leading-relaxed">
                        {activeQuestion.explanation2026}
                      </p>
                    </div>
                    <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                      <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                        1987 vs. Today Contrast
                      </p>
                      <p className="text-xs text-slate-700 dark:text-slate-300 mt-1.5 leading-relaxed">
                        {activeQuestion.habit1987Contrast}
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      {currentIndex + 1 >= questions.length ? 'View Summary' : 'Next Question'}
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* Weak Category Tracker Sidebar */}
        <aside className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Topic Accuracy &amp; Weak Areas
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Persisted across sessions · Target 80%+
            </p>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {weakAreas.map((area) => (
              <div key={area.category} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {area.category}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                    {area.attempted === 0
                      ? '0 attempted'
                      : `${area.correct}/${area.attempted} correct`}
                  </p>
                </div>
                <span
                  className={`text-xs font-mono-tabular font-semibold shrink-0 ${
                    area.accuracyPct === null
                      ? 'text-slate-400'
                      : area.accuracyPct >= 80
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {area.accuracyPct === null ? '—' : `${area.accuracyPct}%`}
                </span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setQuestions(buildCuratedSet('All', true));
              setCurrentIndex(0);
              setSelectedOption(null);
              setSessionAnswers({});
              setIsComplete(false);
              setQuizModeLabel('Weak Areas Drill (Curated)');
            }}
            className="w-full py-2.5 px-4 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors"
          >
            Drill Weakest Categories Now
          </button>
        </aside>
      </div>
    </div>
  );
};
