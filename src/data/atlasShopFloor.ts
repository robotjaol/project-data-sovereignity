import type { DomainClusterId, EdgeRelation, GraphNode, NodeClass } from '../types/graph';

export interface AtlasCrossEdge {
  source: string;
  target: string;
  relation: EdgeRelation;
  detail: string;
  rationale?: string;
}

export interface AtlasBundle {
  nodes: GraphNode[];
  edges: AtlasCrossEdge[];
}

/** Canonical IEC 61131-3 & industrial data types — one entry per distinct type */
const IEC_DATA_TYPES = [
  'BOOL', 'SINT', 'USINT', 'INT', 'UINT', 'DINT', 'UDINT', 'LINT', 'ULINT',
  'REAL', 'LREAL', 'STRING', 'WSTRING', 'CHAR', 'BYTE', 'WORD', 'DWORD',
  'LWORD', 'ENUM', 'STRUCT', 'ARRAY', 'DATE', 'TIME', 'TOD', 'DT', 'JSON',
] as const;

/** Canonical industrial signal/tag classifications — one entry per distinct kind */
const SIGNAL_KINDS = [
  'Analog Input', 'Analog Output', 'Digital Input', 'Digital Output',
  'Setpoint', 'Command', 'Status', 'Diagnostic', 'Alarm', 'Event',
  'Counter', 'Totalizer', 'Derived', 'Recipe', 'Configuration',
] as const;

/** Canonical industrial communication protocols — one entry per protocol */
const PROTOCOLS = [
  { id: 'PROTO-OPCUA', name: 'OPC UA (IEC 62541)', layer: 'L2→L3.5', usage: 'Typed semantic tag streaming & alarms' },
  { id: 'PROTO-PROFINET', name: 'PROFINET IRT / RT', layer: 'L1→L2', usage: 'Deterministic PLC-to-drive & remote I/O' },
  { id: 'PROTO-MODBUSTCP', name: 'Modbus TCP', layer: 'L1→L2', usage: 'Power meters, chillers & legacy skids' },
  { id: 'PROTO-MODBUSRTU', name: 'Modbus RTU (RS-485)', layer: 'L0→L1', usage: 'Field analyzers & VFD daisy-chains' },
  { id: 'PROTO-EIP', name: 'EtherNet/IP (CIP)', layer: 'L1→L2', usage: 'Packaging line & robotics telemetry' },
  { id: 'PROTO-IOLINK', name: 'IO-Link (IEC 61131-9)', layer: 'L0→L1', usage: 'Smart vibration, temp & pressure diagnostics' },
  { id: 'PROTO-MQTT', name: 'MQTT Sparkplug B', layer: 'L3.5→L4', usage: 'Report-by-exception analytics ingestion' },
  { id: 'PROTO-HART', name: 'HART 7 / 4–20 mA', layer: 'L0→L1', usage: 'Loop calibration & process transmitter diagnostics' },
  { id: 'PROTO-PROFIBUS', name: 'PROFIBUS DP', layer: 'L0→L1', usage: 'Legacy servo & valve terminal blocks' },
  { id: 'PROTO-ETHERCAT', name: 'EtherCAT', layer: 'L1→L2', usage: 'High-speed electronic cam synchronization' },
] as const;

/**
 * Canonical Sensor / Variable Types per Shop Floor Process Area.
 * ONE node per distinct measurement variable type — NEVER duplicated x1/x2/x6 per identical sensor!
 */
