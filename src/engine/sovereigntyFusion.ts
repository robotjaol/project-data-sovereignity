import { findShortestPath, type KnowledgeGraph } from '../data/graphBuilder';
import { INDUSTRIAL_SCENARIOS } from '../data/scenarios';
import type { IndustrialScenario, TerritoryId } from '../types/graph';

export interface SystemicCascadeCluster {
  id: string;
  title: string;
  sharedDatasets: string[];
  sharedEquipment: string[];
  sharedKpis: string[];
  domains: string[];
  scenarioIds: string[];
  scenarios: IndustrialScenario[];
  crossDivisionCount: number;
  avgJaccard: number;
  leverageSummary: string;
}

export interface TruthCollisionFinding {
  id: string;
  title: string;
  severity: 'critical' | 'high' | 'moderate';
  leftSystem: string;
  rightSystem: string;
  collisionType: 'conflict_edge' | 'shift_discrepancy' | 'lab_online_bias' | 'finance_ot_gap';
  sourceNodeId: string;
  targetNodeId: string;
  evidenceSummary: string;
  linkedScenarioIds: string[];
  remediationPlaybook: string;
}

export interface SpofBlindSpot {
  nodeId: string;
  label: string;
  nodeClass: string;
  territory: TerritoryId;
  provenance: string;
  criticalityIndex: number; // 0-100 deterministic graph centrality + exposure formula
  blastDegree: number;
  scenarioExposure: number;
  crossZoneBridges: number;
  riskPenalty: number;
  recommendedFix: string;
}

export interface CombinedSynthesisResult {
  selectedScenarioIds: string[];
  sharedDatasets: string[];
  sharedEquipment: string[];
  sharedKpis: string[];
  sharedDepartments: string[];
  involvedSystems: string[];
  bridgePathNodeIds: string[];
  bridgePathEdgeIds: string[];
  bridgePathLabels: string[];
  mergedHypotheses: string[];
  unifiedProofGates: string[];
  hardenedScenarioIds: string[];
  isolatedNodeIds: string[];
  sovereigntyUpliftPct: number;
  executiveVerdict: string;
}

export interface SovereigntyFusionReport {
  totalScenarios: number;
  totalEntities: number;
  totalEdges: number;
  totalCollisions: number;
  totalClusters: number;
  systemicClusters: SystemicCascadeCluster[];
  truthCollisions: TruthCollisionFinding[];
  spofBlindSpots: SpofBlindSpot[];
}

function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 0;
  let inter = 0;
  for (const item of a) {
    if (b.has(item)) inter++;
  }
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : inter / union;
}

function scenarioSignature(s: IndustrialScenario): Set<string> {
  return new Set<string>([
    ...s.datasetIds.map((d) => `ds:${d}`),
    ...s.equipmentIds.map((e) => `eq:${e}`),
    ...s.affectedKpiIds.map((k) => `kpi:${k}`),
    ...s.contributingDeptIds.map((d) => `dept:${d}`),
    `dept:${s.responsibleDeptId}`,
  ]);
}

function intersectLists(lists: string[][]): string[] {
  if (lists.length === 0) return [];
  const sets = lists.map((l) => new Set(l));
  const out: string[] = [];
  for (const item of sets[0]) {
    if (sets.every((st) => st.has(item))) out.push(item);
  }
  return out;
}

/**
 * Deterministic clustering of 120+ industrial scenarios using weighted Jaccard
 * overlap across shared datasets, assets, KPIs, and departments.
 */
