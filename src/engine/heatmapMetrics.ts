import type { KnowledgeGraph } from '../data/graphBuilder';
import { INDUSTRIAL_SCENARIOS } from '../data/scenarios';
import { runSovereigntyFusion } from './sovereigntyFusion';

export type HeatmapMode = 'off' | 'alerts' | 'latency' | 'spof';

export interface NodeHeatmapMetric {
  alertFrequency: number; // 0..100 normalized telemetry alert frequency
  alertCount30d: number; // deterministic simulated 30d alert count
  latencySeverity: number; // 0..100 normalized ingestion/sync latency severity
  latencyMs: number; // deterministic representative latency (ms)
  spofScore: number; // 0..100 real ontology SPOF criticality score
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

/**
 * Deterministic telemetry alert frequency, ingestion latency severity, and SPOF criticality
 * computed directly from the canonical knowledge graph topology, provenance, conflict edges,
 * and scenario exposure — zero random jitter.
 */
export function computeHeatmapMetrics(graph: KnowledgeGraph): Map<string, NodeHeatmapMetric> {
  const fusion = runSovereigntyFusion(graph);
  const spofMap = new Map<string, number>();
  for (const s of fusion.spofBlindSpots) {
    spofMap.set(s.nodeId, s.criticalityIndex);
  }

  const conflictHits = new Map<string, number>();
  for (const edge of graph.edges) {
    if (edge.relation === 'conflicts_with') {
      conflictHits.set(edge.source, (conflictHits.get(edge.source) ?? 0) + 1);
      conflictHits.set(edge.target, (conflictHits.get(edge.target) ?? 0) + 1);
    }
  }

  const scenarioExposure = new Map<string, number>();
  for (const sc of INDUSTRIAL_SCENARIOS) {
    for (const id of [...sc.equipmentIds, ...sc.datasetIds, ...sc.affectedKpiIds]) {
      scenarioExposure.set(id, (scenarioExposure.get(id) ?? 0) + 1);
    }
  }

  const metrics = new Map<string, NodeHeatmapMetric>();
  for (const node of graph.nodes) {
    const h = hashSeed(node.id);
    const conflicts = conflictHits.get(node.id) ?? 0;
    const exp = scenarioExposure.get(node.id) ?? 0;
    const deg = (graph.adjacencyMap.get(node.id) ?? []).length;

    // Alert frequency derived from scenario exposure, highlight severity, conflict edges & asset class
    const highlightBoost =
      node.highlight === 'critical' ? 38 : node.highlight === 'warning' ? 22 : 0;
    const classAlertBase =
      node.nodeClass === 'data_conflict'
        ? 44
        : node.nodeClass === 'sensor_tag' || node.nodeClass === 'machine'
        ? 18
        : node.nodeClass === 'raw_record'
        ? 15
        : node.nodeClass === 'scenario'
        ? 12
        : 6;
    const rawAlert =
      classAlertBase +
      highlightBoost +
      conflicts * 22 +
      Math.min(28, exp * 3.5) +
      Math.min(12, deg * 0.7) +
      (h % 9);
    const alertFrequency = Math.max(4, Math.min(100, Math.round(rawAlert)));
    const alertCount30d = Math.round((alertFrequency / 100) * 42 + (conflicts * 4));

    // Latency severity derived from data layer / provenance (manual paper & unresolved = slow!)
    const provLatency =
      node.provenance === 'unresolved'
        ? 42
        : node.messyProfile
        ? 36
        : node.provenance === 'proposed'
        ? 24
        : node.provenance === 'simulated'
        ? 12
        : 6;
    const zoneLatency =
      node.nodeClass === 'raw_record'
        ? 32
        : node.territory === 'business'
        ? 22
        : node.territory === 'top_floor'
        ? 16
        : 9;
    const rawLatency = provLatency + zoneLatency + conflicts * 16 + (h % 13);
    const latencySeverity = Math.max(5, Math.min(100, Math.round(rawLatency)));
    // Representative ms scale: fast PLC ~80ms, ERP/paper sync up to ~18,000ms
    const latencyMs =
      latencySeverity >= 75
        ? Math.round(4500 + (latencySeverity - 75) * 520)
        : latencySeverity >= 45
        ? Math.round(650 + (latencySeverity - 45) * 120)
        : Math.round(65 + latencySeverity * 12);

    const spofScore =
      spofMap.get(node.id) ??
      Math.min(95, Math.round(deg * 3 + exp * 4 + conflicts * 18 + (highlightBoost * 0.4)));

    metrics.set(node.id, {
      alertFrequency,
      alertCount30d,
      latencySeverity,
      latencyMs,
      spofScore,
    });
  }

  // Bottom-up roll-up so collapsed territory/group nodes surface real hotspots inside their descendants.
  const childrenMap = new Map<string, string[]>();
  for (const node of graph.nodes) {
    if (node.parentId) {
      const list = childrenMap.get(node.parentId);
      if (list) list.push(node.id);
      else childrenMap.set(node.parentId, [node.id]);
    }
  }

  const visited = new Set<string>();
  const rollUp = (nodeId: string): NodeHeatmapMetric | undefined => {
    const base = metrics.get(nodeId);
    if (!base || visited.has(nodeId)) return base;
    visited.add(nodeId);

    const childIds = childrenMap.get(nodeId);
    if (!childIds || childIds.length === 0) return base;

    const childMetrics = childIds
      .map((id) => rollUp(id))
      .filter((m): m is NodeHeatmapMetric => Boolean(m));
    if (childMetrics.length === 0) return base;

    // Blend peak exposure with top-quartile pressure so a single hot asset flags its branch
    // without turning every healthy container identically red.
    const blend = (values: number[], own: number): number => {
      const sorted = [...values].sort((a, b) => b - a);
      const topCount = Math.max(1, Math.min(3, Math.ceil(sorted.length * 0.25)));
      const topAvg = sorted.slice(0, topCount).reduce((s, v) => s + v, 0) / topCount;
      const peak = sorted[0];
      return Math.max(own, Math.min(100, Math.round(topAvg * 0.72 + peak * 0.28)));
    };

    const alertFrequency = blend(childMetrics.map((m) => m.alertFrequency), base.alertFrequency);
    const maxAlerts = Math.max(base.alertCount30d, ...childMetrics.map((m) => m.alertCount30d));
    const latencySeverity = blend(childMetrics.map((m) => m.latencySeverity), base.latencySeverity);
    const maxLatencyMs = Math.max(base.latencyMs, ...childMetrics.map((m) => m.latencyMs));
    const spofScore = blend(childMetrics.map((m) => m.spofScore), base.spofScore);

    const rolled: NodeHeatmapMetric = {
      alertFrequency,
      alertCount30d: Math.round(base.alertCount30d * 0.35 + maxAlerts * 0.65),
      latencySeverity,
      latencyMs: Math.round(base.latencyMs * 0.25 + maxLatencyMs * 0.75),
      spofScore,
    };
    metrics.set(nodeId, rolled);
    return rolled;
  };

  for (const node of graph.nodes) {
    if (!node.parentId) rollUp(node.id);
  }

  return metrics;
}

export function getHeatmapScore(metric: NodeHeatmapMetric | undefined, mode: HeatmapMode): number {
  if (!metric || mode === 'off') return 0;
  if (mode === 'alerts') return metric.alertFrequency;
  if (mode === 'latency') return metric.latencySeverity;
  return metric.spofScore;
}

export function getHeatmapColor(score: number, dark = false): {
  bg: string;
  border: string;
  badge: string;
  label: string;
} {
  if (score >= 72) {
    return dark
      ? { bg: 'rgba(220, 38, 38, 0.24)', border: '#F87171', badge: '#EF4444', label: 'Critical' }
      : { bg: '#FEF2F2', border: '#DC2626', badge: '#DC2626', label: 'Critical' };
  }
  if (score >= 45) {
    return dark
      ? { bg: 'rgba(217, 119, 6, 0.22)', border: '#FBBF24', badge: '#F59E0B', label: 'Elevated' }
      : { bg: '#FFFBEB', border: '#D97706', badge: '#D97706', label: 'Elevated' };
  }
  return dark
    ? { bg: 'rgba(16, 185, 129, 0.16)', border: '#34D399', badge: '#10B981', label: 'Nominal' }
    : { bg: '#ECFDF5', border: '#059669', badge: '#059669', label: 'Nominal' };
}

export function formatHeatmapValue(metric: NodeHeatmapMetric | undefined, mode: HeatmapMode): string {
  if (!metric || mode === 'off') return '';
  if (mode === 'alerts') return `${metric.alertCount30d} alerts/30d`;
  if (mode === 'latency') {
    return metric.latencyMs >= 1000
      ? `${(metric.latencyMs / 1000).toFixed(1)}s lag`
      : `${metric.latencyMs}ms`;
  }
  return `SPOF ${metric.spofScore}`;
}
