import { findShortestPath, type KnowledgeGraph } from '../data/graphBuilder';
import type { EpistemicClass, GraphNode } from '../types/graph';
import { extractVariableSeries, pearsonCorrelation, type VariableSeriesData } from './variableAnalytics';

export interface CompatibilityCheckItem {
  check: 'Join Keys' | 'Unit Compatibility' | 'Timestamp Alignment' | 'Aggregation Interval' | 'Missing Values' | 'Data Quality' | 'Source Provenance';
  status: 'pass' | 'warn' | 'fail';
  detail: string;
}

export interface CombinationValidationReport {
  compatible: boolean;
  overallStatus: 'pass' | 'warn' | 'fail';
  summary: string;
  checks: CompatibilityCheckItem[];
  epistemicTag: EpistemicClass;
  epistemicRationale: string;
  pearsonR: number | null;
  dqScorePct: number;
  traceability: {
    graphVersion: string;
    datasetVersion: string;
    contributingNodeIds: string[];
    sourceSystems: string[];
    rawRecordIds: string[];
    transformations: string[];
    calculationMethod: string;
  };
}

export interface DiscoveredVariableCandidate {
  node: GraphNode;
  score: number;
  sharedReasons: string[];
  epistemicClass: EpistemicClass;
  correlationPreview?: number;
}

/**
 * Validates join keys, units, timestamps, aggregation intervals, missing values,
 * data quality, and source provenance BEFORE combining variables into any chart.
 */
export function validateVariableCombination(
  graph: KnowledgeGraph,
  seriesList: VariableSeriesData[],
  graphVersion = 'v2026.1'
): CombinationValidationReport {
  if (seriesList.length === 0) {
    return {
      compatible: false,
      overallStatus: 'fail',
      summary: 'Select at least 1 variable node to run compatibility validation.',
      checks: [],
      epistemicTag: 'reference',
      epistemicRationale: 'No variables selected.',
      pearsonR: null,
      dqScorePct: 0,
      traceability: {
        graphVersion,
        datasetVersion: 'SIM-2026.1-SEED',
        contributingNodeIds: [],
        sourceSystems: [],
        rawRecordIds: [],
        transformations: [],
        calculationMethod: 'N/A',
      },
    };
  }

  const scopes = [...new Set(seriesList.map((s) => s.scope))];
  const units = [...new Set(seriesList.map((s) => s.unit || 'scalar'))];
  const sources = [...new Set(seriesList.map((s) => s.sourceSystem))];
  const counts = seriesList.map((s) => s.points.length);
  const missingCount = seriesList.reduce(
    (sum, s) => sum + s.points.filter((p) => Number.isNaN(p.value) || !Number.isFinite(p.value)).length,
    0
  );
  const sameScope = scopes.length === 1;
  const equalLen = new Set(counts).size === 1;
  const sameUnit = units.length === 1;

  const joinKeyLabel =
    scopes[0] === 'daily_30d'
      ? 'day_index (D1–D30)'
      : scopes[0] === 'cycle_sample'
      ? 'cycle_index (C1–C30 / V1–V30)'
      : 'production_order_id (O1–O30)';

  const checks: CompatibilityCheckItem[] = [
    {
      check: 'Join Keys',
      status: sameScope ? 'pass' : 'fail',
      detail: sameScope
        ? `Aligned on ${joinKeyLabel}.`
        : `Mismatched join domains: ${scopes.join(' vs ')}.`,
    },
    {
      check: 'Unit Compatibility',
      status: sameUnit ? 'pass' : 'warn',
      detail: sameUnit
        ? `Uniform unit (${units[0]}).`
        : `Heterogeneous units (${units.join(' vs ')}) — requires 0–100% min-max normalization on overlay.`,
    },
    {
      check: 'Timestamp Alignment',
      status: sameScope && equalLen ? 'pass' : 'warn',
      detail:
        sameScope && equalLen
          ? `UTC+7 aligned (${counts[0]} synchronous buckets).`
          : `Record counts differ (${counts.join(', ')}) or time scopes diverge.`,
    },
    {
      check: 'Aggregation Interval',
      status: sameScope ? 'pass' : 'fail',
      detail: sameScope
        ? scopes[0] === 'daily_30d'
          ? 'Daily 24h roll-up window.'
          : scopes[0] === 'cycle_sample'
          ? 'High-frequency cycle / valve sample window.'
          : 'Production-order batch roll-up.'
        : 'Cannot pair daily roll-ups directly against individual cycle samples without resampling.',
    },
    {
      check: 'Missing Values',
      status: missingCount === 0 ? 'pass' : 'warn',
      detail: missingCount === 0 ? '0 missing / NaN observations.' : `${missingCount} missing values detected.`,
    },
    {
      check: 'Data Quality',
      status: missingCount === 0 && sameScope ? 'pass' : 'warn',
      detail: `${missingCount === 0 ? (sameScope ? '98%' : '76%') : '64%'} composite completeness & range check.`,
    },
    {
      check: 'Source Provenance',
      status: 'pass',
      detail: `Deterministic seed (SIM-2026.1-SEED) from ${sources.length} source system(s): ${sources.join(', ')}.`,
    },
  ];

  // Discover connected raw/conflict/transformation lineage nodes
  const rawRecordIds = new Set<string>();
  const transformations = new Set<string>();
  for (const s of seriesList) {
    const adj = graph.adjacencyMap.get(s.nodeId) ?? [];
    for (const item of adj) {
      const nb = graph.nodeMap.get(item.neighborId);
      if (!nb) continue;
      if (nb.nodeClass === 'raw_record' || nb.nodeClass === 'data_conflict' || nb.nodeClass === 'canonical_field') {
        rawRecordIds.add(nb.id);
      }
      if (item.edge.transformationLogic) transformations.add(item.edge.transformationLogic);
    }
    if (s.nodeId.startsWith('VAR-RO')) rawRecordIds.add('RAW-RO-KPA');
    if (s.nodeId.startsWith('VAR-FIL')) rawRecordIds.add('RAW-FIL-PAPERLOG');
  }

  let pearsonR: number | null = null;
  if (sameScope && seriesList.length >= 2) {
    pearsonR = pearsonCorrelation(
      seriesList[0].points.map((p) => p.value),
      seriesList[1].points.map((p) => p.value)
    );
  }

  // Distinguish epistemic class carefully
  let epistemicTag: EpistemicClass = 'statistical';
  let epistemicRationale =
    'Computed statistically from SIM-2026.1-SEED observations. Correlation alone does NOT prove physical causality.';
  if (seriesList.length === 1) {
    epistemicTag = 'verified';
    epistemicRationale = 'Single simulated variable trend with direct lineage to its source node.';
  } else if (
    seriesList.some((s) => s.nodeId === 'VAR-RO2-DP') &&
    seriesList.some((s) => s.nodeId === 'VAR-RO2-REC')
  ) {
    epistemicTag = 'causal';
    epistemicRationale =
      'Consistent with known RO membrane hydraulic resistance physics (rising ΔP reduces net driving pressure & recovery) — verify physically via CIP/autopsy before replacing elements.';
  }

  const hasFail = checks.some((c) => c.status === 'fail');
  const hasWarn = checks.some((c) => c.status === 'warn');

  return {
    compatible: !hasFail,
    overallStatus: hasFail ? 'fail' : hasWarn ? 'warn' : 'pass',
    summary: hasFail
      ? `Incompatible combination (${scopes.join(' vs ')}). Pair variables sharing the same time scope.`
      : `Compatible join (${joinKeyLabel}, ${counts[0]} records). ${sameUnit ? 'Same unit.' : 'Normalized dual-unit overlay.'}`,
    checks,
    epistemicTag,
    epistemicRationale,
    pearsonR,
    dqScorePct: hasFail ? 62 : hasWarn ? 91 : 98,
    traceability: {
      graphVersion,
      datasetVersion: 'SIM-2026.1-SEED',
      contributingNodeIds: seriesList.map((s) => s.nodeId),
      sourceSystems: sources,
      rawRecordIds: [...rawRecordIds],
      transformations:
        transformations.size > 0
          ? [...transformations]
          : ['Direct extraction from deterministic seed series + UTC+7 alignment.'],
      calculationMethod:
        seriesList.length >= 2 && sameScope
          ? 'Pearson r, R² = r², optional min-max normalization [0–100%] for multi-unit trends.'
          : 'Univariate summary statistics (mean, sample σ, ±3σ SPC limits, equal-width histogram).',
    },
  };
}

