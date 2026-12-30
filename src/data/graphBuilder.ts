import { buildBusinessAtlas } from './atlasBusiness';
import { buildShopFloorAtlas } from './atlasShopFloor';
import { buildTopFloorAtlas } from './atlasTopFloor';
import {
  buildDeepUniverseNodes,
  DEEP_CROSS_DOMAIN_EDGES,
  resolveTerritoryForDomain,
} from './factoryUniverse';
import { INDUSTRIAL_SCENARIOS } from './scenarios';
import { buildAssetNodes } from './taxonomyAssets';
import { buildDatasetNodes, DATA_GOV_EXTRA_NODES } from './taxonomyDataGov';
import { buildIndustrialVariableNodes, INDUSTRIAL_VARIABLE_REGISTRY } from './industrialVariables';
import { buildOemNodes, OEM_REGISTRY } from './taxonomyOem';
import { buildOrgNodes } from './taxonomyOrg';
import { instantiateCustomEntity } from '../engine/extensibleRegistry';
import { enrichGraphEdge, enrichGraphNode } from '../engine/ontology';
import type {
  CustomEntityInput,
  DomainClusterId,
  EdgeRelation,
  GraphEdge,
  GraphNode,
  IndustrialScenario,
  MachineIllustrationId,
  NodeClass,
  TerritoryId,
} from '../types/graph';

export const ROOT_ID = 'ROOT-FACTORY';

export interface KnowledgeGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
  nodeMap: Map<string, GraphNode>;
  childrenMap: Map<string, string[]>;
  adjacencyMap: Map<string, { neighborId: string; edge: GraphEdge; dir: 'out' | 'in' }[]>;
  buildTimeMs: number;
}

const TERRITORY_ROOTS: {
  id: string;
  territory: TerritoryId;
  label: string;
  shortLabel: string;
  summary: string;
  code: string;
}[] = [
  {
    id: 'ZONE-SHOP-FLOOR',
    territory: 'shop_floor',
    label: 'SHOP FLOOR DIVISION',
    shortLabel: 'SHOP FLOOR DIVISION',
    code: 'TER-SF',
    summary:
      'Physical production and operational execution universe: water treatment, PET blow molding, filling, capping, packaging, 19L returnable gallon loop, QA laboratories, maintenance, utilities, warehouse, logistics, and OT/PLC automation down to sensors, tags, and messy raw records.',
  },
  {
    id: 'ZONE-TOP-FLOOR',
    territory: 'top_floor',
    label: 'TOP FLOOR',
    shortLabel: 'TOP FLOOR',
    code: 'TER-TF',
    summary:
      'Enterprise management and corporate governance universe: executive leadership, strategy, manufacturing excellence, finance, cost accounting, commercial analytics, HR, data sovereignty, IT/OT governance, risk, legal, sustainability, and 100 executable scenarios.',
  },
  {
    id: 'ZONE-BUSINESS',
    territory: 'business',
    label: 'BUSINESS',
    shortLabel: 'BUSINESS',
    code: 'TER-BS',
    summary:
      'Internal and external commercial ecosystem: suppliers, raw-material lots, OEM & integrator reference catalogs, 3PL logistics & distributors, customers, regulatory bodies (mandatory BPOM/UU PDP vs voluntary SNI), product portfolio, contracts, invoices, and market risk.',
  },
];