function buildSystemicClusters(scenarios: IndustrialScenario[]): SystemicCascadeCluster[] {
  const sigs = new Map<string, Set<string>>();
  for (const s of scenarios) sigs.set(s.id, scenarioSignature(s));

  const visited = new Set<string>();
  const clusters: SystemicCascadeCluster[] = [];

  // Prioritize cross-division hubs (shared equipment + datasets)
  const ordered = [...scenarios].sort((a, b) => {
    const scoreA = a.datasetIds.length + a.equipmentIds.length + a.contributingDeptIds.length;
    const scoreB = b.datasetIds.length + b.equipmentIds.length + b.contributingDeptIds.length;
    return scoreB - scoreA;
  });

  for (const seed of ordered) {
    if (visited.has(seed.id)) continue;
    const seedSig = sigs.get(seed.id)!;
    const members: IndustrialScenario[] = [seed];
    let sumJaccard = 0;

    for (const cand of ordered) {
      if (cand.id === seed.id || visited.has(cand.id)) continue;
      const sim = jaccardSimilarity(seedSig, sigs.get(cand.id)!);
      const sharesCoreAssetOrData =
        seed.datasetIds.some((d) => cand.datasetIds.includes(d)) &&
        seed.equipmentIds.some((e) => cand.equipmentIds.includes(e));
      if (sim >= 0.34 || (sharesCoreAssetOrData && sim >= 0.24)) {
        members.push(cand);
        sumJaccard += sim;
      }
      if (members.length >= 8) break;
    }

    if (members.length < 3) continue;
    members.forEach((m) => visited.add(m.id));

    const sharedDatasets = intersectLists(members.map((m) => m.datasetIds));
    const sharedEquipment = intersectLists(members.map((m) => m.equipmentIds));
    const sharedKpis = intersectLists(members.map((m) => m.affectedKpiIds));
    const allDatasets = [...new Set(members.flatMap((m) => m.datasetIds))];
    const allEquipment = [...new Set(members.flatMap((m) => m.equipmentIds))];
    const allKpis = [...new Set(members.flatMap((m) => m.affectedKpiIds))];
    const domains = [...new Set(members.map((m) => m.domain))];
    const depts = new Set(members.flatMap((m) => [m.responsibleDeptId, ...m.contributingDeptIds]));
    const avgJaccard = members.length > 1 ? sumJaccard / (members.length - 1) : 0;

    const focusLabel =
      sharedDatasets[0] ?? sharedEquipment[0] ?? allDatasets[0] ?? seed.category;
    const title =
      domains.length >= 2
        ? `${seed.category} × ${domains.length}-Domain Cascade`
        : `${seed.category} Systemic Cluster`;

    clusters.push({
      id: `CL-${String(clusters.length + 1).padStart(2, '0')}`,
      title,
      sharedDatasets: sharedDatasets.length > 0 ? sharedDatasets : allDatasets.slice(0, 3),
      sharedEquipment: sharedEquipment.length > 0 ? sharedEquipment : allEquipment.slice(0, 3),
      sharedKpis: sharedKpis.length > 0 ? sharedKpis : allKpis.slice(0, 3),
      domains,
      scenarioIds: members.map((m) => m.id),
      scenarios: members,
      crossDivisionCount: depts.size,
      avgJaccard: Number(avgJaccard.toFixed(2)),
      leverageSummary: `Hardening ${focusLabel} resolves common evidence dependencies across ${members.length} investigations and ${depts.size} departments simultaneously.`,
    });
  }

  return clusters
    .sort((a, b) => b.scenarios.length * b.crossDivisionCount - a.scenarios.length * a.crossDivisionCount)
    .slice(0, 12);
}

/**
 * Surfaces hard cross-division truth collisions by combining graph conflicts_with edges
 * with curated forensic discrepancy patterns embedded in the 120+ scenario corpus.
 */
