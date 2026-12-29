import type { AtlasBundle } from './atlasShopFloor';
import type { DomainClusterId, GraphNode, ProvenanceStatus } from '../types/graph';

const TF_FUNCTIONS: {
  key: string;
  label: string;
  domain: DomainClusterId;
  parentId: string;
  roles: string[];
  processes: string[];
  policies: string[];
  reports: string[];
}[] = [
  {
    key: 'EXEC',
    label: 'Executive Board & Strategy',
    domain: 'executive',
    parentId: 'DOM-EXEC',
    roles: ['President Director', 'Chief Operating Officer', 'VP Strategy', 'Corporate Secretary', 'PMO Director'],
    processes: ['Annual Operating Plan', 'Capital Allocation Review', 'Strategic Portfolio Review', 'Crisis Escalation'],
    policies: ['Corporate Governance Charter', 'Delegation of Authority (DoA)', 'Code of Business Conduct'],
    reports: ['Board Executive Pack', 'Monthly CEO Scorecard', 'CAPEX Gate Status'],
  },
  {
    key: 'FIN',
    label: 'Finance, Accounting & Tax',
    domain: 'commercial_finance',
    parentId: 'DOM-COMM',
    roles: ['CFO', 'Financial Controller', 'Cost Accountant', 'Tax Manager', 'Treasury Manager', 'FP&A Lead'],
    processes: ['Record-to-Report (R2R)', 'Month-End Close', 'Standard Costing & Variance', 'Cash Flow Forecasting'],
    policies: ['Chart of Accounts Policy', 'Revenue Recognition Policy', 'Working Capital Policy'],
    reports: ['Income Statement Schema', 'Balance Sheet Schema', 'Cost per 1,000 Bottles', 'Gross Margin Bridge'],
  },
  {
    key: 'PROC',
    label: 'Procurement & Supply Governance',
    domain: 'executive',
    parentId: 'DOM-EXEC',
    roles: ['CPO', 'Category Manager PET', 'Strategic Buyer Caps', 'Supplier Quality Lead', 'S&OP Planner'],
    processes: ['Source-to-Contract (S2C)', 'Procure-to-Pay (P2P)', 'Three-Way Match Check', 'Dual-Source Mitigation'],
    policies: ['Procurement Authority Policy', 'Supplier Code of Conduct', 'Single-Source Exception Rule'],
    reports: ['Supplier Scorecard (QBR)', 'Spend Concentration Report', 'PPV Trend Analysis'],
  },
  {
    key: 'HR',
    label: 'HR, Payroll & EHS',
    domain: 'hr_ehs',
    parentId: 'DOM-HR',
    roles: ['HR Director', 'HRBP Plant', 'Payroll Officer', 'L&D Competency Lead', 'EHS Manager'],
    processes: ['Hire-to-Retire (H2R)', '3-Shift Roster Planning', 'Payroll Processing (PDP)', 'Cleanroom Certification'],
    policies: ['Employee Handbook', 'UU PDP Employee Privacy Policy', 'LOTO & Permit-to-Work Policy'],
    reports: ['Workforce Headcount Summary', 'Training Matrix Compliance', 'EHS Incident TRIR Report'],
  },
  {
    key: 'ITD',
    label: 'IT, Cybersecurity & Data Governance',
    domain: 'data_sovereignty',
    parentId: 'DOM-GOV',
    roles: ['CIO', 'CISO Function', 'Enterprise Architect', 'OT Security Lead', 'Data Engineering Lead', 'Data Steward'],
    processes: ['RBAC Access Review', 'IEC 62443 Zone Audit', 'Disaster Recovery Drill', 'Data Quality SLA Monitoring'],
    policies: ['Data Sovereignty Charter', 'IEC 62443 Segmentation Policy', 'UU PDP Customer Masking Policy'],
    reports: ['Data Quality Composite Report', 'OT/IT Cyber Posture Report', 'Access Privilege Audit'],
  },
  {
    key: 'LGL',
    label: 'Legal, Risk & Internal Audit',
    domain: 'data_sovereignty',
    parentId: 'DOM-GOV',
    roles: ['General Counsel', 'Regulatory Affairs Lead', 'Chief Risk Officer', 'Internal Audit Director'],
    processes: ['BPOM Permit Renewal', 'SNI Audit Readiness', 'Enterprise Risk Assessment', 'Recall Simulation Drill'],
    policies: ['Regulatory Compliance Matrix', 'Enterprise Risk Appetite', 'Internal Audit Charter'],
    reports: ['Enterprise Risk Register', 'Internal Audit Closing Report', 'BPOM/SNI Readiness Scorecard'],
  },
];