const DOMAIN_ROOTS: {
  id: string;
  parentId: string;
  territory: TerritoryId;
  label: string;
  shortLabel: string;
  code: string;
  domain: DomainClusterId;
  summary: string;
}[] = [
  // Under SHOP FLOOR DIVISION
  { id: 'DOM-WATER', parentId: 'ZONE-SHOP-FLOOR', territory: 'shop_floor', label: 'Water Treatment Operations', shortLabel: 'Water Treatment', code: 'm³/h · ΔP · pH · O₃', domain: 'water_treatment', summary: 'Raw water intake, pretreatment filtration, dual RO trains, UV/ozone disinfection, CIP, and treated storage loops.' },
  { id: 'DOM-PET', parentId: 'ZONE-SHOP-FLOOR', territory: 'shop_floor', label: 'PET Preform & Blow Molding', shortLabel: 'PET Blow Molding', code: 'IR °C · 38 bar · mm', domain: 'pet_blow_molding', summary: 'Preform staging, IR oven zones, rotary stretch blow molding, molds, and wall-thickness control.' },
  { id: 'DOM-FIL', parentId: 'ZONE-SHOP-FLOOR', territory: 'shop_floor', label: 'Filling, Capping & Packaging', shortLabel: 'Filling & Packaging', code: 'bph · mL · N·m · Pa', domain: 'filling_packaging', summary: 'Cleanroom monoblock filling, magnetic capping, roll-fed labeling, laser coding, shrink wrapping, and robotic palletizing.' },
  { id: 'DOM-GALLON', parentId: 'ZONE-SHOP-FLOOR', territory: 'shop_floor', label: '19L Returnable Gallon Loop', shortLabel: '19L Gallon Loop', code: 'gal/h · 65 °C · %', domain: 'gallon_19l', summary: 'Reverse collection, odor/crack inspection, multistage washing, filling, and sealing for polycarbonate 19L gallons.' },
  { id: 'DOM-QUALITY', parentId: 'ZONE-SHOP-FLOOR', territory: 'shop_floor', label: 'Quality Control & Laboratories', shortLabel: 'QC & Laboratories', code: 'NTU · CFU · ppb · N', domain: 'quality_lab', summary: 'IQC, IPQC, FGQC, Microbiology, Chemistry, Physical Testing, Packaging Labs, HACCP, and CIP sanitation.' },
  { id: 'DOM-MAINT', parentId: 'ZONE-SHOP-FLOOR', territory: 'shop_floor', label: 'Maintenance & Engineering', shortLabel: 'Maintenance & PdM', code: 'mm/s · MTBF · MΩ', domain: 'maintenance_reliability', summary: 'Mechanical, electrical, I&C calibration, reliability engineering, vibration PdM, MRO spares, and process engineering.' },
  { id: 'DOM-UTIL', parentId: 'ZONE-SHOP-FLOOR', territory: 'shop_floor', label: 'Utilities, Air & Energy', shortLabel: 'Utilities & Energy', code: 'kW · kWh · Nm³/h', domain: 'utilities_energy', summary: 'LP/HP compressed air, electrical power/MCC, chillers, HVAC, and wastewater neutralization.' },
  { id: 'DOM-SUPPLY', parentId: 'ZONE-SHOP-FLOOR', territory: 'shop_floor', label: 'Warehouse, Logistics & Planning', shortLabel: 'Warehouse & PPIC', code: 'FEFO · OTIF · pallet', domain: 'supply_warehouse', summary: 'Raw/packaging/finished goods warehouses, pallet genealogy, internal logistics, and material staging.' },
  { id: 'DOM-ITOT', parentId: 'ZONE-SHOP-FLOOR', territory: 'shop_floor', label: 'OT Infrastructure, PLC & SCADA', shortLabel: 'OT / PLC / SCADA', code: 'OPC UA · 4–20 mA · ms', domain: 'it_ot_automation', summary: 'PLCs, remote I/O, SCADA, OPC UA protocols, control loops, and IEC 62443 industrial network zones.' },

  // Under TOP FLOOR
  { id: 'DOM-EXEC', parentId: 'ZONE-TOP-FLOOR', territory: 'top_floor', label: 'Executive, Strategy & PPIC', shortLabel: 'Executive & Strategy', code: 'AOP · S&OP · OEE', domain: 'executive', summary: 'Board functions, Plant Director, Corporate Strategy, Demand/S&OP, and Manufacturing Excellence.' },
  { id: 'DOM-COMM', parentId: 'ZONE-TOP-FLOOR', territory: 'top_floor', label: 'Commercial, Sales & Finance', shortLabel: 'Commercial & Finance', code: 'COGS · GM% · GL', domain: 'commercial_finance', summary: 'Sales Ops, Trade Management, cost allocation per 1,000 bottles, budgeting, and financial reporting.' },
  { id: 'DOM-HR', parentId: 'ZONE-TOP-FLOOR', territory: 'top_floor', label: 'HR, Safety (EHS) & Fire', shortLabel: 'HR & EHS', code: 'TRIR · Shift · PDP', domain: 'hr_ehs', summary: 'Shift workforce rosters, competency matrix, food-safety training, LOTO, and emergency response.' },
  { id: 'DOM-GOV', parentId: 'ZONE-TOP-FLOOR', territory: 'top_floor', label: 'Data Sovereignty & Governance', shortLabel: 'Data Sovereignty', code: 'DQ% · IEC 62443 · PDP', domain: 'data_sovereignty', summary: 'Governed datasets, 100+ field dictionary, ownership, access policies, Indonesia residency, UU PDP, and audit logs.' },
  { id: 'DOM-SCEN', parentId: 'ZONE-TOP-FLOOR', territory: 'top_floor', label: `${INDUSTRIAL_SCENARIOS.length} Investigation Scenarios`, shortLabel: `${INDUSTRIAL_SCENARIOS.length} Scenarios`, code: 'What-If Models', domain: 'scenarios_intel', summary: `${INDUSTRIAL_SCENARIOS.length} deterministic cross-domain analytical scenarios executable against SIM-2026.1-SEED.` },

  // Under BUSINESS
  { id: 'DOM-OEM', parentId: 'ZONE-BUSINESS', territory: 'business', label: 'OEMs, Vendors & Integrators', shortLabel: 'OEM Registry (85+)', code: 'Catalog Ref', domain: 'oem_registry', summary: 'Configurable reference catalog of global bottling, membrane, automation, sensor, and lab OEMs & Indonesian integrators (no installation claims).' },
];

const MACHINE_ILLUSTRATION_MAP: Record<string, MachineIllustrationId> = {
  'M-FIL-01': 'filler',
  'M-CAP-01': 'capper',
  'M-BLW-01': 'blower',
  'M-RO-01': 'ro',
  'M-RO-02': 'ro',
  'M-CMP-HP1': 'compressor',
  'M-LBL-01': 'labeller',
  'M-PKR-01': 'labeller',
  'M-PAL-01': 'palletizer',
  'M-GLW-01': 'washer',
};

let cachedBaseGraph: KnowledgeGraph | null = null;

export interface CustomEdgeInput {
  id?: string;
  source: string;
  target: string;
  relation: EdgeRelation;
  detail?: string;
}