function buildTruthCollisions(
  graph: KnowledgeGraph,
  scenarios: IndustrialScenario[]
): TruthCollisionFinding[] {
  const findings: TruthCollisionFinding[] = [];
  const seenEdges = new Set<string>();

  for (const edge of graph.edges) {
    if (edge.relation !== 'conflicts_with' && graph.nodeMap.get(edge.source)?.nodeClass !== 'data_conflict') {
      continue;
    }
    const pairKey = [edge.source, edge.target].sort().join('::');
    if (seenEdges.has(pairKey)) continue;
    seenEdges.add(pairKey);

    const sNode = graph.nodeMap.get(edge.source);
    const tNode = graph.nodeMap.get(edge.target);
    if (!sNode || !tNode) continue;

    const linked = scenarios
      .filter(
        (sc) =>
          sc.equipmentIds.includes(edge.source) ||
          sc.equipmentIds.includes(edge.target) ||
          sc.datasetIds.includes(edge.source) ||
          sc.datasetIds.includes(edge.target) ||
          (sNode.domain && sc.domain === sNode.domain)
      )
      .slice(0, 4)
      .map((sc) => sc.id);

    findings.push({
      id: `TC-${String(findings.length + 1).padStart(2, '0')}`,
      title: `${sNode.shortLabel ?? sNode.label} ↔ ${tNode.shortLabel ?? tNode.label}`,
      severity: 'critical',
      leftSystem: sNode.meta.sourceSystem ?? (sNode.territory ?? 'root').replace('_', ' ').toUpperCase(),
      rightSystem: tNode.meta.sourceSystem ?? (tNode.territory ?? 'root').replace('_', ' ').toUpperCase(),
      collisionType: 'conflict_edge',
      sourceNodeId: sNode.id,
      targetNodeId: tNode.id,
      evidenceSummary:
        edge.semanticDetail ??
        edge.evidence ??
        edge.rationale ??
        `Ontology conflict edge flags unaligned timestamps, master keys, or competing values between ${sNode.label} and ${tNode.label}.`,
      linkedScenarioIds: linked,
      remediationPlaybook:
        'Enforce single canonical clock (NTP), mandatory immutable record ID, and automated delta alerting before sign-off.',
    });
  }

  // Add cross-system forensic truth collisions from scenario titles/categories
  const forensicRules: {
    matcher: (s: IndustrialScenario) => boolean;
    title: string;
    leftSystem: string;
    rightSystem: string;
    collisionType: TruthCollisionFinding['collisionType'];
    severity: TruthCollisionFinding['severity'];
    summary: string;
    remediation: string;
  }[] = [
    {
      matcher: (s) => /concealment|paper|manual/i.test(`${s.title} ${s.category}`),
      title: 'Manual Shift Logs ↔ PLC Automated Pulse Reality',
      leftSystem: 'Paper / Excel Shift Log',
      rightSystem: 'PLC / SCADA Historian',
      collisionType: 'shift_discrepancy',
      severity: 'critical',
      summary: 'Manual uptime reports hide <60s micro-stops and changeover contention visible only in continuous PLC cycle telemetry.',
      remediation: 'Eliminate manual downtime overrides; auto-classify micro-stops directly from PLC state bits with mandatory operator reason codes.',
    },
    {
      matcher: (s) => /ozone.*gap|lab.*online|dpd/i.test(`${s.title} ${s.question}`),
      title: 'Online Analyzer Telemetry ↔ Chemistry Lab DPD Titration',
      leftSystem: 'SCADA Online Probe',
      rightSystem: 'LIMS Chemistry Lab',
      collisionType: 'lab_online_bias',
      severity: 'high',
      summary: 'Probe fouling or calibration drift diverges from certified DPD titration, risking either under-disinfection or excessive ozone cost.',
      remediation: 'Lock automated hold-gate whenever |Online − Lab DPD| exceeds 0.05 mg/L; schedule weekly paired calibration checks.',
    },
    {
      matcher: (s) => /rebate|overtime|margin truth|net invoice/i.test(`${s.title} ${s.category}`),
      title: 'Gross Revenue / Payroll ↔ True Conversion COGS & Yield',
      leftSystem: 'CRM / HRIS / Gross Sales',
      rightSystem: 'ERP GL / MES Salable Yield',
      collisionType: 'finance_ot_gap',
      severity: 'high',
      summary: 'Top-line growth, off-invoice rebates, and unlinked overtime conceal negative net contribution on specific SKUs and shifts.',
      remediation: 'Connect SKU-level pocket margin waterfall directly to MES run hours, scrap rates, and biometric OT approval gates.',
    },
    {
      matcher: (s) => /backdating|halal|recall/i.test(`${s.title} ${s.category}`),
      title: 'Line Release Timestamp ↔ Lab Approval & Certificate Lineage',
      leftSystem: 'MES Finished Goods Release',
      rightSystem: 'LIMS / COA / Halal DMS',
      collisionType: 'conflict_edge',
      severity: 'critical',
      summary: 'Batch-backdated entries or PDF certs stuck outside the DMS break ALCOA+ contemporaneous auditability and <2hr BPOM recall SLA.',
      remediation: 'Block pallet release in WMS unless immutable digital lab signature and unexpired Halal/COA document IDs are linked.',
    },
  ];

  for (const rule of forensicRules) {
    const matched = scenarios.filter(rule.matcher);
    if (matched.length === 0) continue;
    const anchor = matched[0];
    findings.push({
      id: `TC-${String(findings.length + 1).padStart(2, '0')}`,
      title: rule.title,
      severity: rule.severity,
      leftSystem: rule.leftSystem,
      rightSystem: rule.rightSystem,
      collisionType: rule.collisionType,
      sourceNodeId: anchor.equipmentIds[0] ?? anchor.id,
      targetNodeId: anchor.affectedKpiIds[0] ?? anchor.id,
      evidenceSummary: rule.summary,
      linkedScenarioIds: matched.slice(0, 6).map((m) => m.id),
      remediationPlaybook: rule.remediation,
    });
  }

  return findings;
}

