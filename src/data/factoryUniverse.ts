import type { EdgeRelation, GraphNode, TerritoryId } from '../types/graph';

/**
 * Deep recursive expansion nodes anchored under:
 *   ROOT-FACTORY -> ZONE-SHOP-FLOOR | ZONE-TOP-FLOOR | ZONE-BUSINESS
 *
 * Demonstrates complete recursive anatomy down to:
 *   Division -> Sub-division -> Job Role -> Tool (Machine / Software / Document)
 *   -> Component / Module -> Sensor / API -> PLC Tag / Table
 *   -> Raw Messy Source Record (with explicit conflict) -> Canonical Normalized Field -> Decision
 */
export function buildDeepUniverseNodes(): GraphNode[] {
  const nodes: GraphNode[] = [];

  const push = (n: Omit<GraphNode, 'depth'> & { depth?: number }) => {
    nodes.push({ depth: n.depth ?? 3, ...n });
  };

  // Helper for common sovereignty profile
  const sov = (
    owner: string,
    custodian: string,
    classification: 'Internal Operational' | 'Confidential Commercial' | 'Restricted OT / Critical' | 'Personal Data (PDP)',
    storageLocation: string,
    residency = 'Indonesia — On-Premise Plant Server (Ciawi Conceptual)',
    retention = '7 Years (Audit & BPOM Traceability Ref)'
  ) => ({
    owner,
    custodian,
    classification,
    accessRoles: [owner, custodian, 'Internal Audit'],
    processingAuthority: owner,
    storageLocation,
    residency,
    transferRestrictions: classification === 'Restricted OT / Critical' ? 'No external export without DMZ review' : 'Role-based internal access',
    retention,
    deletionPolicy: 'Controlled archive & approval required',
    thirdPartyAccess: 'Restricted — NDA & read-only view only',
    auditHistory: 'Tracked in DS-GOV-AUD (simulated seed)',
    ipStatus: 'Internal Corporate Asset (PT AQUAVERA NUSANTARA)',
    legalJurisdiction: 'Republic of Indonesia',
  });

  // ===========================================================================
  // SHOP FLOOR DIVISION — Ultra-Deep Job -> Tool -> Machine -> Sensor -> Raw/Canonical
  // ===========================================================================

  // 1) Bottling Line 1 -> Filling Job Role -> Tools (Machine, Software, Document)
  push({
    id: 'JOB-FIL-OP',
    label: 'Filler Operator (Shift 1–3)',
    shortLabel: 'Filler Operator',
    nodeClass: 'job_role',
    domain: 'filling_packaging',
    territory: 'shop_floor',
    parentId: 'M-FIL-01',
    provenance: 'configurable_reference',
    summary:
      'Executes hygienic cleanroom filling operations on Line 1 (600 mL PET, 600 BPM nominal), monitors bowl pressure, performs hourly net-fill checks, logs micro-stops, and escalates valve deviations to Shift Supervisor.',
    meta: {
      code: 'ROLE-SF-FIL01',
      ownerDeptId: 'DEPT-FIL',
      shiftCoverage: '3 Rotating Shifts (24/7)',
      approvalAuthority: 'Can pause line for food-safety / fill-weight deviation; release requires QA.',
      responsibilities: [
        'Start-up sanitation verification & pre-op bowl inspection',
        'Monitor rotary filler speed (BPM) and product bowl level (%)',
        'Perform net-volume sample check across valves VLV-01..48',
        'Record stop causes & minor jams in line log',
      ],
      details: {
        'Reports To': 'Filling Line Supervisor',
        'Collaborates With': 'IPQC Analyst, Capping Technician, Maintenance Tech',
        'Required Training': 'GMP Cleanroom, HACCP CCP Monitoring, LOTO Basics',
      },
      sovereignty: sov('Filling Operations', 'HR & EHS Training', 'Internal Operational', 'HRIS + Cleanroom Logbook'),
    },
  });

  push({
    id: 'TOOL-MES-FIL',
    label: 'MES Line Logger (Module)',
    shortLabel: 'MES Line Logger',
    nodeClass: 'tool_software',
    domain: 'filling_packaging',
    territory: 'shop_floor',
    parentId: 'JOB-FIL-OP',
    provenance: 'configurable_reference',
    summary:
      'Shop-floor execution module capturing production order counts, shift handovers, downtime codes, and manual operator notes tied to Line 1.',
    meta: {
      code: 'SW-MES-LINE1',
      ownerDeptId: 'DEPT-FIL',
      stewardDeptId: 'DEPT-DATA',
      details: {
        'Software Type': 'Manufacturing Execution System (Line Execution)',
        'Key Modules': 'Order Dispatch, Downtime Reason Picker, Scrap Entry',
        'Primary Users': 'Filler Operator, Line Supervisor, PPIC',
        'Integrations': 'OPC UA from PLC-FIL-01, REST sync to ERP PP',
      },
      sovereignty: sov('Production Control', 'IT/OT Systems', 'Internal Operational', 'On-Prem MES App DB'),
    },
  });

  push({
    id: 'DOC-SOP-FIL14',
    label: 'SOP-FIL-014: Cleanroom Filling',
    shortLabel: 'SOP-FIL-014',
    nodeClass: 'tool_document',
    domain: 'filling_packaging',
    territory: 'shop_floor',
    parentId: 'JOB-FIL-OP',
    provenance: 'configurable_reference',
    summary:
      'Controlled work instruction governing pre-op flush, cleanroom pressure cascade, hourly fill-volume check frequency, and VLV-11 lockout escalation.',
    meta: {
      code: 'DOC-SOP-FIL-014',
      details: {
        Revision: 'Rev 4.2 (Conceptual Reference)',
        'Document Owner': 'Filling Operations Manager',
        'Approval Workflow': 'Process Eng → QA → Plant Director',
        'Referenced Assets': 'FIL-01, CW-01 Checkweigher, TK-TR-01',
      },
      sovereignty: sov('Quality Assurance', 'Document Control', 'Internal Operational', 'DMS Controlled Vault'),
    },
  });

  push({
    id: 'TOOL-CHECKWEIGH',
    label: 'Inline Checkweigher CW-01',
    shortLabel: 'Checkweigher CW-01',
    nodeClass: 'machine',
    domain: 'filling_packaging',
    territory: 'shop_floor',
    parentId: 'JOB-FIL-OP',
    provenance: 'configurable_reference',
    machineIllustration: 'lab',
    summary:
      'Dynamic strain-gauge checkweigher positioned downstream of capper rejecting underfilled (<596 mL) and overfilled (>604 mL) 600 mL PET bottles.',
    meta: {
      code: 'EQ-CW-01',
      manufacturer: 'Reference Catalog Class (Checkweigher OEM)',
      details: {
        'Measurement Range': '200 – 1,800 g (±0.5 g dynamic ref)',
        'Throughput': 'Up to 650 bottles/min',
        'Reject Mechanism': 'Pneumatic pusher arm into reject chute',
      },
      verificationNote: 'Configurable reference equipment — no specific installed brand claimed.',
    },
  });

  push({
    id: 'CMP-FIL-VLV11',
    label: 'Filling Valve VLV-11 (Flagged)',
    shortLabel: 'Valve VLV-11',
    nodeClass: 'component',
    domain: 'filling_packaging',
    territory: 'shop_floor',
    parentId: 'M-FIL-01',
    provenance: 'simulated',
    highlight: 'warning',
    summary:
      'Individual filling valve #11 on the 48-head rotary carousel showing progressive -3.4 mL underfill bias in simulated checks due to suspected diaphragm wear.',
    meta: {
      code: 'CMP-VLV-11',
      details: {
        'Sub-assembly': '48-Head Rotary Filling Valve Manifold',
        'Actuation': 'Electromagnetic proportional flow valve',
        'Observed Bias': '-3.4 mL mean deviation (simulated seed)',
        'Recommended Action': 'Inspect EPDM diaphragm & verify flowmeter coil',
      },
    },
  });

  push({
    id: 'VAR-FIL-VOLDEV',
    label: 'Fill Volume Deviation (mL)',
    shortLabel: 'Fill Dev (mL)',
    nodeClass: 'variable',
    domain: 'filling_packaging',
    territory: 'shop_floor',
    parentId: 'CMP-FIL-VLV11',
    provenance: 'simulated',
    unit: 'mL',
    highlight: 'warning',
    variableSeriesKey: 'fil_vol_dev_ml',
    variableTimeScope: 'cycle_sample',
    summary:
      'Canonical net fill volume deviation from 600.0 mL target measured per valve check. Compatible for SPC, Histogram, and Scatter correlation against line speed and cap torque.',
    meta: {
      code: 'VAR-FIL-VOL-DEV',
      sourceSystem: 'HIST-OT + MES',
      unit: 'mL',
      details: {
        'Canonical Field': 'filling_volume_deviation_ml',
        'Original PLC Name': 'DB12_FILL_VOL_ERR_ML',
        'Data Type': 'float64 (precision 0.1 mL)',
        'Valid Range': '-4.0 to +4.0 mL (warning at ±3.0)',
        'Sampling Frequency': 'Per valve check / 100% checkweigher stream',
      },
      sovereignty: sov('Filling Operations', 'Data Engineering', 'Internal Operational', 'OT Historian + Lakehouse'),
    },
  });

  push({
    id: 'VAR-FIL-SPEED',
    label: 'Filling Line Speed (BPM)',
    shortLabel: 'Line Speed (BPM)',
    nodeClass: 'variable',
    domain: 'filling_packaging',
    territory: 'shop_floor',
    parentId: 'M-FIL-01',
    provenance: 'simulated',
    unit: 'BPM',
    variableSeriesKey: 'fil_speed_bpm',
    variableTimeScope: 'cycle_sample',
    summary:
      'Instantaneous rotary monoblock bottling rate in bottles per minute. Links physically to conveyor pace, air demand, kWh consumption, and output rate.',
    meta: {
      code: 'VAR-FIL-BPM',
      sourceSystem: 'PLC-FIL-01 / HIST-OT',
      unit: 'BPM',
      details: {
        'Canonical Field': 'line_speed_bpm',
        'Original Tag': 'FIL01.SPD_ACT_BPH / 60',
        'Data Type': 'float64 (precision 0.1 BPM)',
        'Unit Conversion Note': 'Converted from BPH (bottles/hour) to BPM',
      },
      sovereignty: sov('Filling Operations', 'Automation Engineering', 'Internal Operational', 'OT Historian'),
    },
  });

  push({
    id: 'RAW-FIL-PAPERLOG',
    label: 'Raw Paper Check Sheet (Messy)',
    shortLabel: 'Paper Fill Log',
    nodeClass: 'raw_record',
    domain: 'filling_packaging',
    territory: 'shop_floor',
    parentId: 'TOOL-MES-FIL',
    provenance: 'simulated',
    highlight: 'warning',
    messyProfile: {
      issueType: 'Manual Entry Error',
      originalFieldName: 'Berat_Aktual_Gr',
      canonicalFieldName: 'filling_volume_ml',
      exampleRawValue: '598 gr (transcribed late +18 min)',
      normalizedValue: '596.6 mL (density-adjusted @ 21°C)',
      resolutionRule: 'Flag discrepancy > 1.5 mL vs inline CW-01; require supervisor sign-off',
      status: 'Reconciled with Audit',
    },
    summary:
      'Clip-board paper entry logged in grams with inconsistent valve numbering ("#11" vs "V-011") and 18-minute timestamp lag relative to PLC clock.',
    meta: {
      code: 'RAW-PAPER-FIL-01',
      sourceSystem: 'Manual Paper Form / Excel Upload',
      details: {
        'Original Field': 'Berat_Aktual_Gr (grams, handwritten)',
        'Data Issue': 'Unit mismatch (g vs mL) + delayed transcription',
        'Quality Status': 'Requires reconciliation before SPC release',
      },
    },
  });

  push({
    id: 'CONF-FIL-CLOCK',
    label: 'Conflict: PLC vs MES Timestamp',
    shortLabel: 'Timestamp Drift',
    nodeClass: 'data_conflict',
    domain: 'filling_packaging',
    territory: 'shop_floor',
    parentId: 'RAW-FIL-PAPERLOG',
    provenance: 'simulated',
    highlight: 'critical',
    messyProfile: {
      issueType: 'Timestamp Drift',
      originalFieldName: 'mes_entry_ts vs plc_utc_ts',
      canonicalFieldName: 'event_timestamp_utc',
      exampleRawValue: 'MES 14:22 WIB vs PLC 14:04 WIB',
      normalizedValue: 'Unresolved — target PLC NTP UTC 07:04:00Z',
      resolutionRule: 'Preserve both timestamps; align event join to PLC NTP UTC clock ±5 s',
      status: 'Unresolved Conflict',
    },
    summary:
      'Unresolved 18-minute clock skew between Line 1 PLC historian and manual MES entry causes micro-stops and weight checks to misalign during root-cause joins.',
    meta: {
      code: 'CNF-CLK-001',
      details: {
        'Impact': 'Breaks automated valve-to-checkweigher attribution',
        'Resolution Owner': 'OT Automation + Production Control',
      },
    },
  });

  push({
    id: 'CAN-FIL-VOL',
    label: 'Canonical: filling_volume_ml',
    shortLabel: 'filling_volume_ml',
    nodeClass: 'canonical_field',
    domain: 'filling_packaging',
    territory: 'shop_floor',
    parentId: 'VAR-FIL-VOLDEV',
    provenance: 'verified_reference',
    unit: 'mL',
    summary:
      'Reconciled single-source-of-truth fill volume field used by IPQC release checks, Cpk capability analysis, and BPOM net-content compliance.',
    meta: {
      code: 'CAN-FIL-VOL-ML',
      sourceSystem: 'Normalized Lakehouse Silver Layer',
      unit: 'mL',
      details: {
        'Source Table': 'lake_silver.filling_capping_checks',
        'Lineage': 'DB12_FILL_VOL_ERR_ML + CW-01 → NTP Align → Density Norm',
        'Retention': '7 Years',
        'Permitted Consumers': 'IPQC, Production Eng, OpEx, Audit',
      },
      sovereignty: sov('Filling Operations', 'Data Governance', 'Internal Operational', 'Lakehouse Silver (Indonesia)'),
    },
  });

  // 2) Capping Job -> Torque Variable & Raw Record
  push({
    id: 'JOB-CAP-TECH',
    label: 'Capping Technician',
    shortLabel: 'Capping Tech',
    nodeClass: 'job_role',
    domain: 'filling_packaging',
    territory: 'shop_floor',
    parentId: 'M-CAP-01',
    provenance: 'configurable_reference',
    summary:
      'Sets magnetic clutch torque across capping heads, performs static opening-torque checks, inspects cap chute guides, and flags cap-lot dimensional variance.',
    meta: {
      code: 'ROLE-SF-CAP01',
      ownerDeptId: 'DEPT-FIL',
      shiftCoverage: '3 Rotating Shifts',
      responsibilities: [
        'Verify magnetic clutch calibration on CAPH-01..16',
        'Inspect HDPE cap chute photo-eye & orientation wheel',
        'Quarantine suspect cap lots with QA upon leak spikes',
      ],
    },
  });

  push({
    id: 'VAR-CAP-TORQUE',
    label: 'Cap Application Torque (Nm)',
    shortLabel: 'Cap Torque (Nm)',
    nodeClass: 'variable',
    domain: 'filling_packaging',
    territory: 'shop_floor',
    parentId: 'JOB-CAP-TECH',
    provenance: 'simulated',
    unit: 'Nm',
    highlight: 'warning',
    variableSeriesKey: 'fil_torque_nm',
    variableTimeScope: 'cycle_sample',
    summary:
      'Measured torque at capping turret heads. Low readings (<1.35 Nm) correlate sharply with leak hits on HDPE lot LOT-CAP-2611B and clutch slip on CAPH-07.',
    meta: {
      code: 'VAR-CAP-TRQ',
      unit: 'Nm',
      sourceSystem: 'TQ-07 / LIMS Torque Tester',
      details: {
        'Canonical Field': 'cap_torque_nm',
        'Target Window': '1.35 – 1.85 Nm',
        'Critical Risk': 'Leakage in pallet transport & retail shelf',
      },
      sovereignty: sov('Filling Operations', 'Quality Control', 'Internal Operational', 'LIMS + OT Historian'),
    },
  });

  // 3) Blow Molding Variables for Chart Studio
  push({
    id: 'JOB-SBM-OP',
    label: 'Blow Molding Operator',
    shortLabel: 'Blow Operator',
    nodeClass: 'job_role',
    domain: 'pet_blow_molding',
    territory: 'shop_floor',
    parentId: 'M-BLW-01',
    provenance: 'configurable_reference',
    summary:
      'Monitors IR oven zones, stretch rod timing, 38-bar high-pressure blow manifold, preform lot feeding, and wall-thickness cut-weight checks.',
    meta: {
      code: 'ROLE-SF-SBM01',
      ownerDeptId: 'DEPT-BLW',
      shiftCoverage: '3 Rotating Shifts',
    },
  });

  push({
    id: 'VAR-SBM-WALL',
    label: 'Bottle Wall Thickness (mm)',
    shortLabel: 'Wall Thick (mm)',
    nodeClass: 'variable',
    domain: 'pet_blow_molding',
    territory: 'shop_floor',
    parentId: 'JOB-SBM-OP',
    provenance: 'simulated',
    unit: 'mm',
    highlight: 'warning',
    variableSeriesKey: 'sbm_wall_mm',
    variableTimeScope: 'cycle_sample',
    summary:
      'Sidewall thickness measured on cut-section 600 mL PET bottles. Drops below 0.24 mm weaken pallet crush (top-load) performance.',
    meta: { code: 'VAR-SBM-WALL', unit: 'mm', sourceSystem: 'Physical Testing Lab / MES' },
  });

  push({
    id: 'VAR-SBM-TOPLOAD',
    label: 'Top-Load Crush Force (N)',
    shortLabel: 'Top-Load (N)',
    nodeClass: 'variable',
    domain: 'pet_blow_molding',
    territory: 'shop_floor',
    parentId: 'M-BLW-01',
    provenance: 'simulated',
    unit: 'N',
    variableSeriesKey: 'sbm_topload_n',
    variableTimeScope: 'cycle_sample',
    summary:
      'Vertical compression force before bottle buckle. Directly correlates with sidewall thickness and preform intrinsic viscosity (IV).',
    meta: { code: 'VAR-SBM-TL', unit: 'N', sourceSystem: 'Physical Testing Lab' },
  });

  push({
    id: 'VAR-SBM-IR4',
    label: 'IR Oven Zone 4 Temp (°C)',
    shortLabel: 'IR Zone 4 (°C)',
    nodeClass: 'variable',
    domain: 'pet_blow_molding',
    territory: 'shop_floor',
    parentId: 'M-BLW-01',
    provenance: 'simulated',
    unit: '°C',
    variableSeriesKey: 'sbm_ir_z4_c',
    variableTimeScope: 'cycle_sample',
    summary: 'Pyrometer temperature reading inside infrared preform reheat oven zone 4.',
    meta: { code: 'VAR-SBM-IR4', unit: '°C', sourceSystem: 'PLC-FIL-01 / HIST-OT' },
  });

  // 4) Water Treatment -> RO Operator -> Tools -> Raw/Canonical + Variables
  push({
    id: 'JOB-WT-OP',
    label: 'Water Treatment Operator',
    shortLabel: 'WT Operator',
    nodeClass: 'job_role',
    domain: 'water_treatment',
    territory: 'shop_floor',
    parentId: 'M-RO-02',
    provenance: 'configurable_reference',
    summary:
      'Operates intake wells, sand/carbon filters, dual RO skids, UV reactors, and ozone injection loops. Monitors ΔP rise and executes CIP backwash handovers.',
    meta: {
      code: 'ROLE-SF-WT01',
      ownerDeptId: 'DEPT-WT',
      shiftCoverage: '3 Rotating Shifts (24/7)',
      approvalAuthority: 'Initiates filter backwash; RO chemical CIP requires Supervisor + QA sign-off.',
    },
  });

  push({
    id: 'TOOL-SCADA-WT',
    label: 'SCADA Water HMI Screen',
    shortLabel: 'SCADA WT HMI',
    nodeClass: 'tool_software',
    domain: 'water_treatment',
    territory: 'shop_floor',
    parentId: 'JOB-WT-OP',
    provenance: 'configurable_reference',
    summary:
      'Operator graphical HMI visualizing live RO-01 / RO-02 pressure profiles, ozone residual alarms, tank levels, and interlock status across IEC 62443 Zone 2.',
    meta: {
      code: 'SW-SCADA-WT',
      details: {
        'Network Zone': 'OT Level 2 Supervisory',
        'Polling Interval': '1 – 10 s via OPC UA / PROFINET',
        'Alarm Priority': 'High-High ΔP > 2.2 bar · Low Ozone < 0.22 mg/L',
      },
    },
  });

  push({
    id: 'RAW-RO-KPA',
    label: 'Raw RO ΔP Telemetry (kPa vs bar)',
    shortLabel: 'Raw RO ΔP',
    nodeClass: 'raw_record',
    domain: 'water_treatment',
    territory: 'shop_floor',
    parentId: 'TAG-RO02-DP',
    provenance: 'simulated',
    highlight: 'warning',
    messyProfile: {
      issueType: 'Unit Mismatch',
      originalFieldName: 'WT_RO2_DPT_VAL',
      canonicalFieldName: 'ro_membrane_differential_pressure_bar',
      exampleRawValue: '245.0 (legacy kPa on old historian export)',
      normalizedValue: '2.45 bar (× 0.01)',
      resolutionRule: 'Enforce SI unit metadata check during OPC UA → Silver ETL ingestion',
      status: 'Reconciled with Audit',
    },
    summary:
      'Legacy CSV export from backup logger stores RO-02 ΔP in kPa without unit headers, creating a 100× scaling error when naively joined with bar-based SCADA tags.',
    meta: { code: 'RAW-RO2-DP-KPA', sourceSystem: 'Legacy Backup Historian CSV' },
  });

  push({
    id: 'VAR-RO2-DP',
    label: 'RO-02 Differential Pressure (bar)',
    shortLabel: 'RO-02 ΔP (bar)',
    nodeClass: 'variable',
    domain: 'water_treatment',
    territory: 'shop_floor',
    parentId: 'TAG-RO02-DP',
    provenance: 'simulated',
    unit: 'bar',
    highlight: 'critical',
    variableSeriesKey: 'ro2_dp_bar',
    variableTimeScope: 'daily_30d',
    summary:
      '30-day daily average RO-02 membrane ΔP trending from 1.55 to 3.5+ bar (action limit 2.2 bar). Primary fouling indicator across the plant.',
    meta: { code: 'VAR-RO2-DP', unit: 'bar', sourceSystem: 'HIST-OT (Normalized)' },
  });

  push({
    id: 'VAR-RO2-REC',
    label: 'RO-02 Recovery Ratio (%)',
    shortLabel: 'RO-02 Rec (%)',
    nodeClass: 'variable',
    domain: 'water_treatment',
    territory: 'shop_floor',
    parentId: 'TAG-RO02-REC',
    provenance: 'simulated',
    unit: '%',
    highlight: 'warning',
    variableSeriesKey: 'ro2_recovery_pct',
    variableTimeScope: 'daily_30d',
    summary:
      'Percentage of RO-02 feed water converted to permeate. Falls inversely with rising ΔP, directly inflating plant water ratio (L/L).',
    meta: { code: 'VAR-RO2-REC', unit: '%', sourceSystem: 'HIST-OT (Normalized)' },
  });

  push({
    id: 'VAR-RO1-DP',
    label: 'RO-01 ΔP Control Train (bar)',
    shortLabel: 'RO-01 ΔP (bar)',
    nodeClass: 'variable',
    domain: 'water_treatment',
    territory: 'shop_floor',
    parentId: 'M-RO-01',
    provenance: 'simulated',
    unit: 'bar',
    variableSeriesKey: 'ro1_dp_bar',
    variableTimeScope: 'daily_30d',
    summary: 'Healthy parallel reference train RO-01 ΔP holding steady near 1.45–1.55 bar for controlled comparison.',
    meta: { code: 'VAR-RO1-DP', unit: 'bar', sourceSystem: 'HIST-OT' },
  });

  push({
    id: 'VAR-RO2-KW',
    label: 'RO-02 High-Pressure Pump (kW)',
    shortLabel: 'RO-02 Pump kW',
    nodeClass: 'variable',
    domain: 'water_treatment',
    territory: 'shop_floor',
    parentId: 'M-RO-02',
    provenance: 'simulated',
    unit: 'kW',
    variableSeriesKey: 'ro2_pump_kw',
    variableTimeScope: 'daily_30d',
    summary: 'Electrical power draw of the RO-02 high-pressure feed pump climbing as membrane fouling increases head loss.',
    meta: { code: 'VAR-RO2-KW', unit: 'kW', sourceSystem: 'Power Meter / HIST-OT' },
  });

  push({
    id: 'VAR-WB-LOSS',
    label: 'Unaccounted Water Loss (m³/d)',
    shortLabel: 'Water Loss (m³)',
    nodeClass: 'variable',
    domain: 'water_treatment',
    territory: 'shop_floor',
    parentId: 'PROC-WT-INT',
    provenance: 'simulated',
    unit: 'm³',
    highlight: 'warning',
    variableSeriesKey: 'wb_loss_m3',
    variableTimeScope: 'daily_30d',
    summary: 'Daily mass-balance discrepancy between intake flowmeter and accounted output + backwash + cooling makeup.',
    meta: { code: 'VAR-WB-LOSS', unit: 'm³', sourceSystem: 'DS-WATER-BAL' },
  });

  push({
    id: 'VAR-WB-RATIO',
    label: 'Plant Water Ratio (L/L)',
    shortLabel: 'Water Ratio (L/L)',
    nodeClass: 'variable',
    domain: 'water_treatment',
    territory: 'shop_floor',
    parentId: 'KPI-WATER-RATIO',
    provenance: 'calculated',
    unit: 'L/L',
    variableSeriesKey: 'wb_ratio_l_l',
    variableTimeScope: 'daily_30d',
    summary: 'Total raw water intake divided by total bottled water produced. Core sustainability and cost KPI.',
    meta: { code: 'VAR-WB-RATIO', unit: 'L/L', sourceSystem: 'Derived from DS-WATER-BAL' },
  });

  // 5) Utilities Variables (Compressed Air Leak Spike D15-D23)
  push({
    id: 'VAR-UTL-AIR',
    label: 'Specific Compressed Air (Nm³/1k)',
    shortLabel: 'Air Intensity',
    nodeClass: 'variable',
    domain: 'utilities_energy',
    territory: 'shop_floor',
    parentId: 'M-CMP-HP1',
    provenance: 'simulated',
    unit: 'Nm³/1k',
    highlight: 'warning',
    variableSeriesKey: 'utl_air_nm3_1k',
    variableTimeScope: 'daily_30d',
    summary: 'Normal cubic meters of compressed air consumed per 1,000 bottles produced. Shows leak spike during simulated Days 15–23.',
    meta: { code: 'VAR-UTL-AIR', unit: 'Nm³/1k', sourceSystem: 'Utility Flowmeter / HIST-OT' },
  });

  push({
    id: 'VAR-UTL-KWH',
    label: 'Specific Energy (kWh/1k btl)',
    shortLabel: 'Energy (kWh/1k)',
    nodeClass: 'variable',
    domain: 'utilities_energy',
    territory: 'shop_floor',
    parentId: 'MTR-EL-01',
    provenance: 'simulated',
    unit: 'kWh/1k',
    variableSeriesKey: 'utl_energy_kwh_1k',
    variableTimeScope: 'daily_30d',
    summary: 'Total plant electrical energy divided by thousand bottles output. Strongly tracks compressor leaks and RO pump power.',
    meta: { code: 'VAR-UTL-KWH', unit: 'kWh/1k', sourceSystem: 'PLN Sub-meter / HIST-OT' },
  });

  push({
    id: 'VAR-UTL-LEAKS',
    label: 'Air Leak Events (tags/d)',
    shortLabel: 'Leak Events',
    nodeClass: 'variable',
    domain: 'utilities_energy',
    territory: 'shop_floor',
    parentId: 'M-CMP-HP1',
    provenance: 'simulated',
    unit: 'tags',
    variableSeriesKey: 'utl_air_leak_cnt',
    variableTimeScope: 'daily_30d',
    summary: 'Ultrasonic air-leak tags logged per day around SBM blow valves and pneumatic manifolds.',
    meta: { code: 'VAR-UTL-LEAK', unit: 'tags', sourceSystem: 'PdM Ultrasonic Survey' },
  });

  // 6) QA Lab -> Analyst -> Tools -> Raw Ozone Conflict
  push({
    id: 'JOB-LAB-CHEM',
    label: 'Chemistry Lab Analyst',
    shortLabel: 'Lab Analyst',
    nodeClass: 'job_role',
    domain: 'quality_lab',
    territory: 'shop_floor',
    parentId: 'PROC-LAB',
    provenance: 'configurable_reference',
    summary: 'Executes DPD ozone titration, conductivity, turbidity, pH, and TDS testing per voluntary SNI 3554 methodology reference.',
    meta: { code: 'ROLE-SF-LAB01', ownerDeptId: 'DEPT-QA', shiftCoverage: '3 Shifts + Day QC' },
  });

  push({
    id: 'TOOL-LIMS',
    label: 'LIMS Lab Platform',
    shortLabel: 'LIMS',
    nodeClass: 'tool_software',
    domain: 'quality_lab',
    territory: 'shop_floor',
    parentId: 'JOB-LAB-CHEM',
    provenance: 'configurable_reference',
    summary: 'Laboratory Information Management System governing sample chain-of-custody, calibration flags, CoA generation, and batch release holds.',
    meta: {
      code: 'SW-LIMS-01',
      details: {
        'Key Outputs': 'CoA PDF, Release/Hold status to WMS/MES',
        'Audit Trail': 'Electronic signature & edit history',
      },
      sovereignty: sov('Quality Assurance', 'Data Governance', 'Restricted OT / Critical', 'LIMS DB (Indonesia)'),
    },
  });

  push({
    id: 'CONF-LAB-OZONE',
    label: 'Conflict: Lab vs Online Ozone',
    shortLabel: 'Ozone Probe Drift',
    nodeClass: 'data_conflict',
    domain: 'quality_lab',
    territory: 'shop_floor',
    parentId: 'TOOL-LIMS',
    provenance: 'simulated',
    highlight: 'critical',
    messyProfile: {
      issueType: 'Conflicting Record',
      originalFieldName: 'online_ozone_mg_l vs lab_dpd_ozone_mg_l',
      canonicalFieldName: 'verified_ozone_residual_mg_l',
      exampleRawValue: 'Online 0.31 mg/L vs Lab DPD 0.17 mg/L',
      normalizedValue: 'Hold batch — use Lab DPD 0.17 mg/L until probe recalibrated',
      resolutionRule: 'Reject online analyzer readings during Overdue calibration; hold affected batch',
      status: 'Unresolved Conflict',
    },
    summary: 'Online ozone probe drifted +0.14 mg/L high during overdue calibration days, masking genuinely low disinfection residuals in lab tests.',
    meta: { code: 'CNF-OZ-002' },
  });

  push({
    id: 'VAR-LAB-OZONE',
    label: 'Lab DPD Ozone Residual (mg/L)',
    shortLabel: 'Lab Ozone (mg/L)',
    nodeClass: 'variable',
    domain: 'quality_lab',
    territory: 'shop_floor',
    parentId: 'JOB-LAB-CHEM',
    provenance: 'simulated',
    unit: 'mg/L',
    variableSeriesKey: 'lab_ozone_mg_l',
    variableTimeScope: 'daily_30d',
    summary: 'Reference wet-chemistry ozone concentration measured by DPD photometer.',
    meta: { code: 'VAR-LAB-O3', unit: 'mg/L', sourceSystem: 'LIMS' },
  });

  push({
    id: 'VAR-ONL-OZONE',
    label: 'Online Ozone Probe (mg/L)',
    shortLabel: 'Online Ozone',
    nodeClass: 'variable',
    domain: 'quality_lab',
    territory: 'shop_floor',
    parentId: 'TAG-OZ-RES',
    provenance: 'simulated',
    unit: 'mg/L',
    variableSeriesKey: 'lab_online_ozone_mg_l',
    variableTimeScope: 'daily_30d',
    summary: 'Continuous inline ozone sensor signal feeding SCADA disinfection alarm loops.',
    meta: { code: 'VAR-ONL-O3', unit: 'mg/L', sourceSystem: 'HIST-OT' },
  });

  // 7) Maintenance Technician & CMMS
  push({
    id: 'JOB-MNT-REL',
    label: 'Reliability / PdM Engineer',
    shortLabel: 'Reliability Eng',
    nodeClass: 'job_role',
    domain: 'maintenance_reliability',
    territory: 'shop_floor',
    parentId: 'DEPT-MAINT',
    provenance: 'configurable_reference',
    summary: 'Monitors RMS vibration, motor temperature, FFT bearing spectra, MTBF, and coordinates preventive work orders with Production Planning.',
    meta: { code: 'ROLE-SF-REL01', ownerDeptId: 'DEPT-MAINT' },
  });

  push({
    id: 'TOOL-CMMS',
    label: 'CMMS Maintenance System',
    shortLabel: 'CMMS Platform',
    nodeClass: 'tool_software',
    domain: 'maintenance_reliability',
    territory: 'shop_floor',
    parentId: 'JOB-MNT-REL',
    provenance: 'configurable_reference',
    summary: 'Computerized Maintenance Management System tracking work orders, failure codes, spare-part reservations, wrench time, and asset history.',
    meta: {
      code: 'SW-CMMS-01',
      sovereignty: sov('Maintenance Management', 'IT/OT Systems', 'Internal Operational', 'CMMS Cloud/On-Prem Ref'),
    },
  });

  push({
    id: 'VAR-MAINT-COST',
    label: 'Daily Maintenance Cost (IDR)',
    shortLabel: 'Maint Spend (IDR)',
    nodeClass: 'variable',
    domain: 'maintenance_reliability',
    territory: 'shop_floor',
    parentId: 'TOOL-CMMS',
    provenance: 'simulated',
    unit: 'IDR',
    variableSeriesKey: 'maint_cost_idr',
    variableTimeScope: 'daily_30d',
    summary: 'Allocated daily parts and labor expenditure linked to CMMS work orders and Finance cost centers.',
    meta: { code: 'VAR-MNT-COST', unit: 'IDR', sourceSystem: 'CMMS -> ERP FI/CO' },
  });

  // 8) Warehouse Messy Tally Sheet
  push({
    id: 'RAW-WMS-TALLY',
    label: 'Raw Forklift Tally (Duplicate ID)',
    shortLabel: 'Forklift Tally',
    nodeClass: 'raw_record',
    domain: 'supply_warehouse',
    territory: 'shop_floor',
    parentId: 'DEPT-WH',
    provenance: 'simulated',
    highlight: 'warning',
    messyProfile: {
      issueType: 'Duplicate Identifier',
      originalFieldName: 'No_Palet_Manual',
      canonicalFieldName: 'pallet_id',
      exampleRawValue: 'PLT-019 vs plt-19 (scanned twice at gate)',
      normalizedValue: 'PLT-00019 (deduplicated UUID key)',
      resolutionRule: 'Trim whitespace, uppercase prefix, enforce unique SSCC barcode key',
      status: 'Reconciled with Audit',
    },
    summary: 'Manual pallet scan sheet creates duplicate pallet IDs when forklifts pass through staging dock twice during shift change.',
    meta: { code: 'RAW-WMS-DUP' },
  });

  // ===========================================================================
  // TOP FLOOR — Executive, Finance, Cost Accounting, HR, IT/OT & Sovereignty
  // ===========================================================================

  push({
    id: 'TF-DIV-FIN',
    label: 'Finance, Accounting & Cost Control',
    shortLabel: 'Finance & Cost',
    nodeClass: 'department',
    domain: 'commercial_finance',
    territory: 'top_floor',
    parentId: 'ZONE-TOP-FLOOR',
    provenance: 'configurable_reference',
    summary:
      'Complete financial planning, cost accounting, production cost allocation, AP/AR, asset accounting, budgeting, tax (e-Faktur), and management reporting.',
    meta: {
      code: 'DEPT-FIN-01',
      responsibilities: [
        'Trace manufacturing cost per 1,000 bottles back to orders, energy, materials, and rejects',
        'Reconcile AP vendor invoices against PO & Goods Receipt',
        'Publish monthly gross margin bridge & budget variance',
      ],
    },
  });

  push({
    id: 'TF-SUB-COST',
    label: 'Production Cost Accounting',
    shortLabel: 'Cost Accounting',
    nodeClass: 'subdepartment',
    domain: 'commercial_finance',
    territory: 'top_floor',
    parentId: 'TF-DIV-FIN',
    provenance: 'configurable_reference',
    summary:
      'Decomposes conversion costs (material, packaging, compressed air, electricity, labor, maintenance, scrap) per line and SKU.',
    meta: { code: 'SUB-COST-01' },
  });

  push({
    id: 'JOB-COST-ACCT',
    label: 'Cost Accountant',
    shortLabel: 'Cost Accountant',
    nodeClass: 'job_role',
    domain: 'commercial_finance',
    territory: 'top_floor',
    parentId: 'TF-SUB-COST',
    provenance: 'configurable_reference',
    summary:
      'Executes month-end cost runs, investigates standard-vs-actual variance per 1,000 bottles, and allocates utility & maintenance overhead to lines.',
    meta: {
      code: 'ROLE-TF-COST',
      approvalAuthority: 'Prepares variance journal; CFO/Controller approves posting.',
    },
  });

  push({
    id: 'TOOL-ERP-FICO',
    label: 'ERP FI/CO Module',
    shortLabel: 'ERP FI/CO',
    nodeClass: 'tool_software',
    domain: 'commercial_finance',
    territory: 'top_floor',
    parentId: 'JOB-COST-ACCT',
    provenance: 'configurable_reference',
    summary:
      'Enterprise financial ledger handling cost centers, production order settlements, inventory valuation, AP/AR postings, and tax reporting.',
    meta: {
      code: 'SW-ERP-FICO',
      details: {
        Modules: 'GL, Cost Center Accounting, Product Costing, AP, AR, Asset Ledger',
        Integrations: 'MES Order Confirmation, WMS GR/GI, CMMS WO Spend',
      },
      sovereignty: sov('Finance & Accounting', 'IT Enterprise', 'Confidential Commercial', 'ERP Database (Indonesia)'),
    },
  });

  push({
    id: 'TOOL-XLS-COST',
    label: 'Excel Cost Allocation Sheet',
    shortLabel: 'Excel Cost Model',
    nodeClass: 'tool_document',
    domain: 'commercial_finance',
    territory: 'top_floor',
    parentId: 'JOB-COST-ACCT',
    provenance: 'simulated',
    highlight: 'warning',
    messyProfile: {
      issueType: 'Naming Inconsistency',
      originalFieldName: 'HPP_Botol_600_Final_v9.xlsx',
      canonicalFieldName: 'actual_cost_per_1k_idr',
      exampleRawValue: 'Manual PLN tariff Rp 1.100 vs updated Rp 1.150',
      normalizedValue: 'Pending — governed master table Rp 1.150/kWh',
      resolutionRule: 'Replace hardcoded Excel tariff with governed master table Tariff_ID',
      status: 'Pending Validation',
    },
    summary:
      'End-user spreadsheet overriding ERP utility allocation rates manually — prone to version drift ("Final_v9_REVISED") and outdated PLN electricity tariffs.',
    meta: { code: 'DOC-XLS-HPP-V9' },
  });

  push({
    id: 'VAR-COST-1K',
    label: 'Actual Cost / 1,000 Bottles (IDR)',
    shortLabel: 'Cost / 1k (IDR)',
    nodeClass: 'variable',
    domain: 'commercial_finance',
    territory: 'top_floor',
    parentId: 'TOOL-ERP-FICO',
    provenance: 'calculated',
    unit: 'IDR',
    variableSeriesKey: 'cost_per_1k_idr',
    variableTimeScope: 'daily_30d',
    summary:
      'Full manufacturing cost per 1,000 bottles produced. Directly traceable to material lots, reject losses, compressed air spikes, energy kWh, and CMMS spend.',
    meta: {
      code: 'VAR-FIN-COST1K',
      unit: 'IDR',
      formulaText: '(Material + Packaging + Energy + Maintenance + Conversion) / Output_1k',
      sovereignty: sov('Finance & Accounting', 'Data Governance', 'Confidential Commercial', 'Data Warehouse Gold'),
    },
  });

  push({
    id: 'TXN-GL-COST',
    label: 'GL Settlement Posting #GL-2611',
    shortLabel: 'GL #2611 Settlement',
    nodeClass: 'transaction',
    domain: 'commercial_finance',
    territory: 'top_floor',
    parentId: 'TOOL-ERP-FICO',
    provenance: 'simulated',
    summary: 'Monthly simulated general-ledger settlement moving shop-floor production variance into COGS for executive review.',
    meta: { code: 'TXN-GL-2611' },
  });

  push({
    id: 'DEC-EXEC-CAPEX',
    label: 'Decision: RO-02 CIP vs Replacement',
    shortLabel: 'RO-02 Capex Decision',
    nodeClass: 'decision',
    domain: 'executive',
    territory: 'top_floor',
    parentId: 'DOM-EXEC',
    provenance: 'inferred',
    highlight: 'warning',
    summary:
      'Executive decision weighing staged chemical CIP vs full RO-02 membrane module replacement based on rising pump kWh, recovery loss, and downtime risk.',
    meta: {
      code: 'DEC-EX-001',
      details: {
        'Decision Authority': 'Plant Director + CFO + Operations Director',
        'Required Evidence': 'RO-02 ΔP Trend, Recovery Ratio, Pump kWh, Water Ratio KPI',
      },
    },
  });

  push({
    id: 'TF-DIV-HR',
    label: 'Human Resources & Organization',
    shortLabel: 'HR & Competency',
    nodeClass: 'department',
    domain: 'hr_ehs',
    territory: 'top_floor',
    parentId: 'ZONE-TOP-FLOOR',
    provenance: 'configurable_reference',
    summary: 'Talent management, shift workforce rosters, training & operator certification matrix, payroll, and privacy-governed employee records.',
    meta: { code: 'DEPT-HR-01' },
  });

  push({
    id: 'JOB-HR-TRN',
    label: 'Training & Competency Lead',
    shortLabel: 'Training Lead',
    nodeClass: 'job_role',
    domain: 'hr_ehs',
    territory: 'top_floor',
    parentId: 'TF-DIV-HR',
    provenance: 'configurable_reference',
    summary: 'Tracks cleanroom GMP certifications, LOTO authorizations, forklift licenses, and maps training validity to equipment access control.',
    meta: {
      code: 'ROLE-TF-TRN',
      sovereignty: sov('HR Department', 'IT Security', 'Personal Data (PDP)', 'HRIS (Indonesia — Encrypted)'),
    },
  });

  push({
    id: 'VAR-OEE-MAIN',
    label: 'Composite OEE (%)',
    shortLabel: 'OEE (%)',
    nodeClass: 'variable',
    domain: 'executive',
    territory: 'top_floor',
    parentId: 'KPI-OEE',
    provenance: 'calculated',
    unit: '%',
    variableSeriesKey: 'oee_pct',
    variableTimeScope: 'order_run',
    summary: 'Overall Equipment Effectiveness (Availability × Performance × Quality) bridging Shop Floor line execution to Top Floor board KPIs.',
    meta: { code: 'VAR-KPI-OEE', unit: '%', sourceSystem: 'MES -> Gold Analytics' },
  });

  push({
    id: 'VAR-OEE-AVAIL',
    label: 'Line Availability (%)',
    shortLabel: 'Availability (%)',
    nodeClass: 'variable',
    domain: 'executive',
    territory: 'top_floor',
    parentId: 'KPI-OEE',
    provenance: 'calculated',
    unit: '%',
    variableSeriesKey: 'oee_avail_pct',
    variableTimeScope: 'order_run',
    summary: 'Share of planned run time not lost to breakdowns, changeovers, micro-stops, or material shortages.',
    meta: { code: 'VAR-KPI-AVAIL', unit: '%', sourceSystem: 'MES -> Gold Analytics' },
  });

  push({
    id: 'TF-DIV-SUST',
    label: 'Risk, Legal & Sustainability',
    shortLabel: 'Risk, Legal & ESG',
    nodeClass: 'department',
    domain: 'data_sovereignty',
    territory: 'top_floor',
    parentId: 'ZONE-TOP-FLOOR',
    provenance: 'configurable_reference',
    summary: 'Enterprise risk register, legal contracts, BPOM/KLHK compliance oversight, water stewardship targets, and UU PDP personal data protection.',
    meta: { code: 'DEPT-ESG-01' },
  });

  // ===========================================================================
  // BUSINESS — Suppliers, OEMs, Logistics, Customers, Regulators, Product Risks
  // ===========================================================================

  push({
    id: 'BUS-CAT-SUP',
    label: 'Suppliers & Material Providers',
    shortLabel: 'Suppliers & Lots',
    nodeClass: 'business_entity',
    domain: 'supply_warehouse',
    territory: 'business',
    parentId: 'ZONE-BUSINESS',
    provenance: 'configurable_reference',
    summary: 'Upstream packaging, resin, cap, chemical, and spare-part suppliers connected to material lots, POs, incoming AQL quality, and AP invoices.',
    meta: { code: 'BUS-SUP-GRP' },
  });

  push({
    id: 'CTR-SUP-CAP02',
    label: 'Contract: HDPE Cap Supply 2026',
    shortLabel: 'Cap Contract 2026',
    nodeClass: 'contract',
    domain: 'supply_warehouse',
    territory: 'business',
    parentId: 'SUP-CAP-02',
    provenance: 'simulated',
    summary: 'Annual supply agreement specifying cap torque tolerance, max 1,500 PPM AQL defect ceiling, and SCAR penalty clauses.',
    meta: {
      code: 'CTR-CAP-2026-02',
      details: {
        'Defect Ceiling': '1,500 PPM (Lot LOT-CAP-2611B hit 9,800 PPM!)',
        'Remedy Clause': 'SCAR + credit note chargeback on verified defects',
      },
      sovereignty: sov('Procurement', 'Legal', 'Confidential Commercial', 'CLM Contract Repository'),
    },
  });

  push({
    id: 'RAW-SUP-INV',
    label: 'Raw Vendor Invoice PDF (OCR Messy)',
    shortLabel: 'Vendor PDF Invoice',
    nodeClass: 'raw_record',
    domain: 'supply_warehouse',
    territory: 'business',
    parentId: 'CTR-SUP-CAP02',
    provenance: 'simulated',
    highlight: 'warning',
    messyProfile: {
      issueType: 'OCR / Scan Ambiguity',
      originalFieldName: 'Vendor_Name_FreeText / LotRef',
      canonicalFieldName: 'supplier_id / material_lot_id',
      exampleRawValue: '"PT. Capindo Jaya" (typo) · Lot "2611-B"',
      normalizedValue: 'SUP-CAP-02 · LOT-CAP-2611B',
      resolutionRule: 'Fuzzy vendor master resolution + PO three-way match check',
      status: 'Reconciled with Audit',
    },
    summary: 'Scanned PDF invoice contains ambiguous free-text lot reference and slightly misspelled vendor name requiring entity resolution to link with AP and QA claims.',
    meta: { code: 'RAW-INV-CAP02' },
  });

  push({
    id: 'BUS-CAT-LOG',
    label: '3PL Logistics & Distributors',
    shortLabel: 'Logistics & 3PL',
    nodeClass: 'business_entity',
    domain: 'supply_warehouse',
    territory: 'business',
    parentId: 'ZONE-BUSINESS',
    provenance: 'configurable_reference',
    summary: 'Contracted trucking fleets, regional distribution centers, delivery SLAs, and reverse 19L gallon return logistics.',
    meta: { code: 'BUS-LOG-GRP' },
  });

  push({
    id: 'TXN-POD-SCAN',
    label: 'Delivery POD Scan (Missing Time)',
    shortLabel: 'POD Delivery Scan',
    nodeClass: 'raw_record',
    domain: 'supply_warehouse',
    territory: 'business',
    parentId: 'BUS-CAT-LOG',
    provenance: 'simulated',
    messyProfile: {
      issueType: 'Missing Value',
      originalFieldName: 'Actual_Unload_Time',
      canonicalFieldName: 'delivery_delay_min',
      exampleRawValue: 'NULL (unsigned rubber-stamp scan)',
      normalizedValue: 'Estimated via GPS geofence exit (+22 min flagged)',
      resolutionRule: 'Fallback to telematics timestamp; mark data quality = Estimated',
      status: 'Pending Validation',
    },
    summary: 'Proof-of-delivery photo uploaded by 3PL driver omits unload timestamp; requires fallback reconciliation against truck GPS geofence.',
    meta: { code: 'RAW-POD-001' },
  });

  push({
    id: 'BUS-CAT-CUST',
    label: 'Customers & Channels',
    shortLabel: 'Customers & Sales',
    nodeClass: 'business_entity',
    domain: 'commercial_finance',
    territory: 'business',
    parentId: 'ZONE-BUSINESS',
    provenance: 'configurable_reference',
    summary: 'Modern Trade hypermarkets, General Trade depots, HORECA accounts, direct 19L gallon delivery, and complaint ticket workflows.',
    meta: { code: 'BUS-CUST-GRP' },
  });

  push({
    id: 'BUS-CAT-REG',
    label: 'Regulatory & Standards Bodies',
    shortLabel: 'Regulators & SNI',
    nodeClass: 'business_entity',
    domain: 'quality_lab',
    territory: 'business',
    parentId: 'ZONE-BUSINESS',
    provenance: 'verified_reference',
    summary: 'Distinguishes mandatory Indonesian regulations (BPOM, Kemenperin, UU PDP) from voluntary SNI (3553/3554) and international engineering references (ISA-95, IEC 62443, OPC UA).',
    meta: { code: 'BUS-REG-GRP' },
  });

  push({
    id: 'BUS-CAT-SKU',
    label: 'Product Portfolio & Risks',
    shortLabel: 'Products & Risks',
    nodeClass: 'business_entity',
    domain: 'commercial_finance',
    territory: 'business',
    parentId: 'ZONE-BUSINESS',
    provenance: 'configurable_reference',
    summary: 'Complete AMDK SKU portfolio (330/600/1500 mL PET & 19L returnable gallon), margin targets, demand elasticity, and quality recall risk.',
    meta: { code: 'BUS-SKU-GRP' },
  });

  push({
    id: 'RISK-RECALL',
    label: 'Risk: Cap Leakage Recall Exposure',
    shortLabel: 'Recall Risk',
    nodeClass: 'risk',
    domain: 'commercial_finance',
    territory: 'business',
    parentId: 'BUS-CAT-SKU',
    provenance: 'inferred',
    highlight: 'critical',
    summary: 'Multi-domain risk where HDPE cap lot variance (LOT-CAP-2611B) meets capping clutch slip (CAPH-07), generating customer complaints and chargeback exposure.',
    meta: { code: 'RSK-QUAL-01' },
  });

  return nodes;
}