export function buildKnowledgeGraph(
  customEntities: CustomEntityInput[] = [],
  customEdges: CustomEdgeInput[] = []
): KnowledgeGraph {
  if (customEntities.length === 0 && customEdges.length === 0 && cachedBaseGraph) return cachedBaseGraph;

  const buildStart = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  const nodeIds = new Set<string>();
  const edgeKeys = new Set<string>();

  const addNode = (n: GraphNode) => {
    if (nodeIds.has(n.id)) return;
    // Remap legacy root reference cleanly to ROOT-FACTORY
    let parentId = n.parentId === 'ROOT-AQUAVERA' ? ROOT_ID : n.parentId;
    let territory = n.territory ?? resolveTerritoryForDomain(n.domain, n.id);

    // Reparent select existing nodes under BUSINESS territory for balanced 3-zone ecology
    if (n.id === 'SUP-CAP-02' || n.id.startsWith('SUP-')) {
      parentId = 'BUS-CAT-SUP';
      territory = 'business';
    } else if (n.id === 'CUST-MT-01' || n.id.startsWith('CUST-')) {
      parentId = 'BUS-CAT-CUST';
      territory = 'business';
    } else if (n.id === 'SKU-AQV-600' || n.id.startsWith('SKU-')) {
      parentId = 'BUS-CAT-SKU';
      territory = 'business';
    } else if (n.id.startsWith('REG-') || n.id.startsWith('STD-')) {
      parentId = 'BUS-CAT-REG';
      territory = 'business';
    }

    const machineIllustration = n.machineIllustration ?? MACHINE_ILLUSTRATION_MAP[n.id];

    nodeIds.add(n.id);
    nodes.push(
      enrichGraphNode({
        ...n,
        parentId,
        territory,
        machineIllustration,
      })
    );
  };

  const addEdge = (
    source: string,
    target: string,
    relation: EdgeRelation,
    opts?: {
      isPrimaryHierarchy?: boolean;
      isCrossDomain?: boolean;
      label?: string;
      semanticDetail?: string;
      temporalValidity?: string;
      evidence?: string;
      rationale?: string;
    }
  ) => {
    if (source === target || !nodeIds.has(source) || !nodeIds.has(target)) return;
    const key = `${source}|${target}|${relation}`;
    if (edgeKeys.has(key)) return;
    edgeKeys.add(key);
    edges.push({
      id: `E-${edges.length + 1}`,
      source,
      target,
      relation,
      label: opts?.label ?? relation.replace(/_/g, ' '),
      isPrimaryHierarchy: opts?.isPrimaryHierarchy ?? false,
      isCrossDomain: opts?.isCrossDomain ?? false,
      semanticDetail: opts?.semanticDetail,
      temporalValidity: opts?.temporalValidity,
      evidence: opts?.evidence,
      rationale: opts?.rationale,
    });
  };

  // 1) EXACTLY ONE CENTRAL ROOT NODE: FACTORY
  addNode({
    id: ROOT_ID,
    label: 'FACTORY',
    shortLabel: 'FACTORY',
    nodeClass: 'company',
    domain: 'root',
    territory: 'root',
    depth: 0,
    provenance: 'configurable_reference',
    summary:
      'Central root of PT AQUAVERA NUSANTARA — a fictional single-company Indonesian FMCG bottled drinking water (AMDK) enterprise. Expand the three primary spatial territories: SHOP FLOOR DIVISION, TOP FLOOR, and BUSINESS.',
    highlight: 'focus',
    meta: {
      code: 'AQUAVERA-ID-01',
      location: 'Ciawi / Bogor Foothills (Conceptual Single-Site Blueprint)',
      details: {
        Architecture: '1 Root (FACTORY) → 3 Spatial Territories',
        'Manufacturing Lines': '3 Lines (PET 330/600/1500 mL + 19L Returnable)',
        'Dataset Seed': 'SIM-2026.1-SEED (Deterministic — Not Live Telemetry)',
        'Analytical Engine': '100 Scenarios + Multi-Variable Chart Studio',
      },
      verificationNote: 'Conceptual single-company model. Not connected to live industrial plants or verified OEM installations.',
    },
  });

  // 2) EXACTLY THREE PRIMARY BRANCHES
  for (const t of TERRITORY_ROOTS) {
    addNode({
      id: t.id,
      label: t.label,
      shortLabel: t.shortLabel,
      nodeClass: 'territory',
      domain: t.territory === 'business' ? 'oem_registry' : t.territory === 'top_floor' ? 'executive' : 'water_treatment',
      territory: t.territory,
      parentId: ROOT_ID,
      depth: 1,
      provenance: 'configurable_reference',
      summary: t.summary,
      meta: { code: t.code },
    });
  }

  // 3) Domain Clusters attached strictly under the 3 Primary Territories
  for (const d of DOMAIN_ROOTS) {
    addNode({
      id: d.id,
      label: d.label,
      shortLabel: d.shortLabel,
      nodeClass: 'domain',
      domain: d.domain,
      territory: d.territory,
      parentId: d.parentId,
      depth: 2,
      provenance: 'configurable_reference',
      summary: d.summary,
      meta: { code: d.code },
    });
  }

  // 4) Deep recursive universe nodes (ensure Business categories exist before reparenting SUP/CUST/SKU/REG)
  const deepNodes = buildDeepUniverseNodes();
  // Add BUS-CAT-* first so reparenting resolves cleanly
  deepNodes.filter((n) => n.id.startsWith('BUS-CAT-')).forEach(addNode);

  // 5) Existing rich taxonomy nodes
  buildOrgNodes().forEach(addNode);
  buildAssetNodes().forEach(addNode);
  buildDatasetNodes().forEach(addNode);
  DATA_GOV_EXTRA_NODES.forEach(addNode);
  buildOemNodes().forEach(addNode);

  // 6) Remaining deep recursive nodes (Jobs, Tools, Raw Records, Conflicts, Variables, Contracts, Decisions)
  deepNodes.filter((n) => !n.id.startsWith('BUS-CAT-')).forEach(addNode);

  // 6b) First-Class Industrial Variable Registry (Process, Control, Electrical, Quality, Production, Maintenance, Energy, Financial, KPI)
  buildIndustrialVariableNodes().forEach(addNode);

  // 7) All 100 executable scenarios inside TOP FLOOR -> 100 Scenarios
  for (const sc of INDUSTRIAL_SCENARIOS) {
    addNode({
      id: sc.id,
      label: `${sc.id}: ${sc.title}`,
      shortLabel: `${sc.id} · ${sc.category}`,
      nodeClass: 'scenario',
      domain: 'scenarios_intel',
      territory: 'top_floor',
      parentId: 'DOM-SCEN',
      depth: 3,
      provenance: 'calculated',
      summary: sc.question,
      highlight: ['SC-001', 'SC-002', 'SC-013', 'SC-018', 'SC-019'].includes(sc.id) ? 'warning' : undefined,
      meta: {
        code: sc.id,
        scenarioId: sc.id,
        ownerDeptId: sc.responsibleDeptId,
        classification: sc.dataClassification,
        details: {
          Category: sc.category,
          'Responsible Dept': sc.responsibleDeptId,
          'Analytical Method': sc.analyticalMethod,
          'Source Systems': sc.sourceSystems.join(', '),
          'Join Keys': sc.integrationKeys.join(', '),
        },
        verificationNote: 'Deterministic executable scenario — open Scenarios Workbench to run, tweak parameters, and compare hashes.',
      },
    });
  }

  // 7b) Inject 10,000+ Shop Floor, Top Floor, and Business Atlases (nodes first so cross-edges resolve!)
  const sfAtlas = buildShopFloorAtlas();
  const tfAtlas = buildTopFloorAtlas();
  const busAtlas = buildBusinessAtlas();
  sfAtlas.nodes.forEach(addNode);
  tfAtlas.nodes.forEach(addNode);
  busAtlas.nodes.forEach(addNode);

  // 7c) Inject dynamically registered custom entities (extensible architecture!)
  const preNodeMap = new Map<string, GraphNode>();
  for (const n of nodes) preNodeMap.set(n.id, n);
  for (const ce of customEntities) {
    const parentNode = preNodeMap.get(ce.parentId);
    const created = instantiateCustomEntity(ce, parentNode?.depth ?? 1);
    addNode(created);
    preNodeMap.set(created.id, created);
  }

  // Recompute clean tree depth AND enforce strict parent-child territory alignment from ROOT-FACTORY via O(N) BFS
  const rawChildren = new Map<string, string[]>();
  for (const n of nodes) rawChildren.set(n.id, []);
  for (const n of nodes) {
    if (n.parentId && rawChildren.has(n.parentId)) {
      rawChildren.get(n.parentId)!.push(n.id);
    }
  }
  const dQueue: string[] = [ROOT_ID];
  let qHead = 0;
  const dSeen = new Set<string>([ROOT_ID]);
  const nodeByIdTemp = new Map<string, GraphNode>();
  for (const n of nodes) nodeByIdTemp.set(n.id, n);
  nodeByIdTemp.get(ROOT_ID)!.depth = 0;
  while (qHead < dQueue.length) {
    const cur = dQueue[qHead++];
    const curNode = nodeByIdTemp.get(cur);
    const curDepth = curNode?.depth ?? 0;
    const curTerritory = curNode?.territory;
    for (const cid of rawChildren.get(cur) ?? []) {
      if (dSeen.has(cid)) continue;
      dSeen.add(cid);
      const cn = nodeByIdTemp.get(cid);
      if (cn) {
        cn.depth = curDepth + 1;
        // Propagate parent territory strictly for all nodes beneath the 3 primary territory roots
        if (curTerritory && curTerritory !== 'root' && cn.territory !== curTerritory) {
          cn.territory = curTerritory;
        }
      }
      dQueue.push(cid);
    }
  }

  // 8) Primary hierarchy edges (from parentId)
  for (const n of nodes) {
    if (n.parentId && nodeIds.has(n.parentId)) {
      addEdge(n.parentId, n.id, 'contains', { isPrimaryHierarchy: true });
    }
  }

  // 9) Cross-domain value-chain & data sovereignty edges
  const crossEdges: [string, string, EdgeRelation, string][] = [
    ['PROC-WT-INT', 'PROC-WT-PRET', 'supplies', 'Raw water feed to filtration'],
    ['PROC-WT-PRET', 'PROC-WT-RO', 'supplies', 'Pre-filtered water to RO trains'],
    ['PROC-WT-RO', 'PROC-WT-POST', 'produces', 'Permeate to UV/ozone loop'],
    ['PROC-WT-POST', 'TK-TR-01', 'stores', 'Hygienic storage for Lines 1–2'],
    ['PROC-WT-POST', 'TK-TR-02', 'stores', 'Dedicated storage for 19L line'],
    ['TK-TR-01', 'M-FIL-01', 'supplies', 'Sanitized product water feed'],
    ['TK-TR-02', 'M-GLW-01', 'supplies', '19L line product water feed'],
    ['PROC-WT-RO', 'PROC-WWTP', 'transfers', 'RO concentrate recovery / discharge'],
    ['PROC-CIP', 'M-RO-02', 'maintains', 'Membrane chemical cleaning loop'],
    ['PROC-CIP', 'M-FIL-01', 'maintains', 'Filling bowl & piping sanitization'],
    ['PROC-CIP', 'M-GLW-01', 'maintains', '19L caustic wash & rinse verification'],
    ['PROC-PREF', 'PROC-BLW', 'supplies', 'Preforms fed to IR oven'],
    ['M-BLW-01', 'M-FIL-01', 'supplies', 'Air-conveyed blown PET bottles'],
    ['M-FIL-01', 'M-CAP-01', 'transfers', 'Filled bottles to capping turret'],
    ['M-CAP-01', 'M-LBL-01', 'transfers', 'Capped bottles to labeler & coder'],
    ['M-LBL-01', 'M-PKR-01', 'transfers', 'Labeled bottles to shrink wrapper'],
    ['M-PKR-01', 'M-PAL-01', 'transfers', 'Shrink packs to robotic palletizer'],
    ['M-PAL-01', 'DEPT-WH', 'transfers', 'Finished pallets to FG warehouse'],
    ['M-CMP-HP1', 'M-BLW-01', 'supplies', '36–40 bar oil-free blowing air'],
    ['PROC-COOL', 'M-BLW-01', 'supplies', '11 °C mold cooling water'],
    ['MTR-EL-01', 'PROC-PWR', 'measures', 'Plant active kWh & harmonics'],
    ['MTR-EL-01', 'KPI-ENERGY-1K', 'contributes_to', 'Total kWh numerator'],
    ['SUP-CAP-02', 'LOT-CAP-2611B', 'supplies', 'Incoming HDPE cap lot'],
    ['LOT-CAP-2611B', 'ORD-SAMPLE-19', 'consumes', 'Consumed on Line 1 order'],
    ['LOT-CAP-2611B', 'M-CAP-01', 'affects', 'High PPM linked with clutch slip'],
    ['LOT-PF-2611B', 'M-BLW-01', 'affects', 'IV variance linked to thin-base rejects'],
    ['ORD-SAMPLE-19', 'SKU-AQV-600', 'produces', '24×600 mL production output'],
    ['ORD-SAMPLE-19', 'CUST-MT-01', 'transfers', 'Traced shipment to DC Bekasi'],
    ['ZONE-OT-L01', 'ZONE-OT-L2', 'transfers', '4–20 mA / IO-Link / PROFINET'],
    ['ZONE-OT-L2', 'ZONE-DMZ-35', 'transfers', 'Unidirectional OPC UA historian mirror'],
    ['ZONE-DMZ-35', 'ZONE-ENT-L4', 'transfers', 'Governed ETL pull to analytics'],
    ['PLC-WT-01', 'M-RO-02', 'controls', 'RO recovery & backwash interlocks'],
    ['PLC-FIL-01', 'M-FIL-01', 'controls', 'Monoblock filling & valve timing'],
    ['PLC-UTL-01', 'M-CMP-HP1', 'controls', 'Compressor lead/lag sequencing'],
    ['TAG-RO02-DP', 'DS-RO-TEL', 'records', 'Time-series ΔP tag ingestion'],
    ['TAG-RO02-REC', 'DS-RO-TEL', 'records', 'Recovery ratio tag ingestion'],
    ['TAG-OZ-RES', 'DS-RO-TEL', 'records', 'Online ozone residual stream'],
    ['TAG-FIL-VOL', 'DS-FIL-CAP', 'records', 'Valve flowmeter fill volume'],
    ['TAG-CAP-TRQ', 'DS-FIL-CAP', 'records', 'Head #7 magnetic torque'],
    ['TAG-SBM-IR4', 'DS-BLW-CYC', 'records', 'IR zone 4 pyrometer'],
    ['TAG-CMP-PWR', 'DS-UTL-ENG', 'records', 'HP compressor kW'],
    ['TAG-PAL-VIB', 'DS-CMMS-WO', 'triggers', 'Vibration PdM alert threshold'],
    ['DS-RO-TEL', 'KPI-WATER-RATIO', 'contributes_to', 'Permeate & intake ratio'],
    ['DS-WATER-BAL', 'KPI-WATER-RATIO', 'derived_from', 'Mass balance calculation'],
    ['DS-MES-ORD', 'KPI-OEE', 'contributes_to', 'A×P×Q order totals'],
    ['DS-UTL-ENG', 'KPI-AIR-INT', 'contributes_to', 'Compressed air Nm³/1k'],
    ['DS-FIN-COST', 'KPI-COST-1K', 'contributes_to', 'Unit cost ledger'],
    ['DS-CUST-CMP', 'KPI-COMPLAINT-PPM', 'contributes_to', 'Complaint defect PPM'],
    ['DS-CMMS-WO', 'KPI-MTBF', 'contributes_to', 'Breakdown intervals'],
    ['DS-GOV-AUD', 'KPI-DQ-SCORE', 'contributes_to', 'Completeness/timeliness/validity'],
    ['POL-OT-DATA', 'DS-RO-TEL', 'governs', 'OT telemetry DMZ & access policy'],
    ['POL-OT-DATA', 'DS-UTL-ENG', 'governs', 'Power/utility OT isolation'],
    ['POL-PDP-CUST', 'DS-CUST-CMP', 'governs', 'UU PDP masking & residency'],
    ['STD-IEC62443', 'ZONE-DMZ-35', 'governs', 'Zone/conduit security model'],
    ['STD-ISA95', 'ZONE-ENT-L4', 'references', 'Level 2–4 integration model'],
    ['STD-ISA88', 'PROC-CIP', 'references', 'Batch phase CIP recipe model'],
    ['STD-OPCUA', 'PLC-WT-01', 'references', 'Typed PLC data acquisition'],
    ['STD-SNI-3553', 'PROC-WT-POST', 'validates', 'Potable water target envelope ref'],
    ['STD-SNI-3554', 'PROC-LAB', 'references', 'Lab testing methodology ref'],
    ['REG-BPOM', 'ORD-SAMPLE-19', 'governs', 'Mandatory batch traceability ref'],
    ['REG-UU-PDP', 'POL-PDP-CUST', 'governs', 'Indonesian personal data law ref'],
    ['REG-PERMENPERIN', 'PROC-WT-INT', 'governs', 'Facility conformity oversight ref'],
    ['OWN-PLANT', 'DEPT-PLANT', 'owns', 'Operational data accountability'],
    ['STW-DATA-ENG', 'DEPT-DATA', 'stewards', 'Schema & pipeline stewardship'],
    ['DEPT-AUDIT', 'DS-GOV-AUD', 'validates', 'Independent audit review'],
  ];

  for (const [src, tgt, rel, detail] of crossEdges) {
    addEdge(src, tgt, rel, { isCrossDomain: true, semanticDetail: detail });
  }

  for (const dc of DEEP_CROSS_DOMAIN_EDGES) {
    addEdge(dc.source, dc.target, dc.relation, {
      isCrossDomain: true,
      semanticDetail: dc.detail,
      rationale: dc.rationale,
      evidence: dc.evidence,
      temporalValidity: dc.temporalValidity,
    });
  }

  // 10) Link OEMs to their target processes as configurable reference catalog entries (NOT physical connections)
  for (const oem of OEM_REGISTRY) {
    for (const procId of oem.targetProcessIds) {
      addEdge(procId, oem.id, 'catalog_reference', {
        isCrossDomain: true,
        semanticDetail: 'Configurable OEM reference catalog entry (no installation claim)',
        rationale: 'Reference industry equipment category linkage — unverified as installed asset.',
      });
    }
  }

  // 10b) Wire cross-domain edges emitted by Shop Floor, Top Floor, and Business Atlases
  for (const ae of sfAtlas.edges) {
    addEdge(ae.source, ae.target, ae.relation, {
      isCrossDomain: true,
      semanticDetail: ae.detail,
      rationale: ae.rationale,
    });
  }
  for (const ae of tfAtlas.edges) {
    addEdge(ae.source, ae.target, ae.relation, {
      isCrossDomain: true,
      semanticDetail: ae.detail,
      rationale: ae.rationale,
    });
  }
  for (const ae of busAtlas.edges) {
    addEdge(ae.source, ae.target, ae.relation, {
      isCrossDomain: true,
      semanticDetail: ae.detail,
      rationale: ae.rationale,
    });
  }

  // 11) Link all 100 Scenarios into Departments, Equipment, Datasets, and KPIs
  for (const sc of INDUSTRIAL_SCENARIOS) {
    addEdge(sc.id, sc.responsibleDeptId, 'owns', { isCrossDomain: true, semanticDetail: 'Responsible department' });
    for (const eq of sc.equipmentIds) addEdge(sc.id, eq, 'monitors', { isCrossDomain: true });
    for (const ds of sc.datasetIds) addEdge(sc.id, ds, 'derived_from', { isCrossDomain: true });
    for (const kpi of sc.affectedKpiIds) addEdge(sc.id, kpi, 'affects', { isCrossDomain: true });
  }

  // 11a) Inject user-created live diagram links
  for (const ce of customEdges) {
    addEdge(ce.source, ce.target, ce.relation, {
      isCrossDomain: true,
      semanticDetail: ce.detail || 'User-defined custom link',
    });
  }

  // 11b) Link all 84 first-class Industrial Variables into authoritative governed datasets & KPIs
  const varDatasetByCategory: Record<string, string> = {
    Process: 'DS-RO-TEL',
    Control: 'DS-FIL-CAP',
    Equipment: 'DS-CMMS-WO',
    Electrical: 'DS-UTL-ENG',
    Instrumentation: 'DS-FIL-CAP',
    Quality: 'DS-LIMS-RES',
    Production: 'DS-MES-ORD',
    Maintenance: 'DS-CMMS-WO',
    Energy: 'DS-UTL-ENG',
    Environmental: 'DS-WATER-BAL',
    Inventory: 'DS-WH-PLT',
    Financial: 'DS-FIN-COST',
    Workforce: 'DS-MES-ORD',
    'Supply Chain': 'DS-MAT-LOT',
    Logistics: 'DS-LOG-SHP',
    'Executive KPI': 'DS-FIN-COST',
  };
  for (const v of INDUSTRIAL_VARIABLE_REGISTRY) {
    const ds =
      v.id.startsWith('IV-RO-') || v.id.startsWith('IV-WT-') || v.id.startsWith('IV-TK-')
        ? 'DS-RO-TEL'
        : v.id.startsWith('IV-FIL-') || v.id.startsWith('IV-CAP-') || v.id.startsWith('IV-LBL-') || v.id.startsWith('IV-PKR-')
        ? 'DS-FIL-CAP'
        : v.id.startsWith('IV-AIR-') || v.id.startsWith('IV-CMP-') || v.id.startsWith('IV-EL-')
        ? 'DS-UTL-ENG'
        : v.id.startsWith('IV-BRG-') || v.id.startsWith('IV-VIB-') || v.id.startsWith('IV-MNT-')
        ? 'DS-CMMS-WO'
        : varDatasetByCategory[v.category] ?? 'DS-MES-ORD';
    addEdge(v.id, ds, 'records', {
      isCrossDomain: true,
      semanticDetail: `Authoritative governed dataset mapping for ${v.canonicalName} (${v.sourceSystem})`,
    });
    if (v.id === 'IV-WT-OZONE') {
      addEdge(v.id, 'DS-LIMS-RES', 'validates', { isCrossDomain: true, semanticDetail: 'Cross-checked against LIMS grab sample' });
    }
    if (v.id === 'IV-SUS-WATB') addEdge(v.id, 'KPI-WATER-RATIO', 'contributes_to', { isCrossDomain: true });
    if (v.id === 'IV-SUS-ENGB' || v.id === 'IV-EL-KWH') addEdge(v.id, 'KPI-ENERGY-1K', 'contributes_to', { isCrossDomain: true });
    if (v.id === 'IV-FIN-COSTB') addEdge(v.id, 'KPI-COST-1K', 'contributes_to', { isCrossDomain: true });
    if (v.id === 'IV-KPI-OEE' || v.id === 'IV-KPI-AVAIL' || v.id === 'IV-KPI-PERF' || v.id === 'IV-KPI-QUAL') {
      addEdge(v.id, 'KPI-OEE', 'contributes_to', { isCrossDomain: true });
    }
    if (v.id === 'IV-MNT-MTBF' || v.id === 'IV-MNT-MTTR') addEdge(v.id, 'KPI-MTBF', 'contributes_to', { isCrossDomain: true });
    if (v.id === 'IV-AIR-FLOW') addEdge(v.id, 'KPI-AIR-INT', 'contributes_to', { isCrossDomain: true });
  }

  // 11c) Ensure remaining domain variables and raw operational records carry full lineage links
  const extraLineageEdges: [string, string, EdgeRelation, string][] = [
    ['VAR-SBM-WALL', 'DS-BLW-CYC', 'records', 'Blow-molding optical wall thickness cycle log'],
    ['VAR-SBM-TOPLOAD', 'DS-LIMS-RES', 'records', 'Physical lab compression top-load sample result'],
    ['VAR-SBM-IR4', 'DS-BLW-CYC', 'records', 'IR zone 4 pyrometer preform temperature feed'],
    ['VAR-RO1-DP', 'DS-RO-TEL', 'records', 'RO train 1 differential pressure telemetry'],
    ['VAR-WB-LOSS', 'DS-WATER-BAL', 'derived_from', 'Mass balance unaccounted water loss variance'],
    ['VAR-WB-LOSS', 'KPI-WATER-RATIO', 'contributes_to', 'Drives water recovery gap against benchmark'],
    ['VAR-UTL-LEAKS', 'DS-UTL-ENG', 'records', 'Idle-hour compressed air flow leak estimate'],
    ['VAR-UTL-LEAKS', 'KPI-AIR-INT', 'contributes_to', 'Inflates Nm³ per 1,000 bottles intensity'],
    ['RAW-WMS-TALLY', 'DS-WH-PLT', 'records', 'Manual paper warehouse tally ingested to WMS pallet table'],
    ['VAR-OEE-AVAIL', 'KPI-OEE', 'contributes_to', 'Availability factor of plant OEE equation'],
    ['TXN-POD-SCAN', 'DS-LOG-SHP', 'records', 'Outbound proof-of-delivery scan timestamp into TMS shipment table'],
  ];
  for (const [src, tgt, rel, detail] of extraLineageEdges) {
    addEdge(src, tgt, rel, { isCrossDomain: true, semanticDetail: detail });
  }

  // 12) Enrich every edge with formal SemanticRelationCategory, EpistemicClass, Direction, Evidence, Rationale & Transformation Logic
  const tempNodeMap = new Map<string, GraphNode>();
  for (const n of nodes) tempNodeMap.set(n.id, n);
  const enrichedEdges = edges.map((e) =>
    enrichGraphEdge(e, tempNodeMap.get(e.source), tempNodeMap.get(e.target))
  );

  // 13) O(1) index maps
  const nodeMap = tempNodeMap;
  const childrenMap = new Map<string, string[]>();
  const adjacencyMap = new Map<string, { neighborId: string; edge: GraphEdge; dir: 'out' | 'in' }[]>();

  for (const n of nodes) {
    childrenMap.set(n.id, []);
    adjacencyMap.set(n.id, []);
  }
  for (const n of nodes) {
    if (n.parentId && childrenMap.has(n.parentId)) {
      childrenMap.get(n.parentId)!.push(n.id);
    }
  }
  for (const e of enrichedEdges) {
    adjacencyMap.get(e.source)?.push({ neighborId: e.target, edge: e, dir: 'out' });
    adjacencyMap.get(e.target)?.push({ neighborId: e.source, edge: e, dir: 'in' });
  }

  const buildEnd = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const buildTimeMs = Math.max(1, buildEnd - buildStart);
  const built: KnowledgeGraph = {
    nodes,
    edges: enrichedEdges,
    nodeMap,
    childrenMap,
    adjacencyMap,
    buildTimeMs,
  };
  if (customEntities.length === 0) cachedBaseGraph = built;
  return built;
}

