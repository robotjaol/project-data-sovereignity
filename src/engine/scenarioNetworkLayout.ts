import type { KnowledgeGraph } from '../data/graphBuilder';
import { INDUSTRIAL_SCENARIOS } from '../data/scenarios';
import type { GraphEdge, GraphNode, NodeClass } from '../types/graph';

export type ScenarioTierIndex = 0 | 1 | 2 | 3;
export type DiagramLayoutType = 'tiered' | 'spider' | 'branch' | 'matrix' | 'flow';
export type CorrelationFilterMode = 'all' | 'division' | 'system' | 'data';

export const DIAGRAM_LAYOUT_OPTIONS: { id: DiagramLayoutType; labelEn: string; labelId: string }[] = [
  { id: 'tiered', labelEn: '4-Tier', labelId: '4-Tingkat' },
  { id: 'spider', labelEn: 'Spider', labelId: 'Laba-Laba' },
  { id: 'branch', labelEn: 'Branch', labelId: 'Cabang' },
  { id: 'matrix', labelEn: 'Matrix', labelId: 'Kolom' },
  { id: 'flow', labelEn: 'Flow', labelId: 'Aliran' },
];

export interface ScenarioTierMeta {
  index: ScenarioTierIndex;
  shortEn: string;
  shortId: string;
  labelEn: string;
  labelId: string;
  subEn: string;
  subId: string;
  accent: string;
  tintLight: string;
  tintDark: string;
  strokeLight: string;
  strokeDark: string;
}

export const SCENARIO_TIERS: ScenarioTierMeta[] = [
  {
    index: 0,
    shortEn: '01 · Top Responsible',
    shortId: '01 · Responsible Atas',
    labelEn: 'Top Responsible & Decision Authority',
    labelId: 'Responsible Paling Atas & Pengambil Keputusan',
    subEn: 'Accountable owners, board/plant leadership, KPI targets & governance links',
    subId: 'Pimpinan penanggung jawab utama, target KPI & korelasi lintas divisi/sistem',
    accent: '#0F172A',
    tintLight: 'rgba(15, 23, 42, 0.032)',
    tintDark: 'rgba(248, 250, 252, 0.045)',
    strokeLight: 'rgba(15, 23, 42, 0.14)',
    strokeDark: 'rgba(248, 250, 252, 0.16)',
  },
  {
    index: 1,
    shortEn: '02 · Ground Responsible',
    shortId: '02 · Responsible Bawah',
    labelEn: 'Operational Responsible & Supporting Teams',
    labelId: 'Responsible Paling Bawah & Tim Pelaksana',
    subEn: 'Supervisors, line teams, contributing units & field handover links',
    subId: 'Supervisor, operator, divisi pendukung & korelasi serah terima lapangan',
    accent: '#0284C7',
    tintLight: 'rgba(2, 132, 199, 0.038)',
    tintDark: 'rgba(56, 189, 248, 0.055)',
    strokeLight: 'rgba(2, 132, 199, 0.18)',
    strokeDark: 'rgba(56, 189, 248, 0.22)',
  },
  {
    index: 2,
    shortEn: '03 · Tools, Systems & Logic',
    shortId: '03 · Alat, Sistem & Logic',
    labelEn: 'Tools, Systems, Machines & Analysis Logic',
    labelId: 'Jenis Alat, Tools, Sistem & Logic yang Dibutuhkan',
    subEn: 'Machines, MES/SCADA/ERP, calculation engines, policies & verification logic',
    subId: 'Mesin, software MES/SCADA/ERP, rumus/algoritma, kebijakan & logic korelasi',
    accent: '#7C3AED',
    tintLight: 'rgba(124, 58, 237, 0.035)',
    tintDark: 'rgba(167, 139, 250, 0.055)',
    strokeLight: 'rgba(124, 58, 237, 0.18)',
    strokeDark: 'rgba(167, 139, 250, 0.22)',
  },
  {
    index: 3,
    shortEn: '04 · Data & Signals',
    shortId: '04 · Jenis Data',
    labelEn: 'Data Types, Datasets & Field Signals',
    labelId: 'Jenis Data, Dataset & Sinyal Sumber',
    subEn: 'Datasets, sensor tags, canonical variables, batch logs & transaction records',
    subId: 'Dataset, tag sensor, variabel kanonik, log batch & korelasi data lintas sistem',
    accent: '#D97706',
    tintLight: 'rgba(217, 119, 6, 0.04)',
    tintDark: 'rgba(251, 191, 36, 0.055)',
    strokeLight: 'rgba(217, 119, 6, 0.22)',
    strokeDark: 'rgba(251, 191, 36, 0.24)',
  },
];

export interface TierBandRect {
  tier: ScenarioTierMeta;
  x: number;
  y: number;
  width: number;
  height: number;
  nodeCount: number;
}

export interface NodeCorrelationSummary {
  total: number;
  data: number;
  division: number;
  system: number;
}

