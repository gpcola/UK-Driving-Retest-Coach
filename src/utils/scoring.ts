import {
  CategoryStat,
  CoachState,
  DELTA_CATEGORIES,
  DeltaCategory,
  HazardAttempt,
} from '../types/coach';

export interface HazardScoreResult {
  score: number;
  flaggedCheat: boolean;
  cheatReason?: string;
  bestClickTime: number | null;
  earlyClicks: number;
  lateClicks: number;
  bandLabel: string;
}

/**
 * Evaluates a candidate's hazard perception clicks using DVSA 5-to-1 scoring bands
 * and anti-cheat detection (excessive burst or rhythmic clicking).
 */
export function scoreHazardClip(
  rawClicks: number[],
  windowStartSec: number,
  windowEndSec: number,
  durationSec: number
): HazardScoreResult {
  const clicks = [...rawClicks]
    .filter((t) => Number.isFinite(t) && t >= 0 && t <= durationSec)
    .sort((a, b) => a - b);

  // Anti-cheat 1: More than 10 total clicks in a ~20s clip
  if (clicks.length > 10) {
    return {
      score: 0,
      flaggedCheat: true,
      cheatReason:
        'Excessive clicking detected (more than 10 clicks in one clip). DVSA software awards 0 points for continuous clicking.',
      bestClickTime: null,
      earlyClicks: clicks.filter((t) => t < windowStartSec).length,
      lateClicks: clicks.filter((t) => t > windowEndSec).length,
      bandLabel: 'Disqualified (Anti-Cheat)',
    };
  }

  // Anti-cheat 2: Rapid burst (>= 4 clicks within any 1.2s span)
  for (let i = 0; i <= clicks.length - 4; i++) {
    if (clicks[i + 3] - clicks[i] <= 1.2) {
      return {
        score: 0,
        flaggedCheat: true,
        cheatReason:
          'Rapid burst clicking detected (4+ clicks within 1.2 seconds). Respond calmly only when a hazard begins developing.',
        bestClickTime: null,
        earlyClicks: clicks.filter((t) => t < windowStartSec).length,
        lateClicks: clicks.filter((t) => t > windowEndSec).length,
        bandLabel: 'Disqualified (Anti-Cheat)',
      };
    }
  }

  // Anti-cheat 3: Rhythmic clicking (>= 5 clicks with consistent spacing)
  if (clicks.length >= 5) {
    const intervals: number[] = [];
    for (let i = 1; i < clicks.length; i++) {
      intervals.push(clicks[i] - clicks[i - 1]);
    }
    const mean = intervals.reduce((sum, v) => sum + v, 0) / intervals.length;
    const variance =
      intervals.reduce((sum, v) => sum + (v - mean) ** 2, 0) / intervals.length;
    const stdDev = Math.sqrt(variance);
    if (stdDev < 0.25 && mean < 3.0) {
      return {
        score: 0,
        flaggedCheat: true,
        cheatReason:
          'Rhythmic pattern clicking detected. DVSA anti-cheat automatically zeros clips where clicks follow a steady beat.',
        bestClickTime: null,
        earlyClicks: clicks.filter((t) => t < windowStartSec).length,
        lateClicks: clicks.filter((t) => t > windowEndSec).length,
        bandLabel: 'Disqualified (Anti-Cheat)',
      };
    }
  }

  const earlyClicks = clicks.filter((t) => t < windowStartSec).length;
  const lateClicks = clicks.filter((t) => t > windowEndSec).length;
  const windowLength = Math.max(windowEndSec - windowStartSec, 0.5);
  const bandSize = windowLength / 5;

  let bestScore = 0;
  let bestClickTime: number | null = null;

  for (const t of clicks) {
    if (t >= windowStartSec && t <= windowEndSec) {
      const offset = t - windowStartSec;
      const bandIndex = Math.min(4, Math.floor(offset / bandSize));
      const pts = 5 - bandIndex;
      if (pts > bestScore) {
        bestScore = pts;
        bestClickTime = t;
      }
    }
  }

  let bandLabel = 'Missed Window (0/5)';
  if (bestScore > 0) {
    bandLabel = `Band ${6 - bestScore} (${bestScore}/5)`;
  } else if (earlyClicks > 0 && lateClicks === 0) {
    bandLabel = 'Clicked Too Early (0/5)';
  } else if (lateClicks > 0 && earlyClicks === 0) {
    bandLabel = 'Clicked Too Late (0/5)';
  }

  return {
    score: bestScore,
    flaggedCheat: false,
    bestClickTime,
    earlyClicks,
    lateClicks,
    bandLabel,
  };
}

