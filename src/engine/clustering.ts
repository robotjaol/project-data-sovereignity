import type { GraphEdge, GraphNode, TerritoryId } from '../types/graph';

export interface AggregatedCrossBundle {
  id: string;
  fromTerritory: Exclude<TerritoryId, 'root'>;
  toTerritory: Exclude<TerritoryId, 'root'>;
  edgeCount: number;
  categories: string[];
  sampleEdgeIds: string[];
}

/**
 * Aggregates cross-territory edges into concise weighted bundle summaries
 * when dense expansions would otherwise create visual spaghetti in 2D.
 */
export function aggregateCrossTerritoryEdges(
  edges: GraphEdge[],
  nodeMap: Map<string, GraphNode>
): AggregatedCrossBundle[] {
  const buckets = new Map<string, AggregatedCrossBundle>();

  for (const e of edges) {
    if (e.isPrimaryHierarchy) continue;
    const s = nodeMap.get(e.source);
    const t = nodeMap.get(e.target);
    if (!s?.territory || !t?.territory) continue;
    if (s.territory === 'root' || t.territory === 'root') continue;
    if (s.territory === t.territory) continue;

    const pair = [s.territory, t.territory].sort() as [Exclude<TerritoryId, 'root'>, Exclude<TerritoryId, 'root'>];
    const key = `${pair[0]}__${pair[1]}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.edgeCount++;
      if (e.semanticCategory && !existing.categories.includes(e.semanticCategory)) {
        existing.categories.push(e.semanticCategory);
      }
      if (existing.sampleEdgeIds.length < 5) existing.sampleEdgeIds.push(e.id);
    } else {
      buckets.set(key, {
        id: `BUNDLE-${key}`,
        fromTerritory: pair[0],
        toTerritory: pair[1],
        edgeCount: 1,
        categories: e.semanticCategory ? [e.semanticCategory] : [],
        sampleEdgeIds: [e.id],
      });
    }
  }

  return [...buckets.values()];
}

/** Viewport rectangle culling check in graph coordinates with generous padding */
export function isNodeInViewport(
  tx: number,
  ty: number,
  transform: { x: number; y: number; k: number },
  viewW: number,
  viewH: number,
  paddingPx = 140
): boolean {
  const sx = tx * transform.k + transform.x;
  const sy = ty * transform.k + transform.y;
  return sx >= -paddingPx && sx <= viewW + paddingPx && sy >= -paddingPx && sy <= viewH + paddingPx;
}