export interface RoutedEdgePath {
  d: string;
  labelX: number;
  labelY: number;
  routeType: 'bus' | 'side_left' | 'side_right' | 'same_tier';
  laneIndex: number;
}

export interface TieredScenarioLayoutResult {
  positions: Map<string, { x: number; y: number }>;
  tierOfNode: Map<string, ScenarioTierIndex>;
  tierBands: TierBandRect[];
  correlations: Map<string, NodeCorrelationSummary>;
  edgeRoutes: Map<string, RoutedEdgePath>;
  cardWidth: number;
  cardHeight: number;
  activeScenarioId: string | null;
  layoutType: DiagramLayoutType;
}

const CARD_W = 196;
const CARD_H = 66;
const H_GAP = 42;
const ROW_GAP = 32;
const BAND_PAD_X = 44;
const BAND_PAD_TOP = 46;
const BAND_PAD_BOTTOM = 28;
const MAX_PER_ROW = 5;

const TOP_EXEC_DEPT_IDS = new Set([
  'DEPT-BOARD',
  'DEPT-PLANT',
  'DEPT-FIN',
  'DEPT-AUDIT',
  'DEPT-DATA',
  'DEPT-ESG',
]);

const DATA_NODE_CLASSES = new Set<NodeClass>([
  'dataset',
  'data_field',
  'canonical_field',
  'variable',
  'sensor_tag',
  'raw_record',
  'production_order',
  'batch',
  'material_lot',
  'lab_sample',
  'quality_result',
  'audit_record',
  'transaction',
  'alarm',
  'event',
  'utility_meter',
]);

const DIVISION_NODE_CLASSES = new Set<NodeClass>([
  'company',
  'territory',
  'domain',
  'department',
  'subdepartment',
  'role',
  'job_role',
  'data_owner',
  'data_steward',
  'customer',
  'supplier',
  'business_entity',
]);

const SYSTEM_TOOL_CLASSES = new Set<NodeClass>([
  'source_system',
  'tool_software',
  'tool_document',
  'formula',
  'algorithm',
  'scenario',
  'machine',
  'component',
  'instrument',
  'plc',
  'io_module',
  'control_loop',
  'process',
  'process_stage',
  'production_line',
  'work_order',
  'access_policy',
  'data_conflict',
  'oem',
  'network_zone',
  'subassembly',
  'mechanical_component',
  'electrical_component',
  'actuator',
  'valve',
  'pump',
  'motor',
  'drive_vfd',
  'filter',
  'piping',
  'tank',
  'conveyor',
  'robot',
  'hmi_panel',
  'network_device',
  'firmware',
  'function_block',
  'control_routine',
  'safety_function',
  'recipe',
  'material',
  'product_sku',
  'hypothesis',
]);

export function classifyNodeToScenarioTier(
  node: GraphNode,
  scenarioResponsibleDeptId?: string
): ScenarioTierIndex {
  // Tier 0: Top accountable owner, executive depts, board KPIs, decisions & risks
  if (
    node.id === scenarioResponsibleDeptId ||
    TOP_EXEC_DEPT_IDS.has(node.id) ||
    node.nodeClass === 'company' ||
    node.nodeClass === 'territory' ||
    node.nodeClass === 'domain' ||
    node.nodeClass === 'kpi' ||
    node.nodeClass === 'decision' ||
    node.nodeClass === 'data_owner' ||
    node.nodeClass === 'regulation' ||
    node.nodeClass === 'standard' ||
    node.nodeClass === 'risk' ||
    node.nodeClass === 'insight' ||
    node.nodeClass === 'contract'
  ) {
    return 0;
  }

  // Tier 1: Lower/operational responsible teams, contributing departments, roles & lines
  if (
    node.nodeClass === 'department' ||
    node.nodeClass === 'subdepartment' ||
    node.nodeClass === 'role' ||
    node.nodeClass === 'job_role' ||
    node.nodeClass === 'data_steward' ||
    node.nodeClass === 'production_line' ||
    node.nodeClass === 'customer' ||
    node.nodeClass === 'supplier' ||
    node.nodeClass === 'business_entity'
  ) {
    return 1;
  }

  // Tier 3: Data sources, datasets, variables, tags & raw operational records
  if (DATA_NODE_CLASSES.has(node.nodeClass)) {
    return 3;
  }

  // Tier 2: Everything representing Tools, Systems, Equipment, Logic, Scenarios & Policies
  return 2;
}

export function extractScenarioIdFromLabel(label?: string | null): string | null {
  if (!label) return null;
  const m = label.match(/\b(SC-\d{3})\b/);
  return m ? m[1] : null;
}

