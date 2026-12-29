import type { KnowledgeGraph } from '../data/graphBuilder';
import type { ClearanceLevel, GraphEdge, GraphNode, SemanticRelationCategory } from '../types/graph';
import { isClearancePermitted } from './ontology';
import { projectNodeAtSnapshot } from './temporalVersioning';

export interface ExpansionDecision {
  nodeId: string;
  directChildren: GraphNode[];
  blockedChildrenCount: number;
  lateralRelations: {
    neighbor: GraphNode;
    edge: GraphEdge;
    dir: 'out' | 'in';
  }[];
  hasExpandableChildren: boolean;
  isTerminalAtCurrentLevel: boolean;
  shouldOpenCardOnPrimaryClick: boolean;
  reason: string;
}

/**
 * Recursive Graph Expansion & Strict Terminal-Node Policy Engine.
 * Evaluates available children and lateral cross-domain relationships according
 * to canonical type, clearance permissions, temporal availability, and active relation filters.
 */
export function evaluateNodeExpansion(
  graph: KnowledgeGraph,
  nodeId: string,
  opts: {
    clearance?: ClearanceLevel;
    snapshotId?: string;
    hiddenCategories?: Set<SemanticRelationCategory>;
  } = {}
): ExpansionDecision {
  const clearance = opts.clearance ?? 'all';
  const snapshotId = opts.snapshotId ?? 'SNAP-2026';
  const hiddenCategories = opts.hiddenCategories ?? new Set<SemanticRelationCategory>();

  const rawChildrenIds = graph.childrenMap.get(nodeId) ?? [];
  const directChildren: GraphNode[] = [];
  let blockedChildrenCount = 0;

  for (const cid of rawChildrenIds) {
    const child = graph.nodeMap.get(cid);
    if (!child) continue;
    const temporal = projectNodeAtSnapshot(child, snapshotId);
    if (!temporal.existsAtSnapshot) {
      blockedChildrenCount++;
      continue;
    }
    if (!isClearancePermitted(child.meta.classification, clearance)) {
      blockedChildrenCount++;
      continue;
    }
    directChildren.push(temporal.node);
  }

  const childIdSet = new Set(rawChildrenIds);
  const node = graph.nodeMap.get(nodeId);
  const parentId = node?.parentId;

  const lateralRelations: ExpansionDecision['lateralRelations'] = [];
  const adj = graph.adjacencyMap.get(nodeId) ?? [];
  for (const item of adj) {
    // Separate strict hierarchical parent/child edges from lateral semantic links
    if (item.edge.isPrimaryHierarchy && (childIdSet.has(item.neighborId) || item.neighborId === parentId)) {
      continue;
    }
    if (item.edge.semanticCategory && hiddenCategories.has(item.edge.semanticCategory)) {
      continue;
    }
    const nb = graph.nodeMap.get(item.neighborId);
    if (!nb) continue;
    const temporal = projectNodeAtSnapshot(nb, snapshotId);
    if (!temporal.existsAtSnapshot) continue;
    if (!isClearancePermitted(nb.meta.classification, clearance)) continue;
    lateralRelations.push({ neighbor: temporal.node, edge: item.edge, dir: item.dir });
  }

  const hasExpandableChildren = directChildren.length > 0;
  const isTerminalAtCurrentLevel = !hasExpandableChildren;

  return {
    nodeId,
    directChildren,
    blockedChildrenCount,
    lateralRelations,
    hasExpandableChildren,
    isTerminalAtCurrentLevel,
    shouldOpenCardOnPrimaryClick: isTerminalAtCurrentLevel,
    reason: isTerminalAtCurrentLevel
      ? blockedChildrenCount > 0
        ? `Terminal at current level (${blockedChildrenCount} child entities restricted by clearance or snapshot).`
        : 'Terminal leaf entity — detail card allowed directly.'
      : `Non-terminal node with ${directChildren.length} direct child entities (${lateralRelations.length} lateral links available independently).`,
  };
}