const CANONICAL_AREA_ARCHETYPES: {
  key: string;
  label: string;
  domain: DomainClusterId;
  parentId: string;
  plcId: string;
  equipmentTypes: { code: string; name: string; unitHint?: string }[];
  variableTypes: { code: string; name: string; unit: string; signal: string }[];
}[] = [
  {
    key: 'WT',
    label: 'Water Treatment',
    domain: 'water_treatment',
    parentId: 'DOM-WATER',
    plcId: 'PLC-WT-01',
    equipmentTypes: [
      { code: 'EQ-WT-PUMP', name: 'Raw Water Intake Pump', unitHint: 'm³/h' },
      { code: 'EQ-WT-MMF', name: 'Multimedia & Carbon Filter', unitHint: 'µm' },
      { code: 'EQ-WT-RO', name: 'High-Pressure RO Skid', unitHint: 'bar' },
      { code: 'EQ-WT-UV', name: 'UV Disinfection Reactor', unitHint: 'mJ/cm²' },
      { code: 'EQ-WT-OZ', name: 'Ozone Generator & Contact Tank', unitHint: 'mg/L' },
      { code: 'EQ-WT-CIP', name: 'Membrane CIP Skid', unitHint: '°C' },
    ],
    variableTypes: [
      { code: 'VT-WT-FLOW', name: 'Water Flow Rate', unit: 'm³/h', signal: 'AI · 4–20 mA' },
      { code: 'VT-WT-DP', name: 'Filter / Membrane ΔP', unit: 'bar', signal: 'AI · HART' },
      { code: 'VT-WT-COND', name: 'Water Conductivity', unit: 'µS/cm', signal: 'AI · Modbus' },
      { code: 'VT-WT-PH', name: 'Water pH', unit: 'pH', signal: 'AI · 4–20 mA' },
      { code: 'VT-WT-TURB', name: 'Turbidity', unit: 'NTU', signal: 'AI · 4–20 mA' },
      { code: 'VT-WT-OZ', name: 'Residual Ozone', unit: 'mg/L', signal: 'AI · 4–20 mA' },
      { code: 'VT-WT-UVI', name: 'UV Intensity Dose', unit: 'mJ/cm²', signal: 'AI · IO-Link' },
      { code: 'VT-WT-REC', name: 'RO Recovery Ratio', unit: '%', signal: 'Derived' },
    ],
  },
  {
    key: 'BLW',
    label: 'PET Blow Molding',
    domain: 'pet_blow_molding',
    parentId: 'DOM-PET',
    plcId: 'PLC-FIL-01',
    equipmentTypes: [
      { code: 'EQ-BLW-PFD', name: 'Preform Hopper & Vision Unit', unitHint: 'preform/h' },
      { code: 'EQ-BLW-OVN', name: 'IR Preform Heating Oven', unitHint: '°C' },
      { code: 'EQ-BLW-SBM', name: 'Rotary Stretch Blow Molder', unitHint: 'bar' },
      { code: 'EQ-BLW-MLD', name: 'Blow Mold Cavity Bank', unitHint: 'g' },
    ],
    variableTypes: [
      { code: 'VT-BLW-TEMP', name: 'Preform IR Surface Temp', unit: '°C', signal: 'AI · Pyrometer' },
      { code: 'VT-BLW-PRES', name: 'Blow Air Pressure', unit: 'bar', signal: 'AI · PROFINET' },
      { code: 'VT-BLW-WALL', name: 'Bottle Wall Thickness', unit: 'mm', signal: 'AI · Optical' },
      { code: 'VT-BLW-REJ', name: 'Preform Defect Reject Rate', unit: '%', signal: 'Counter' },
    ],
  },
  {
    key: 'FIL',
    label: 'Filling & Packaging',
    domain: 'filling_packaging',
    parentId: 'DOM-FIL',
    plcId: 'PLC-FIL-01',
    equipmentTypes: [
      { code: 'EQ-FIL-RNS', name: 'Rotary Bottle Rinser', unitHint: 'bph' },
      { code: 'EQ-FIL-VOL', name: 'Volumetric Cleanroom Filler', unitHint: 'mL' },
      { code: 'EQ-FIL-CAP', name: 'Magnetic Torque Capper', unitHint: 'N·m' },
      { code: 'EQ-FIL-LBL', name: 'Roll-Fed Labeler & Laser Coder', unitHint: 'bpm' },
      { code: 'EQ-FIL-PKR', name: 'Shrink Film Multi-Packer', unitHint: 'pack/min' },
      { code: 'EQ-FIL-PAL', name: 'Robotic Palletizer & Wrapper', unitHint: 'btl/pallet' },
    ],
    variableTypes: [
      { code: 'VT-FIL-VOL', name: 'Fill Volume / Weight', unit: 'mL', signal: 'AI · Flow/Cell' },
      { code: 'VT-FIL-TRQ', name: 'Cap Application Torque', unit: 'N·m', signal: 'AI · Servo' },
      { code: 'VT-FIL-SPD', name: 'Line Conveyor Speed', unit: 'bph', signal: 'Counter' },
      { code: 'VT-FIL-SCR', name: 'Packaging Reject Count', unit: 'pcs', signal: 'Counter' },
      { code: 'VT-FIL-OVR', name: 'Cleanroom Overpressure', unit: 'Pa', signal: 'AI · 4–20 mA' },
    ],
  },
  {
    key: 'GAL',
    label: '19L Gallon Loop',
    domain: 'gallon_19l',
    parentId: 'DOM-GALLON',
    plcId: 'PLC-FIL-01',
    equipmentTypes: [
      { code: 'EQ-GAL-WSH', name: 'Multistage Gallon Washer', unitHint: '°C' },
      { code: 'EQ-GAL-FIL', name: '19L Gallon Filler & Sealer', unitHint: 'gal/h' },
    ],
    variableTypes: [
      { code: 'VT-GAL-CTEMP', name: 'Caustic Wash Temperature', unit: '°C', signal: 'AI · RTD PT100' },
      { code: 'VT-GAL-CCONC', name: 'Caustic Concentration', unit: '%', signal: 'AI · Cond' },
      { code: 'VT-GAL-REJ', name: 'Crack/Odor Reject Rate', unit: '%', signal: 'Counter' },
    ],
  },
  {
    key: 'LAB',
    label: 'QC & Laboratories',
    domain: 'quality_lab',
    parentId: 'DOM-QUALITY',
    plcId: 'PLC-WT-01',
    equipmentTypes: [
      { code: 'EQ-LAB-CHEM', name: 'Water Chemistry Bench Suite', unitHint: 'NTU / pH' },
      { code: 'EQ-LAB-MICRO', name: 'Microbiology Filtration Bank', unitHint: 'CFU' },
      { code: 'EQ-LAB-PHYS', name: 'Torque & Top-Load Test Rig', unitHint: 'N / N·m' },
    ],
    variableTypes: [
      { code: 'VT-LAB-CFU', name: 'Microbial Colony Count', unit: 'CFU/mL', signal: 'Lab Record' },
      { code: 'VT-LAB-TOC', name: 'Total Organic Carbon', unit: 'ppb', signal: 'Lab Record' },
      { code: 'VT-LAB-TPL', name: 'Bottle Top-Load Strength', unit: 'N', signal: 'Lab Record' },
      { code: 'VT-LAB-RTRQ', name: 'Cap Removal Torque', unit: 'N·m', signal: 'Lab Record' },
    ],
  },
  {
    key: 'UTL',
    label: 'Utilities & Energy',
    domain: 'utilities_energy',
    parentId: 'DOM-UTIL',
    plcId: 'PLC-UTL-01',
    equipmentTypes: [
      { code: 'EQ-UTL-COMP', name: 'LP & HP Air Compressor Plant', unitHint: 'bar' },
      { code: 'EQ-UTL-DRY', name: 'Adsorption Air Dryer', unitHint: '°C dew' },
      { code: 'EQ-UTL-ELEC', name: 'Transformer & LV Switchboard', unitHint: 'kVA' },
      { code: 'EQ-UTL-CHIL', name: 'Process Chiller & HVAC AHU', unitHint: '°C' },
      { code: 'EQ-UTL-WWTP', name: 'Effluent Neutralization Basin', unitHint: 'pH' },
    ],
    variableTypes: [
      { code: 'VT-UTL-KW', name: 'Active Electrical Power', unit: 'kW', signal: 'AI · Modbus TCP' },
      { code: 'VT-UTL-KWH', name: 'Energy Consumption Totalizer', unit: 'kWh', signal: 'Totalizer' },
      { code: 'VT-UTL-AIR', name: 'Compressed Air Flow', unit: 'Nm³/h', signal: 'AI · 4–20 mA' },
      { code: 'VT-UTL-DEW', name: 'Air Dewpoint Temperature', unit: '°C', signal: 'AI · 4–20 mA' },
      { code: 'VT-UTL-CTEMP', name: 'Chilled Loop Temperature', unit: '°C', signal: 'AI · PT100' },
    ],
  },
  {
    key: 'MNT',
    label: 'Maintenance & Reliability',
    domain: 'maintenance_reliability',
    parentId: 'DOM-MAINT',
    plcId: 'PLC-UTL-01',
    equipmentTypes: [
      { code: 'EQ-MNT-VIB', name: 'Online Vibration Monitoring Hub', unitHint: 'mm/s' },
      { code: 'EQ-MNT-CAL', name: 'Loop Calibration & Diagnostics Kit', unitHint: '4–20 mA' },
    ],
    variableTypes: [
      { code: 'VT-MNT-VIB', name: 'Bearing Vibration RMS', unit: 'mm/s', signal: 'AI · IO-Link' },
      { code: 'VT-MNT-BTP', name: 'Motor / Bearing Temp', unit: '°C', signal: 'AI · IR/RTD' },
      { code: 'VT-MNT-INS', name: 'Insulation Resistance', unit: 'MΩ', signal: 'Inspection' },
      { code: 'VT-MNT-MTBF', name: 'Mean Time Between Failure', unit: 'h', signal: 'Derived' },
      { code: 'VT-MNT-MTTR', name: 'Mean Time To Repair', unit: 'h', signal: 'Derived' },
    ],
  },
  {
    key: 'ITOT',
    label: 'OT Network & SCADA',
    domain: 'it_ot_automation',
    parentId: 'DOM-ITOT',
    plcId: 'PLC-WT-01',
    equipmentTypes: [
      { code: 'EQ-OT-SW', name: 'OT Core Switch & DMZ Firewall', unitHint: 'IEC 62443' },
      { code: 'EQ-OT-HIS', name: 'Time-Series Historian & HMI', unitHint: '1s poll' },
    ],
    variableTypes: [
      { code: 'VT-OT-LAT', name: 'Poll Cycle Latency', unit: 'ms', signal: 'Diagnostic' },
      { code: 'VT-OT-DRP', name: 'Packet / Tag Drop Rate', unit: '%', signal: 'Diagnostic' },
      { code: 'VT-OT-UP', name: 'PLC / Gateway Uptime', unit: '%', signal: 'Status' },
    ],
  },
];

