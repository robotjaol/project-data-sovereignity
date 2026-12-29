import type {
  ClearanceLevel,
  CustomEntityInput,
  DomainClusterId,
  NodeClass,
  SavedExplorationSession,
  SemanticRelationCategory,
  TerritoryId,
} from '../types/graph';

const STORAGE_KEY_STATE = 'factory_graph_state_v1';
const STORAGE_KEY_SESSIONS = 'factory_graph_sessions_v1';
const STORAGE_KEY_CUSTOM = 'factory_graph_custom_entities_v1';

export interface PersistedGraphState {
  version: 1;
  expandedIds: string[];
  selectedNodeId: string | null;
  activeAnchorId: string;
  activeTerritory: TerritoryId | 'all';
  activeDomainFilter: DomainClusterId | 'all';
  layoutMode: 'radial' | 'branch' | 'force';
  showCrossEdges: boolean;
  focusMode: boolean;
  hiddenClasses: NodeClass[];
  hiddenRelationCategories: SemanticRelationCategory[];
  selectedVariableIds: string[];
  temporalSnapshotId: string;
  clearanceLevel: ClearanceLevel;
  history: string[];
  historyIndex: number;
  pinnedCoords: Record<string, { x: number; y: number }>;
  zoomTransform?: { x: number; y: number; k: number };
}

function safeStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadPersistedGraphState(): PersistedGraphState | null {
  const ls = safeStorage();
  if (!ls) return null;
  try {
    const raw = ls.getItem(STORAGE_KEY_STATE);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedGraphState;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.expandedIds)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function savePersistedGraphState(state: PersistedGraphState): void {
  const ls = safeStorage();
  if (!ls) return;
  try {
    ls.setItem(STORAGE_KEY_STATE, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearPersistedGraphState(): void {
  const ls = safeStorage();
  if (!ls) return;
  try {
    ls.removeItem(STORAGE_KEY_STATE);
  } catch {
    // Ignore
  }
}

export function loadSavedSessions(): SavedExplorationSession[] {
  const ls = safeStorage();
  if (!ls) return [];
  try {
    const raw = ls.getItem(STORAGE_KEY_SESSIONS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSavedSessions(sessions: SavedExplorationSession[]): void {
  const ls = safeStorage();
  if (!ls) return;
  try {
    ls.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions));
  } catch {
    // Ignore
  }
}

export function loadCustomEntities(): CustomEntityInput[] {
  const ls = safeStorage();
  if (!ls) return [];
  try {
    const raw = ls.getItem(STORAGE_KEY_CUSTOM);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistCustomEntities(items: CustomEntityInput[]): void {
  const ls = safeStorage();
  if (!ls) return;
  try {
    ls.setItem(STORAGE_KEY_CUSTOM, JSON.stringify(items));
  } catch {
    // Ignore
  }
}