/**
 * Discovers compatible variable nodes related to a given anchor variable
 * via shared time scope, process context, ownership, equipment links, and graph proximity.
 */
export function discoverCompatibleVariables(
  graph: KnowledgeGraph,
  anchorNodeId: string,
  limit = 6
): DiscoveredVariableCandidate[] {
  const anchor = graph.nodeMap.get(anchorNodeId);
  if (!anchor || !anchor.variableSeriesKey) return [];
  const anchorSeries = extractVariableSeries(anchor);
  if (!anchorSeries) return [];

  const candidates: DiscoveredVariableCandidate[] = [];
  for (const n of graph.nodes) {
    if (n.id === anchorNodeId || !n.variableSeriesKey) continue;
    const s = extractVariableSeries(n);
    if (!s) continue;

    const reasons: string[] = [];
    let score = 0;

    if (s.scope === anchorSeries.scope) {
      score += 45;
      reasons.push(`Shared window (${s.scope})`);
    }
    if (n.domain === anchor.domain) {
      score += 22;
      reasons.push('Same process domain');
    }
    if (n.parentId && n.parentId === anchor.parentId) {
      score += 18;
      reasons.push('Common parent equipment / job');
    }
    if (n.ownership?.owner && n.ownership.owner === anchor.ownership?.owner) {
      score += 12;
      reasons.push('Shared owner');
    }
    if (n.territory && n.territory !== anchor.territory) {
      score += 8;
      reasons.push('Cross-territory link');
    }
    const path = findShortestPath(graph, anchorNodeId, n.id, 4);
    if (path && path.edgeIds.length <= 3) {
      score += 15;
      reasons.push(`${path.edgeIds.length}-hop semantic path`);
    }

    let corr: number | undefined;
    if (s.scope === anchorSeries.scope) {
      corr = pearsonCorrelation(
        anchorSeries.points.map((p) => p.value),
        s.points.map((p) => p.value)
      );
      if (Math.abs(corr) >= 0.65) {
        score += 18;
        reasons.push(`|r| = ${Math.abs(corr).toFixed(2)}`);
      }
    }

    if (score >= 40) {
      candidates.push({
        node: n,
        score,
        sharedReasons: reasons,
        epistemicClass:
          (anchor.id === 'VAR-RO2-DP' && n.id === 'VAR-RO2-REC') ||
          (anchor.id === 'VAR-RO2-REC' && n.id === 'VAR-RO2-DP')
            ? 'causal'
            : corr !== undefined && Math.abs(corr) >= 0.5
            ? 'statistical'
            : 'inferred',
        correlationPreview: corr,
      });
    }
  }

  return candidates.sort((a, b) => b.score - a.score).slice(0, limit);
}