/** Explicit rich cross-domain semantic edges connecting Shop Floor <-> Top Floor <-> Business */
export const DEEP_CROSS_DOMAIN_EDGES: {
  source: string;
  target: string;
  relation: EdgeRelation;
  detail: string;
  rationale: string;
  evidence: string;
  temporalValidity: string;
}[] = [
  {
    source: 'RAW-FIL-PAPERLOG',
    target: 'CAN-FIL-VOL',
    relation: 'reconciles_to',
    detail: 'Density-adjusted manual gram log reconciled to canonical mL',
    rationale: 'Preserves original paper record while normalizing units for SPC',
    evidence: 'Seeded SOP-FIL-014 density table @ 21 °C',
    temporalValidity: 'Simulated D1–D30',
  },
  {
    source: 'RAW-FIL-PAPERLOG',
    target: 'CONF-FIL-CLOCK',
    relation: 'conflicts_with',
    detail: '18-minute timestamp skew vs PLC NTP clock',
    rationale: 'Flags unreliable join timing before causal claim',
    evidence: 'MES entry log vs HIST-OT NTP timestamp',
    temporalValidity: 'Active — Open',
  },
  {
    source: 'RAW-RO-KPA',
    target: 'VAR-RO2-DP',
    relation: 'reconciles_to',
    detail: 'kPa × 0.01 converted to canonical bar',
    rationale: 'Prevents 100× scaling error during ETL joins',
    evidence: 'Legacy CSV export unit header audit',
    temporalValidity: 'Active rule',
  },
  {
    source: 'VAR-RO2-DP',
    target: 'VAR-RO2-REC',
    relation: 'correlates_with',
    detail: 'Membrane ΔP rise correlates inversely with recovery %',
    rationale: 'Fouling increases resistance across membrane elements',
    evidence: 'DS-RO-TEL paired 30-day RO-02 rows',
    temporalValidity: 'Simulated D1–D30',
  },
  {
    source: 'VAR-RO2-REC',
    target: 'VAR-WB-RATIO',
    relation: 'contributes_to',
    detail: 'Lower RO recovery sends more water to reject/drain',
    rationale: 'Directly drives plant intake-to-bottled ratio',
    evidence: 'Mass balance equation',
    temporalValidity: 'Simulated D1–D30',
  },
  {
    source: 'VAR-RO2-KW',
    target: 'VAR-UTL-KWH',
    relation: 'contributes_to',
    detail: 'Higher feed pump head raises plant kWh/1k',
    rationale: 'Physical hydraulic power P = Q·ΔP/η',
    evidence: 'Power meter + RO flowmeter',
    temporalValidity: 'Simulated D1–D30',
  },
  {
    source: 'VAR-UTL-AIR',
    target: 'VAR-COST-1K',
    relation: 'allocates_cost_to',
    detail: 'Compressed air leaks flow into electricity cost per 1k bottles',
    rationale: 'Crosses Shop Floor -> Top Floor Finance ledger',
    evidence: 'Tariff × 0.14 kWh/Nm³ reference conversion',
    temporalValidity: 'Simulated D1–D30',
  },
  {
    source: 'VAR-UTL-KWH',
    target: 'VAR-COST-1K',
    relation: 'allocates_cost_to',
    detail: 'Specific energy billed into conversion cost',
    rationale: 'Cross-domain cost traceability',
    evidence: 'DS-UTL-ENG ⋈ DS-FIN-COST',
    temporalValidity: 'Simulated D1–D30',
  },
  {
    source: 'VAR-MAINT-COST',
    target: 'VAR-COST-1K',
    relation: 'allocates_cost_to',
    detail: 'CMMS parts & labor settled into Cost Center FI/CO',
    rationale: 'Links machine failures to unit margin',
    evidence: 'CMMS WO ledger -> GL #2611',
    temporalValidity: 'Simulated D1–D30',
  },
  {
    source: 'VAR-FIL-SPEED',
    target: 'VAR-OEE-MAIN',
    relation: 'contributes_to',
    detail: 'Actual BPM vs rated 600 BPM sets Performance component',
    rationale: 'OEE = A × P × Q',
    evidence: 'DS-MES-ORD',
    temporalValidity: 'Simulated D1–D30',
  },
  {
    source: 'VAR-CAP-TORQUE',
    target: 'RISK-RECALL',
    relation: 'triggers',
    detail: 'Torque < 1.35 Nm elevates leak probability on retail pallets',
    rationale: 'Connects Shop Floor turret -> Business risk',
    evidence: 'DS-FIL-CAP ⋈ DS-CUST-CMP',
    temporalValidity: 'Simulated D1–D30',
  },
  {
    source: 'LOT-CAP-2611B',
    target: 'RAW-SUP-INV',
    relation: 'evidences',
    detail: 'Invoice PDF free-text lot resolved to LOT-CAP-2611B',
    rationale: 'Enables AP chargeback & supplier quality trace',
    evidence: 'Three-way PO/GR/Invoice match',
    temporalValidity: 'Simulated D1–D30',
  },
  {
    source: 'LOT-CAP-2611B',
    target: 'VAR-CAP-TORQUE',
    relation: 'affects',
    detail: 'Dimensional lot variance interacts with CAPH-07 magnetic clutch',
    rationale: 'Joint supplier + equipment investigation required',
    evidence: 'LOT-CAP-2611B vs control lots',
    temporalValidity: 'Simulated D1–D30',
  },
  {
    source: 'VAR-RO2-DP',
    target: 'DEC-EXEC-CAPEX',
    relation: 'supports_decision',
    detail: 'Sustained ΔP > 2.2 bar informs CIP vs membrane Capex',
    rationale: 'Connects sensor tag directly to executive decision',
    evidence: 'SC-001 calculation trail',
    temporalValidity: 'Simulated D1–D30',
  },
  {
    source: 'VAR-COST-1K',
    target: 'DEC-EXEC-CAPEX',
    relation: 'supports_decision',
    detail: 'Escalating unit cost reinforces ROI of preventive CIP',
    rationale: 'Financial justification for plant engineering action',
    evidence: 'DS-FIN-COST',
    temporalValidity: 'Simulated D1–D30',
  },
  {
    source: 'VAR-LAB-OZONE',
    target: 'CONF-LAB-OZONE',
    relation: 'conflicts_with',
    detail: 'DPD lab reading diverges from overdue inline probe',
    rationale: 'Prevents trusting drifted sensor during release',
    evidence: 'LIMS calibration status = Overdue',
    temporalValidity: 'Simulated D1–D30',
  },
  {
    source: 'VAR-ONL-OZONE',
    target: 'CONF-LAB-OZONE',
    relation: 'conflicts_with',
    detail: 'Online analyzer reads +0.14 mg/L above wet-chem DPD',
    rationale: 'Calibration bias detection',
    evidence: 'DS-LAB-SMP',
    temporalValidity: 'Simulated D1–D30',
  },
  {
    source: 'TOOL-ERP-FICO',
    target: 'TXN-GL-COST',
    relation: 'produces',
    detail: 'Generates monthly COGS settlement entry',
    rationale: 'Audit-traceable financial close',
    evidence: 'Conceptual ERP ledger',
    temporalValidity: 'Monthly close',
  },
  {
    source: 'TOOL-XLS-COST',
    target: 'VAR-COST-1K',
    relation: 'conflicts_with',
    detail: 'Manual tariff override diverges from governed ERP rate',
    rationale: 'Exposes spreadsheet shadow-IT risk in Finance',
    evidence: 'Tariff Rp 1.100 vs Rp 1.150',
    temporalValidity: 'Open review',
  },
  {
    source: 'JOB-HR-TRN',
    target: 'JOB-FIL-OP',
    relation: 'validates',
    detail: 'Verifies cleanroom GMP & LOTO certifications prior to shift access',
    rationale: 'Crosses Top Floor HR -> Shop Floor execution',
    evidence: 'Training Matrix (conceptual)',
    temporalValidity: 'Continuous',
  },
  {
    source: 'CUST-MT-01',
    target: 'RISK-RECALL',
    relation: 'evidences',
    detail: 'Modern Trade complaint claims anchor financial exposure',
    rationale: 'Closes Business -> Shop Floor feedback loop',
    evidence: 'DS-CUST-CMP',
    temporalValidity: 'Simulated D1–D30',
  },
];

/** Map legacy DomainClusterId to the 3 persistent spatial territories */
export function resolveTerritoryForDomain(domain: string, nodeId?: string): TerritoryId {
  if (nodeId === 'ROOT-FACTORY') return 'root';
  if (nodeId === 'ZONE-SHOP-FLOOR') return 'shop_floor';
  if (nodeId === 'ZONE-TOP-FLOOR') return 'top_floor';
  if (nodeId === 'ZONE-BUSINESS') return 'business';

  switch (domain) {
    case 'root':
      return 'root';
    case 'water_treatment':
    case 'pet_blow_molding':
    case 'filling_packaging':
    case 'gallon_19l':
    case 'quality_lab':
    case 'maintenance_reliability':
    case 'utilities_energy':
    case 'supply_warehouse':
    case 'it_ot_automation':
      return 'shop_floor';
    case 'executive':
    case 'hr_ehs':
    case 'data_sovereignty':
    case 'scenarios_intel':
    case 'commercial_finance':
      return 'top_floor';
    case 'oem_registry':
      return 'business';
    default:
      return 'shop_floor';
  }
}
