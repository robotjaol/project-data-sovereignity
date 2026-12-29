import type { KnowledgeGraph } from '../data/graphBuilder';
import { INDUSTRIAL_SCENARIOS } from '../data/scenarios';
import type { IndustrialScenario, TerritoryId } from '../types/graph';

export type FaultType = 'sensor_drift' | 'asset_outage' | 'policy_breach' | 'supplier_fault';

export interface RippleImpactNode {
  nodeId: string;
  label: string;
  nodeClass: string;
  territory: TerritoryId;
  hop: number;
  impactScore: number; // 0..100 attenuated by hop & fault coupling
  edgeRelation: string;
}

export interface RippleSimulationResult {
  originNodeId: string;
  originLabel: string;
  faultType: FaultType;
  severity: number; // 0.2..1.0
  maxHops: number;
  totalImpacted: number;
  zoneBreakdown: {
    shop_floor: number;
    top_floor: number;
    business: number;
  };
  impactedNodes: RippleImpactNode[];
  impactedEdgeIds: string[];
  linkedScenarios: IndustrialScenario[];
  estimatedExposureIndex: number; // 0..100
  containmentActions: string[];
}

export interface ExecutiveStoryboard {
  id: string;
  title: string;
  subtitle: string;
  zoneFocus: TerritoryId | 'all';
  rootNodeIds: string[];
  faultPreset?: {
    originNodeId: string;
    faultType: FaultType;
    severity: number;
  };
  scenarioIds: string[];
  executiveQuestion: string;
}

export const FAULT_TYPE_META: Record<
  FaultType,
  { label: string; attenuation: number; description: string; actions: string[] }
> = {
  sensor_drift: {
    label: 'Sensor Drift',
    attenuation: 0.72,
    description: 'Gradual calibration bias causing silent misreporting between field PLC and lab/ERP.',
    actions: [
      'Cross-verify inline telemetry against calibrated handheld/wet-lab reference sample.',
      'Freeze automated KPI bonuses or alerts depending solely on unverified sensor.',
      'Schedule immediate zero/span calibration and tag NTP timestamp drift audit.',
    ],
  },
  asset_outage: {
    label: 'Asset Outage',
    attenuation: 0.84,
    description: 'Unplanned machine stoppage propagating throughput loss, energy spikes, and SLA risk.',
    actions: [
      'Activate contingency line routing and notify PPIC to protect priority modern-trade SKUs.',
      'Isolate energy/water sub-feeds to prevent idle utility waste during downtime.',
      'Capture immutable PLC stop code before manual reset for root-cause audit.',
    ],
  },
  policy_breach: {
    label: 'Policy Breach',
    attenuation: 0.79,
    description: 'Compliance, Halal, BPOM, or UU PDP governance gap exposing regulatory halt risk.',
    actions: [
      'Place affected lots or records under immediate QA/Legal digital quarantine.',
      'Verify full chain-of-custody certificates in DMS within the 2-hour audit window.',
      'Escalate signed incident disclosure memo to Plant Director & Legal Counsel.',
    ],
  },
  supplier_fault: {
    label: 'Supplier Fault',
    attenuation: 0.76,
    description: 'Upstream resin, cap, or COA variance triggering scrap, claims, and margin erosion.',
    actions: [
      'Quarantine all open pallets tied to the suspect incoming lot ID in WMS.',
      'Shift next production order to secondary qualified supplier lot.',
      'Trigger net-landed cost-of-quality chargeback arbitration with Procurement.',
    ],
  },
};

