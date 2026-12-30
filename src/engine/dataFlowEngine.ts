import type { EdgeRelation, GraphEdge, GraphNode } from '../types/graph';
import type { KnowledgeGraph } from '../data/graphBuilder';

export type DataFlowStream = 'telemetry' | 'transform' | 'evidence' | 'impact';
export type DataFlowFilter = 'all' | DataFlowStream;

export interface StreamMeta {
  id: DataFlowStream;
  code: string;
  labelEn: string;
  labelId: string;
  color: string;
  softBg: string;
  descEn: string;
  descId: string;
}

export const DATA_FLOW_STREAMS: Record<DataFlowStream, StreamMeta> = {
  telemetry: {
    id: 'telemetry',
    code: 'SIG',
    labelEn: 'Signal & Data',
    labelId: 'Sinyal & Data',
    color: '#0071E3',
    softBg: 'rgba(0,113,227,0.12)',
    descEn: 'Raw readings, sensors, PLC tags, lab logs, and operational records flowing in.',
    descId: 'Pembacaan mentah, sensor, tag PLC, log lab, dan catatan operasional yang masuk.',
  },
  transform: {
    id: 'transform',
    code: 'LOG',
    labelEn: 'Logic & Process',
    labelId: 'Logika & Proses',
    color: '#7C3AED',
    softBg: 'rgba(124,58,237,0.12)',
    descEn: 'Systems, formulas, thresholds, correlations, and multi-variable transforms.',
    descId: 'Sistem, rumus, ambang batas, korelasi, dan transformasi multi-variabel.',
  },
  evidence: {
    id: 'evidence',
    code: 'PRF',
    labelEn: 'Proof & Control',
    labelId: 'Bukti & Kontrol',
    color: '#D97706',
    softBg: 'rgba(217,119,6,0.12)',
    descEn: 'Ownership, audits, verification, governance rules, and reconciliations.',
    descId: 'Tanggung jawab, audit, verifikasi, aturan tata kelola, dan rekonsiliasi.',
  },
  impact: {
    id: 'impact',
    code: 'IMP',
    labelEn: 'Impact & Action',
    labelId: 'Dampak & Aksi',
    color: '#16A34A',
    softBg: 'rgba(22,163,74,0.12)',
    descEn: 'KPI shifts, cost exposure, SLA risk, customer claims, and resolution actions.',
    descId: 'Perubahan KPI, dampak biaya, risiko SLA, klaim pelanggan, dan tindakan solusi.',
  },
};

export const DATA_FLOW_STREAM_ORDER: DataFlowStream[] = ['telemetry', 'transform', 'evidence', 'impact'];

const TELEMETRY_RELATIONS = new Set<EdgeRelation>([
  'measures',
  'monitors',
  'samples',
  'records',
  'stores',
  'transfers',
  'produces',
  'supplies',
  'consumes',
  'material_flow_to',
  'utility_feed_to',
  'physically_connected_to',
  'sourced_from',
  'uses_protocol',
  'backed_by_source',
]);

const TRANSFORM_RELATIONS = new Set<EdgeRelation>([
  'transforms',
  'processes',
  'derived_from',
  'correlates_with',
  'depends_on',
  'triggers',
  'executes',
  'uses_tool',
  'runs_firmware',
  'inferred_link',
  'calibrates',
  'operates',
  'controls',
]);

const EVIDENCE_RELATIONS = new Set<EdgeRelation>([
  'validates',
  'evidences',
  'governs',
  'governed_by',
  'owns',
  'approves',
  'stewards',
  'reports_to',
  'escalates_to',
  'reconciles_to',
  'conflicts_with',
  'references',
  'catalog_reference',
  'documented_by',
  'reported_in',
  'discussed_in',
  'assigned_to',
  'same_entity_as',
  'supersedes',
]);

const IMPACT_RELATIONS = new Set<EdgeRelation>([
  'affects',
  'contributes_to',
  'allocates_cost_to',
  'supports_decision',
  'causes_validated',
  'mitigates',
  'triggers_capa',
  'funded_by',
  'sold_to',
  'contracted_with',
  'maintains',
  'manufactured_by',
]);

