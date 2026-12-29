import type { KnowledgeGraph } from '../data/graphBuilder';
import { INDUSTRIAL_SCENARIOS } from '../data/scenarios';
import type { IndustrialScenario, ScenarioRunResult } from '../types/graph';
import { runScenarioCalculation } from './analyticsEngine';

export interface GuideBlockNode {
  id: string;
  code: string;
  stageIndex: number; // 0..4 left-to-right column
  rowIndex: number;
  stageLabel: string;
  title: string;
  subtitle: string;
  isCritical: boolean;
  metaTopLeftLabel: string;
  metaTopLeftValue: string;
  metaTopRightLabel: string;
  metaTopRightValue: string;
  metaBottomLeftLabel: string;
  metaBottomLeftValue: string;
  metaBottomCenterLabel: string;
  metaBottomCenterValue: string;
  metaBottomRightLabel: string;
  metaBottomRightValue: string;
  brutalDetail: string;
  evidenceNote: string;
  graphNodeId?: string; // Direct jump target on main FACTORY graph
  badgeText: string;
}

export interface GuideBlockEdge {
  id: string;
  sourceId: string;
  targetId: string;
  relationTag: string;
  isCritical: boolean;
  rationale: string;
}

export interface HyperGuideFlow {
  scenario: IndustrialScenario;
  runResult: ScenarioRunResult;
  blocks: GuideBlockNode[];
  edges: GuideBlockEdge[];
  criticalBlockIds: string[];
  linkedGraphNodeIds: string[];
  stages: string[];
}

export const HYPER_GUIDE_STAGES = [
  'Trigger & Input',
  'Operations & Assets',
  'Data & Join Keys',
  'Analysis & Metric',
  'Impact & Decision',
];

function findExistingGraphId(graph: KnowledgeGraph, candidates: (string | undefined)[]): string | undefined {
  for (const c of candidates) {
    if (c && graph.nodeMap.has(c)) return c;
  }
  return undefined;
}

/**
 * Transforms any of the 100 management questions (SC-001..SC-100) into a
 * left-to-right Block Network Flow inspired purely visually by precedence/network diagrams,
 * enriched with live deterministic metrics and direct links back to the main FACTORY graph.
 */
