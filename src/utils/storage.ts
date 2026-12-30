export type AppTheme = 'light' | 'dark';
export type UserExperienceMode = 'simple' | 'architect';

export interface NodeAnnotation {
  text: string;
  tag: 'insight' | 'risk' | 'todo';
  updatedAt: string;
}

export type ActionStatus = 'open' | 'assigned' | 'in_progress' | 'blocked' | 'mitigated';
export type ActionPriority = 'critical' | 'high' | 'medium' | 'low';

export interface RemediationAction {
  status: ActionStatus;
  owner: string;
  dueDate: string;
  note: string;
  updatedAt: string;
  title?: string;
  priority?: ActionPriority;
  linkedId?: string;
  division?: string;
}

export interface QuizStats {
  totalAnswered: number;
  totalCorrect: number;
  streak: number;
  bestStreak: number;
  history: { id: string; ok: boolean; at: string }[];
}

export interface StoredCustomNode {
  id: string;
  label: string;
  nodeClass: string;
  parentId: string;
  territory: 'shop_floor' | 'top_floor' | 'business';
  summary: string;
  unit?: string;
  sourceSystem?: string;
}

export interface StoredCustomEdge {
  id: string;
  source: string;
  target: string;
  relation: string;
  detail?: string;
}

const KEYS = {
  theme: 'aquavera_theme_v1',
  mode: 'aquavera_ux_mode_v1',
  notes: 'aquavera_node_notes_v1',
  actions: 'aquavera_remediation_actions_v1',
  quiz: 'aquavera_quiz_stats_v1',
  customNodes: 'aquavera_custom_nodes_v1',
  customEdges: 'aquavera_custom_edges_v1',
  customDecks: 'aquavera_custom_decks_v1',
  customProjects: 'aquavera_custom_projects_v1',
  drawioCanvases: 'aquavera_drawio_canvases_v1',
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

export function loadUxMode(): UserExperienceMode {
  const val = safeRead<string>(KEYS.mode, 'simple');
  return val === 'architect' ? 'architect' : 'simple';
}

export function saveUxMode(mode: UserExperienceMode): void {
  safeWrite(KEYS.mode, mode);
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

export function loadCustomNodes(): StoredCustomNode[] {
  return safeRead<StoredCustomNode[]>(KEYS.customNodes, []);
}

export function saveCustomNodes(nodes: StoredCustomNode[]): void {
  safeWrite(KEYS.customNodes, nodes);
}

export function loadCustomEdges(): StoredCustomEdge[] {
  return safeRead<StoredCustomEdge[]>(KEYS.customEdges, []);
}

export function saveCustomEdges(edges: StoredCustomEdge[]): void {
  safeWrite(KEYS.customEdges, edges);
}

export function loadJsonStore<T>(
  keyName: 'customDecks' | 'customProjects' | 'drawioCanvases',
  fallback: T
): T {
  return safeRead<T>(KEYS[keyName], fallback);
}

export function saveJsonStore<T>(
  keyName: 'customDecks' | 'customProjects' | 'drawioCanvases',
  value: T
): void {
  safeWrite(KEYS[keyName], value);
}