const TELEMETRY_CLASSES = new Set<string>([
  'instrument', 'tag', 'variable', 'raw_record', 'dataset', 'machine', 'subassembly', 'valve', 'pump', 'motor', 'drive_vfd', 'filter', 'tank', 'conveyor', 'material', 'protocol',
]);
const TRANSFORM_CLASSES = new Set<string>([
  'it_system', 'tool_software', 'algorithm', 'scenario', 'process', 'function_block', 'control_routine', 'canonical_field', 'recipe_step',
]);
const EVIDENCE_CLASSES = new Set<string>([
  'department', 'role', 'job_role', 'policy', 'standard', 'sop', 'document', 'work_instruction', 'inspection_record', 'calibration_cert', 'ncr', 'capa',
]);
const IMPACT_CLASSES = new Set<string>([
  'kpi', 'complaint', 'contract', 'transaction', 'business_entity', 'customer', 'data_conflict',
]);

export function classifyEdgeDataStream(edge: GraphEdge, graph: KnowledgeGraph): DataFlowStream {
  if (TELEMETRY_RELATIONS.has(edge.relation)) return 'telemetry';
  if (TRANSFORM_RELATIONS.has(edge.relation)) return 'transform';
  if (EVIDENCE_RELATIONS.has(edge.relation)) return 'evidence';
  if (IMPACT_RELATIONS.has(edge.relation)) return 'impact';

  const src = graph.nodeMap.get(edge.source);
  const tgt = graph.nodeMap.get(edge.target);
  if (tgt && IMPACT_CLASSES.has(tgt.nodeClass)) return 'impact';
  if (src && TELEMETRY_CLASSES.has(src.nodeClass)) return 'telemetry';
  if ((src && TRANSFORM_CLASSES.has(src.nodeClass)) || (tgt && TRANSFORM_CLASSES.has(tgt.nodeClass))) return 'transform';
  if (src && EVIDENCE_CLASSES.has(src.nodeClass)) return 'evidence';
  return 'transform';
}

export interface AggregatedDataFlowArc {
  id: string;
  sourceId: string;
  targetId: string;
  count: number;
  streamCounts: Record<DataFlowStream, number>;
  dominantStream: DataFlowStream;
  sampleRelations: string[];
  sampleEdgeIds: string[];
  isRolledUp: boolean;
  isMacroZone: boolean;
}

export interface NodeFlowStats {
  inCount: number;
  outCount: number;
  total: number;
  dominantStream: DataFlowStream;
}

export interface DataFlowChainStep {
  nodeId: string;
  label: string;
  streamFromPrev?: DataFlowStream;
  relationFromPrev?: string;
}

export interface MultiVariableFlowChain {
  id: string;
  steps: DataFlowChainStep[];
  score: number;
  summary: string;
}

export interface DataFlowSummary {
  arcs: AggregatedDataFlowArc[];
  nodeStats: Map<string, NodeFlowStats>;
  streamTotals: Record<DataFlowStream, number>;
  totalFlowLinks: number;
  connectedNodeCount: number;
  chains: MultiVariableFlowChain[];
}

const ROOT_NODE_ID = 'ROOT-FACTORY';

/**
 * Walks up parentId chain to find the nearest ancestor currently visible on canvas.
 * Stops before ROOT-FACTORY unless root itself is the only container.
 */
function findNearestVisibleAncestor(
  nodeId: string,
  visibleSet: Set<string>,
  nodeMap: Map<string, GraphNode>
): string | null {
  let cur: string | undefined = nodeId;
  const visited = new Set<string>();
  while (cur && !visited.has(cur)) {
    visited.add(cur);
    if (visibleSet.has(cur)) {
      return cur === ROOT_NODE_ID ? null : cur;
    }
    cur = nodeMap.get(cur)?.parentId;
  }
  return null;
}

/**
 * Aggregates real semantic & cross-block data flow across ANY visible node set:
 * - Macro view (3 territories): rolls up all child/leaf connections into live SF/TF/BIZ ribbons
 * - Expanded block view (at any depth): rolls up hidden descendants to nearest visible block cards
 * - Isolated scenario view: preserves direct 1:1 correlation flows with live stream classification
 */