/**
 * Ranks Single-Point-of-Failure (SPOF) nodes & evidence blind-spots across the full
 * canonical graph using real normalized graph metrics:
 * Criticality = 0.30*BlastDegree + 0.25*ScenarioExposure + 0.25*CrossZoneBridge + 0.20*DataRiskPenalty
 */
function buildSpofBlindSpots(
  graph: KnowledgeGraph,
  scenarios: IndustrialScenario[]
): SpofBlindSpot[] {
  const scenarioHits = new Map<string, number>();
  for (const s of scenarios) {
    const touched = new Set<string>([
      ...s.equipmentIds,
      ...s.datasetIds,
      ...s.affectedKpiIds,
      s.responsibleDeptId,
    ]);
    for (const id of touched) {
      scenarioHits.set(id, (scenarioHits.get(id) ?? 0) + 1);
    }
  }

  const rawRows: {
    nodeId: string;
    label: string;
    nodeClass: string;
    territory: TerritoryId;
    provenance: string;
    deg: number;
    exp: number;
    bridges: number;
    penalty: number;
  }[] = [];

  for (const node of graph.nodes) {
    if (node.id === 'ROOT-FACTORY' || node.nodeClass === 'territory' || node.nodeClass === 'domain') continue;
    const adj = graph.adjacencyMap.get(node.id) ?? [];
    const deg = adj.length;
    const exp = scenarioHits.get(node.id) ?? 0;
    const neighborZones = new Set<string>();
    let bridges = 0;
    for (const item of adj) {
      const nb = graph.nodeMap.get(item.neighborId);
      if (nb && nb.territory && nb.territory !== 'root' && nb.territory !== node.territory) {
        bridges++;
        neighborZones.add(nb.territory);
      }
    }
    const penalty =
      node.provenance === 'unresolved'
        ? 1
        : node.nodeClass === 'data_conflict'
        ? 0.95
        : node.nodeClass === 'raw_record' && node.messyProfile
        ? 0.85
        : node.provenance === 'proposed'
        ? 0.55
        : node.provenance === 'simulated'
        ? 0.25
        : 0.1;

    if (deg < 3 && exp < 2 && penalty < 0.7) continue;

    rawRows.push({
      nodeId: node.id,
      label: node.shortLabel ?? node.label,
      nodeClass: node.nodeClass,
      territory: node.territory ?? 'root',
      provenance: node.provenance,
      deg,
      exp,
      bridges: bridges + neighborZones.size,
      penalty,
    });
  }

  const maxDeg = Math.max(1, ...rawRows.map((r) => r.deg));
  const maxExp = Math.max(1, ...rawRows.map((r) => r.exp));
  const maxBr = Math.max(1, ...rawRows.map((r) => r.bridges));

  return rawRows
    .map((r) => {
      const score =
        0.3 * (r.deg / maxDeg) +
        0.25 * (r.exp / maxExp) +
        0.25 * (r.bridges / maxBr) +
        0.2 * r.penalty;
      const recommendedFix =
        r.provenance === 'unresolved'
          ? 'Resolve ambiguous source-of-truth mapping and assign accountable data steward.'
          : r.nodeClass === 'data_conflict'
          ? 'Implement automated clock/key reconciliation gate and deprecate dual manual entry.'
          : r.bridges >= 4
          ? 'Protect cross-zone interface with schema versioning and automated contract tests.'
          : r.exp >= 6
          ? 'Add redundant instrumentation & automated DQ checks to safeguard dependent scenarios.'
          : 'Maintain calibration SLA and lineage documentation.';

      return {
        nodeId: r.nodeId,
        label: r.label,
        nodeClass: r.nodeClass,
        territory: r.territory,
        provenance: r.provenance,
        criticalityIndex: Math.round(score * 100),
        blastDegree: r.deg,
        scenarioExposure: r.exp,
        crossZoneBridges: r.bridges,
        riskPenalty: Math.round(r.penalty * 100),
        recommendedFix,
      };
    })
    .sort((a, b) => b.criticalityIndex - a.criticalityIndex)
    .slice(0, 18);
}

