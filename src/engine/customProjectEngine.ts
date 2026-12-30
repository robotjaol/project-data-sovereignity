export type CustomBlockCategory =
  | 'top_responsible'
  | 'ground_responsible'
  | 'tool_system'
  | 'logic_algorithm'
  | 'data_source'
  | 'kpi_risk'
  | 'policy_gate';

export interface CustomBlockMeta {
  id: CustomBlockCategory;
  label: string;
  labelId: string;
  tier: 0 | 1 | 2 | 3;
  color: string;
  hint: string;
}

export const CUSTOM_BLOCK_CATEGORIES: CustomBlockMeta[] = [
  { id: 'top_responsible', label: 'Top Responsible', labelId: 'Responsible Atas', tier: 0, color: '#0F172A', hint: 'CEO, COO, Director, Plant Head, Legal Owner' },
  { id: 'kpi_risk', label: 'KPI / Risk Target', labelId: 'Target KPI / Risiko', tier: 0, color: '#D70015', hint: 'Margin, Recall Risk, Safety Zero-LTI, SLA' },
  { id: 'policy_gate', label: 'Policy / Quality Gate', labelId: 'Aturan / Gate Audit', tier: 0, color: '#0D9488', hint: 'SOP, GMP, ISO, Audit Sign-Off, Approval Gate' },
  { id: 'ground_responsible', label: 'Ground Responsible', labelId: 'Responsible Bawah', tier: 1, color: '#0284C7', hint: 'Supervisor, Line Leader, Operator, Tech, Analyst' },
  { id: 'tool_system', label: 'Tool / System / Asset', labelId: 'Alat / Sistem / Mesin', tier: 2, color: '#7C3AED', hint: 'PLC, SCADA, MES, ERP, WMS, CMMS, Machine' },
  { id: 'logic_algorithm', label: 'Logic / Algorithm', labelId: 'Logic / Algoritma', tier: 2, color: '#4F46E5', hint: 'SPC/Cpk, Regression, Mass Balance, Pareto, AI Rule' },
  { id: 'data_source', label: 'Data Source / Signal', labelId: 'Sumber Data / Sinyal', tier: 3, color: '#D97706', hint: 'Sensor Tag, CSV Log, Lab Table, ERP Ledger' },
];

export type CustomLinkRelation = 'owns' | 'monitors' | 'feeds' | 'evaluates' | 'audits' | 'affects';

export interface CustomProjectBlock {
  id: string;
  label: string;
  category: CustomBlockCategory;
  owner?: string;
  system?: string;
  unit?: string;
  criticality: 'low' | 'medium' | 'high' | 'critical';
  note?: string;
}

export interface CustomProjectLink {
  id: string;
  sourceId: string;
  targetId: string;
  relation: CustomLinkRelation;
}

export interface IndustryTemplate {
  id: string;
  name: string;
  nameId: string;
  tagline: string;
  accent: string;
  blocks: CustomProjectBlock[];
  links: CustomProjectLink[];
}

export interface CustomSovereigntyProject {
  id: string;
  name: string;
  industryId: string;
  description: string;
  updatedAt: string;
  blocks: CustomProjectBlock[];
  links: CustomProjectLink[];
  importedRowCount?: number;
}

export type FaultSimulationType =
  | 'data_offline'
  | 'clock_drift'
  | 'sensor_bias'
  | 'owner_unavailable'
  | 'logic_bug'
  | 'access_breach';

export interface CustomProjectSimResult {
  sovereigntyScore: number; // 0-100
  originId: string;
  originLabel: string;
  fault: FaultSimulationType;
  impactedIds: string[];
  blindSpots: string[];
  tiersHit: number[];
  blastRatioPct: number;
  summary: string;
  recommendations: string[];
}

function makeTemplate(
  id: string,
  name: string,
  nameId: string,
  tagline: string,
  accent: string,
  b: [string, string, CustomBlockCategory, 'low' | 'medium' | 'high' | 'critical', string?][],
  l: [string, string, CustomLinkRelation][]
): IndustryTemplate {
  return {
    id,
    name,
    nameId,
    tagline,
    accent,
    blocks: b.map(([bid, label, category, criticality, system]) => ({ id: bid, label, category, criticality, system })),
    links: l.map(([s, t, r], i) => ({ id: `${id}-L${i + 1}`, sourceId: s, targetId: t, relation: r })),
  };
}