const SOFTWARE_STACK: { id: string; name: string; cat: string; status: ProvenanceStatus }[] = [
  { id: 'SW-TIA', name: 'Siemens TIA Portal', cat: 'Engineering IDE', status: 'configurable_reference' },
  { id: 'SW-WINCC', name: 'Siemens WinCC SCADA', cat: 'SCADA / HMI', status: 'configurable_reference' },
  { id: 'SW-S5000', name: 'Rockwell Studio 5000', cat: 'Engineering IDE', status: 'configurable_reference' },
  { id: 'SW-FTV', name: 'FactoryTalk View / Historian', cat: 'SCADA / Historian', status: 'configurable_reference' },
  { id: 'SW-ECOSTRX', name: 'Schneider EcoStruxure', cat: 'Power & Automation', status: 'configurable_reference' },
  { id: 'SW-AVEVA', name: 'AVEVA System Platform', cat: 'Historian / MES', status: 'configurable_reference' },
  { id: 'SW-IGNITION', name: 'Ignition IIoT / SCADA', cat: 'SCADA / IIoT', status: 'proposed' },
  { id: 'SW-KEPWARE', name: 'PTC Kepware KEPServerEX', cat: 'OPC UA Gateway', status: 'configurable_reference' },
  { id: 'SW-SAP', name: 'SAP S/4HANA', cat: 'Enterprise ERP', status: 'configurable_reference' },
  { id: 'SW-ORACLE', name: 'Oracle NetSuite / Fusion', cat: 'Enterprise ERP', status: 'configurable_reference' },
  { id: 'SW-ODOO', name: 'Odoo Enterprise', cat: 'Modular ERP', status: 'proposed' },
  { id: 'SW-PG', name: 'PostgreSQL', cat: 'Relational DB', status: 'proposed' },
  { id: 'SW-MSSQL', name: 'Microsoft SQL Server', cat: 'Relational DB', status: 'configurable_reference' },
  { id: 'SW-PYTHON', name: 'Python Analytics / ETL', cat: 'Runtime', status: 'configurable_reference' },
  { id: 'SW-KAFKA', name: 'Apache Kafka', cat: 'Streaming Bus', status: 'proposed' },
  { id: 'SW-DBT', name: 'dbt Core', cat: 'Transformation', status: 'proposed' },
  { id: 'SW-AIRFLOW', name: 'Apache Airflow', cat: 'Orchestration', status: 'proposed' },
  { id: 'SW-PBI', name: 'Microsoft Power BI', cat: 'BI Platform', status: 'configurable_reference' },
  { id: 'SW-GRAFANA', name: 'Grafana', cat: 'Telemetry BI', status: 'proposed' },
  { id: 'SW-EMQX', name: 'EMQX / Mosquitto MQTT', cat: 'MQTT Broker', status: 'proposed' },
];