export function computeNodeCorrelations(
  graph: KnowledgeGraph,
  nodeIds: Iterable<string>
): Map<string, NodeCorrelationSummary> {
  const out = new Map<string, NodeCorrelationSummary>();
  for (const id of nodeIds) {
    const adj = graph.adjacencyMap.get(id) ?? [];
    let data = 0;
    let division = 0;
    let system = 0;
    const seenNeighbors = new Set<string>();
    for (const item of adj) {
      if (seenNeighbors.has(item.neighborId)) continue;
      seenNeighbors.add(item.neighborId);
      const nb = graph.nodeMap.get(item.neighborId);
      if (!nb) continue;
      if (DATA_NODE_CLASSES.has(nb.nodeClass)) data++;
      else if (DIVISION_NODE_CLASSES.has(nb.nodeClass)) division++;
      else if (SYSTEM_TOOL_CLASSES.has(nb.nodeClass)) system++;
    }
    out.set(id, {
      total: seenNeighbors.size,
      data,
      division,
      system,
    });
  }
  return out;
}

export function classifyNodeCorrelationGroup(node?: GraphNode): 'division' | 'system' | 'data' {
  if (!node) return 'system';
  if (DATA_NODE_CLASSES.has(node.nodeClass)) return 'data';
  if (DIVISION_NODE_CLASSES.has(node.nodeClass)) return 'division';
  return 'system';
}

export function edgeMatchesCorrelationFilter(
  edge: GraphEdge,
  graph: KnowledgeGraph,
  mode: CorrelationFilterMode
): boolean {
  if (mode === 'all') return true;
  const sGroup = classifyNodeCorrelationGroup(graph.nodeMap.get(edge.source));
  const tGroup = classifyNodeCorrelationGroup(graph.nodeMap.get(edge.target));
  return sGroup === mode || tGroup === mode;
}

function roundedOrthPath(pts: { x: number; y: number }[], radius = 10): string {
  if (pts.length < 2) return '';
  if (pts.length === 2) {
    return `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)} L${pts[1].x.toFixed(1)},${pts[1].y.toFixed(1)}`;
  }
  let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const p0 = pts[i - 1];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const dx1 = p1.x - p0.x;
    const dy1 = p1.y - p0.y;
    const dx2 = p2.x - p1.x;
    const dy2 = p2.y - p1.y;
    const len1 = Math.hypot(dx1, dy1);
    const len2 = Math.hypot(dx2, dy2);
    if (len1 < 0.5 || len2 < 0.5) continue;
    const r = Math.min(radius, len1 / 2, len2 / 2);
    const sx = p1.x - (dx1 / len1) * r;
    const sy = p1.y - (dy1 / len1) * r;
    const ex = p1.x + (dx2 / len2) * r;
    const ey = p1.y + (dy2 / len2) * r;
    d += ` L${sx.toFixed(1)},${sy.toFixed(1)} Q${p1.x.toFixed(1)},${p1.y.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L${last.x.toFixed(1)},${last.y.toFixed(1)}`;
  return d;
}

/**
 * Pure, deterministic 4-tier hierarchical branch layout for highlighted scenario subgraphs:
 *   01 Top Responsible  →  02 Ground Responsible  →  03 Tools / Systems / Logic  →  04 Data & Signals
 * Guarantees:
 *   - Zero rectangular overlap between cards
 *   - Barycenter horizontal sorting to minimize edge crossings
 *   - Dedicated staggered horizontal orthogonal routing buses between tiers
 *   - Dedicated outer left/right skip corridors for edges that span >1 tier (zero lines cutting across cards!)
 */