export function buildHyperGuideFlow(graph: KnowledgeGraph, scenarioId: string): HyperGuideFlow {
  const scenario = INDUSTRIAL_SCENARIOS.find((s) => s.id === scenarioId) ?? INDUSTRIAL_SCENARIOS[0];
  const runResult = runScenarioCalculation(scenario);
  const blocks: GuideBlockNode[] = [];
  const edges: GuideBlockEdge[] = [];

  const deptNode = graph.nodeMap.get(scenario.responsibleDeptId);
  const primaryEquipId = findExistingGraphId(graph, scenario.equipmentIds);
  const secondaryEquipId = scenario.equipmentIds.find((e) => e !== primaryEquipId && graph.nodeMap.has(e));
  const primaryDatasetId = findExistingGraphId(graph, scenario.datasetIds);
  const secondaryDatasetId = scenario.datasetIds.find((d) => d !== primaryDatasetId && graph.nodeMap.has(d));
  const primaryKpiId = findExistingGraphId(graph, scenario.affectedKpiIds);
  const secondaryKpiId = scenario.affectedKpiIds.find((k) => k !== primaryKpiId && graph.nodeMap.has(k));
  const contribDeptId = scenario.contributingDeptIds.find((d) => graph.nodeMap.has(d));

  // Column 0 — Trigger & Input (Critical)
  const triggerId = `${scenario.id}-TRG`;
  blocks.push({
    id: triggerId,
    code: `${scenario.id}-01`,
    stageIndex: 0,
    rowIndex: 0,
    stageLabel: HYPER_GUIDE_STAGES[0],
    title: scenario.triggerEvent.slice(0, 68),
    subtitle: scenario.category,
    isCritical: true,
    metaTopLeftLabel: 'Domain',
    metaTopLeftValue: scenario.category.slice(0, 14),
    metaTopRightLabel: 'Class',
    metaTopRightValue: scenario.dataClassification.split(' ')[0],
    metaBottomLeftLabel: 'Window',
    metaBottomLeftValue: `${runResult.timeWindowHours}h`,
    metaBottomCenterLabel: 'DQ',
    metaBottomCenterValue: `${runResult.dataQualityScorePct}%`,
    metaBottomRightLabel: 'Node',
    metaBottomRightValue: scenario.id,
    brutalDetail: `MANAGEMENT QUESTION: ${scenario.question}\n\nINDUSTRIAL CONTEXT: ${scenario.industrialContext}`,
    evidenceNote: `Seed reference: ${runResult.datasetVersion} · Fingerprint: ${runResult.fingerprint}`,
    graphNodeId: findExistingGraphId(graph, [scenario.id]),
    badgeText: 'TRIGGER',
  });

  // Column 1 — Responsible Dept / Equipment (Critical) + Contributing Dept (Supporting)
  const opsMainId = `${scenario.id}-OPS`;
  const eqNode = primaryEquipId ? graph.nodeMap.get(primaryEquipId) : undefined;
  blocks.push({
    id: opsMainId,
    code: `${scenario.id}-02`,
    stageIndex: 1,
    rowIndex: 0,
    stageLabel: HYPER_GUIDE_STAGES[1],
    title: eqNode?.label ?? deptNode?.label ?? scenario.responsibleDeptId,
    subtitle: deptNode?.label ?? 'Responsible Unit',
    isCritical: true,
    metaTopLeftLabel: 'Owner',
    metaTopLeftValue: (deptNode?.shortLabel ?? scenario.responsibleDeptId).slice(0, 13),
    metaTopRightLabel: 'Asset',
    metaTopRightValue: primaryEquipId ?? 'Plant',
    metaBottomLeftLabel: 'Line',
    metaBottomLeftValue: scenario.focusLineId ?? 'All Lines',
    metaBottomCenterLabel: 'Focus',
    metaBottomCenterValue: 'CRITICAL',
    metaBottomRightLabel: 'Class',
    metaBottomRightValue: eqNode?.nodeClass ?? 'dept',
    brutalDetail: `Direct operational bottleneck owned by ${deptNode?.label ?? scenario.responsibleDeptId}. Asset ${primaryEquipId ?? 'system'} executes the physical step where planning/quality deviations materialize first.`,
    evidenceNote: `Decision authority: ${scenario.decisionAuthority}`,
    graphNodeId: findExistingGraphId(graph, [primaryEquipId, scenario.responsibleDeptId]),
    badgeText: 'OWNER',
  });

  let opsSubId: string | null = null;
  if (contribDeptId || secondaryEquipId) {
    opsSubId = `${scenario.id}-SUP`;
    const subNode = graph.nodeMap.get(contribDeptId ?? secondaryEquipId!);
    blocks.push({
      id: opsSubId,
      code: `${scenario.id}-02B`,
      stageIndex: 1,
      rowIndex: 1,
      stageLabel: HYPER_GUIDE_STAGES[1],
      title: subNode?.label ?? 'Supporting Operations Team',
      subtitle: 'Cross-Department Interface',
      isCritical: false,
      metaTopLeftLabel: 'Link',
      metaTopLeftValue: 'Handover',
      metaTopRightLabel: 'Node',
      metaTopRightValue: subNode?.id ?? 'N/A',
      metaBottomLeftLabel: 'Depts',
      metaBottomLeftValue: `${scenario.contributingDeptIds.length + 1}`,
      metaBottomCenterLabel: 'Impact',
      metaBottomCenterValue: 'SECONDARY',
      metaBottomRightLabel: 'Role',
      metaBottomRightValue: 'Verify',
      brutalDetail: `Secondary cross-functional dependency. Handover friction between ${deptNode?.label ?? scenario.responsibleDeptId} and ${subNode?.label ?? 'supporting unit'} amplifies blind spots if schedules or maintenance slots are uncoordinated.`,
      evidenceNote: `Contributing teams: ${scenario.contributingDeptIds.join(', ')}`,
      graphNodeId: subNode?.id,
      badgeText: 'CROSS-UNIT',
    });
  }

  // Column 2 — Raw Data & Join Keys (Critical) + Secondary Dataset (Supporting)
  const dataMainId = `${scenario.id}-DS1`;
  const dsNode = primaryDatasetId ? graph.nodeMap.get(primaryDatasetId) : undefined;
  blocks.push({
    id: dataMainId,
    code: `${scenario.id}-03`,
    stageIndex: 2,
    rowIndex: 0,
    stageLabel: HYPER_GUIDE_STAGES[2],
    title: dsNode?.label ?? scenario.datasetIds[0] ?? 'Operational Dataset',
    subtitle: scenario.sourceSystems[0] ?? 'MES / SCADA / ERP',
    isCritical: true,
    metaTopLeftLabel: 'Source',
    metaTopLeftValue: (scenario.sourceSystems[0] ?? 'OT/IT').slice(0, 13),
    metaTopRightLabel: 'Keys',
    metaTopRightValue: (scenario.integrationKeys[0] ?? 'id').slice(0, 12),
    metaBottomLeftLabel: 'Fields',
    metaBottomLeftValue: `${scenario.requiredFields.length}`,
    metaBottomCenterLabel: 'Units',
    metaBottomCenterValue: (scenario.units[0] ?? 'unit').slice(0, 8),
    metaBottomRightLabel: 'Status',
    metaBottomRightValue: 'REQUIRED',
    brutalDetail: `REQUIRED FIELDS: ${scenario.requiredFields.join(', ')}.\n\nJOIN LOGIC: ${scenario.joinLogic}\n\nDQ GATES: ${scenario.dqChecks.join('; ')}`,
    evidenceNote: `Data Ownership: ${scenario.dataOwnership}`,
    graphNodeId: primaryDatasetId,
    badgeText: 'DATA',
  });

  let dataSubId: string | null = null;
  if (secondaryDatasetId || scenario.sourceSystems.length > 1) {
    dataSubId = `${scenario.id}-DS2`;
    const ds2 = secondaryDatasetId ? graph.nodeMap.get(secondaryDatasetId) : undefined;
    blocks.push({
      id: dataSubId,
      code: `${scenario.id}-03B`,
      stageIndex: 2,
      rowIndex: 1,
      stageLabel: HYPER_GUIDE_STAGES[2],
      title: ds2?.label ?? `${scenario.sourceSystems[1] ?? 'Supporting'} Feed`,
      subtitle: scenario.sourceSystems[1] ?? 'Reconciliation Source',
      isCritical: false,
      metaTopLeftLabel: 'System',
      metaTopLeftValue: (scenario.sourceSystems[1] ?? 'ERP').slice(0, 13),
      metaTopRightLabel: 'Join',
      metaTopRightValue: (scenario.integrationKeys[1] ?? scenario.integrationKeys[0] ?? 'key').slice(0, 12),
      metaBottomLeftLabel: 'Check',
      metaBottomLeftValue: `${scenario.dqChecks.length} DQ`,
      metaBottomCenterLabel: 'Match',
      metaBottomCenterValue: 'SYNC',
      metaBottomRightLabel: 'Node',
      metaBottomRightValue: secondaryDatasetId ?? 'REF',
      brutalDetail: `Cross-system validation feed needed to avoid single-source bias. Check timestamp alignment and unit conversion (${scenario.units.join(', ')}) before merging.`,
      evidenceNote: `Integration keys: ${scenario.integrationKeys.join(', ')}`,
      graphNodeId: secondaryDatasetId,
      badgeText: 'RECONCILE',
    });
  }

  // Column 3 — Analytics Method & Live Output (Critical) + Alt Hypothesis (Supporting)
  const calcId = `${scenario.id}-CAL`;
  blocks.push({
    id: calcId,
    code: `${scenario.id}-04`,
    stageIndex: 3,
    rowIndex: 0,
    stageLabel: HYPER_GUIDE_STAGES[3],
    title: scenario.analyticalMethod.slice(0, 62),
    subtitle: `${runResult.headlineMetric.label}`,
    isCritical: true,
    metaTopLeftLabel: 'Engine',
    metaTopLeftValue: scenario.engineType.replace(/_/g, ' ').slice(0, 13),
    metaTopRightLabel: 'Algo',
    metaTopRightValue: runResult.algorithmVersion,
    metaBottomLeftLabel: 'Value',
    metaBottomLeftValue: `${runResult.headlineMetric.value} ${runResult.headlineMetric.unit}`.slice(0, 12),
    metaBottomCenterLabel: 'State',
    metaBottomCenterValue: runResult.headlineMetric.severity.toUpperCase(),
    metaBottomRightLabel: 'Steps',
    metaBottomRightValue: `${runResult.intermediateSteps.length}`,
    brutalDetail: `BRUTAL FINDING: ${runResult.interpretation}\n\nFORMULA: ${scenario.calculationLogic}\n\nDELTA: ${runResult.headlineMetric.deltaLabel}`,
    evidenceNote: `Key assumptions: ${scenario.assumptions.join('; ')}`,
    graphNodeId: findExistingGraphId(graph, [scenario.id]),
    badgeText: runResult.headlineMetric.severity.toUpperCase(),
  });

  const hypId = `${scenario.id}-HYP`;
  blocks.push({
    id: hypId,
    code: `${scenario.id}-04B`,
    stageIndex: 3,
    rowIndex: 1,
    stageLabel: HYPER_GUIDE_STAGES[3],
    title: 'Alternative Hypotheses & Blind Spots',
    subtitle: 'Epistemic Guardrail',
    isCritical: false,
    metaTopLeftLabel: 'Checks',
    metaTopLeftValue: `${scenario.alternativeHypotheses.length} alts`,
    metaTopRightLabel: 'Limits',
    metaTopRightValue: `${runResult.uncertaintyAndLimits.length} notes`,
    metaBottomLeftLabel: 'Epist.',
    metaBottomLeftValue: runResult.epistemicStatus.slice(0, 9),
    metaBottomCenterLabel: 'Bias',
    metaBottomCenterValue: 'CHECKED',
    metaBottomRightLabel: 'Causal?',
    metaBottomRightValue: 'Verify',
    brutalDetail: `DO NOT JUMP TO CONCLUSIONS:\n• ${scenario.alternativeHypotheses.join('\n• ')}\n\nLIMITATIONS:\n• ${runResult.uncertaintyAndLimits.join('\n• ')}`,
    evidenceNote: 'Correlation ≠ Causation — always validate physically before capital spending.',
    graphNodeId: findExistingGraphId(graph, ['CONF-FIL-CLOCK', 'CONF-LAB-OZONE', primaryDatasetId]),
    badgeText: 'BLIND SPOT',
  });

  // Column 4 — KPI Impact & Management Decision (Critical) + Secondary KPI (Supporting)
  const kpiId = `${scenario.id}-DEC`;
  const kpiNode = primaryKpiId ? graph.nodeMap.get(primaryKpiId) : undefined;
  blocks.push({
    id: kpiId,
    code: `${scenario.id}-05`,
    stageIndex: 4,
    rowIndex: 0,
    stageLabel: HYPER_GUIDE_STAGES[4],
    title: kpiNode?.label ?? scenario.downstreamImpacts[0] ?? 'Executive Impact & Decision',
    subtitle: scenario.decisionAuthority,
    isCritical: true,
    metaTopLeftLabel: 'KPI',
    metaTopLeftValue: primaryKpiId ?? 'IMPACT',
    metaTopRightLabel: 'Auth',
    metaTopRightValue: scenario.decisionAuthority.split('/')[0].trim().slice(0, 12),
    metaBottomLeftLabel: 'Impacts',
    metaBottomLeftValue: `${scenario.downstreamImpacts.length}`,
    metaBottomCenterLabel: 'Action',
    metaBottomCenterValue: 'DECIDE',
    metaBottomRightLabel: 'Verif.',
    metaBottomRightValue: `${runResult.recommendedValidation.length} step`,
    brutalDetail: `DOWNSTREAM IMPACTS:\n• ${scenario.downstreamImpacts.join('\n• ')}\n\nRECOMMENDED PHYSICAL VALIDATION:\n• ${runResult.recommendedValidation.join('\n• ')}`,
    evidenceNote: `Validation procedure: ${scenario.validationProcedure}`,
    graphNodeId: primaryKpiId,
    badgeText: 'DECISION',
  });

  let kpiSubId: string | null = null;
  if (secondaryKpiId || scenario.downstreamImpacts[1]) {
    kpiSubId = `${scenario.id}-KPI2`;
    const kpi2 = secondaryKpiId ? graph.nodeMap.get(secondaryKpiId) : undefined;
    blocks.push({
      id: kpiSubId,
      code: `${scenario.id}-05B`,
      stageIndex: 4,
      rowIndex: 1,
      stageLabel: HYPER_GUIDE_STAGES[4],
      title: kpi2?.label ?? scenario.downstreamImpacts[1] ?? 'Cost / SLA Consequence',
      subtitle: 'Secondary Consequence',
      isCritical: false,
      metaTopLeftLabel: 'KPI',
      metaTopLeftValue: secondaryKpiId ?? 'SEC-KPI',
      metaTopRightLabel: 'Scope',
      metaTopRightValue: 'Enterprise',
      metaBottomLeftLabel: 'Risk',
      metaBottomLeftValue: 'Cascading',
      metaBottomCenterLabel: 'Monitor',
      metaBottomCenterValue: 'WATCH',
      metaBottomRightLabel: 'Node',
      metaBottomRightValue: secondaryKpiId ?? 'BIZ',
      brutalDetail: `Secondary ripple effect across Top Floor financial reporting and Business SLA commitments: ${scenario.downstreamImpacts.slice(1).join('; ') || kpi2?.summary || 'Monitor cost per 1,000 bottles and service level.'}`,
      evidenceNote: `Linked via semantic impact graph from ${scenario.id}.`,
      graphNodeId: secondaryKpiId,
      badgeText: 'RIPPLE',
    });
  }

  // Edges (Left -> Right Flow with explicit relation tags)
  const addEdge = (src: string, tgt: string, tag: string, isCritical: boolean, rationale: string) => {
    edges.push({ id: `${src}->${tgt}`, sourceId: src, targetId: tgt, relationTag: tag, isCritical, rationale });
  };

  addEdge(triggerId, opsMainId, 'TRIG', true, 'Event hits primary operational owner/asset.');
  if (opsSubId) addEdge(triggerId, opsSubId, 'SYNC', false, 'Requires parallel handover with supporting unit.');
  addEdge(opsMainId, dataMainId, 'PROD', true, 'Operational step generates required telemetry/records.');
  if (opsSubId && dataSubId) addEdge(opsSubId, dataSubId, 'XREF', false, 'Supporting unit logs cross-check dataset.');
  if (dataSubId) addEdge(dataSubId, calcId, 'JOIN', false, `Merged on key: ${scenario.integrationKeys[0] ?? 'id'}`);
  addEdge(dataMainId, calcId, 'CALC', true, 'Primary analytical computation input.');
  addEdge(dataMainId, hypId, 'TEST', false, 'Check confounders, calibration & missing values.');
  addEdge(calcId, kpiId, 'DRIVES', true, `Drives ${runResult.headlineMetric.label} decision.`);
  if (kpiSubId) addEdge(calcId, kpiSubId, 'COST', false, 'Cascading secondary KPI / margin consequence.');
  addEdge(hypId, kpiId, 'GATE', false, 'Epistemic check gates decision before CAPEX/action.');

  const criticalBlockIds = [triggerId, opsMainId, dataMainId, calcId, kpiId];
  const linkedGraphNodeIds = [
    ...new Set(
      blocks.map((b) => b.graphNodeId).filter((id): id is string => Boolean(id && graph.nodeMap.has(id)))
    ),
  ];

  return {
    scenario,
    runResult,
    blocks,
    edges,
    criticalBlockIds,
    linkedGraphNodeIds,
    stages: HYPER_GUIDE_STAGES,
  };
}

/** Search across all 100 management questions */
export function filterManagementQuestions(query: string, category: string): IndustrialScenario[] {
  const q = query.trim().toLowerCase();
  return INDUSTRIAL_SCENARIOS.filter((sc) => {
    if (category !== 'all' && sc.category !== category) return false;
    if (!q) return true;
    return (
      sc.id.toLowerCase().includes(q) ||
      sc.title.toLowerCase().includes(q) ||
      sc.question.toLowerCase().includes(q) ||
      sc.category.toLowerCase().includes(q) ||
      sc.triggerEvent.toLowerCase().includes(q)
    );
  });
}

export function getScenarioCategories(): string[] {
  return [...new Set(INDUSTRIAL_SCENARIOS.map((s) => s.category))];
}
