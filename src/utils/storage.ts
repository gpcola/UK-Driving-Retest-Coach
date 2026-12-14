import { CoachState } from '../types/coach';

export const STORAGE_KEY = 'uk_retest_coach_1987_2026_v1';

export function getDefaultCoachState(): CoachState {
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches;

  return {
    theme: prefersDark ? 'dark' : 'light',
    theoryDate: '',
    practicalDate: '',
    quizStats: {
      totalAttempted: 0,
      totalCorrect: 0,
      categoryStats: {
        'Hierarchy (H1-H3)': { attempted: 0, correct: 0 },
        'Smart Motorways': { attempted: 0, correct: 0 },
        'Modern Roundabouts': { attempted: 0, correct: 0 },
        'Modern Manoeuvres': { attempted: 0, correct: 0 },
        'Eco & EV / Signs': { attempted: 0, correct: 0 },
      },
      recentTopics: [],
    },
    hazardAttempts: {},
    studiedShowTellIds: [],
    examinerGrades: {},
    checkedHabitIds: [],
    debriefHistory: [],
  };
}

export function loadCoachState(): CoachState {
  const defaults = getDefaultCoachState();
  if (typeof window === 'undefined') return defaults;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<CoachState>;
    return {
      ...defaults,
      ...parsed,
      quizStats: {
        ...defaults.quizStats,
        ...(parsed.quizStats ?? {}),
        categoryStats: {
          ...defaults.quizStats.categoryStats,
          ...(parsed.quizStats?.categoryStats ?? {}),
        },
        recentTopics: Array.isArray(parsed.quizStats?.recentTopics)
          ? parsed.quizStats.recentTopics
          : [],
      },
      hazardAttempts: parsed.hazardAttempts ?? {},
      studiedShowTellIds: Array.isArray(parsed.studiedShowTellIds)
        ? parsed.studiedShowTellIds
        : [],
      examinerGrades: parsed.examinerGrades ?? {},
      checkedHabitIds: Array.isArray(parsed.checkedHabitIds)
        ? parsed.checkedHabitIds
        : [],
      debriefHistory: Array.isArray(parsed.debriefHistory)
        ? parsed.debriefHistory
        : [],
    };
  } catch {
    return defaults;
  }
}

export function saveCoachState(state: CoachState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors cleanly
  }
}