export function computeTieredScenarioLayout(
  graph: KnowledgeGraph,
  visibleIds: Set<string>,
  centerX: number,
  centerY: number,
  activeScenarioId?: string | null,
  layoutType: DiagramLayoutType = 'tiered'
): TieredScenarioLayoutResult {
  const scenario = activeScenarioId
    ? INDUSTRIAL_SCENARIOS.find((s) => s.id === activeScenarioId)
    : undefined;

  const nodes = graph.nodes.filter((n) => visibleIds.has(n.id));
  const tierOfNode = new Map<string, ScenarioTierIndex>();
  const buckets: GraphNode[][] = [[], [], [], []];

  for (const n of nodes) {
    const t = classifyNodeToScenarioTier(n, scenario?.responsibleDeptId);
    tierOfNode.set(n.id, t);
    buckets[t].push(n);
  }

  // Initial deterministic sort: primary scenario/responsible nodes first, then alphabetical
  for (let t = 0; t < 4; t++) {
    buckets[t].sort((a, b) => {
      const aPri = a.id === scenario?.responsibleDeptId || a.id === scenario?.id ? 0 : 1;
      const bPri = b.id === scenario?.responsibleDeptId || b.id === scenario?.id ? 0 : 1;
      if (aPri !== bPri) return aPri - bPri;
      if (a.nodeClass !== b.nodeClass) return a.nodeClass.localeCompare(b.nodeClass);
      return a.label.localeCompare(b.label);
    });
  }

  const edges = graph.edges.filter((e) => visibleIds.has(e.source) && visibleIds.has(e.target));
  const adj = new Map<string, Set<string>>();
  for (const n of nodes) adj.set(n.id, new Set());
  for (const e of edges) {
    adj.get(e.source)?.add(e.target);
    adj.get(e.target)?.add(e.source);
  }

  // Helper to assign initial x coordinates per tier for barycenter crossing reduction
  const orderIndex = new Map<string, number>();
  const refreshOrder = () => {
    for (let t = 0; t < 4; t++) {
      const arr = buckets[t];
      arr.forEach((n, i) => orderIndex.set(n.id, (i + 0.5) / Math.max(1, arr.length)));
    }
  };
  refreshOrder();

  // Two clean barycenter sweeps (top-down then bottom-up) to untangle cross-tier links
  for (let pass = 0; pass < 2; pass++) {
    for (let t = 1; t < 4; t++) {
      buckets[t].sort((a, b) => {
        const bary = (node: GraphNode) => {
          const nbs = [...(adj.get(node.id) ?? [])].filter((id) => (tierOfNode.get(id) ?? 9) < t);
          if (nbs.length === 0) return orderIndex.get(node.id) ?? 0.5;
          return nbs.reduce((acc, id) => acc + (orderIndex.get(id) ?? 0.5), 0) / nbs.length;
        };
        return bary(a) - bary(b);
      });
      refreshOrder();
    }
    for (let t = 2; t >= 0; t--) {
      buckets[t].sort((a, b) => {
        const bary = (node: GraphNode) => {
          const nbs = [...(adj.get(node.id) ?? [])].filter((id) => (tierOfNode.get(id) ?? -1) > t);
          if (nbs.length === 0) return orderIndex.get(node.id) ?? 0.5;
          return nbs.reduce((acc, id) => acc + (orderIndex.get(id) ?? 0.5), 0) / nbs.length;
        };
        return bary(a) - bary(b);
      });
      refreshOrder();
    }
  }

  // Count edges in each adjacent gap & side-corridor skip edges so gap height ALWAYS fits clean separated lines
  const gapEdgeCounts = [0, 0, 0]; // gap 0 (between tier 0&1), 1 (1&2), 2 (2&3)
  const sameTierCounts = [0, 0, 0, 0];
  let skipEdgesCount = 0;

  for (const e of edges) {
    const t1 = tierOfNode.get(e.source);
    const t2 = tierOfNode.get(e.target);
    if (t1 === undefined || t2 === undefined) continue;
    if (t1 === t2) {
      sameTierCounts[t1]++;
    } else if (Math.abs(t1 - t2) === 1) {
      gapEdgeCounts[Math.min(t1, t2)]++;
    } else {
      skipEdgesCount++;
    }
  }

  const maxRowCols = Math.max(
    1,
    ...buckets.map((b) => Math.min(MAX_PER_ROW, b.length))
  );
  const innerMaxW = maxRowCols * CARD_W + (maxRowCols - 1) * H_GAP;
  const bandW = Math.max(660, innerMaxW + BAND_PAD_X * 2);
  const bandLeft = centerX - bandW / 2;

  // Compute exact band heights and vertical gap clearances
  const bandHeights = buckets.map((b) => {
    if (b.length === 0) return 0;
    const rows = Math.ceil(b.length / MAX_PER_ROW);
    return BAND_PAD_TOP + rows * CARD_H + (rows - 1) * ROW_GAP + BAND_PAD_BOTTOM;
  });

  const gapHeights = gapEdgeCounts.map((cnt, gIdx) => {
    const hasTop = buckets[gIdx].length > 0;
    const hasBot = buckets[gIdx + 1].length > 0;
    if (!hasTop && !hasBot) return 0;
    const extraSameTier = sameTierCounts[gIdx] > 0 ? 18 : 0;
    return Math.max(62, Math.min(180, 40 + cnt * 13 + extraSameTier));
  });

  // Total height to center cleanly around centerY
  let totalH = 0;
  for (let t = 0; t < 4; t++) {
    totalH += bandHeights[t];
    if (t < 3 && buckets[t].length > 0 && buckets.slice(t + 1).some((b) => b.length > 0)) {
      totalH += gapHeights[t];
    }
  }

  const positions = new Map<string, { x: number; y: number }>();
  const tierBands: TierBandRect[] = [];
  let cursorY = centerY - totalH / 2;

  for (let t = 0; t < 4; t++) {
    const b = buckets[t];
    if (b.length === 0) continue;
    const bh = bandHeights[t];
    tierBands.push({
      tier: SCENARIO_TIERS[t],
      x: bandLeft,
      y: cursorY,
      width: bandW,
      height: bh,
      nodeCount: b.length,
    });

    const rows = Math.ceil(b.length / MAX_PER_ROW);
    for (let r = 0; r < rows; r++) {
      const slice = b.slice(r * MAX_PER_ROW, (r + 1) * MAX_PER_ROW);
      const rowW = slice.length * CARD_W + (slice.length - 1) * H_GAP;
      const startX = centerX - rowW / 2 + CARD_W / 2;
      const rowY = cursorY + BAND_PAD_TOP + r * (CARD_H + ROW_GAP) + CARD_H / 2;
      slice.forEach((node, idx) => {
        positions.set(node.id, {
          x: startX + idx * (CARD_W + H_GAP),
          y: rowY,
        });
      });
    }

    cursorY += bh;
    if (t < 3 && buckets.slice(t + 1).some((nb) => nb.length > 0)) {
      cursorY += gapHeights[t];
    }
  }

  // Group edges into routing buckets so EVERY parallel line receives a UNIQUE staggered lane!
  const edgeRoutes = new Map<string, RoutedEdgePath>();
  const busBuckets: GraphEdge[][] = [[], [], []];
  const sideLeftEdges: GraphEdge[] = [];
  const sideRightEdges: GraphEdge[] = [];
  const sameTierBuckets: GraphEdge[][] = [[], [], [], []];

  // Track port fan-out per node top/bottom edge so multiple lines leaving one card spread cleanly horizontally
  const outPortIndex = new Map<string, number>();
  const outPortTotal = new Map<string, number>();
  const inPortIndex = new Map<string, number>();
  const inPortTotal = new Map<string, number>();

  for (const e of edges) {
    const t1 = tierOfNode.get(e.source);
    const t2 = tierOfNode.get(e.target);
    if (t1 === undefined || t2 === undefined) continue;
    if (t1 === t2) {
      sameTierBuckets[t1].push(e);
      continue;
    }
    const [topId, botId] = t1 < t2 ? [e.source, e.target] : [e.target, e.source];
    const topT = Math.min(t1, t2);
    const botT = Math.max(t1, t2);

    if (botT - topT === 1) {
      busBuckets[topT].push(e);
      outPortTotal.set(topId, (outPortTotal.get(topId) ?? 0) + 1);
      inPortTotal.set(botId, (inPortTotal.get(botId) ?? 0) + 1);
    } else {
      // Alternate outer side corridors based on average X position so lines never cross through middle tiers
      const pTop = positions.get(topId);
      const pBot = positions.get(botId);
      const avgX = ((pTop?.x ?? centerX) + (pBot?.x ?? centerX)) / 2;
      if (avgX < centerX) sideLeftEdges.push(e);
      else sideRightEdges.push(e);
    }
  }

  const nextPortX = (nodeId: string, isTopOut: boolean): number => {
    const p = positions.get(nodeId);
    if (!p) return centerX;
    const total = isTopOut ? outPortTotal.get(nodeId) ?? 1 : inPortTotal.get(nodeId) ?? 1;
    const idx = isTopOut ? outPortIndex.get(nodeId) ?? 0 : inPortIndex.get(nodeId) ?? 0;
    if (isTopOut) outPortIndex.set(nodeId, idx + 1);
    else inPortIndex.set(nodeId, idx + 1);
    const maxSpread = Math.min(CARD_W * 0.68, Math.max(24, (total - 1) * 20));
    if (total <= 1) return p.x;
    return p.x - maxSpread / 2 + (idx / (total - 1)) * maxSpread;
  };

  // Route adjacent-tier edges across staggered horizontal bus channels
  for (let g = 0; g < 3; g++) {
    const list = busBuckets[g];
    if (list.length === 0) continue;

    // Sort left-to-right by midpoint X so bus lanes nest nicely without crisscrossing
    list.sort((a, b) => {
      const am = ((positions.get(a.source)?.x ?? 0) + (positions.get(a.target)?.x ?? 0)) / 2;
      const bm = ((positions.get(b.source)?.x ?? 0) + (positions.get(b.target)?.x ?? 0)) / 2;
      return am - bm;
    });

    const upperBand = tierBands.find((b) => b.tier.index === g);
    const lowerBand = tierBands.find((b) => b.tier.index === g + 1);
    const corridorTop = upperBand ? upperBand.y + upperBand.height : centerY - 30;
    const corridorBot = lowerBand ? lowerBand.y : centerY + 30;
    const availCorridor = Math.max(28, corridorBot - corridorTop - 16);

    list.forEach((e, idx) => {
      const t1 = tierOfNode.get(e.source)!;
      const t2 = tierOfNode.get(e.target)!;
      const sourceIsUpper = t1 < t2;
      const upperId = sourceIsUpper ? e.source : e.target;
      const lowerId = sourceIsUpper ? e.target : e.source;
      const up = positions.get(upperId)!;
      const lp = positions.get(lowerId)!;

      const xUpper = nextPortX(upperId, true);
      const yUpper = up.y + CARD_H / 2;
      const xLower = nextPortX(lowerId, false);
      const yLower = lp.y - CARD_H / 2;

      const laneY =
        corridorTop + 8 + ((idx + 0.5) / list.length) * availCorridor;

      const pts = sourceIsUpper
        ? [
            { x: xUpper, y: yUpper },
            { x: xUpper, y: laneY },
            { x: xLower, y: laneY },
            { x: xLower, y: yLower },
          ]
        : [
            { x: xLower, y: yLower },
            { x: xLower, y: laneY },
            { x: xUpper, y: laneY },
            { x: xUpper, y: yUpper },
          ];

      edgeRoutes.set(e.id, {
        d: roundedOrthPath(pts, 10),
        labelX: (xUpper + xLower) / 2,
        labelY: laneY,
        routeType: 'bus',
        laneIndex: idx,
      });
    });
  }

  // Route multi-tier skip edges cleanly around LEFT and RIGHT outer corridors via private top/bottom stub lanes
  // so no line EVER cuts horizontally through a sibling card or collides with another edge's label!
  const routeSideCorridor = (list: GraphEdge[], side: 'left' | 'right') => {
    const dir = side === 'left' ? -1 : 1;
    const baseEdgeX = side === 'left' ? bandLeft : bandLeft + bandW;
    list.sort((a, b) => {
      const spanA = Math.abs((tierOfNode.get(a.source) ?? 0) - (tierOfNode.get(a.target) ?? 0));
      const spanB = Math.abs((tierOfNode.get(b.source) ?? 0) - (tierOfNode.get(b.target) ?? 0));
      return spanB - spanA;
    });

    list.forEach((e, idx) => {
      const sp = positions.get(e.source)!;
      const tp = positions.get(e.target)!;
      const tSource = tierOfNode.get(e.source) ?? 0;
      const tTarget = tierOfNode.get(e.target) ?? 0;
      const corridorX = baseEdgeX + dir * (36 + idx * 28);

      // Exit source into the gap facing the target (down if target is below, up if target is above)
      const sGoDown = tTarget > tSource;
      const tEnterFromTop = tTarget > tSource;
      const stubOffset = 14 + (idx % 3) * 9;

      const sStubY = sp.y + (sGoDown ? CARD_H / 2 + stubOffset : -(CARD_H / 2 + stubOffset));
      const tStubY = tp.y + (tEnterFromTop ? -(CARD_H / 2 + stubOffset) : CARD_H / 2 + stubOffset);
      const sxPort = sp.x + dir * (16 + (idx % 2) * 14);
      const txPort = tp.x + dir * (16 + (idx % 2) * 14);
      const sy = sp.y + (sGoDown ? CARD_H / 2 : -CARD_H / 2);
      const ty = tp.y + (tEnterFromTop ? -CARD_H / 2 : CARD_H / 2);

      const pts = [
        { x: sxPort, y: sy },
        { x: sxPort, y: sStubY },
        { x: corridorX, y: sStubY },
        { x: corridorX, y: tStubY },
        { x: txPort, y: tStubY },
        { x: txPort, y: ty },
      ];

      // Stagger label Y vertically along the corridor so stacked skip edges NEVER share the same label spot
      const labelFrac = list.length === 1 ? 0.5 : 0.28 + ((idx % 4) / Math.max(1, Math.min(list.length, 4) - 1)) * 0.44;
      const labelY = sStubY + (tStubY - sStubY) * labelFrac;

      edgeRoutes.set(e.id, {
        d: roundedOrthPath(pts, 10),
        labelX: corridorX,
        labelY,
        routeType: side === 'left' ? 'side_left' : 'side_right',
        laneIndex: idx,
      });
    });
  };
  routeSideCorridor(sideLeftEdges, 'left');
  routeSideCorridor(sideRightEdges, 'right');

  // Route same-tier horizontal correlation arcs gently BELOW cards (never across the band header text!)
  for (let t = 0; t < 4; t++) {
    const list = sameTierBuckets[t];
    const band = tierBands.find((b) => b.tier.index === t);
    const firstRowY = band ? band.y + BAND_PAD_TOP + CARD_H / 2 : 0;

    list.forEach((e, idx) => {
      const sp = positions.get(e.source)!;
      const tp = positions.get(e.target)!;
      const sameRow = Math.abs(sp.y - tp.y) < 10;
      if (sameRow) {
        const isTopRow = Math.abs(sp.y - firstRowY) < 12;
        // First row of any tier ALWAYS arcs below cards so the swimlane header text stays 100% readable
        const dir = isTopRow ? 1 : idx % 2 === 0 ? 1 : -1;
        const arcOffset = 18 + (isTopRow ? idx * 16 : Math.floor(idx / 2) * 16);
        const sx = sp.x + ((idx % 2) === 0 ? 0 : 12);
        const sy = sp.y + dir * (CARD_H / 2);
        const tx = tp.x + ((idx % 2) === 0 ? 0 : -12);
        const ty = tp.y + dir * (CARD_H / 2);
        const laneY = sp.y + dir * (CARD_H / 2 + arcOffset);
        const pts = [
          { x: sx, y: sy },
          { x: sx, y: laneY },
          { x: tx, y: laneY },
          { x: tx, y: ty },
        ];
        edgeRoutes.set(e.id, {
          d: roundedOrthPath(pts, 9),
          labelX: (sx + tx) / 2 + ((idx % 3) - 1) * 24,
          labelY: laneY,
          routeType: 'same_tier',
          laneIndex: idx,
        });
      } else {
        // Different wrapped row inside same tier: curve cleanly through ROW_GAP between rows
        const goDown = tp.y > sp.y;
        const sy = sp.y + (goDown ? CARD_H / 2 : -CARD_H / 2);
        const ty = tp.y + (goDown ? -CARD_H / 2 : CARD_H / 2);
        const laneY = (sy + ty) / 2 + ((idx % 3) - 1) * 8;
        const pts = [
          { x: sp.x, y: sy },
          { x: sp.x, y: laneY },
          { x: tp.x, y: laneY },
          { x: tp.x, y: ty },
        ];
        edgeRoutes.set(e.id, {
          d: roundedOrthPath(pts, 8),
          labelX: (sp.x + tp.x) / 2,
          labelY: laneY,
          routeType: 'same_tier',
          laneIndex: idx,
        });
      }
    });
  }

  // Keep side corridors clean of TS unused warnings
  void skipEdgesCount;

  const correlations = computeNodeCorrelations(graph, visibleIds);

  // Alternate readable non-overlapping layouts when user picks Spider, Branch, Matrix, or Flow!
  if (layoutType !== 'tiered') {
    const altPositions = new Map<string, { x: number; y: number }>();
    const altBands: TierBandRect[] = [];
    const altRoutes = new Map<string, RoutedEdgePath>();

    if (layoutType === 'spider') {
      // Concentric radial spiderweb strictly ordered: Tier 0 inner core -> Tier 1 -> Tier 2 -> Tier 3 outer ring
      const baseRadii = [0, 230, 440, 650];
      let prevRingR = 0;
      for (let t = 0; t < 4; t++) {
        const b = buckets[t];
        if (b.length === 0) continue;
        // Account for rectangular card diagonal clearance (width=204, height=64)
        const minRForChord = b.length > 1 ? Math.ceil((b.length * (CARD_W + 42)) / (2 * Math.PI)) : 0;
        if (t === 0 && b.length === 1) {
          altPositions.set(b[0].id, { x: centerX, y: centerY });
          prevRingR = 0;
        } else {
          const minGap = prevRingR === 0 && t > 0 ? 220 : 195;
          const ringR = Math.max(baseRadii[t], minRForChord, prevRingR + minGap);
          b.forEach((node, idx) => {
            const ang = -Math.PI / 2 + (idx / b.length) * Math.PI * 2;
            altPositions.set(node.id, {
              x: centerX + Math.cos(ang) * ringR,
              y: centerY + Math.sin(ang) * ringR,
            });
          });
          prevRingR = ringR;
        }
      }
      // Guarantee zero rectangular overlap between any spider cards (even across adjacent rings)
      const ids = [...altPositions.keys()];
      for (let iter = 0; iter < 40; iter++) {
        let moved = false;
        for (let i = 0; i < ids.length; i++) {
          const a = altPositions.get(ids[i])!;
          for (let j = i + 1; j < ids.length; j++) {
            const b = altPositions.get(ids[j])!;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const ox = CARD_W + 20 - Math.abs(dx);
            const oy = CARD_H + 18 - Math.abs(dy);
            if (ox > 0 && oy > 0) {
              moved = true;
              if (oy <= ox) {
                const sgn = dy === 0 ? (j % 2 === 0 ? 1 : -1) : Math.sign(dy);
                a.y -= sgn * (oy / 2 + 1);
                b.y += sgn * (oy / 2 + 1);
              } else {
                const sgn = dx === 0 ? (j % 2 === 0 ? 1 : -1) : Math.sign(dx);
                a.x -= sgn * (ox / 2 + 1);
                b.x += sgn * (ox / 2 + 1);
              }
            }
          }
        }
        if (!moved) break;
      }
      edges.forEach((e, idx) => {
        const sp = altPositions.get(e.source);
        const tp = altPositions.get(e.target);
        if (!sp || !tp) return;
        const mx = (sp.x + tp.x) / 2;
        const my = (sp.y + tp.y) / 2;
        const dx = tp.x - sp.x;
        const dy = tp.y - sp.y;
        const len = Math.max(1, Math.hypot(dx, dy));
        const nx = -dy / len;
        const ny = dx / len;
        const curve = ((idx % 2 === 0 ? 1 : -1) * Math.min(72, 22 + (idx % 4) * 14));
        const cx = mx + nx * curve;
        const cy = my + ny * curve;
        altRoutes.set(e.id, {
          d: `M${sp.x.toFixed(1)},${sp.y.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${tp.x.toFixed(1)},${tp.y.toFixed(1)}`,
          labelX: (sp.x + 2 * cx + tp.x) / 4,
          labelY: (sp.y + 2 * cy + tp.y) / 4,
          routeType: 'bus',
          laneIndex: idx,
        });
      });
      return {
        positions: altPositions,
        tierOfNode,
        tierBands: altBands,
        correlations,
        edgeRoutes: altRoutes,
        cardWidth: CARD_W,
        cardHeight: CARD_H,
        activeScenarioId: activeScenarioId ?? null,
        layoutType,
      };
    }

    // Horizontal 4-column layouts: 'branch' (orthogonal tree), 'matrix' (aligned swimlane columns), 'flow' (curved stream ribbons)
    const activeTiers = [0, 1, 2, 3].filter((t) => buckets[t].length > 0);
    const colGap = layoutType === 'matrix' ? 68 : 112;
    const colPadX = 22;
    const colPadTop = 48;
    const colPadBot = 24;
    const vGap = layoutType === 'matrix' ? 22 : 34;
    const colW = CARD_W + colPadX * 2;
    const totalW = activeTiers.length * colW + Math.max(0, activeTiers.length - 1) * colGap;
    const maxItems = Math.max(1, ...activeTiers.map((t) => buckets[t].length));
    const maxColH = colPadTop + maxItems * CARD_H + (maxItems - 1) * vGap + colPadBot;
    const startX = centerX - totalW / 2;

    activeTiers.forEach((t, colIdx) => {
      const b = buckets[t];
      const bx = startX + colIdx * (colW + colGap);
      const colH = colPadTop + b.length * CARD_H + (b.length - 1) * vGap + colPadBot;
      const by = centerY - maxColH / 2;
      altBands.push({
        tier: SCENARIO_TIERS[t],
        x: bx,
        y: by,
        width: colW,
        height: layoutType === 'matrix' ? maxColH : Math.max(colH, 160),
        nodeCount: b.length,
      });

      const innerTop = by + colPadTop + CARD_H / 2;
      const blockStart =
        layoutType === 'matrix'
          ? innerTop
          : centerY - ((b.length * CARD_H + (b.length - 1) * vGap) / 2) + CARD_H / 2;

      b.forEach((node, i) => {
        altPositions.set(node.id, {
          x: bx + colW / 2,
          y: blockStart + i * (CARD_H + vGap),
        });
      });
    });

    edges.forEach((e, idx) => {
      const sp = altPositions.get(e.source);
      const tp = altPositions.get(e.target);
      if (!sp || !tp) return;
      const tS = tierOfNode.get(e.source) ?? 0;
      const tT = tierOfNode.get(e.target) ?? 0;

      if (tS === tT) {
        const dir = idx % 2 === 0 ? -1 : 1;
        const arcX = sp.x + dir * (CARD_W / 2 + 22 + (idx % 3) * 14);
        const sx = sp.x + dir * (CARD_W / 2);
        const tx = tp.x + dir * (CARD_W / 2);
        const pts = [
          { x: sx, y: sp.y },
          { x: arcX, y: sp.y },
          { x: arcX, y: tp.y },
          { x: tx, y: tp.y },
        ];
        altRoutes.set(e.id, {
          d: roundedOrthPath(pts, 10),
          labelX: arcX,
          labelY: (sp.y + tp.y) / 2,
          routeType: 'same_tier',
          laneIndex: idx,
        });
        return;
      }

      const goRight = tp.x >= sp.x;
      const sx = sp.x + (goRight ? CARD_W / 2 : -CARD_W / 2);
      const tx = tp.x + (goRight ? -CARD_W / 2 : CARD_W / 2);

      if (layoutType === 'flow') {
        const dx = Math.abs(tx - sx);
        const c1x = sx + (goRight ? Math.max(46, dx * 0.45) : -Math.max(46, dx * 0.45));
        const c2x = tx + (goRight ? -Math.max(46, dx * 0.45) : Math.max(46, dx * 0.45));
        altRoutes.set(e.id, {
          d: `M${sx.toFixed(1)},${sp.y.toFixed(1)} C${c1x.toFixed(1)},${sp.y.toFixed(1)} ${c2x.toFixed(1)},${tp.y.toFixed(1)} ${tx.toFixed(1)},${tp.y.toFixed(1)}`,
          labelX: (sx + tx) / 2,
          labelY: (sp.y + tp.y) / 2 + ((idx % 3) - 1) * 14,
          routeType: 'bus',
          laneIndex: idx,
        });
      } else {
        // Staggered horizontal tree/branch or matrix vertical trunk lanes
        const laneFrac = 0.25 + ((idx % 5) / 4) * 0.5;
        const elbowX = sx + (tx - sx) * laneFrac;
        const pts = [
          { x: sx, y: sp.y },
          { x: elbowX, y: sp.y },
          { x: elbowX, y: tp.y },
          { x: tx, y: tp.y },
        ];
        altRoutes.set(e.id, {
          d: roundedOrthPath(pts, 10),
          labelX: elbowX,
          labelY: sp.y + (tp.y - sp.y) * (0.3 + (idx % 3) * 0.2),
          routeType: 'bus',
          laneIndex: idx,
        });
      }
    });

    return {
      positions: altPositions,
      tierOfNode,
      tierBands: altBands,
      correlations,
      edgeRoutes: altRoutes,
      cardWidth: CARD_W,
      cardHeight: CARD_H,
      activeScenarioId: activeScenarioId ?? null,
      layoutType,
    };
  }

  return {
    positions,
    tierOfNode,
    tierBands,
    correlations,
    edgeRoutes,
    cardWidth: CARD_W,
    cardHeight: CARD_H,
    activeScenarioId: activeScenarioId ?? null,
    layoutType: 'tiered',
  };
}