export const EXECUTIVE_STORYBOARDS: ExecutiveStoryboard[] = [
  {
    id: 'SB-WATER',
    title: 'Water Recovery & SIPA Crisis',
    subtitle: 'RO-02 fouling → utility energy creep → aquifer runway',
    zoneFocus: 'shop_floor',
    rootNodeIds: ['M-RO-02', 'DS-RO-TEL', 'KPI-WATER-RATIO', 'KPI-ENERGY-1K', 'SC-001', 'SC-002'],
    faultPreset: { originNodeId: 'M-RO-02', faultType: 'asset_outage', severity: 0.85 },
    scenarioIds: ['SC-001', 'SC-002', 'SC-003'],
    executiveQuestion: 'If RO-02 degrades 20% this month, how fast do energy cost/1k and water extraction limits collide?',
  },
  {
    id: 'SB-RECALL',
    title: 'Cap Defect & Mock Recall',
    subtitle: 'LOT-CAP-2611B → Line 1 capping → Bekasi DC claims',
    zoneFocus: 'all',
    rootNodeIds: ['ORD-SAMPLE-19', 'M-CAP-01', 'DS-CUST-CMP', 'KPI-COMPLAINT-PPM', 'SC-015'],
    faultPreset: { originNodeId: 'M-CAP-01', faultType: 'supplier_fault', severity: 0.9 },
    scenarioIds: ['SC-015', 'SC-101', 'SC-110'],
    executiveQuestion: 'Can we trace every affected pallet from cap lot to retail shelf inside BPOM mock-recall SLA?',
  },
  {
    id: 'SB-OZONE',
    title: 'Lab vs Online Ozone Collision',
    subtitle: 'Inline analyzer drift vs wet-chemistry DPD reading',
    zoneFocus: 'top_floor',
    rootNodeIds: ['DS-LIMS-RES', 'KPI-DQ-SCORE', 'POL-OT-DATA', 'SC-005'],
    faultPreset: { originNodeId: 'DS-LIMS-RES', faultType: 'sensor_drift', severity: 0.8 },
    scenarioIds: ['SC-005', 'SC-006'],
    executiveQuestion: 'Which system wins when inline telemetry disagrees with laboratory release certificates?',
  },
  {
    id: 'SB-ENERGY',
    title: 'PLN Peak Energy & Margin Leak',
    subtitle: 'Compressor load + chiller start-up vs shift COGS',
    zoneFocus: 'business',
    rootNodeIds: ['M-COMP-01', 'DS-ENERGY-LOG', 'KPI-ENERGY-1K', 'KPI-COST-1K'],
    faultPreset: { originNodeId: 'M-COMP-01', faultType: 'sensor_drift', severity: 0.72 },
    scenarioIds: ['SC-007', 'SC-120'],
    executiveQuestion: 'How much EBITDA is lost purely to non-synchronized peak-demand equipment starts?',
  },
  {
    id: 'SB-HALAL',
    title: 'Halal & BPOM Audit Sovereignty',
    subtitle: 'COA completeness, digital sign-off & UU PDP boundaries',
    zoneFocus: 'top_floor',
    rootNodeIds: ['POL-OT-DATA', 'DS-GOV-AUD', 'KPI-DQ-SCORE'],
    faultPreset: { originNodeId: 'POL-OT-DATA', faultType: 'policy_breach', severity: 0.88 },
    scenarioIds: ['SC-118', 'SC-119'],
    executiveQuestion: 'Which supplier certificates and manual paper logs fail a surprise 2-hour audit today?',
  },
  {
    id: 'SB-RESIN',
    title: 'PET Resin Dual-Source Arbitration',
    subtitle: 'Moisture scrap rate vs supplier discount economics',
    zoneFocus: 'business',
    rootNodeIds: ['M-BLW-01', 'DS-PROD-ORD', 'DS-LIMS-RES', 'KPI-COST-1K'],
    faultPreset: { originNodeId: 'M-BLW-01', faultType: 'supplier_fault', severity: 0.75 },
    scenarioIds: ['SC-111', 'SC-112'],
    executiveQuestion: 'Is the lower-priced preform supplier actually costing more after blow-molding scrap?',
  },
];

