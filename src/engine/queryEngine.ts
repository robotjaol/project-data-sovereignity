import type { KnowledgeGraph } from '../data/graphBuilder';
import { findShortestPath } from '../data/graphBuilder';
import type {
  ClearanceLevel,
  GraphEdge,
  GraphNode,
  NodeClass,
  SemanticRelationCategory,
  TerritoryId,
} from '../types/graph';
import { isClearancePermitted } from './ontology';

export interface QueryHit {
  node: GraphNode;
  score: number;
  matchedBy: string;
}

export interface NaturalQueryResult {
  intent:
    | 'entity_lookup'
    | 'path_trace'
    | 'conflicts'
    | 'ownership'
    | 'variables'
    | 'cross_domain'
    | 'messy_data'
    | 'reverse_lineage';
  interpretation: string;
  hits: QueryHit[];
  suggestedPath?: { fromId: string; toId: string; nodeIds: string[]; edgeIds: string[] };
}

/** Deterministic natural-language & ontology-aware graph query engine */
export function runNaturalGraphQuery(
  graph: KnowledgeGraph,
  rawQuery: string,
  opts: {
    classFilter?: NodeClass | 'all';
    territoryFilter?: TerritoryId | 'all';
    clearance?: ClearanceLevel;
    limit?: number;
  } = {}
): NaturalQueryResult {
  const q = rawQuery.trim().toLowerCase();
  const limit = opts.limit ?? 30;
  const clearance = opts.clearance ?? 'all';

  const eligible = graph.nodes.filter((n) => {
    if (opts.classFilter && opts.classFilter !== 'all' && n.nodeClass !== opts.classFilter) return false;
    if (opts.territoryFilter && opts.territoryFilter !== 'all' && n.territory !== opts.territoryFilter) return false;
    if (!isClearancePermitted(n.meta.classification, clearance)) return false;
    return true;
  });

  if (!q) {
    return {
      intent: 'entity_lookup',
      interpretation: 'Showing canonical entities across FACTORY territories.',
      hits: eligible.slice(0, limit).map((node) => ({ node, score: 1, matchedBy: 'browse' })),
    };
  }

  // 1) Detect path intent ("path from X to Y" / "X to Y" / "trace X -> Y")
  const pathMatch = q.match(/(?:path\s+(?:from\s+)?)?([a-z0-9\-_ ]+?)\s+(?:to|->|→)\s+([a-z0-9\-_ ]+)/i);
  if (pathMatch) {
    const findBest = (term: string) =>
      scoreNodes(eligible, term.trim())[0]?.node;
    const fromNode = findBest(pathMatch[1]);
    const toNode = findBest(pathMatch[2]);
    if (fromNode && toNode && fromNode.id !== toNode.id) {
      const sp = findShortestPath(graph, fromNode.id, toNode.id, 10);
      if (sp) {
        return {
          intent: 'path_trace',
          interpretation: `Shortest semantic route from ${fromNode.label} to ${toNode.label} (${sp.edgeIds.length} hops).`,
          hits: sp.nodeIds
            .map((id) => graph.nodeMap.get(id))
            .filter((n): n is GraphNode => Boolean(n))
            .map((node, i) => ({ node, score: 100 - i, matchedBy: `hop ${i}` })),
          suggestedPath: { fromId: fromNode.id, toId: toNode.id, ...sp },
        };
      }
    }
  }

  // 2) Detect domain-intent keywords
  if (q.includes('conflict') || q.includes('mismatch') || q.includes('drift')) {
    const conflicts = eligible.filter(
      (n) => n.nodeClass === 'data_conflict' || n.messyProfile?.status === 'Unresolved Conflict' || n.label.toLowerCase().includes('conflict')
    );
    const extra = scoreNodes(eligible, q).filter((h) => !conflicts.some((c) => c.id === h.node.id));
    return {
      intent: 'conflicts',
      interpretation: `Data conflict & discrepancy scan (${conflicts.length} flagged entities).`,
      hits: [
        ...conflicts.map((node) => ({ node, score: 95, matchedBy: 'data conflict' })),
        ...extra,
      ].slice(0, limit),
    };
  }

  if (q.includes('messy') || q.includes('raw') || q.includes('paper') || q.includes('ocr') || q.includes('tally')) {
    const messy = eligible.filter((n) => Boolean(n.messyProfile) || n.nodeClass === 'raw_record');
    return {
      intent: 'messy_data',
      interpretation: `Raw messy source records with reconciliation profiles (${messy.length} matched).`,
      hits: messy.slice(0, limit).map((node) => ({ node, score: 90, matchedBy: node.messyProfile?.issueType ?? 'raw record' })),
    };
  }

  if (q.includes('who owns') || q.includes('owner') || q.includes('steward')) {
    const stripped = q.replace(/who owns|owner of|owner|steward/g, '').trim();
    const hits = stripped ? scoreNodes(eligible, stripped) : eligible.filter((n) => n.nodeClass === 'data_owner' || n.nodeClass === 'data_steward').map((node) => ({ node, score: 85, matchedBy: 'governance role' }));
    return {
      intent: 'ownership',
      interpretation: stripped ? `Ownership & stewardship lookup for “${stripped}”.` : 'Showing enterprise data owners and stewards.',
      hits: hits.slice(0, limit),
    };
  }

  if (q.includes('variable') || q.includes('chart') || q.includes('correlat')) {
    const stripped = q.replace(/variables? for|variable|chart|correlat\w*/g, '').trim();
    const vars = eligible.filter((n) => Boolean(n.variableSeriesKey));
    const hits = stripped ? scoreNodes(vars, stripped) : vars.map((node) => ({ node, score: 88, matchedBy: 'chartable variable' }));
    return {
      intent: 'variables',
      interpretation: `Chartable variables eligible for compatibility validation (${hits.length} matched).`,
      hits: hits.slice(0, limit),
    };
  }

  if (q.includes('upstream') || q.includes('reverse') || q.includes('depends on')) {
    const stripped = q.replace(/upstream of|upstream|reverse|depends on/g, '').trim();
    const seed = scoreNodes(eligible, stripped)[0]?.node;
    if (seed) {
      const rev = traverseNeighborhood(graph, seed.id, { direction: 'in', maxHops: 2 });
      return {
        intent: 'reverse_lineage',
        interpretation: `Reverse upstream traversal into ${seed.label} (${rev.nodeIds.length - 1} upstream entities).`,
        hits: rev.nodeIds
          .map((id) => graph.nodeMap.get(id))
          .filter((n): n is GraphNode => Boolean(n))
          .map((node, i) => ({ node, score: 92 - i, matchedBy: node.id === seed.id ? 'target' : 'upstream' }))
          .slice(0, limit),
      };
    }
  }

  return {
    intent: 'entity_lookup',
    interpretation: `Ranked ontology lookup across IDs, canonical names, aliases, source systems, and descriptions.`,
    hits: scoreNodes(eligible, q).slice(0, limit),
  };
}

