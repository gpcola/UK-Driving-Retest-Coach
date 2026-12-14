import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Eye,
  Loader2,
  Send,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { SHOW_TELL_QUESTIONS } from '../data/showTellData';
import { DiagramKey, ExaminerGradeResult, ShowTellQuestion } from '../types/coach';

interface ShowMeTellMeProps {
  studiedIds: string[];
  examinerGrades: Record<string, ExaminerGradeResult>;
  onToggleStudied: (id: string) => void;
  onSaveGrade: (result: ExaminerGradeResult) => void;
}

const DiagramGuide: React.FC<{ focus: DiagramKey }> = ({ focus }) => {
  const labels: Record<DiagramKey, { title: string; points: string[] }> = {
    bonnet: {
      title: 'Under-Bonnet Inspection Layout',
      points: [
        '1. Oil Dipstick (yellow/orange loop): check cold on level ground between MIN & MAX.',
        '2. Coolant Expansion Tank: translucent tank with MIN/MAX — never open hot.',
        '3. Brake Fluid Reservoir: translucent cylinder near bulkhead with brake icon.',
      ],
    },
    tyres: {
      title: 'Tyre Tread & Cold Pressure Plate',
      points: [
        '1. Minimum 1.6mm tread depth across central 3/4 breadth around full circumference.',
        '2. Pressure label sits inside driver door pillar, fuel flap, or handbook.',
        '3. Check cold with a gauge; inspect sidewalls for cuts or bulges.',
      ],
    },
    lights: {
      title: 'Lighting Stalk, Fog Switch & Dashboard Symbols',
      points: [
        '1. Dipped Headlights (green) vs. Main Beam (blue dashboard warning light).',
        '2. Rear Fog Light (amber): use ONLY below 100m visibility; switch off when clear.',
        '3. Confirm Auto mode does not replace manual dipped-beam knowledge.',
      ],
    },
    brakes: {
      title: 'Brakes, ABS & Power Steering Checks',
      points: [
        '1. Brake pedal must feel firm, not spongy, and car must not pull to one side.',
        '2. Amber ABS light must extinguish after startup; staying lit is a fault.',
        '3. Steering wheel should lighten noticeably when engine starts.',
      ],
    },
    wipers: {
      title: 'Wash/Wipe Stalk & Window Controls (While Moving)',
      points: [
        '1. Locate front/rear wash-wipe twist or pull action by touch without looking down.',
        '2. Delay 1–2 seconds through bends/junctions until safe and straight.',
        '3. Electric window switch sits on driver armrest — keep primary hand steady on wheel.',
      ],
    },
    demister: {
      title: 'Front/Rear Demister & Head Restraint Alignment',
      points: [
        '1. Front Max Demist: curved windscreen icon · Rear Demist: rectangular icon.',
        '2. Head restraint rigid part level with eyes / top of ears, close to back of head.',
        '3. Never drop eyes down to centre console for >0.5s while driving.',
      ],
    },
  };

  const info = labels[focus];

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
          {info.title}
        </span>
        <Wrench className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
      </div>

      {/* Clean technical SVG schematic */}
      <svg
        viewBox="0 0 360 120"
        className="w-full h-28 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
        role="img"
        aria-label={info.title}
      >
        {focus === 'bonnet' && (
          <g>
            <rect x="20" y="14" width="320" height="92" rx="8" fill="none" stroke="#64748b" strokeWidth="1.5" />
            <rect x="42" y="30" width="76" height="58" rx="6" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />
            <text x="80" y="55" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0369a1">COOLANT</text>
            <text x="80" y="70" textAnchor="middle" fontSize="8" fill="#0369a1">MIN / MAX</text>

            <rect x="136" y="24" width="90" height="72" rx="6" fill="#f1f5f9" stroke="#64748b" strokeWidth="1.5" />
            <circle cx="181" cy="48" r="10" fill="#f59e0b" />
            <line x1="181" y1="58" x2="181" y2="86" stroke="#b45309" strokeWidth="3" />
            <text x="181" y="106" textAnchor="middle" fontSize="9" fontWeight="700" fill="#475569">DIPSTICK</text>

            <rect x="244" y="34" width="74" height="50" rx="6" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
            <text x="281" y="56" textAnchor="middle" fontSize="9" fontWeight="700" fill="#92400e">BRAKE</text>
            <text x="281" y="69" textAnchor="middle" fontSize="8" fill="#92400e">FLUID</text>
          </g>
        )}

        {focus === 'tyres' && (
          <g>
            <rect x="35" y="20" width="110" height="80" rx="14" fill="#334155" />
            <rect x="48" y="22" width="84" height="76" fill="none" stroke="#94a3b8" strokeDasharray="4 4" />
            <rect x="59" y="22" width="62" height="76" fill="#0284c7" opacity="0.35" />
            <text x="90" y="56" textAnchor="middle" fontSize="10" fontWeight="700" fill="#f8fafc">CENTRAL 3/4</text>
            <text x="90" y="70" textAnchor="middle" fontSize="9" fill="#bae6fd">1.6mm MIN</text>

            <rect x="175" y="26" width="150" height="68" rx="6" fill="#f8fafc" stroke="#64748b" strokeWidth="1.5" />
            <text x="250" y="48" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a">DOOR PILLAR PLATE</text>
            <text x="250" y="65" textAnchor="middle" fontSize="9" fill="#475569">Front: 32 PSI · Rear: 30 PSI</text>
            <text x="250" y="80" textAnchor="middle" fontSize="8" fill="#0284c7">Check Cold + Refit Valve Cap</text>
          </g>
        )}

        {(focus === 'lights' || focus === 'wipers' || focus === 'demister' || focus === 'brakes') && (
          <g>
            <circle cx="95" cy="60" r="42" fill="none" stroke="#334155" strokeWidth="6" />
            <circle cx="95" cy="60" r="14" fill="#1e293b" />
            <text x="95" y="63" textAnchor="middle" fontSize="7" fontWeight="700" fill="#f8fafc">HORN</text>
            <line x1="32" y1="54" x2="54" y2="54" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
            <line x1="136" y1="54" x2="158" y2="54" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
            <text x="38" y="44" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0284c7">LIGHTS</text>
            <text x="152" y="44" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0284c7">WIPERS</text>

            <rect x="184" y="22" width="154" height="76" rx="8" fill="#0f172a" />
            <text x="261" y="44" textAnchor="middle" fontSize="9" fontWeight="700" fill="#38bdf8">
              MAIN BEAM (BLUE) · ABS (AMBER)
            </text>
            <text x="261" y="64" textAnchor="middle" fontSize="9" fill="#e2e8f0">
              REAR FOG (AMBER) &lt; 100m
            </text>
            <text x="261" y="82" textAnchor="middle" fontSize="8" fill="#fbbf24">
              KEEP EYES ON ROAD WHILE DRIVING
            </text>
          </g>
        )}
      </svg>

      <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
        {info.points.map((pt) => (
          <li key={pt}>{pt}</li>
        ))}
      </ul>
    </div>
  );
};