export const TEN_INDUSTRY_TEMPLATES: IndustryTemplate[] = [
  makeTemplate(
    'ind-amdk',
    'Bottled Water & Beverage (AMDK)',
    'Air Mineral & Minuman (AMDK)',
    'Aquifer-to-bottle RO fouling, ozone safety, torque & recall lineage.',
    '#0284C7',
    [
      ['B1', 'Head of Factory & QA Dir', 'top_responsible', 'critical', 'Tier-3 Board'],
      ['B2', 'Water Ratio & Recall Risk', 'kpi_risk', 'critical', 'ERP KPI'],
      ['B3', 'BPOM / SNI / Halal Gate', 'policy_gate', 'high', 'QMS'],
      ['B4', 'Water & Filling Supervisor', 'ground_responsible', 'high', 'MES'],
      ['B5', 'RO-02 & Capper Monoblock', 'tool_system', 'critical', 'SCADA-WT'],
      ['B6', 'Mass Balance + SPC Cpk', 'logic_algorithm', 'high', 'Analytics'],
      ['B7', 'RO ΔP, Flow & Torque Log', 'data_source', 'critical', 'Historian'],
      ['B8', 'LIMS Micro & DPD Sample', 'data_source', 'high', 'LIMS'],
    ],
    [['B1', 'B4', 'owns'], ['B4', 'B5', 'monitors'], ['B7', 'B6', 'feeds'], ['B8', 'B6', 'feeds'], ['B6', 'B2', 'evaluates'], ['B6', 'B3', 'audits'], ['B5', 'B7', 'feeds']]
  ),
  makeTemplate(
    'ind-food',
    'Food Processing & Dairy',
    'Pengolahan Makanan & Susu',
    'Pasteurization CCP temp, cold-chain shelf life, allergen swap proof.',
    '#D97706',
    [
      ['B1', 'VP Operations & Food Safety', 'top_responsible', 'critical'],
      ['B2', 'Food Safety Recall Exposure', 'kpi_risk', 'critical'],
      ['B3', 'HACCP / FSSC 22000 CCP Gate', 'policy_gate', 'critical'],
      ['B4', 'Pasteurizer & Pack Supervisor', 'ground_responsible', 'high'],
      ['B5', 'UHT Pasteurizer & Cold Room', 'tool_system', 'critical', 'SCADA'],
      ['B6', 'EWMA Temp Drift + Lot Trace', 'logic_algorithm', 'high'],
      ['B7', 'CCP Temp & CIP Acid Tags', 'data_source', 'critical'],
      ['B8', 'Supplier COA & Shelf-Life Lab', 'data_source', 'high'],
    ],
    [['B1', 'B4', 'owns'], ['B4', 'B5', 'monitors'], ['B5', 'B7', 'feeds'], ['B7', 'B6', 'feeds'], ['B8', 'B6', 'feeds'], ['B6', 'B3', 'audits'], ['B6', 'B2', 'affects']]
  ),
  makeTemplate(
    'ind-pharma',
    'Pharmaceuticals & GMP',
    'Farmasi & CPOB/GMP',
    '21 CFR Part 11 audit trail, cleanroom pressure, batch release integrity.',
    '#7C3AED',
    [
      ['B1', 'Qualified Person (QP) & CEO', 'top_responsible', 'critical'],
      ['B2', 'GMP License & Patient Safety', 'kpi_risk', 'critical'],
      ['B3', 'ALCOA+ Data Integrity Gate', 'policy_gate', 'critical'],
      ['B4', 'Cleanroom QA & Prod Lead', 'ground_responsible', 'high'],
      ['B5', 'HVAC BMS & Tablet Press', 'tool_system', 'critical', 'SCADA/MES'],
      ['B6', 'NTP Sync + Deviation Fault Tree', 'logic_algorithm', 'critical'],
      ['B7', 'Particulate & Diff-Pressure Log', 'data_source', 'critical'],
      ['B8', 'e-Batch Record & HPLC Lab', 'data_source', 'critical'],
    ],
    [['B1', 'B3', 'audits'], ['B1', 'B4', 'owns'], ['B4', 'B5', 'monitors'], ['B5', 'B7', 'feeds'], ['B7', 'B6', 'feeds'], ['B8', 'B6', 'feeds'], ['B6', 'B2', 'affects']]
  ),
  makeTemplate(
    'ind-auto',
    'Automotive & Precision Assembly',
    'Otomotif & Perakitan Presisi',
    'Torque genealogy, weld integrity, JIT kanban line-stop cost protection.',
    '#DC2626',
    [
      ['B1', 'Plant Director & Quality VP', 'top_responsible', 'critical'],
      ['B2', 'Warranty Claim & Line-Stop Cost', 'kpi_risk', 'critical'],
      ['B3', 'IATF 16949 Release Gate', 'policy_gate', 'high'],
      ['B4', 'Assembly Cell Team Leader', 'ground_responsible', 'high'],
      ['B5', 'Robotic Weld & Nutrunner PLC', 'tool_system', 'critical'],
      ['B6', 'OEE Waterfall + SPC Torque', 'logic_algorithm', 'high'],
      ['B7', 'VIN Torque & Weld Current CSV', 'data_source', 'critical'],
      ['B8', 'CMM Dimensional Check Log', 'data_source', 'high'],
    ],
    [['B1', 'B4', 'owns'], ['B4', 'B5', 'monitors'], ['B5', 'B7', 'feeds'], ['B7', 'B6', 'feeds'], ['B8', 'B6', 'feeds'], ['B6', 'B3', 'audits'], ['B6', 'B2', 'affects']]
  ),
  makeTemplate(
    'ind-oilgas',
    'Oil, Gas & Petrochemical',
    'Migas & Petrokimia',
    'Safety interlock (SIS), flare loss balance, corrosion & turnaround PdM.',
    '#0F766E',
    [
      ['B1', 'COO & Asset Integrity Dir', 'top_responsible', 'critical'],
      ['B2', 'Process Safety & Flare Loss', 'kpi_risk', 'critical'],
      ['B3', 'PTW / LOTO / SIS Safety Gate', 'policy_gate', 'critical'],
      ['B4', 'Control Room Board Operator', 'ground_responsible', 'critical'],
      ['B5', 'DCS, SIS & Compressor Train', 'tool_system', 'critical'],
      ['B6', 'Weibull PdM + Mass Balance', 'logic_algorithm', 'high'],
      ['B7', 'Flow, Pressure & Vibration Tags', 'data_source', 'critical'],
      ['B8', 'Thickness NDT & Lab Spec Log', 'data_source', 'high'],
    ],
    [['B1', 'B4', 'owns'], ['B4', 'B5', 'monitors'], ['B5', 'B7', 'feeds'], ['B7', 'B6', 'feeds'], ['B8', 'B6', 'feeds'], ['B6', 'B3', 'audits'], ['B6', 'B2', 'affects']]
  ),
  makeTemplate(
    'ind-mining',
    'Mining & Metals Processing',
    'Pertambangan & Metalurgi',
    'Haul-truck fuel theft, crusher uptime, ore grade reconciliation & safety.',
    '#B45309',
    [
      ['B1', 'General Manager Mine Site', 'top_responsible', 'critical'],
      ['B2', 'Cost/Ton Ore & Zero-Fatality', 'kpi_risk', 'critical'],
      ['B3', 'ESDM Safety & Royalty Audit', 'policy_gate', 'high'],
      ['B4', 'Pit & Mill Shift Supervisor', 'ground_responsible', 'high'],
      ['B5', 'Crusher SCADA & Fleet Dispatch', 'tool_system', 'critical'],
      ['B6', 'Fuel/Grade Balance + Pareto', 'logic_algorithm', 'high'],
      ['B7', 'Haul GPS, Weight & Fuel Flow', 'data_source', 'critical'],
      ['B8', 'Assay Lab Sample Table', 'data_source', 'high'],
    ],
    [['B1', 'B4', 'owns'], ['B4', 'B5', 'monitors'], ['B5', 'B7', 'feeds'], ['B7', 'B6', 'feeds'], ['B8', 'B6', 'feeds'], ['B6', 'B3', 'audits'], ['B6', 'B2', 'affects']]
  ),
  makeTemplate(
    'ind-textile',
    'Textile, Dyeing & Apparel',
    'Tekstil, Pencelupan & Garmen',
    'Dye-lot color variance, steam/water ratio, needle defect & order OTIF.',
    '#DB2777',
    [
      ['B1', 'Operations Dir & Merchandising', 'top_responsible', 'high'],
      ['B2', 'Fabric Rework & Export SLA', 'kpi_risk', 'high'],
      ['B3', 'OEKO-TEX & Buyer Shade Gate', 'policy_gate', 'high'],
      ['B4', 'Dye House & Sewing SPV', 'ground_responsible', 'high'],
      ['B5', 'Jet Dyeing & Boiler SCADA', 'tool_system', 'high'],
      ['B6', 'Margin Bridge + Shade SPC', 'logic_algorithm', 'medium'],
      ['B7', 'Dye Temp, pH & Steam Meters', 'data_source', 'high'],
      ['B8', 'Spectro Shade & Defect Sheet', 'data_source', 'high'],
    ],
    [['B1', 'B4', 'owns'], ['B4', 'B5', 'monitors'], ['B5', 'B7', 'feeds'], ['B7', 'B6', 'feeds'], ['B8', 'B6', 'feeds'], ['B6', 'B3', 'audits'], ['B6', 'B2', 'affects']]
  ),
  makeTemplate(
    'ind-elec',
    'Electronics & Semiconductor',
    'Elektronika & Semikonduktor',
    'SMT yield drift, ESD traceability, moisture sensitivity & test escape.',
    '#4F46E5',
    [
      ['B1', 'VP Manufacturing & Yield Eng', 'top_responsible', 'critical'],
      ['B2', 'First-Pass Yield & RMA Cost', 'kpi_risk', 'critical'],
      ['B3', 'IPC / ESD Compliance Gate', 'policy_gate', 'high'],
      ['B4', 'SMT Line Engineer & Leader', 'ground_responsible', 'high'],
      ['B5', 'Pick-Place, Reflow & AOI', 'tool_system', 'critical'],
      ['B6', 'Z-Score Anomaly + Lot Trace', 'logic_algorithm', 'critical'],
      ['B7', 'Solder Profile & AOI Fail Log', 'data_source', 'critical'],
      ['B8', 'Serial ICT Test Database', 'data_source', 'critical'],
    ],
    [['B1', 'B4', 'owns'], ['B4', 'B5', 'monitors'], ['B5', 'B7', 'feeds'], ['B7', 'B6', 'feeds'], ['B8', 'B6', 'feeds'], ['B6', 'B3', 'audits'], ['B6', 'B2', 'affects']]
  ),
  makeTemplate(
    'ind-logistics',
    'Logistics, Cold Chain & Warehousing',
    'Logistik, Cold Chain & Gudang',
    'Reefer temp excursion, FEFO aging, phantom stock & dock turnaround.',
    '#059669',
    [
      ['B1', 'Head of Supply Chain & COO', 'top_responsible', 'critical'],
      ['B2', 'OTIF SLA & Spoilage Claims', 'kpi_risk', 'critical'],
      ['B3', 'GDP Cold-Chain Seal Gate', 'policy_gate', 'high'],
      ['B4', 'Warehouse & Dispatch SPV', 'ground_responsible', 'high'],
      ['B5', 'WMS, TMS & Reefer IoT', 'tool_system', 'critical'],
      ['B6', 'Safety Stock EOQ + Route KPI', 'logic_algorithm', 'high'],
      ['B7', 'Reefer Temp & Dock Gate Logs', 'data_source', 'critical'],
      ['B8', 'Barcode Pallet Scan Table', 'data_source', 'high'],
    ],
    [['B1', 'B4', 'owns'], ['B4', 'B5', 'monitors'], ['B5', 'B7', 'feeds'], ['B7', 'B6', 'feeds'], ['B8', 'B6', 'feeds'], ['B6', 'B3', 'audits'], ['B6', 'B2', 'affects']]
  ),
  makeTemplate(
    'ind-health',
    'Hospital & Healthcare Operations',
    'Rumah Sakit & Layanan Kesehatan',
    'OR turnover, lab turnaround, pharmacy stockout & patient safety trail.',
    '#0EA5E9',
    [
      ['B1', 'Hospital Director & CMO', 'top_responsible', 'critical'],
      ['B2', 'Patient Safety & Bed SLA', 'kpi_risk', 'critical'],
      ['B3', 'JCI / Kemenkes Accreditation', 'policy_gate', 'critical'],
      ['B4', 'Head Nurse & Pharmacy Lead', 'ground_responsible', 'high'],
      ['B5', 'EMR, LIS & ICU Monitor', 'tool_system', 'critical'],
      ['B6', 'TAT Pareto + Early Warning', 'logic_algorithm', 'high'],
      ['B7', 'Vitals, OR & Lab Timestamps', 'data_source', 'critical'],
      ['B8', 'Drug Lot & Expiry Ledger', 'data_source', 'high'],
    ],
    [['B1', 'B4', 'owns'], ['B4', 'B5', 'monitors'], ['B5', 'B7', 'feeds'], ['B7', 'B6', 'feeds'], ['B8', 'B6', 'feeds'], ['B6', 'B3', 'audits'], ['B6', 'B2', 'affects']]
  ),
];