export function buildUniversalDataFlows(
  graph: KnowledgeGraph,
  visibleNodeIds: Iterable<string>,
  options?: {
    isIsolatedScenario?: boolean;
    streamFilter?: DataFlowFilter;
    maxArcs?: number;
    maxChains?: number;
  }
): DataFlowSummary {
  const visibleSet = new Set(visibleNodeIds);
  const streamFilter = options?.streamFilter ?? 'all';
  const maxArcs = options?.maxArcs ?? 48;
  const maxChains = options?.maxChains ?? 6;
  const isIsolated = Boolean(options?.isIsolatedScenario);

  const streamTotals: Record<DataFlowStream, number> = {
    telemetry: 0,
    transform: 0,
    evidence: 0,
    impact: 0,
  };

  interface Bucket {
    sourceId: string;
    targetId: string;
    count: number;
    streamCounts: Record<DataFlowStream, number>;
    relations: Set<string>;
    edgeIds: string[];
    isRolledUp: boolean;
  }

  const buckets = new Map<string, Bucket>();
  const adjacency = new Map<string, Array<{ target: string; stream: DataFlowStream; relation: string; weight: number }>>();
  const nodeIn = new Map<string, number>();
  const nodeOut = new Map<string, number>();
  const nodeStreamWeights = new Map<string, Record<DataFlowStream, number>>();

  const addStreamWeight = (id: string, stream: DataFlowStream, w = 1) => {
    let rec = nodeStreamWeights.get(id);
    if (!rec) {
      rec = { telemetry: 0, transform: 0, evidence: 0, impact: 0 };
      nodeStreamWeights.set(id, rec);
    }
    rec[stream] += w;
  };

  for (const edge of graph.edges) {
    if (edge.isPrimaryHierarchy || edge.relation === 'contains') continue;

    let srcId: string | null = null;
    let tgtId: string | null = null;
    let rolled = false;

    if (isIsolated) {
      if (!visibleSet.has(edge.source) || !visibleSet.has(edge.target)) continue;
      srcId = edge.source;
      tgtId = edge.target;
    } else {
      srcId = findNearestVisibleAncestor(edge.source, visibleSet, graph.nodeMap);
      tgtId = findNearestVisibleAncestor(edge.target, visibleSet, graph.nodeMap);
      if (!srcId || !tgtId || srcId === tgtId) continue;
      rolled = srcId !== edge.source || tgtId !== edge.target;
    }

    if (!srcId || !tgtId || srcId === tgtId) continue;

    const stream = classifyEdgeDataStream(edge, graph);
    streamTotals[stream] += 1;

    if (streamFilter !== 'all' && stream !== streamFilter) continue;

    const key = `${srcId}->${tgtId}`;
    let b = buckets.get(key);
    if (!b) {
      b = {
        sourceId: srcId,
        targetId: tgtId,
        count: 0,
        streamCounts: { telemetry: 0, transform: 0, evidence: 0, impact: 0 },
        relations: new Set<string>(),
        edgeIds: [],
        isRolledUp: rolled,
      };
      buckets.set(key, b);
    }
    b.count += 1;
    b.streamCounts[stream] += 1;
    b.isRolledUp = b.isRolledUp || rolled;
    if (b.relations.size < 4) b.relations.add(edge.relation.replace(/_/g, ' '));
    if (b.edgeIds.length < 6) b.edgeIds.push(edge.id);
  }

  const pickDominant = (counts: Record<DataFlowStream, number>): DataFlowStream => {
    let best: DataFlowStream = 'telemetry';
    let bestVal = -1;
    for (const s of DATA_FLOW_STREAM_ORDER) {
      if (counts[s] > bestVal) {
        bestVal = counts[s];
        best = s;
      }
    }
    return best;
  };

  // Deduplicate exact opposite directions only in macro view (>20 edges between territory cards);
  // keep directional arcs otherwise so users clearly see FROM -> TO direction.
  const isMacroOnly = !isIsolated && visibleSet.size <= 5;
  const allArcs: AggregatedDataFlowArc[] = [];
  buckets.forEach((b) => {
    allArcs.push({
      id: `${b.sourceId}->${b.targetId}`,
      sourceId: b.sourceId,
      targetId: b.targetId,
      count: b.count,
      streamCounts: b.streamCounts,
      dominantStream: pickDominant(b.streamCounts),
      sampleRelations: [...b.relations],
      sampleEdgeIds: b.edgeIds,
      isRolledUp: b.isRolledUp,
      isMacroZone: isMacroOnly,
    });
  });

  allArcs.sort((a, b) => b.count - a.count);
  const arcs = allArcs.slice(0, maxArcs);

  for (const arc of arcs) {
    nodeOut.set(arc.sourceId, (nodeOut.get(arc.sourceId) ?? 0) + arc.count);
    nodeIn.set(arc.targetId, (nodeIn.get(arc.targetId) ?? 0) + arc.count);
    addStreamWeight(arc.sourceId, arc.dominantStream, arc.count);
    addStreamWeight(arc.targetId, arc.dominantStream, arc.count);

    let list = adjacency.get(arc.sourceId);
    if (!list) {
      list = [];
      adjacency.set(arc.sourceId, list);
    }
    list.push({
      target: arc.targetId,
      stream: arc.dominantStream,
      relation: arc.sampleRelations[0] ?? 'flows to',
      weight: arc.count,
    });
  }

  const nodeStats = new Map<string, NodeFlowStats>();
  const touched = new Set<string>([...nodeIn.keys(), ...nodeOut.keys()]);
  touched.forEach((id) => {
    const ic = nodeIn.get(id) ?? 0;
    const oc = nodeOut.get(id) ?? 0;
    const sw = nodeStreamWeights.get(id) ?? { telemetry: 0, transform: 0, evidence: 0, impact: 0 };
    nodeStats.set(id, {
      inCount: ic,
      outCount: oc,
      total: ic + oc,
      dominantStream: pickDominant(sw),
    });
  });

  // Discover top multi-variable 2-3 hop chains showing cross-function flow
  const chains: MultiVariableFlowChain[] = [];
  const seenChainSig = new Set<string>();
  const sortedStarts = [...adjacency.keys()].sort(
    (a, b) => (nodeOut.get(b) ?? 0) - (nodeOut.get(a) ?? 0)
  );

  for (const startId of sortedStarts.slice(0, 12)) {
    const firstHops = (adjacency.get(startId) ?? []).slice().sort((a, b) => b.weight - a.weight).slice(0, 3);
    for (const h1 of firstHops) {
      const secondHops = (adjacency.get(h1.target) ?? [])
        .filter((h) => h.target !== startId)
        .sort((a, b) => b.weight - a.weight)
        .slice(0, 2);

      if (secondHops.length === 0) {
        const sig = `${startId}->${h1.target}`;
        if (!seenChainSig.has(sig) && h1.weight >= 1) {
          seenChainSig.add(sig);
          const n0 = graph.nodeMap.get(startId);
          const n1 = graph.nodeMap.get(h1.target);
          if (n0 && n1) {
            chains.push({
              id: sig,
              steps: [
                { nodeId: startId, label: n0.shortLabel ?? n0.label },
                { nodeId: h1.target, label: n1.shortLabel ?? n1.label, streamFromPrev: h1.stream, relationFromPrev: h1.relation },
              ],
              score: h1.weight,
              summary: `${n0.shortLabel ?? n0.label} → ${n1.shortLabel ?? n1.label}`,
            });
          }
        }
        continue;
      }

      for (const h2 of secondHops) {
        const sig = `${startId}->${h1.target}->${h2.target}`;
        if (seenChainSig.has(sig)) continue;
        seenChainSig.add(sig);
        const n0 = graph.nodeMap.get(startId);
        const n1 = graph.nodeMap.get(h1.target);
        const n2 = graph.nodeMap.get(h2.target);
        if (!n0 || !n1 || !n2) continue;
        // Prefer diverse stream chains (e.g. telemetry -> transform -> impact)
        const streamBonus = h1.stream !== h2.stream ? 4 : 1;
        chains.push({
          id: sig,
          steps: [
            { nodeId: startId, label: n0.shortLabel ?? n0.label },
            { nodeId: h1.target, label: n1.shortLabel ?? n1.label, streamFromPrev: h1.stream, relationFromPrev: h1.relation },
            { nodeId: h2.target, label: n2.shortLabel ?? n2.label, streamFromPrev: h2.stream, relationFromPrev: h2.relation },
          ],
          score: h1.weight + h2.weight + streamBonus,
          summary: `${n0.shortLabel ?? n0.label} → ${n1.shortLabel ?? n1.label} → ${n2.shortLabel ?? n2.label}`,
        });
      }
    }
  }

  chains.sort((a, b) => b.score - a.score);

  const totalFlowLinks = arcs.reduce((acc, a) => acc + a.count, 0);

  return {
    arcs,
    nodeStats,
    streamTotals,
    totalFlowLinks,
    connectedNodeCount: nodeStats.size,
    chains: chains.slice(0, maxChains),
  };
}
