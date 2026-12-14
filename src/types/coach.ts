export type TabId = 'readiness' | 'quiz' | 'hazard' | 'show-me-tell-me' | 'habits';

export type ThemeMode = 'light' | 'dark';

export type DeltaCategory =
  | 'Hierarchy (H1-H3)'
  | 'Smart Motorways'
  | 'Modern Roundabouts'
  | 'Modern Manoeuvres'
  | 'Eco & EV / Signs';

export const DELTA_CATEGORIES: DeltaCategory[] = [
  'Hierarchy (H1-H3)',
  'Smart Motorways',
  'Modern Roundabouts',
  'Modern Manoeuvres',
  'Eco & EV / Signs',
];

export interface QuizQuestion {
  id: string;
  category: DeltaCategory;
  question: string;
  options: string[];
  correctIndex: number;
  explanation2026: string;
  habit1987Contrast: string;
  highwayCodeRef: string;
}

export interface CategoryStat {
  attempted: number;
  correct: number;
}

export type HazardScenarioKey =
  | 'bus-zebra'
  | 'cyclist-door'
  | 'side-road-merge'
  | 'rural-tractor'
  | 'ice-cream-van'
  | 'wet-dual-braking'
  | 'smart-motorway-redx'
  | 'horse-rider-bend';

export interface HazardClip {
  id: string;
  title: string;
  roadType: string;
  speedMph: number;
  durationSec: number;
  windowStartSec: number;
  windowEndSec: number;
  description: string;
  coachingTip: string;
  contrast1987: string;
  scenarioKey: HazardScenarioKey;
}

export interface HazardAttempt {
  clipId: string;
  score: number;
  clickedTimestamps: number[];
  flaggedCheat: boolean;
  cheatReason?: string;
  bestClickTime: number | null;
  earlyClicks: number;
  lateClicks: number;
  attemptedAt: string;
}

export type DiagramKey = 'tyres' | 'bonnet' | 'lights' | 'brakes' | 'wipers' | 'demister';

export interface ShowTellQuestion {
  id: string;
  number: number;
  type: 'tell-me' | 'show-me';
  question: string;
  officialAnswer: string;
  diagramFocus: DiagramKey;
  contrast1987: string;
}

export interface ExaminerGradeResult {
  questionId: string;
  verdict: 'PASS' | 'MINOR_FAULT' | 'SERIOUS_FAULT';
  examinerComment: string;
  safetyWarning: string;
  modelPassAnswer: string;
  userAnswer: string;
  gradedAt: string;
}

export interface HabitItem {
  id: string;
  group: 'observations' | 'control' | 'navigation' | 'test-day-car';
  title: string;
  detail: string;
  habit1987Trap: string;
}

export interface DebriefEntry {
  id: string;
  timestamp: string;
  roadContext: string;
  scenarioDescription: string;
  classification: 'PASS_SAFE' | 'DRIVING_FAULT' | 'SERIOUS_FAULT' | 'DANGEROUS_FAULT';
  faultCategory: string;
  dvsaReasoning: string;
  habit1980sRootCause: string;
  actionableFix: string;
}

export interface CoachState {
  theme: ThemeMode;
  theoryDate: string;
  practicalDate: string;
  quizStats: {
    totalAttempted: number;
    totalCorrect: number;
    categoryStats: Record<DeltaCategory, CategoryStat>;
    recentTopics: string[];
  };
  hazardAttempts: Record<string, HazardAttempt>;
  studiedShowTellIds: string[];
  examinerGrades: Record<string, ExaminerGradeResult>;
  checkedHabitIds: string[];
  debriefHistory: DebriefEntry[];
}