/** Breadth-first shortest semantic path between any two graph nodes */
export function findShortestPath(
  graph: KnowledgeGraph,
  startId: string,
  endId: string,
  maxHops = 9
): { nodeIds: string[]; edgeIds: string[] } | null {
  if (!graph.nodeMap.has(startId) || !graph.nodeMap.has(endId)) return null;
  if (startId === endId) return { nodeIds: [startId], edgeIds: [] };

  const visited = new Set<string>([startId]);
  const queue: { id: string; pathNodes: string[]; pathEdges: string[] }[] = [
    { id: startId, pathNodes: [startId], pathEdges: [] },
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.pathEdges.length >= maxHops) continue;
    const neighbors = graph.adjacencyMap.get(cur.id) ?? [];
    const sorted = [...neighbors].sort((a, b) => {
      const aRoot = a.neighborId === ROOT_ID ? 1 : 0;
      const bRoot = b.neighborId === ROOT_ID ? 1 : 0;
      if (aRoot !== bRoot) return aRoot - bRoot;
      const aCross = a.edge.isCrossDomain ? 0 : 1;
      const bCross = b.edge.isCrossDomain ? 0 : 1;
      return aCross - bCross;
    });

    for (const n of sorted) {
      if (visited.has(n.neighborId)) continue;
      const nextNodes = [...cur.pathNodes, n.neighborId];
      const nextEdges = [...cur.pathEdges, n.edge.id];
      if (n.neighborId === endId) {
        return { nodeIds: nextNodes, edgeIds: nextEdges };
      }
      visited.add(n.neighborId);
      queue.push({ id: n.neighborId, pathNodes: nextNodes, pathEdges: nextEdges });
    }
  }
  return null;
}