function scoreNodes(pool: GraphNode[], q: string): QueryHit[] {
  const tokens = q.split(/\s+/).filter(Boolean);
  return pool
    .map((node) => {
      const id = node.id.toLowerCase();
      const label = node.label.toLowerCase();
      const code = (node.meta.code ?? '').toLowerCase();
      const aliases = (node.aliases ?? []).map((a) => a.toLowerCase());
      const src = (node.meta.sourceSystem ?? '').toLowerCase();
      const owner = (node.ownership?.owner ?? '').toLowerCase();
      const summary = node.summary.toLowerCase();
      const cls = node.nodeClass.replace(/_/g, ' ').toLowerCase();

      let score = 0;
      let matchedBy = '';
      if (id === q || code === q) { score += 120; matchedBy = 'exact ID'; }
      else if (aliases.some((a) => a === q)) { score += 110; matchedBy = 'exact alias'; }
      else if (label.startsWith(q)) { score += 72; matchedBy = 'name prefix'; }
      else if (label.includes(q)) { score += 50; matchedBy = 'canonical name'; }
      else if (aliases.some((a) => a.includes(q))) { score += 46; matchedBy = 'alias'; }
      else if (code.includes(q) || id.includes(q)) { score += 42; matchedBy = 'code'; }
      else if (src.includes(q)) { score += 28; matchedBy = 'source system'; }
      else if (owner.includes(q)) { score += 24; matchedBy = 'owner'; }
      else if (summary.includes(q)) { score += 16; matchedBy = 'description'; }
      else if (cls.includes(q)) { score += 12; matchedBy = 'entity type'; }
      else if (tokens.length > 1) {
        const hay = `${id} ${label} ${aliases.join(' ')} ${summary} ${src} ${owner} ${cls}`;
        const matchedTokens = tokens.filter((t) => hay.includes(t));
        if (matchedTokens.length === tokens.length) {
          score += 34;
          matchedBy = 'multi-term';
        }
      }
      return { node, score, matchedBy };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
}

/**
 * Multi-hop forward, reverse (upstream lineage), or bidirectional traversal
 * with optional semantic relationship category filtering.
 */
export function traverseNeighborhood(
  graph: KnowledgeGraph,
  startId: string,
  opts: {
    direction?: 'out' | 'in' | 'both';
    maxHops?: number;
    categories?: SemanticRelationCategory[];
    includeHierarchy?: boolean;
  } = {}
): { nodeIds: string[]; edgeIds: string[]; hopMap: Map<string, number> } {
  const direction = opts.direction ?? 'both';
  const maxHops = opts.maxHops ?? 2;
  const catSet = opts.categories ? new Set(opts.categories) : null;
  const includeHierarchy = opts.includeHierarchy ?? true;

  const hopMap = new Map<string, number>([[startId, 0]]);
  const edgeIds = new Set<string>();
  const queue: { id: string; depth: number }[] = [{ id: startId, depth: 0 }];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.depth >= maxHops) continue;
    const adj = graph.adjacencyMap.get(cur.id) ?? [];
    for (const item of adj) {
      if (direction !== 'both' && item.dir !== direction) continue;
      if (!includeHierarchy && item.edge.isPrimaryHierarchy) continue;
      if (catSet && item.edge.semanticCategory && !catSet.has(item.edge.semanticCategory)) continue;
      edgeIds.add(item.edge.id);
      if (!hopMap.has(item.neighborId)) {
        hopMap.set(item.neighborId, cur.depth + 1);
        queue.push({ id: item.neighborId, depth: cur.depth + 1 });
      }
    }
  }

  return { nodeIds: [...hopMap.keys()], edgeIds: [...edgeIds], hopMap };
}

/** Discover all semantic edges that bridge two different territories (e.g. Shop Floor -> Business) */
export function queryCrossDomainEdges(
  graph: KnowledgeGraph,
  fromTerritory: TerritoryId,
  toTerritory: TerritoryId
): GraphEdge[] {
  return graph.edges.filter((e) => {
    const s = graph.nodeMap.get(e.source);
    const t = graph.nodeMap.get(e.target);
    if (!s || !t) return false;
    return (
      (s.territory === fromTerritory && t.territory === toTerritory) ||
      (s.territory === toTerritory && t.territory === fromTerritory)
    );
  });
}