/** Canonical engineering & shop floor document types — one node per document type */
const CANONICAL_DOC_TYPES: { code: string; cls: NodeClass; name: string }[] = [
  { code: 'DOC-PFD', cls: 'drawing', name: 'Process Flow Diagram (PFD)' },
  { code: 'DOC-PID', cls: 'drawing', name: 'P&ID Sheet' },
  { code: 'DOC-SLD', cls: 'drawing', name: 'Electrical Single-Line Diagram' },
  { code: 'DOC-IOL', cls: 'document', name: 'PLC I/O Channel Map' },
  { code: 'DOC-SOP', cls: 'sop', name: 'Standard Operating Procedure (SOP)' },
  { code: 'DOC-WI', cls: 'work_instruction', name: 'Operator Work Instruction' },
  { code: 'DOC-CAL', cls: 'calibration_cert', name: 'Instrument Calibration Certificate' },
  { code: 'DOC-DSH', cls: 'datasheet', name: 'Equipment Datasheet Schema' },
  { code: 'DOC-OMN', cls: 'manual', name: 'OEM Operating Manual Ref' },
];

/**
 * Lean, Zero-Duplication Shop Floor Canonical Atlas.
 * Models unique data types, signal kinds, protocols, equipment types, variable types, and document types ONCE each.
 */