export function createProjectFromTemplate(templateId: string, customName?: string): CustomSovereigntyProject {
  const tpl = TEN_INDUSTRY_TEMPLATES.find((t) => t.id === templateId) ?? TEN_INDUSTRY_TEMPLATES[0];
  return {
    id: `PRJ-${Date.now().toString(36).toUpperCase()}`,
    name: customName?.trim() || `${tpl.name} Blueprint`,
    industryId: tpl.id,
    description: tpl.tagline,
    updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    blocks: tpl.blocks.map((b) => ({ ...b })),
    links: tpl.links.map((l) => ({ ...l })),
  };
}

export function evaluateCustomProjectSovereignty(
  project: CustomSovereigntyProject,
  originId: string,
  fault: FaultSimulationType
): CustomProjectSimResult {
  const blockMap = new Map(project.blocks.map((b) => [b.id, b]));
  const origin = blockMap.get(originId) ?? project.blocks[0];
  if (!origin) {
    return {
      sovereigntyScore: 0,
      originId: '',
      originLabel: 'None',
      fault,
      impactedIds: [],
      blindSpots: ['Add at least one block to run simulation.'],
      tiersHit: [],
      blastRatioPct: 0,
      summary: 'Project has no blocks yet.',
      recommendations: ['Pick an industry template or add blocks across all 4 tiers.'],
    };
  }

  // BFS ripple across undirected graph (weighted toward downstream)
  const adj = new Map<string, string[]>();
  for (const b of project.blocks) adj.set(b.id, []);
  for (const l of project.links) {
    adj.get(l.sourceId)?.push(l.targetId);
    adj.get(l.targetId)?.push(l.sourceId);
  }

  const visited = new Set<string>([origin.id]);
  const queue: { id: string; depth: number }[] = [{ id: origin.id, depth: 0 }];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.depth >= 3) continue;
    for (const nb of adj.get(cur.id) ?? []) {
      if (!visited.has(nb)) {
        visited.add(nb);
        queue.push({ id: nb, depth: cur.depth + 1 });
      }
    }
  }

  const impactedIds = [...visited];
  const tiersPresent = new Set<number>();
  const tiersHit = new Set<number>();
  const blindSpots: string[] = [];

  for (const b of project.blocks) {
    const meta = CUSTOM_BLOCK_CATEGORIES.find((c) => c.id === b.category);
    if (meta) tiersPresent.add(meta.tier);
    const deg = adj.get(b.id)?.length ?? 0;
    if (deg === 0) blindSpots.push(`Isolated block "${b.label}" has zero connections.`);
    if (b.category === 'data_source' && deg < 2) {
      blindSpots.push(`Single-link data source "${b.label}" lacks backup cross-check.`);
    }
  }
  for (const id of impactedIds) {
    const b = blockMap.get(id);
    const meta = b ? CUSTOM_BLOCK_CATEGORIES.find((c) => c.id === b.category) : undefined;
    if (meta) tiersHit.add(meta.tier);
  }

  const hasAllTiers = [0, 1, 2, 3].every((t) => tiersPresent.has(t));
  const faultPenalty: Record<FaultSimulationType, number> = {
    data_offline: 18,
    clock_drift: 14,
    sensor_bias: 12,
    owner_unavailable: 15,
    logic_bug: 20,
    access_breach: 24,
  };
  const critWeight = origin.criticality === 'critical' ? 1.25 : origin.criticality === 'high' ? 1.0 : 0.7;
  const blastRatioPct = Math.round((impactedIds.length / Math.max(1, project.blocks.length)) * 100);
  const rawScore =
    100 -
    blindSpots.length * 8 -
    (hasAllTiers ? 0 : 18) -
    Math.round(faultPenalty[fault] * critWeight) -
    Math.round(blastRatioPct * 0.22);
  const sovereigntyScore = Math.max(12, Math.min(98, rawScore));

  const recs = [
    `Add redundant verification link bypassing "${origin.label}" so one fault cannot blind executives.`,
    hasAllTiers
      ? 'All 4 responsibility-to-data tiers are present — verify NTP clock sync & owner sign-offs.'
      : 'Add missing tiers so Top Responsible, Ground Team, Tool/Logic, and Data Source stay connected.',
    fault === 'clock_drift'
      ? 'Enforce single NTP time server across all edge devices, MES, LIMS, and ERP.'
      : fault === 'access_breach'
      ? 'Lock OT network behind read-only data diode and expire vendor VPN sessions automatically.'
      : 'Attach named backup owner and automated alert escalation rule inside Action Tracker.',
  ];

  return {
    sovereigntyScore,
    originId: origin.id,
    originLabel: origin.label,
    fault,
    impactedIds,
    blindSpots,
    tiersHit: [...tiersHit].sort(),
    blastRatioPct,
    summary: `Simulating ${fault.replace('_', ' ')} at "${origin.label}" ripples across ${impactedIds.length}/${project.blocks.length} blocks (${blastRatioPct}%) across ${tiersHit.size} hierarchy tiers.`,
    recommendations: recs,
  };
}