const GL_ACCOUNT_TYPES: { code: string; name: string; group: string }[] = [
  { code: '1101', name: 'Cash & Bank Equivalents', group: 'Current Asset' },
  { code: '1110', name: 'Accounts Receivable — Trade', group: 'Current Asset' },
  { code: '1120', name: 'Inventory — Raw PET & Packaging', group: 'Current Asset' },
  { code: '1122', name: 'Inventory — Finished Goods AMDK', group: 'Current Asset' },
  { code: '1123', name: 'Inventory — MRO Spare Parts', group: 'Current Asset' },
  { code: '1202', name: 'Fixed Asset — Water Treatment & RO', group: 'Non-Current Asset' },
  { code: '1203', name: 'Fixed Asset — Bottling & Packaging', group: 'Non-Current Asset' },
  { code: '1204', name: 'Fixed Asset — 19L Gallon Pool', group: 'Non-Current Asset' },
  { code: '2101', name: 'Accounts Payable — Trade Suppliers', group: 'Current Liability' },
  { code: '2105', name: 'GR/IR Clearing Account', group: 'Current Liability' },
  { code: '2120', name: 'Customer Gallon Deposits (19L)', group: 'Current Liability' },
  { code: '2130', name: 'VAT & Withholding Tax Payable', group: 'Current Liability' },
  { code: '4101', name: 'Sales Revenue — PET & Cup', group: 'Revenue' },
  { code: '4102', name: 'Sales Revenue — 19L Gallon', group: 'Revenue' },
  { code: '4110', name: 'Discounts, Rebates & Quality Claims', group: 'Contra Revenue' },
  { code: '5101', name: 'COGS — Preforms, Caps & Packaging', group: 'COGS' },
  { code: '5103', name: 'COGS — Water & CIP Chemicals', group: 'COGS' },
  { code: '5104', name: 'COGS — Direct Shift Labor', group: 'COGS' },
  { code: '5105', name: 'COGS — Electricity & Utilities', group: 'COGS' },
  { code: '5106', name: 'COGS — Maintenance & Spares', group: 'COGS' },
  { code: '5107', name: 'COGS — Depreciation & Scrap', group: 'COGS' },
  { code: '6101', name: 'OpEx — Outbound Freight (3PL)', group: 'OpEx' },
  { code: '6102', name: 'OpEx — Modern Trade & Marketing', group: 'OpEx' },
  { code: '6201', name: 'OpEx — G&A, IT/OT & Regulatory', group: 'OpEx' },
];

const MEETING_FORUMS = [
  { key: 'DPM', name: 'Daily Production Tier-1 Meeting', cadence: 'Daily' },
  { key: 'SHF', name: 'Shift Handover Sync (A/B/C)', cadence: '3× Daily' },
  { key: 'QAR', name: 'Quality & Food-Safety Review', cadence: 'Weekly' },
  { key: 'SOP', name: 'S&OP Demand-Supply Balancing', cadence: 'Monthly' },
  { key: 'BUD', name: 'Budget & Variance Review', cadence: 'Monthly' },
  { key: 'RSK', name: 'Enterprise Risk Committee', cadence: 'Quarterly' },
  { key: 'GOV', name: 'Data Sovereignty Steering Council', cadence: 'Monthly' },
  { key: 'EXEC', name: 'Executive Steering Committee', cadence: 'Monthly' },
];

const PRIMARY_SOURCES: { id: string; title: string; scope: string }[] = [
  { id: 'SRC-BPOM-AMDK', title: 'BPOM AMDK Safety Regulation Ref', scope: 'Mandatory Food Safety' },
  { id: 'SRC-SNI-3553', title: 'SNI 3553 Air Mineral Specification', scope: 'Water Quality Standard' },
  { id: 'SRC-SNI-3554', title: 'SNI 3554 Test Methods Ref', scope: 'Lab Test Standard' },
  { id: 'SRC-UUPDP', title: 'UU No. 27/2022 (PDP Law)', scope: 'Data Privacy' },
  { id: 'SRC-ISA95', title: 'ANSI/ISA-95 Enterprise-Control', scope: 'L0–L4 Hierarchy' },
  { id: 'SRC-ISA88', title: 'ANSI/ISA-88 Batch Control', scope: 'CIP & Recipe Model' },
  { id: 'SRC-IEC62443', title: 'IEC 62443 OT Cybersecurity', scope: 'Zones & Conduits' },
  { id: 'SRC-OPCUA', title: 'OPC UA (IEC 62541)', scope: 'Industrial Data' },
  { id: 'SRC-ISO22000', title: 'ISO 22000 FSMS', scope: 'HACCP / Food Safety' },
  { id: 'SRC-ISO9001', title: 'ISO 9001 QMS', scope: 'Document & Quality' },
  { id: 'SRC-ISO14001', title: 'ISO 14001 Environmental', scope: 'WWTP & Sustainability' },
  { id: 'SRC-ISO45001', title: 'ISO 45001 EHS', scope: 'Safety & LOTO' },
  { id: 'SRC-ISO10816', title: 'ISO 10816 Vibration', scope: 'Rotating Asset PdM' },
  { id: 'SRC-DAMA', title: 'DAMA-DMBOK', scope: 'Data Governance' },
];