export function buildShopFloorAtlas(): AtlasBundle {
  const nodes: GraphNode[] = [];
  const edges: AtlasCrossEdge[] = [];

  const pushNode = (n: GraphNode) => nodes.push(n);
  const pushEdge = (source: string, target: string, relation: EdgeRelation, detail: string) =>
    edges.push({ source, target, relation, detail });

  // 1) Canonical IEC 61131-3 Data Types
  const dtGrp = 'SF-GRP-DATATYPES';
  pushNode({
    id: dtGrp,
    label: 'PLC / OT Canonical Data Types (IEC 61131-3)',
    shortLabel: 'IEC Data Types',
    nodeClass: 'canonical_field',
    domain: 'it_ot_automation',
    territory: 'shop_floor',
    parentId: 'DOM-ITOT',
    depth: 3,
    provenance: 'verified_reference',
    summary: 'Canonical primitive & structured variable data types standardized under IEC 61131-3 for all plant PLC/SCADA tags.',
    meta: { code: 'IEC-61131-3' },
  });
  for (const dt of IEC_DATA_TYPES) {
    pushNode({
      id: `DT-${dt}`,
      label: `${dt} Data Type`,
      shortLabel: dt,
      nodeClass: 'data_field',
      domain: 'it_ot_automation',
      territory: 'shop_floor',
      parentId: dtGrp,
      depth: 4,
      provenance: 'verified_reference',
      summary: `Canonical IEC 61131-3 / industrial telemetry type ${dt}.`,
      meta: { code: dt, details: { 'IEC Type': dt, Standard: 'IEC 61131-3' } },
    });
  }

  // 2) Canonical Signal Kinds
  const sigGrp = 'SF-GRP-SIGNALS';
  pushNode({
    id: sigGrp,
    label: 'Signal & Tag Classifications',
    shortLabel: 'Signal Kinds',
    nodeClass: 'business_entity',
    domain: 'it_ot_automation',
    territory: 'shop_floor',
    parentId: 'DOM-ITOT',
    depth: 3,
    provenance: 'verified_reference',
    summary: 'Standard industrial signal direction and semantic tag roles shared across all equipment.',
    meta: { code: 'TAG-ROLES' },
  });
  for (const sk of SIGNAL_KINDS) {
    const slug = sk.toUpperCase().replace(/[^A-Z0-9]+/g, '-');
    pushNode({
      id: `SIG-${slug}`,
      label: sk,
      shortLabel: sk,
      nodeClass: 'canonical_field',
      domain: 'it_ot_automation',
      territory: 'shop_floor',
      parentId: sigGrp,
      depth: 4,
      provenance: 'verified_reference',
      summary: `Canonical industrial signal classification: ${sk}.`,
      meta: { code: `SIG-${slug.slice(0, 8)}` },
    });
  }

  // 3) Industrial Protocols
  const protoGrp = 'SF-GRP-PROTOCOLS';
  pushNode({
    id: protoGrp,
    label: 'Industrial Communication Protocols',
    shortLabel: 'OT Protocols',
    nodeClass: 'business_entity',
    domain: 'it_ot_automation',
    territory: 'shop_floor',
    parentId: 'DOM-ITOT',
    depth: 3,
    provenance: 'verified_reference',
    summary: 'Canonical fieldbus and industrial Ethernet protocols linking L0 sensors through L3.5 DMZ.',
    meta: { code: 'OT-PROTO' },
  });
  for (const p of PROTOCOLS) {
    pushNode({
      id: p.id,
      label: p.name,
      shortLabel: p.name,
      nodeClass: 'protocol',
      domain: 'it_ot_automation',
      territory: 'shop_floor',
      parentId: protoGrp,
      depth: 4,
      provenance: 'verified_reference',
      summary: `${p.usage} (${p.layer}).`,
      meta: { code: p.layer },
    });
  }

  // 4) Canonical Shop Floor Document Types
  const docGrp = 'SF-GRP-DOCTYPES';
  pushNode({
    id: docGrp,
    label: 'Shop Floor Document & Drawing Types',
    shortLabel: 'OT Doc Types',
    nodeClass: 'business_entity',
    domain: 'maintenance_reliability',
    territory: 'shop_floor',
    parentId: 'DOM-MAINT',
    depth: 3,
    provenance: 'configurable_reference',
    summary: 'Canonical engineering drawings, procedures, and certification templates shared across all machines (one per type).',
    meta: { code: 'DOC-STD' },
  });
  for (const d of CANONICAL_DOC_TYPES) {
    pushNode({
      id: d.code,
      label: d.name,
      shortLabel: d.name,
      nodeClass: d.cls,
      domain: 'maintenance_reliability',
      territory: 'shop_floor',
      parentId: docGrp,
      depth: 4,
      provenance: 'configurable_reference',
      summary: `Canonical document class reused across applicable shop floor equipment.`,
      meta: { code: d.code },
    });
  }

  // 5) Canonical Equipment Archetypes & Unique Variable Types per Area (NO x1/x2/x6 duplication!)
  for (const area of CANONICAL_AREA_ARCHETYPES) {
    const eqGrp = `SF-EQGRP-${area.key}`;
    const vtGrp = `SF-VTGRP-${area.key}`;
    pushNode({
      id: eqGrp,
      label: `${area.label} — Equipment Types`,
      shortLabel: `${area.key} Equipment Types`,
      nodeClass: 'business_entity',
      domain: area.domain,
      territory: 'shop_floor',
      parentId: area.parentId,
      depth: 3,
      provenance: 'configurable_reference',
      summary: `Distinct equipment archetypes in ${area.label} (deduplicated — one node per functional machine type).`,
      meta: { code: `${area.key}-EQ` },
    });
    for (const eq of area.equipmentTypes) {
      pushNode({
        id: eq.code,
        label: eq.name,
        shortLabel: eq.name,
        nodeClass: 'machine_model',
        domain: area.domain,
        territory: 'shop_floor',
        parentId: eqGrp,
        depth: 4,
        provenance: 'configurable_reference',
        summary: `Canonical ${area.label} machine archetype (${eq.unitHint ?? 'unit'}). Represents all identical physical units of this class.`,
        meta: { code: eq.code, unit: eq.unitHint },
      });
    }

    pushNode({
      id: vtGrp,
      label: `${area.label} — Sensor & Variable Types`,
      shortLabel: `${area.key} Variable Types`,
      nodeClass: 'business_entity',
      domain: area.domain,
      territory: 'shop_floor',
      parentId: area.parentId,
      depth: 3,
      provenance: 'configurable_reference',
      summary: `Unique measurement variable types for ${area.label}. Identical sensors across multiple machines map to one canonical variable.`,
      meta: { code: `${area.key}-VAR` },
    });
    for (const vt of area.variableTypes) {
      pushNode({
        id: vt.code,
        label: vt.name,
        shortLabel: vt.name,
        nodeClass: 'variable',
        domain: area.domain,
        territory: 'shop_floor',
        parentId: vtGrp,
        depth: 4,
        provenance: 'configurable_reference',
        unit: vt.unit,
        summary: `Canonical ${area.label} variable type (${vt.unit}, ${vt.signal}). Shared across all matching sensors/channels.`,
        meta: { code: vt.code, unit: vt.unit, details: { Signal: vt.signal, Area: area.label } },
      });
      pushEdge(area.plcId, vt.code, 'monitors', `PLC monitors ${vt.name} variable type`);
    }
  }

  return { nodes, edges };
}