/** Isolate the connected investigation subgraph for a given scenario */
export function getScenarioSubgraphIds(
  graph: KnowledgeGraph,
  scenarioId: string,
  scenariosList: IndustrialScenario[] = INDUSTRIAL_SCENARIOS
): Set<string> {
  const sc = scenariosList.find((s) => s.id === scenarioId);
  const ids = new Set<string>();
  if (!sc) return ids;
  ids.add(graph.nodeMap.has(sc.id) ? sc.id : `SCNODE-${sc.id}`);
  ids.add(sc.responsibleDeptId);
  sc.contributingDeptIds.forEach((d) => ids.add(d));
  sc.equipmentIds.forEach((e) => ids.add(e));
  sc.datasetIds.forEach((d) => ids.add(d));
  sc.affectedKpiIds.forEach((k) => ids.add(k));
  return new Set([...ids].filter((id) => graph.nodeMap.has(id)));
}

/** Ranked fuzzy search across labels, codes, summaries, and node classes */
export function searchNodes(
  graph: KnowledgeGraph,
  query: string,
  limit = 28,
  classFilter?: NodeClass | 'all'
): GraphNode[] {
  const q = query.trim().toLowerCase();
  const pool =
    classFilter && classFilter !== 'all'
      ? graph.nodes.filter((n) => n.nodeClass === classFilter)
      : graph.nodes;

  if (!q) return pool.slice(0, limit);

  return pool
    .map((node) => {
      const label = node.label.toLowerCase();
      const code = (node.meta?.code ?? '').toLowerCase();
      const summary = node.summary.toLowerCase();
      let score = 0;
      if (node.id.toLowerCase() === q || code === q) score += 100;
      else if (label.startsWith(q)) score += 60;
      else if (label.includes(q)) score += 40;
      else if (code.includes(q)) score += 35;
      else if (summary.includes(q)) score += 15;
      else if (node.nodeClass.replace(/_/g, ' ').includes(q)) score += 10;
      return { node, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.node);
}

export function getDirectNeighborhood(
  graph: KnowledgeGraph,
  nodeId: string
): { nodeIds: Set<string>; edgeIds: Set<string> } {
  const nodeIds = new Set<string>([nodeId]);
  const edgeIds = new Set<string>();
  const adj = graph.adjacencyMap.get(nodeId) ?? [];
  for (const item of adj) {
    nodeIds.add(item.neighborId);
    edgeIds.add(item.edge.id);
  }
  return { nodeIds, edgeIds };
}

export function getBreadcrumbTrail(graph: KnowledgeGraph, nodeId: string): GraphNode[] {
  const trail: GraphNode[] = [];
  let cur = graph.nodeMap.get(nodeId);
  const seen = new Set<string>();
  while (cur && !seen.has(cur.id)) {
    seen.add(cur.id);
    trail.unshift(cur);
    cur = cur.parentId ? graph.nodeMap.get(cur.parentId) : undefined;
  }
  return trail;
}

export function countDescendants(graph: KnowledgeGraph, nodeId: string): number {
  let count = 0;
  const stack = [...(graph.childrenMap.get(nodeId) ?? [])];
  const seen = new Set<string>([nodeId]);
  while (stack.length > 0) {
    const cur = stack.pop()!;
    if (seen.has(cur)) continue;
    seen.add(cur);
    count++;
    const kids = graph.childrenMap.get(cur) ?? [];
    for (const k of kids) stack.push(k);
  }
  return count;
}

/** O(N) iterative post-order computation of descendant counts for every node in the graph */
export function computeDescendantCounts(graph: KnowledgeGraph): Map<string, number> {
  const counts = new Map<string, number>();
  const order: string[] = [];
  const stack: string[] = [ROOT_ID];
  const seen = new Set<string>([ROOT_ID]);

  while (stack.length > 0) {
    const cur = stack.pop()!;
    order.push(cur);
    for (const cid of graph.childrenMap.get(cur) ?? []) {
      if (seen.has(cid)) continue;
      seen.add(cid);
      stack.push(cid);
    }
  }

  for (let i = order.length - 1; i >= 0; i--) {
    const id = order[i];
    let sum = 0;
    for (const cid of graph.childrenMap.get(id) ?? []) {
      sum += 1 + (counts.get(cid) ?? 0);
    }
    counts.set(id, sum);
  }
  return counts;
}