/**
 * Lean, Zero-Duplication Top Floor Canonical Atlas.
 * One node per unique role, process, policy, report, software platform, GL account class, meeting forum, and standard source.
 */
export function buildTopFloorAtlas(): AtlasBundle {
  const nodes: GraphNode[] = [];
  const edges: AtlasBundle['edges'] = [];

  const pushNode = (n: GraphNode) => nodes.push(n);

  // 1) Primary Source Registry
  const srcGrp = 'TF-GRP-SOURCES';
  pushNode({
    id: srcGrp,
    label: 'Primary Source & Standards Registry',
    shortLabel: 'Source Registry',
    nodeClass: 'business_entity',
    domain: 'data_sovereignty',
    territory: 'top_floor',
    parentId: 'DOM-GOV',
    depth: 3,
    provenance: 'verified_reference',
    summary: 'Authoritative public regulatory, engineering, cybersecurity, and governance reference standards.',
    meta: { code: 'TF-SRC' },
  });
  for (const s of PRIMARY_SOURCES) {
    pushNode({
      id: s.id,
      label: s.title,
      shortLabel: s.title,
      nodeClass: 'source_reference',
      domain: 'data_sovereignty',
      territory: 'top_floor',
      parentId: srcGrp,
      depth: 4,
      provenance: 'verified_reference',
      summary: `${s.title} — ${s.scope}.`,
      meta: { code: s.scope },
    });
  }

  // 2) Enterprise Software Stack Types
  const swGrp = 'TF-GRP-SOFTWARE';
  pushNode({
    id: swGrp,
    label: 'Enterprise & OT Software Platforms',
    shortLabel: 'Software Stack',
    nodeClass: 'business_entity',
    domain: 'data_sovereignty',
    territory: 'top_floor',
    parentId: 'DOM-GOV',
    depth: 3,
    provenance: 'configurable_reference',
    summary: 'Reference software categories covering SCADA, Historian, ERP, DB, ETL, and BI layers.',
    meta: { code: 'TF-SW' },
  });
  for (const sw of SOFTWARE_STACK) {
    pushNode({
      id: sw.id,
      label: sw.name,
      shortLabel: sw.name,
      nodeClass: 'software_platform',
      domain: 'data_sovereignty',
      territory: 'top_floor',
      parentId: swGrp,
      depth: 4,
      provenance: sw.status,
      summary: `${sw.cat} reference platform.`,
      meta: { code: sw.cat },
    });
  }

  // 3) Chart of Accounts (Canonical Account Types)
  const glGrp = 'TF-GRP-GL';
  pushNode({
    id: glGrp,
    label: 'Chart of Accounts (Canonical Types)',
    shortLabel: 'GL Accounts',
    nodeClass: 'business_entity',
    domain: 'commercial_finance',
    territory: 'top_floor',
    parentId: 'DOM-COMM',
    depth: 3,
    provenance: 'configurable_reference',
    summary: 'Standard manufacturing GL account classifications (Assets, Liabilities, Revenue, COGS, OpEx).',
    meta: { code: 'TF-COA' },
  });
  for (const gl of GL_ACCOUNT_TYPES) {
    pushNode({
      id: `GL-${gl.code}`,
      label: `${gl.code} · ${gl.name}`,
      shortLabel: `${gl.code} ${gl.name}`,
      nodeClass: 'gl_account',
      domain: 'commercial_finance',
      territory: 'top_floor',
      parentId: glGrp,
      depth: 4,
      provenance: 'configurable_reference',
      summary: `${gl.group} account class (template — no live balances).`,
      meta: { code: gl.group },
    });
  }

  // 4) Governance Meeting Forum Types (one per cadence/forum, NOT 156 meeting instances)
  const mtgGrp = 'TF-GRP-FORUMS';
  pushNode({
    id: mtgGrp,
    label: 'Governance & Review Forum Types',
    shortLabel: 'Review Forums',
    nodeClass: 'business_entity',
    domain: 'executive',
    territory: 'top_floor',
    parentId: 'DOM-EXEC',
    depth: 3,
    provenance: 'configurable_reference',
    summary: 'Recurring management review forums from Tier-1 daily floor sync to Executive Steering.',
    meta: { code: 'TF-MTG' },
  });
  for (const f of MEETING_FORUMS) {
    pushNode({
      id: `MTG-${f.key}`,
      label: f.name,
      shortLabel: f.name,
      nodeClass: 'meeting',
      domain: 'executive',
      territory: 'top_floor',
      parentId: mtgGrp,
      depth: 4,
      provenance: 'configurable_reference',
      summary: `${f.name} (${f.cadence} cadence).`,
      meta: { code: f.cadence },
    });
  }

  // 5) Canonical Corporate Functions (Unique Role / Process / Policy / Report Types — zero x12/x24 multiplication!)
  for (const fn of TF_FUNCTIONS) {
    const fnId = `TF-FN-${fn.key}`;
    pushNode({
      id: fnId,
      label: fn.label,
      shortLabel: fn.label,
      nodeClass: 'subdepartment',
      domain: fn.domain,
      territory: 'top_floor',
      parentId: fn.parentId,
      depth: 3,
      provenance: 'configurable_reference',
      summary: `Canonical ${fn.label} structure covering unique roles, processes, policies, and report schemas.`,
      meta: { code: `TF-${fn.key}` },
    });

    fn.roles.forEach((role, i) => {
      pushNode({
        id: `TF-ROLE-${fn.key}-${i + 1}`,
        label: role,
        shortLabel: role,
        nodeClass: 'job_role',
        domain: fn.domain,
        territory: 'top_floor',
        parentId: fnId,
        depth: 4,
        provenance: 'configurable_reference',
        summary: `Canonical governance role within ${fn.label}.`,
        meta: { code: 'Role' },
      });
    });

    fn.processes.forEach((proc, i) => {
      pushNode({
        id: `TF-PROC-${fn.key}-${i + 1}`,
        label: proc,
        shortLabel: proc,
        nodeClass: 'process',
        domain: fn.domain,
        territory: 'top_floor',
        parentId: fnId,
        depth: 4,
        provenance: 'configurable_reference',
        summary: `Standard management process under ${fn.label}.`,
        meta: { code: 'Process' },
      });
    });

    fn.policies.forEach((pol, i) => {
      pushNode({
        id: `TF-POL-${fn.key}-${i + 1}`,
        label: pol,
        shortLabel: pol,
        nodeClass: 'policy',
        domain: fn.domain,
        territory: 'top_floor',
        parentId: fnId,
        depth: 4,
        provenance: 'configurable_reference',
        summary: `Canonical corporate policy type under ${fn.label}.`,
        meta: { code: 'Policy' },
      });
    });

    fn.reports.forEach((rep, i) => {
      pushNode({
        id: `TF-REP-${fn.key}-${i + 1}`,
        label: rep,
        shortLabel: rep,
        nodeClass: 'report',
        domain: fn.domain,
        territory: 'top_floor',
        parentId: fnId,
        depth: 4,
        provenance: 'configurable_reference',
        summary: `Canonical management report schema under ${fn.label}.`,
        meta: { code: 'Report' },
      });
    });
  }

  return { nodes, edges };
}