/**
 * Lightweight, zero-dependency CSV/TSV/JSON table parser for importing real factory spreadsheets.
 */
export function parseFactoryImportText(
  raw: string,
  filename: string
): { headers: string[]; rows: Record<string, string>[] } {
  const trimmed = raw.trim();
  if (!trimmed) return { headers: [], rows: [] };

  if (filename.toLowerCase().endsWith('.json') || trimmed.startsWith('[') || trimmed.startsWith('{')) {
    const parsed = JSON.parse(trimmed);
    const arr = Array.isArray(parsed) ? parsed : [parsed];
    const objRows = arr.filter((x): x is Record<string, unknown> => !!x && typeof x === 'object');
    const headers = [...new Set(objRows.flatMap((r) => Object.keys(r)))].slice(0, 12);
    const rows = objRows.slice(0, 100).map((r) => {
      const o: Record<string, string> = {};
      for (const h of headers) o[h] = String(r[h] ?? '');
      return o;
    });
    return { headers, rows };
  }

  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return { headers: [], rows: [] };
  const sep = lines[0].includes('\t') ? '\t' : lines[0].includes(';') ? ';' : ',';
  const splitLine = (line: string) =>
    line
      .split(sep)
      .map((cell) => cell.trim().replace(/^"|"$/g, ''));
  const headers = splitLine(lines[0]).slice(0, 12);
  const rows = lines.slice(1, 101).map((line) => {
    const cols = splitLine(line);
    const o: Record<string, string> = {};
    headers.forEach((h, i) => {
      o[h] = cols[i] ?? '';
    });
    return o;
  });
  return { headers, rows };
}
