import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildStudyPlan,
  calculateReadiness,
  daysUntilDate,
  getWeakCategories,
  scoreHazardClip,
} from './scoring';
import { CoachState, DELTA_CATEGORIES } from '../types/coach';

function createEmptyState(): CoachState {
  return {
    theme: 'light',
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

test('scoreHazardClip awards 5 points at start of window and 1 point at end', () => {
  // Window [6.0, 11.0] -> 5 bands of 1.0s each: [6-7]=5, [7-8]=4, [8-9]=3, [9-10]=2, [10-11]=1
  const res5 = scoreHazardClip([6.2], 6.0, 11.0, 18.0);
  assert.equal(res5.score, 5);
  assert.equal(res5.flaggedCheat, false);

  const res3 = scoreHazardClip([8.4], 6.0, 11.0, 18.0);
  assert.equal(res3.score, 3);

  const res1 = scoreHazardClip([10.8], 6.0, 11.0, 18.0);
  assert.equal(res1.score, 1);
});

test('scoreHazardClip gives 0 for early clicks before hazard begins developing', () => {
  const early = scoreHazardClip([2.5, 4.1], 6.0, 11.0, 18.0);
  assert.equal(early.score, 0);
  assert.equal(early.earlyClicks, 2);
  assert.equal(early.flaggedCheat, false);
});

test('scoreHazardClip flags excessive and rhythmic clicking as anti-cheat 0', () => {
  const tooMany = scoreHazardClip([1, 2.5, 4.1, 5.8, 7.2, 8.9, 10.1, 11.4, 12.8, 14.0, 15.2], 6.0, 11.0, 18.0);
  assert.equal(tooMany.score, 0);
  assert.equal(tooMany.flaggedCheat, true);

  const burst = scoreHazardClip([6.1, 6.4, 6.7, 7.0], 6.0, 11.0, 18.0);
  assert.equal(burst.score, 0);
  assert.equal(burst.flaggedCheat, true);

  const rhythmic = scoreHazardClip([2.0, 4.0, 6.0, 8.0, 10.0], 6.0, 11.0, 18.0);
  assert.equal(rhythmic.score, 0);
  assert.equal(rhythmic.flaggedCheat, true);
});

test('calculateReadiness scales across all four weighted pillars', () => {
  const state = createEmptyState();
  assert.equal(calculateReadiness(state, 21, 16, 8).overallScore, 0);

  state.quizStats.totalAttempted = 10;
  state.quizStats.totalCorrect = 9; // 90% * 1.0 * 35 = 31.5
  state.hazardAttempts = {
    c1: { clipId: 'c1', score: 5, clickedTimestamps: [6.1], flaggedCheat: false, bestClickTime: 6.1, earlyClicks: 0, lateClicks: 0, attemptedAt: '' },
    c2: { clipId: 'c2', score: 4, clickedTimestamps: [7.2], flaggedCheat: false, bestClickTime: 7.2, earlyClicks: 0, lateClicks: 0, attemptedAt: '' },
    c3: { clipId: 'c3', score: 4, clickedTimestamps: [7.5], flaggedCheat: false, bestClickTime: 7.5, earlyClicks: 0, lateClicks: 0, attemptedAt: '' },
    c4: { clipId: 'c4', score: 3, clickedTimestamps: [8.5], flaggedCheat: false, bestClickTime: 8.5, earlyClicks: 0, lateClicks: 0, attemptedAt: '' },
  };
  state.studiedShowTellIds = Array.from({ length: 21 }, (_, i) => `q-${i}`);
  state.checkedHabitIds = Array.from({ length: 16 }, (_, i) => `h-${i}`);

  const readiness = calculateReadiness(state, 21, 16, 8);
  assert.equal(readiness.quizScorePct, 90);
  assert.equal(readiness.hazardScorePct, 80);
  assert.equal(readiness.showTellScorePct, 100);
  assert.equal(readiness.habitScorePct, 100);
  assert.equal(readiness.overallScore, 92);
  assert.equal(readiness.tierLabel, 'Test Ready');
});

test('getWeakCategories prioritizes unattempted and lowest-scoring categories', () => {
  const stats = createEmptyState().quizStats.categoryStats;
  stats['Smart Motorways'] = { attempted: 4, correct: 1 }; // 25%
  stats['Hierarchy (H1-H3)'] = { attempted: 4, correct: 4 }; // 100%

  const weak = getWeakCategories(stats);
  assert.equal(weak.length, DELTA_CATEGORIES.length);
  const smart = weak.find((w) => w.category === 'Smart Motorways');
  const hier = weak.find((w) => w.category === 'Hierarchy (H1-H3)');
  assert.equal(smart?.needsWork, true);
  assert.equal(hier?.needsWork, false);
});

test('daysUntilDate and buildStudyPlan compute countdown and urgent tasks', () => {
  const now = new Date('2026-12-13T10:00:00');
  assert.equal(daysUntilDate('2026-12-18', now), 5);
  const state = createEmptyState();
  const readiness = calculateReadiness(state, 21, 16, 8);
  const weak = getWeakCategories(state.quizStats.categoryStats);
  const plan = buildStudyPlan('2026-12-18', '2027-01-20', now, readiness, weak);

  assert.equal(plan.theoryDaysLeft, 5);
  assert.equal(plan.urgencyLabel, 'Final Week Sprint');
  assert.equal(plan.dailyMinutes, 60);
  assert.ok(plan.todayTasks.length >= 3);
});
