export type AppTheme = 'light' | 'dark';

export interface NodeAnnotation {
  text: string;
  tag: 'insight' | 'risk' | 'todo';
  updatedAt: string;
}

export type ActionStatus = 'open' | 'assigned' | 'mitigated';

export interface RemediationAction {
  status: ActionStatus;
  owner: string;
  dueDate: string;
  note: string;
  updatedAt: string;
}

export interface QuizStats {
  totalAnswered: number;
  totalCorrect: number;
  streak: number;
  bestStreak: number;
  history: { id: string; ok: boolean; at: string }[];
}

const KEYS = {
  theme: 'aquavera_theme_v1',
  notes: 'aquavera_node_notes_v1',
  actions: 'aquavera_remediation_actions_v1',
  quiz: 'aquavera_quiz_stats_v1',
} as const;

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function loadTheme(): AppTheme {
  const val = safeRead<string>(KEYS.theme, 'light');
  return val === 'dark' ? 'dark' : 'light';
}

export function saveTheme(theme: AppTheme): void {
  safeWrite(KEYS.theme, theme);
}

export function loadNodeNotes(): Record<string, NodeAnnotation> {
  return safeRead<Record<string, NodeAnnotation>>(KEYS.notes, {});
}

export function saveNodeNotes(notes: Record<string, NodeAnnotation>): void {
  safeWrite(KEYS.notes, notes);
}

export function loadRemediationActions(): Record<string, RemediationAction> {
  return safeRead<Record<string, RemediationAction>>(KEYS.actions, {});
}

export function saveRemediationActions(actions: Record<string, RemediationAction>): void {
  safeWrite(KEYS.actions, actions);
}

export const EMPTY_QUIZ_STATS: QuizStats = {
  totalAnswered: 0,
  totalCorrect: 0,
  streak: 0,
  bestStreak: 0,
  history: [],
};

export function loadQuizStats(): QuizStats {
  return safeRead<QuizStats>(KEYS.quiz, EMPTY_QUIZ_STATS);
}

export function saveQuizStats(stats: QuizStats): void {
  safeWrite(KEYS.quiz, stats);
}