/**
 * Generates the full Ontology Sovereignty Fusion Report dynamically from the live graph
 * and the complete scenario catalog (zero hardcoded counts).
 */
export function runSovereigntyFusion(
  graph: KnowledgeGraph,
  scenarios: IndustrialScenario[] = INDUSTRIAL_SCENARIOS
): SovereigntyFusionReport {
  const systemicClusters = buildSystemicClusters(scenarios);
  const truthCollisions = buildTruthCollisions(graph, scenarios);
  const spofBlindSpots = buildSpofBlindSpots(graph, scenarios);

  return {
    totalScenarios: scenarios.length,
    totalEntities: graph.nodes.length,
    totalEdges: graph.edges.length,
    totalCollisions: truthCollisions.length,
    totalClusters: systemicClusters.length,
    systemicClusters,
    truthCollisions,
    spofBlindSpots,
  };
}

/**
 * Combines any 2 to 5 scenarios into a single fused cross-divisional investigation brief,
 * revealing shared root entities, shortest cross-zone bridge path, unified verification gates,
 * and ripple-effect sovereignty uplift across the entire scenario library.
 */
export function combineScenariosForSovereignty(
  graph: KnowledgeGraph,
  scenarioIds: string[],
  scenarios: IndustrialScenario[] = INDUSTRIAL_SCENARIOS
): CombinedSynthesisResult {
  const picked = scenarioIds
    .map((id) => scenarios.find((s) => s.id === id))
    .filter((s): s is IndustrialScenario => Boolean(s));

  if (picked.length === 0) {
    return {
      selectedScenarioIds: [],
      sharedDatasets: [],
      sharedEquipment: [],
      sharedKpis: [],
      sharedDepartments: [],
      involvedSystems: [],
      bridgePathNodeIds: [],
      bridgePathEdgeIds: [],
      bridgePathLabels: [],
      mergedHypotheses: [],
      unifiedProofGates: [],
      hardenedScenarioIds: [],
      isolatedNodeIds: [],
      sovereigntyUpliftPct: 0,
      executiveVerdict: 'Select at least two investigations to run cross-divisional evidence synthesis.',
    };
  }

  const sharedDatasets = intersectLists(picked.map((s) => s.datasetIds));
  const sharedEquipment = intersectLists(picked.map((s) => s.equipmentIds));
  const sharedKpis = intersectLists(picked.map((s) => s.affectedKpiIds));
  const sharedDepartments = intersectLists(
    picked.map((s) => [s.responsibleDeptId, ...s.contributingDeptIds])
  );
  const involvedSystems = [...new Set(picked.flatMap((s) => s.sourceSystems))];

  const unionDatasets = new Set(picked.flatMap((s) => s.datasetIds));
  const unionEquipment = new Set(picked.flatMap((s) => s.equipmentIds));

  // Find shortest cross-zone bridge path connecting first scenario's lead asset to last scenario's lead KPI
  const startNode =
    picked[0].equipmentIds.find((id) => graph.nodeMap.has(id)) ??
    picked[0].datasetIds.find((id) => graph.nodeMap.has(id)) ??
    picked[0].id;
  const endTarget =
    picked[picked.length - 1].affectedKpiIds.find((id) => graph.nodeMap.has(id)) ??
    picked[picked.length - 1].equipmentIds.find((id) => graph.nodeMap.has(id)) ??
    picked[picked.length - 1].id;

  const path =
    startNode !== endTarget ? findShortestPath(graph, startNode, endTarget, 10) : null;
  const bridgePathNodeIds = path?.nodeIds ?? [startNode, ...(endTarget !== startNode ? [endTarget] : [])];
  const bridgePathEdgeIds = path?.edgeIds ?? [];
  const bridgePathLabels = bridgePathNodeIds.map(
    (id) => graph.nodeMap.get(id)?.shortLabel ?? graph.nodeMap.get(id)?.label ?? id
  );

  // Deduplicate & synthesize top counter-hypotheses + proof gates
  const mergedHypotheses = [...new Set(picked.flatMap((s) => s.alternativeHypotheses))].slice(0, 6);
  const unifiedProofGates = [
    ...new Set([
      ...picked.flatMap((s) => s.dqChecks),
      ...picked.map((s) => s.validationProcedure),
    ]),
  ].slice(0, 6);

  // Ripple-effect: how many scenarios in the entire 120+ library share datasets/equipment with the fused core
  const coreDatasets = sharedDatasets.length > 0 ? sharedDatasets : [...unionDatasets].slice(0, 2);
  const coreEquip = sharedEquipment.length > 0 ? sharedEquipment : [...unionEquipment].slice(0, 2);
  const hardenedScenarioIds = scenarios
    .filter(
      (sc) =>
        sc.datasetIds.some((d) => coreDatasets.includes(d)) ||
        sc.equipmentIds.some((e) => coreEquip.includes(e))
    )
    .map((sc) => sc.id);

  const sovereigntyUpliftPct = Math.round(
    (hardenedScenarioIds.length / Math.max(1, scenarios.length)) * 100
  );

  const isolatedSet = new Set<string>([
    ...picked.map((s) => s.id),
    ...picked.flatMap((s) => s.equipmentIds),
    ...picked.flatMap((s) => s.datasetIds),
    ...picked.flatMap((s) => s.affectedKpiIds),
    ...bridgePathNodeIds,
  ]);
  const isolatedNodeIds = [...isolatedSet].filter((id) => graph.nodeMap.has(id));

  const sharedMsg =
    sharedDatasets.length > 0
      ? `${sharedDatasets.length} shared dataset(s)`
      : `${unionDatasets.size} combined datasets`;
  const executiveVerdict = `Fusing ${picked.length} cross-divisional cases exposes ${sharedMsg} across ${involvedSystems.length} source systems. Resolving their common evidence core simultaneously hardens ${hardenedScenarioIds.length} of ${scenarios.length} factory investigations (${sovereigntyUpliftPct}% ontology coverage uplift).`;

  return {
    selectedScenarioIds: picked.map((s) => s.id),
    sharedDatasets,
    sharedEquipment,
    sharedKpis,
    sharedDepartments,
    involvedSystems,
    bridgePathNodeIds,
    bridgePathEdgeIds,
    bridgePathLabels,
    mergedHypotheses,
    unifiedProofGates,
    hardenedScenarioIds,
    isolatedNodeIds,
    sovereigntyUpliftPct,
    executiveVerdict,
  };
}