export function runRippleSimulation(
  graph: KnowledgeGraph,
  originNodeId: string,
  faultType: FaultType,
  severity = 0.8,
  maxHops = 3
): RippleSimulationResult | null {
  const origin = graph.nodeMap.get(originNodeId);
  if (!origin) return null;

  const clampedSeverity = Math.max(0.2, Math.min(1, severity));
  const clampedHops = Math.max(1, Math.min(5, Math.round(maxHops)));
  const faultMeta = FAULT_TYPE_META[faultType];

  const visited = new Map<string, RippleImpactNode>();
  const impactedEdgeSet = new Set<string>();
  const queue: { nodeId: string; hop: number; score: number }[] = [
    { nodeId: origin.id, hop: 0, score: Math.round(clampedSeverity * 100) },
  ];

  visited.set(origin.id, {
    nodeId: origin.id,
    label: origin.shortLabel ?? origin.label,
    nodeClass: origin.nodeClass,
    territory: origin.territory ?? 'root',
    hop: 0,
    impactScore: Math.round(clampedSeverity * 100),
    edgeRelation: 'origin',
  });

  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (curr.hop >= clampedHops) continue;

    const adj = graph.adjacencyMap.get(curr.nodeId) ?? [];
    for (const item of adj) {
      const nb = graph.nodeMap.get(item.neighborId);
      if (!nb) continue;
      // Avoid flooding the entire graph through the root hub
      if (nb.id === 'ROOT-FACTORY' || nb.nodeClass === 'territory') continue;

      const edgeBoost = item.edge.isCrossDomain ? 1.08 : item.edge.relation === 'conflicts_with' ? 1.12 : 0.94;
      const nextScore = Math.min(
        100,
        Math.round(curr.score * faultMeta.attenuation * edgeBoost)
      );
      if (nextScore < 12) continue;

      impactedEdgeSet.add(item.edge.id);

      const prev = visited.get(nb.id);
      if (!prev || nextScore > prev.impactScore) {
        visited.set(nb.id, {
          nodeId: nb.id,
          label: nb.shortLabel ?? nb.label,
          nodeClass: nb.nodeClass,
          territory: nb.territory ?? 'root',
          hop: curr.hop + 1,
          impactScore: nextScore,
          edgeRelation: item.edge.relation,
        });
        if (!prev) {
          queue.push({ nodeId: nb.id, hop: curr.hop + 1, score: nextScore });
        }
      }
    }
  }

  const impactedNodes = [...visited.values()].sort(
    (a, b) => b.impactScore - a.impactScore || a.hop - b.hop || a.label.localeCompare(b.label)
  );

  const zoneBreakdown = { shop_floor: 0, top_floor: 0, business: 0 };
  for (const n of impactedNodes) {
    if (n.territory === 'shop_floor') zoneBreakdown.shop_floor++;
    else if (n.territory === 'top_floor') zoneBreakdown.top_floor++;
    else if (n.territory === 'business') zoneBreakdown.business++;
  }

  const impactedIds = new Set(impactedNodes.map((n) => n.nodeId));
  const linkedScenarios = INDUSTRIAL_SCENARIOS.filter(
    (sc) =>
      sc.equipmentIds.some((id) => impactedIds.has(id)) ||
      sc.datasetIds.some((id) => impactedIds.has(id)) ||
      sc.affectedKpiIds.some((id) => impactedIds.has(id)) ||
      impactedIds.has(sc.id)
  ).slice(0, 12);

  const zonesTouched =
    (zoneBreakdown.shop_floor > 0 ? 1 : 0) +
    (zoneBreakdown.top_floor > 0 ? 1 : 0) +
    (zoneBreakdown.business > 0 ? 1 : 0);

  const exposureRaw =
    clampedSeverity * 42 +
    Math.min(30, impactedNodes.length * 0.9) +
    zonesTouched * 9 +
    Math.min(18, linkedScenarios.length * 1.5);

  return {
    originNodeId: origin.id,
    originLabel: origin.shortLabel ?? origin.label,
    faultType,
    severity: clampedSeverity,
    maxHops: clampedHops,
    totalImpacted: impactedNodes.length,
    zoneBreakdown,
    impactedNodes,
    impactedEdgeIds: [...impactedEdgeSet],
    linkedScenarios,
    estimatedExposureIndex: Math.min(100, Math.round(exposureRaw)),
    containmentActions: faultMeta.actions,
  };
}