export interface ReadinessBreakdown {
  overallScore: number;
  tierLabel: 'Foundation Stage' | 'Building Consistency' | 'Approaching Pass Standard' | 'Test Ready';
  quizScorePct: number;
  hazardScorePct: number;
  showTellScorePct: number;
  habitScorePct: number;
  hazardAverageOutOf5: number;
  clipsCompleted: number;
}

export function calculateReadiness(
  state: CoachState,
  totalShowTellCount: number,
  totalHabitCount: number,
  totalClipsCount: number
): ReadinessBreakdown {
  // 1. Quiz component (35%) — rewards both accuracy and having at least 10 questions attempted
  const { totalAttempted, totalCorrect } = state.quizStats;
  const rawQuizAccuracy = totalAttempted > 0 ? totalCorrect / totalAttempted : 0;
  const quizCoverageFactor = Math.min(1, totalAttempted / 10);
  const quizScorePct = Math.round(rawQuizAccuracy * quizCoverageFactor * 100);

  // 2. Hazard Perception component (25%) — DVSA pass mark is 44/75 (~2.93/5).
  const attempts: HazardAttempt[] = Object.values(state.hazardAttempts);
  const clipsCompleted = attempts.length;
  const hazardAverageOutOf5 =
    clipsCompleted > 0
      ? attempts.reduce((acc, a) => acc + a.score, 0) / clipsCompleted
      : 0;
  const hazardCoverage = Math.min(1, clipsCompleted / Math.max(1, Math.min(4, totalClipsCount)));
  const hazardScorePct = Math.round((hazardAverageOutOf5 / 5) * hazardCoverage * 100);

  // 3. Show Me, Tell Me component (15%) — studied cards + extra credit for Examiner Mode passes
  const studiedSet = new Set(state.studiedShowTellIds);
  const passedExaminerIds = Object.values(state.examinerGrades)
    .filter((g) => g.verdict === 'PASS')
    .map((g) => g.questionId);
  const combinedMastered = new Set([...studiedSet, ...passedExaminerIds]).size;
  const showTellScorePct =
    totalShowTellCount > 0
      ? Math.min(100, Math.round((combinedMastered / totalShowTellCount) * 100))
      : 0;

  // 4. Habit Breaker Checklist (25%)
  const habitScorePct =
    totalHabitCount > 0
      ? Math.min(100, Math.round((state.checkedHabitIds.length / totalHabitCount) * 100))
      : 0;

  const overallScore = Math.round(
    quizScorePct * 0.35 +
      hazardScorePct * 0.25 +
      showTellScorePct * 0.15 +
      habitScorePct * 0.25
  );

  let tierLabel: ReadinessBreakdown['tierLabel'] = 'Foundation Stage';
  if (overallScore >= 82) {
    tierLabel = 'Test Ready';
  } else if (overallScore >= 62) {
    tierLabel = 'Approaching Pass Standard';
  } else if (overallScore >= 32) {
    tierLabel = 'Building Consistency';
  }

  return {
    overallScore,
    tierLabel,
    quizScorePct,
    hazardScorePct,
    showTellScorePct,
    habitScorePct,
    hazardAverageOutOf5: Number(hazardAverageOutOf5.toFixed(1)),
    clipsCompleted,
  };
}

export interface WeakAreaSummary {
  category: DeltaCategory;
  attempted: number;
  correct: number;
  accuracyPct: number | null;
  needsWork: boolean;
}