export const ShowMeTellMe: React.FC<ShowMeTellMeProps> = ({
  studiedIds,
  examinerGrades,
  onToggleStudied,
  onSaveGrade,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'tell-me' | 'show-me'>('all');
  const [mode, setMode] = useState<'study' | 'examiner'>('study');
  const [selectedId, setSelectedId] = useState<string>(SHOW_TELL_QUESTIONS[0].id);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({
    [SHOW_TELL_QUESTIONS[0].id]: true,
  });
  const [userAnswer, setUserAnswer] = useState('');
  const [isGrading, setIsGrading] = useState(false);
  const [gradeError, setGradeError] = useState<string | null>(null);

  const filteredQuestions = useMemo(() => {
    if (filterType === 'all') return SHOW_TELL_QUESTIONS;
    return SHOW_TELL_QUESTIONS.filter((q) => q.type === filterType);
  }, [filterType]);

  const activeQuestion: ShowTellQuestion = useMemo(
    () =>
      filteredQuestions.find((q) => q.id === selectedId) ??
      filteredQuestions[0] ??
      SHOW_TELL_QUESTIONS[0],
    [filteredQuestions, selectedId]
  );

  const activeGrade = examinerGrades[activeQuestion.id];
  const isStudied = studiedIds.includes(activeQuestion.id);

  const handleSubmitExaminer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (userAnswer.trim().length < 4) {
      setGradeError('Type a complete explanation or practical action before submitting to the examiner.');
      return;
    }

    setIsGrading(true);
    setGradeError(null);
    try {
      const response = await fetch('/api/examiner/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId: activeQuestion.id,
          questionType: activeQuestion.type,
          question: activeQuestion.question,
          officialAnswer: activeQuestion.officialAnswer,
          userAnswer: userAnswer.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Examiner grading request failed.');
      }
      onSaveGrade({
        questionId: activeQuestion.id,
        verdict: data.verdict,
        examinerComment: data.examinerComment,
        safetyWarning: data.safetyWarning,
        modelPassAnswer: data.modelPassAnswer,
        userAnswer: userAnswer.trim(),
        gradedAt: new Date().toISOString(),
      });
      if (data.verdict === 'PASS' && !isStudied) {
        onToggleStudied(activeQuestion.id);
      }
    } catch (err) {
      setGradeError(err instanceof Error ? err.message : 'Could not reach AI examiner.');
    } finally {
      setIsGrading(false);
    }
  };

  return (
    <div className="space-y-6" data-testid="show-me-tell-me">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            Official DVSA Car Safety Checks · 14 Tell Me + 7 Show Me Questions
          </p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mt-1">
            Show Me, Tell Me &amp; Strict Examiner Simulator
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            Vehicle safety questions did not exist in 1987. Study all 21 official DVSA questions or test your spoken explanation against a strict AI examiner.
          </p>
        </div>

        {/* Mode Switch */}
        <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => setMode('study')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'study'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Quick Study Cards
          </button>
          <button
            type="button"
            onClick={() => setMode('examiner')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'examiner'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Strict Examiner Mode
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {[
            { id: 'all', label: 'All 21 Questions' },
            { id: 'tell-me', label: '14 Tell Me (Before Moving)' },
            { id: 'show-me', label: '7 Show Me (While Driving)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                const nextType = tab.id as 'all' | 'tell-me' | 'show-me';
                setFilterType(nextType);
                const first =
                  nextType === 'all'
                    ? SHOW_TELL_QUESTIONS[0]
                    : SHOW_TELL_QUESTIONS.find((q) => q.type === nextType);
                if (first) setSelectedId(first.id);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                filterType === tab.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-xs font-mono-tabular text-slate-600 dark:text-slate-400">
          Studied: {studiedIds.length} / {SHOW_TELL_QUESTIONS.length}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Question List */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800 max-h-[640px] overflow-y-auto">
          {filteredQuestions.map((q) => {
            const active = q.id === activeQuestion.id;
            const done = studiedIds.includes(q.id);
            const graded = examinerGrades[q.id];
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setSelectedId(q.id);
                  setUserAnswer('');
                  setGradeError(null);
                }}
                className={`w-full text-left px-4 py-3.5 transition-colors flex items-start justify-between gap-3 ${
                  active
                    ? 'bg-sky-50 dark:bg-sky-950/40'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {q.type === 'tell-me' ? `Tell Me #${q.number}` : `Show Me #${q.number}`}
                    {graded ? ` · Examiner: ${graded.verdict.replace('_', ' ')}` : ''}
                  </p>
                  <p
                    className={`text-sm font-medium mt-0.5 line-clamp-2 ${
                      active
                        ? 'text-sky-700 dark:text-sky-300'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {q.question}
                  </p>
                </div>
                {done && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                )}
              </button>
            );
          })}
        </div>

        {/* Right Detail / Examiner Stage */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-sky-700 dark:text-sky-400">
              {activeQuestion.type === 'tell-me'
                ? `Tell Me Question ${activeQuestion.number} · Asked before moving off`
                : `Show Me Question ${activeQuestion.number} · Performed while driving`}
            </span>

            <button
              type="button"
              onClick={() => onToggleStudied(activeQuestion.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                isStudied
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {isStudied ? 'Studied' : 'Mark Studied'}
            </button>
          </div>

          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
            {activeQuestion.question}
          </h2>

          {mode === 'study' ? (
            <div className="space-y-4">
              {!revealedIds[activeQuestion.id] ? (
                <button
                  type="button"
                  onClick={() =>
                    setRevealedIds((prev) => ({ ...prev, [activeQuestion.id]: true }))
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <Eye className="w-4 h-4" />
                  Reveal Official DVSA Answer
                </button>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      Official DVSA Pass Answer
                    </p>
                    <p className="text-sm text-slate-800 dark:text-slate-100 mt-1.5 leading-relaxed">
                      {activeQuestion.officialAnswer}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                    <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                      1987 Driver Note
                    </p>
                    <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                      {activeQuestion.contrast1987}
                    </p>
                  </div>

                  <DiagramGuide focus={activeQuestion.diagramFocus} />
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <form onSubmit={handleSubmitExaminer} className="space-y-3">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                    {activeQuestion.type === 'show-me'
                      ? 'Describe step-by-step how you would safely perform this while driving:'
                      : 'Type exactly what you would explain or point out to the examiner:'}
                  </span>
                  <textarea
                    rows={4}
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    placeholder={
                      activeQuestion.type === 'show-me'
                        ? 'e.g. Wait for a clear straight road, keep my eyes ahead on the road without looking down, and twist the right-hand wiper stalk...'
                        : 'e.g. Check the tyre tread across the central three-quarters is at least 1.6mm with no cuts or bulges...'
                    }
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-sky-600"
                  />
                </label>

                {gradeError && (
                  <p className="text-xs text-red-600 dark:text-red-400 font-medium">{gradeError}</p>
                )}

                <button
                  type="submit"
                  disabled={isGrading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  {isGrading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  {isGrading ? 'Examiner Assessing...' : 'Submit to Strict Examiner'}
                </button>
              </form>

              {activeGrade && (
                <div
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 space-y-3"
                  data-testid="examiner-grade-result"
                >
                  <div className="flex items-center gap-2">
                    {activeGrade.verdict === 'PASS' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <AlertTriangle
                        className={`w-5 h-5 shrink-0 ${
                          activeGrade.verdict === 'SERIOUS_FAULT'
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      />
                    )}
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      DVSA Verdict: {activeGrade.verdict.replace('_', ' ')}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {activeGrade.examinerComment}
                  </p>

                  {activeGrade.safetyWarning && (
                    <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200">
                      <strong>Examiner Safety Warning:</strong> {activeGrade.safetyWarning}
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                    <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                      Model Pass Standard
                    </p>
                    <p className="text-xs text-slate-700 dark:text-slate-200 mt-1 leading-relaxed">
                      {activeGrade.modelPassAnswer}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