export function getWeakCategories(
  categoryStats: Record<DeltaCategory, CategoryStat>
): WeakAreaSummary[] {
  return DELTA_CATEGORIES.map((category) => {
    const stat = categoryStats[category] ?? { attempted: 0, correct: 0 };
    const accuracyPct =
      stat.attempted > 0 ? Math.round((stat.correct / stat.attempted) * 100) : null;
    const needsWork = stat.attempted === 0 || (accuracyPct !== null && accuracyPct < 80);
    return {
      category,
      attempted: stat.attempted,
      correct: stat.correct,
      accuracyPct,
      needsWork,
    };
  }).sort((a, b) => {
    if (a.accuracyPct === null && b.accuracyPct === null) return 0;
    if (a.accuracyPct === null) return -1;
    if (b.accuracyPct === null) return 1;
    return a.accuracyPct - b.accuracyPct;
  });
}

export interface DailyStudyPlan {
  theoryDaysLeft: number | null;
  practicalDaysLeft: number | null;
  urgencyLabel: string;
  dailyMinutes: number;
  todayTasks: {
    id: string;
    moduleLabel: string;
    task: string;
    targetTab: 'quiz' | 'hazard' | 'show-me-tell-me' | 'habits';
  }[];
}

export function daysUntilDate(isoDate: string, now: Date): number | null {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
  const target = new Date(`${isoDate}T09:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 0, 0);
  const diffMs = target.getTime() - todayStart.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function buildStudyPlan(
  theoryDate: string,
  practicalDate: string,
  now: Date,
  readiness: ReadinessBreakdown,
  weakAreas: WeakAreaSummary[]
): DailyStudyPlan {
  const theoryDaysLeft = daysUntilDate(theoryDate, now);
  const practicalDaysLeft = daysUntilDate(practicalDate, now);

  const upcomingDays = [theoryDaysLeft, practicalDaysLeft].filter(
    (d): d is number => d !== null && d >= 0
  );
  const nearestDays = upcomingDays.length > 0 ? Math.min(...upcomingDays) : null;

  let urgencyLabel = 'Set your test dates to generate a countdown schedule';
  let dailyMinutes = 30;
  if (nearestDays !== null) {
    if (nearestDays <= 7) {
      urgencyLabel = 'Final Week Sprint';
      dailyMinutes = 60;
    } else if (nearestDays <= 21) {
      urgencyLabel = 'Focused Retest Prep';
      dailyMinutes = 45;
    } else {
      urgencyLabel = 'Steady Habit Reset';
      dailyMinutes = 30;
    }
  }

  const weakestCategory = weakAreas.find((w) => w.needsWork)?.category ?? 'Hierarchy (H1-H3)';
  const todayTasks: DailyStudyPlan['todayTasks'] = [];

  if (readiness.quizScorePct < 80) {
    todayTasks.push({
      id: 'task-quiz',
      moduleLabel: '1987 vs 2026 Delta',
      task: `Complete a 10-question drill focusing on ${weakestCategory}.`,
      targetTab: 'quiz',
    });
  } else {
    todayTasks.push({
      id: 'task-quiz-refresh',
      moduleLabel: '1987 vs 2026 Delta',
      task: 'Run one fresh AI-generated 10-question mock to keep rules sharp.',
      targetTab: 'quiz',
    });
  }

  if (readiness.hazardAverageOutOf5 < 3.5 || readiness.clipsCompleted < 8) {
    todayTasks.push({
      id: 'task-hazard',
      moduleLabel: 'Hazard Perception',
      task: 'Practise 2 road clips aiming for 3+ points without early-click penalties.',
      targetTab: 'hazard',
    });
  }

  if (readiness.showTellScorePct < 100) {
    todayTasks.push({
      id: 'task-showtell',
      moduleLabel: 'Show Me, Tell Me',
      task: 'Review 3 safety cards and pass 1 Strict Examiner Mode prompt.',
      targetTab: 'show-me-tell-me',
    });
  }

  if (readiness.habitScorePct < 100) {
    todayTasks.push({
      id: 'task-habits',
      moduleLabel: '1980s Habit Breaker',
      task: 'Audit 6-point blind-spot checks and MSM routine on your next drive.',
      targetTab: 'habits',
    });
  }

  if (todayTasks.length === 0) {
    todayTasks.push({
      id: 'task-maintain',
      moduleLabel: 'Final Polish',
      task: 'Log a practice drive junction in the AI Mock Debrief to confirm zero serious faults.',
      targetTab: 'habits',
    });
  }

  return {
    theoryDaysLeft,
    practicalDaysLeft,
    urgencyLabel,
    dailyMinutes,
    todayTasks,
  };
}
