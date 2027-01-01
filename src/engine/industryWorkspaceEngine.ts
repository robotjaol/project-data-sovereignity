import type {
  DomainClusterId,
  EdgeRelation,
  GraphEdge,
  GraphNode,
  IndustrialScenario,
  ScenarioEngineType,
  TerritoryId,
} from '../types/graph';
import type { KnowledgeGraph } from '../data/graphBuilder';

export interface IndustryDivisionSpec {
  id: string;
  name: string;
  territory: Exclude<TerritoryId, 'root'>;
  domain: DomainClusterId;
  subUnits: [string, string, string];
  assets: [string, string, string];
  signals: [string, string, string, string];
  systems: [string, string];
  datasets: [string, string];
  kpis: [string, string];
  roles: [string, string, string]; // Operator/Tech, Supervisor/Asst Mgr, Manager/Exec
}

export interface IndustryWorkspaceBlueprint {
  id: string;
  shortCode: string;
  name: string;
  nameId: string;
  companyName: string;
  tagline: string;
  accent: string;
  isCanonicalAmdk?: boolean;
  blockCountLabel: string;
  scenarioCountLabel: string;
  divisions: IndustryDivisionSpec[];
}

export interface BuiltIndustryWorkspace {
  blueprint: IndustryWorkspaceBlueprint;
  graph: KnowledgeGraph;
  scenarios: IndustrialScenario[];
}

const ENGINE_CYCLE: ScenarioEngineType[] = [
  'water_quality_deviation',
  'oee_loss_bridge',
  'energy_cost_intensity',
  'microstop_pareto',
  'genealogy_traceback',
  'cost_variance_bridge',
  'sovereignty_governance_audit',
  'ro_fouling',
  'fill_volume_cpk',
  'cap_torque_leak',
];

const SCENARIO_ARCHETYPES: {
  label: string;
  level: string;
  engineIdx: number;
  questionTpl: (div: string, asset: string, sig: string, kpi: string) => string;
  triggerTpl: (sig: string) => string;
  unit: string;
  paramLabel: string;
  paramDefault: number;
  paramMin: number;
  paramMax: number;
}[] = [
  {
    label: 'Real-Time Signal Drift & Alarm Check',
    level: 'Staff / Operator',
    engineIdx: 0,
    questionTpl: (_d, a, s, k) => `Why did ${s} drift beyond limit on ${a}, putting ${k} at immediate risk?`,
    triggerTpl: (s) => `${s} exceeds warning band for 3 consecutive shifts`,
    unit: 'σ',
    paramLabel: 'Warning Threshold (σ)',
    paramDefault: 2.2,
    paramMin: 1.0,
    paramMax: 4.0,
  },
  {
    label: 'Equipment Efficiency & Loss Bridge',
    level: 'Staff / Operator',
    engineIdx: 1,
    questionTpl: (_d, a, s, k) => `Which micro-stops and speed losses on ${a} explain the gap in ${k} (${s})?`,
    triggerTpl: (s) => `Shift output drops > 4% vs baseline on ${s}`,
    unit: '%',
    paramLabel: 'Target Efficiency (%)',
    paramDefault: 85,
    paramMin: 60,
    paramMax: 98,
  },
  {
    label: 'Sensor vs Manual Log Reconciliation',
    level: 'Senior Staff',
    engineIdx: 6,
    questionTpl: (d, a, s) => `Why do automated ${s} readings on ${a} disagree with manual ${d} logbooks?`,
    triggerTpl: (s) => `Mismatch > 2% between digital tag ${s} and QC clipboard`,
    unit: '%',
    paramLabel: 'Tolerance Gap (%)',
    paramDefault: 2.0,
    paramMin: 0.5,
    paramMax: 10.0,
  },
  {
    label: 'Energy & Utility Peak Load Control',
    level: 'Supervisor',
    engineIdx: 2,
    questionTpl: (_d, a, s, k) => `How much cost can be avoided by shifting ${a} peak load tracked via ${s} to protect ${k}?`,
    triggerTpl: (s) => `Peak demand exceeds contracted window on ${s}`,
    unit: 'kWh',
    paramLabel: 'Peak Demand Limit (%)',
    paramDefault: 90,
    paramMin: 65,
    paramMax: 100,
  },
  {
    label: 'Top Downtime Pareto & Repeat Faults',
    level: 'Supervisor',
    engineIdx: 3,
    questionTpl: (d, a, s) => `Which top 2 repeat failure codes on ${a} drive 80% of ${d} unplanned stops (${s})?`,
    triggerTpl: (s) => `Unplanned downtime > 45 min/week on ${s}`,
    unit: 'min',
    paramLabel: 'Downtime Cap (min/wk)',
    paramDefault: 45,
    paramMin: 10,
    paramMax: 180,
  },
  {
    label: 'Batch / Order Genealogy Traceback',
    level: 'Assistant Manager',
    engineIdx: 4,
    questionTpl: (d, a, s, k) => `Which upstream lots and ${a} runs explain a ${d} defect affecting ${k} (${s})?`,
    triggerTpl: (s) => `Customer or QA hold triggered by ${s}`,
    unit: 'hrs',
    paramLabel: 'Max Trace SLA (hrs)',
    paramDefault: 4,
    paramMin: 1,
    paramMax: 24,
  },
  {
    label: 'Shift Handover Readiness & Backlog',
    level: 'Assistant Manager',
    engineIdx: 6,
    questionTpl: (d, a, s) => `Which unclosed work orders on ${a} (${s}) delay safe ${d} shift handover?`,
    triggerTpl: (s) => `Open critical actions carried past 2 shifts (${s})`,
    unit: 'hrs',
    paramLabel: 'Backlog SLA (hrs)',
    paramDefault: 24,
    paramMin: 4,
    paramMax: 72,
  },
  {
    label: 'Process Capability & Quality Spread',
    level: 'Manager',
    engineIdx: 8,
    questionTpl: (d, a, s, k) => `Has ${a} variability on ${s} degraded ${d} Cpk enough to jeopardize ${k}?`,
    triggerTpl: (s) => `Rolling 30-day capability drops below 1.33 on ${s}`,
    unit: 'Cpk',
    paramLabel: 'Minimum Cpk Target',
    paramDefault: 1.33,
    paramMin: 1.0,
    paramMax: 2.0,
  },
  {
    label: 'Unit Cost Variance & Margin Leakage',
    level: 'Manager',
    engineIdx: 5,
    questionTpl: (d, a, s, k) => `Which scrap, rework, or utility drivers in ${d} (${a}, ${s}) caused ${k} variance?`,
    triggerTpl: (s) => `Monthly unit cost > 3% over budget tied to ${s}`,
    unit: '%',
    paramLabel: 'Budget Variance Cap (%)',
    paramDefault: 3.0,
    paramMin: 0.5,
    paramMax: 12.0,
  },
  {
    label: 'Preventive Wear & Maintenance Horizon',
    level: 'General Manager',
    engineIdx: 7,
    questionTpl: (_d, a, s, k) => `How many operating days remain before ${a} requires overhaul based on ${s} vs ${k}?`,
    triggerTpl: (s) => `Degradation slope rises 2x baseline on ${s}`,
    unit: 'days',
    paramLabel: 'Overhaul Lead Window (d)',
    paramDefault: 30,
    paramMin: 7,
    paramMax: 90,
  },
  {
    label: 'Cross-Division Data Sovereignty Audit',
    level: 'Head of Factory',
    engineIdx: 6,
    questionTpl: (d, a, s, k) => `Where are timestamp, unit, or ownership blind spots between ${d} (${a}/${s}) and ${k}?`,
    triggerTpl: (s) => `Audit flags missing source proof on ${s}`,
    unit: '%',
    paramLabel: 'Audit Integrity Min (%)',
    paramDefault: 95,
    paramMin: 80,
    paramMax: 100,
  },
  {
    label: 'Capacity Bottleneck & SLA Protection',
    level: 'COO',
    engineIdx: 9,
    questionTpl: (d, a, s, k) => `If ${a} drops 20% throughput (${s}), how severely do ${d} commitments and ${k} slip?`,
    triggerTpl: (s) => `Utilization stays > 92% for 5 days on ${s}`,
    unit: '%',
    paramLabel: 'Utilization Ceiling (%)',
    paramDefault: 92,
    paramMin: 70,
    paramMax: 100,
  },
  {
    label: 'Board EBITDA & Strategic CapEx Risk',
    level: 'CEO',
    engineIdx: 5,
    questionTpl: (d, a, s, k) => `Should capital expand ${d} (${a}) now or fix data/reliability losses shown by ${s} on ${k}?`,
    triggerTpl: (s) => `Quarterly ${s} trend threatens strategic target`,
    unit: '%',
    paramLabel: 'Target ROI Hurdle (%)',
    paramDefault: 18,
    paramMin: 8,
    paramMax: 40,
  },
];

export const INDUSTRY_WORKSPACE_CATALOG: IndustryWorkspaceBlueprint[] = [
  {
    id: 'ind-amdk',
    shortCode: 'AMDK',
    name: 'Bottled Water & Beverage (AMDK)',
    nameId: 'Air Minum Dalam Kemasan (AMDK)',
    companyName: 'PT AQUAVERA NUSANTARA',
    tagline: 'Canonical full factory graph: Aquifer-to-bottle RO, ozone, blow molding, filling, QA & commercial.',
    accent: '#0071E3',
    isCanonicalAmdk: true,
    blockCountLabel: '1,173 blocks',
    scenarioCountLabel: '347 scenarios',
    divisions: [],
  },
  {
    id: 'ind-food',
    shortCode: 'FOOD',
    name: 'Food Processing & Dairy',
    nameId: 'Industri Makanan & Susu',
    companyName: 'NUSANTARA DAIRY & FOODS',
    tagline: 'Pasteurization CCPs, cold-chain shelf life, CIP sanitation, allergen swaps & retailer OTIF.',
    accent: '#D97706',
    blockCountLabel: '268 blocks',
    scenarioCountLabel: '104 scenarios',
    divisions: [
      { id: 'RAW', name: 'Milk Reception & Storage', territory: 'shop_floor', domain: 'water_treatment', subUnits: ['Intake Bay', 'Cooling Silos', 'Lab Screening'], assets: ['Flow Meter FM-01', 'Plate Cooler PC-02', 'Raw Silo Tank T-1'], signals: ['TEMP_RAW', 'FAT_PCT', 'PH_INTAKE', 'VOL_LITER'], systems: ['SCADA-INTAKE', 'LIMS-RAW'], datasets: ['DS-MILK-REC', 'DS-FARM-LOT'], kpis: ['KPI-SPOIL-RATE', 'KPI-INTAKE-YIELD'], roles: ['Intake Operator', 'Receiving Supervisor', 'Raw Material Mgr'] },
      { id: 'PAST', name: 'Pasteurization & UHT', territory: 'shop_floor', domain: 'water_treatment', subUnits: ['HTST Line', 'UHT Sterilizer', 'Homogenizer'], assets: ['UHT Skid U-01', 'Divert Valve V-09', 'Homo Pump HP-03'], signals: ['TEMP_HOLD_C', 'FLOW_RATE', 'VALVE_DIVERT', 'STEAM_BAR'], systems: ['DCS-THERMAL', 'HISTORIAN-OT'], datasets: ['DS-CCP-LOG', 'DS-UHT-CYCLE'], kpis: ['KPI-CCP-PASS', 'KPI-STEAM-RATIO'], roles: ['Thermal Operator', 'Process Lead', 'Production Mgr'] },
      { id: 'FILL', name: 'Aseptic Filling & Packing', territory: 'shop_floor', domain: 'filling_packaging', subUnits: ['Aseptic Filler', 'Carton Packer', 'Palletizer'], assets: ['Filler F-10', 'Seal Check SC-4', 'Case Packer CP-2'], signals: ['HEAD_PRESS', 'SEAL_TEMP', 'WEIGHT_G', 'GOOD_CASES'], systems: ['MES-LINE', 'VISION-QC'], datasets: ['DS-FILL-RUN', 'DS-PACK-SCRAP'], kpis: ['KPI-OEE-LINE', 'KPI-GIVEAWAY'], roles: ['Line Operator', 'Line Supervisor', 'Plant Ops Mgr'] },
      { id: 'CIP', name: 'Sanitation & CIP', territory: 'shop_floor', domain: 'maintenance_reliability', subUnits: ['Caustic Loop', 'Acid Rinse', 'Swab Station'], assets: ['CIP Tank C-01', 'Cond Probe CP-7', 'Dosing Pump DP-5'], signals: ['COND_MS', 'CAUSTIC_PCT', 'RINSE_TEMP', 'CYCLE_MIN'], systems: ['SCADA-CIP', 'ESIG-LOG'], datasets: ['DS-CIP-BATCH', 'DS-SWAB-LAB'], kpis: ['KPI-CIP-TIME', 'KPI-MICRO-PASS'], roles: ['Sanitation Tech', 'Hygiene SPV', 'Hygiene Mgr'] },
      { id: 'MAINT', name: 'Maintenance & Cold Plant', territory: 'shop_floor', domain: 'maintenance_reliability', subUnits: ['Ammonia Chiller', 'Air Compressor', 'PM Workshop'], assets: ['Chiller CH-02', 'Compressor AC-1', 'Bearing Mon BM-8'], signals: ['VIB_MMS', 'SUCTION_BAR', 'AMPS_LOAD', 'MTBF_HRS'], systems: ['CMMS-CORE', 'PDM-VIB'], datasets: ['DS-WO-HIST', 'DS-SPARE-USE'], kpis: ['KPI-MTBF', 'KPI-PM-COMP'], roles: ['Utility Tech', 'Maint SPV', 'Reliability Mgr'] },
      { id: 'QA', name: 'QA, HACCP & Food Safety', territory: 'top_floor', domain: 'quality_lab', subUnits: ['Micro Lab', 'Retain Vault', 'BPOM Compliance'], assets: ['Incubator IC-3', 'ATP Meter AM-2', 'Metal Det MD-5'], signals: ['CFU_COUNT', 'ALLERGEN_PPM', 'PH_FINAL', 'SHELF_DAYS'], systems: ['LIMS-QA', 'QMS-HACCP'], datasets: ['DS-COA-OUT', 'DS-HOLD-LOT'], kpis: ['KPI-RELEASE-HRS', 'KPI-RECALL-0'], roles: ['Lab Analyst', 'QA Lead', 'Head of Quality'] },
      { id: 'COLD', name: 'Cold Chain & Distribution', territory: 'business', domain: 'supply_warehouse', subUnits: ['Cold Room -2C', 'Reefer Fleet', 'FEFO Dispatch'], assets: ['Reefer Unit RF-9', 'Door Sensor DS-4', 'WMS Scanner WS-6'], signals: ['REEFER_TEMP', 'DOOR_OPEN_S', 'FEFO_AGE', 'OTIF_PCT'], systems: ['WMS-COLD', 'TMS-FLEET'], datasets: ['DS-SHIP-TEMP', 'DS-FEFO-INV'], kpis: ['KPI-OTIF', 'KPI-EXCURSION'], roles: ['Warehouse Clerk', 'Logistics SPV', 'Supply Chain Mgr'] },
      { id: 'FIN', name: 'Commercial & Margin', territory: 'business', domain: 'commercial_finance', subUnits: ['Retail Key Accts', 'Cost Accounting', 'Claims Desk'], assets: ['BI Server BI-1', 'ERP Core ER-1', 'CRM Portal CR-1'], signals: ['NET_MARGIN', 'SCRAP_IDR', 'CLAIM_VALUE', 'PRICE_MIX'], systems: ['ERP-FIN', 'CRM-RETAIL'], datasets: ['DS-PNL-SKU', 'DS-RET-CLAIM'], kpis: ['KPI-EBITDA', 'KPI-COST-UNIT'], roles: ['Cost Analyst', 'Sales Mgr', 'CFO / CEO'] },
    ],
  },
  {
    id: 'ind-pharma',
    shortCode: 'PHRM',
    name: 'Pharmaceuticals & GMP',
    nameId: 'Farmasi & Standar GMP',
    companyName: 'BIOSINDO PHARMA LABS',
    tagline: '21 CFR Part 11 audit trail, cleanroom ISO-5 pressure, batch release, stability & pharmacovigilance.',
    accent: '#7C3AED',
    blockCountLabel: '268 blocks',
    scenarioCountLabel: '104 scenarios',
    divisions: [
      { id: 'DISP', name: 'Dispensing & Weigh Booth', territory: 'shop_floor', domain: 'supply_warehouse', subUnits: ['API Weigh Room', 'Excipient Staging', 'Barcode Kitting'], assets: ['Micro Scale MS-1', 'HEPA Booth HB-2', 'Scan Terminal ST-4'], signals: ['NET_WEIGHT_G', 'LOT_MATCH', 'HUMIDITY_RH', 'DIFF_PRESS'], systems: ['MES-WEIGH', 'WMS-GMP'], datasets: ['DS-DISP-LOT', 'DS-API-CERT'], kpis: ['KPI-WEIGH-ACC', 'KPI-YIELD-API'], roles: ['Dispensing Op', 'Weigh SPV', 'Materials Mgr'] },
      { id: 'COMP', name: 'Compounding & Granulation', territory: 'shop_floor', domain: 'water_treatment', subUnits: ['Wet Granulator', 'Fluid Bed Dryer', 'Blending Bin'], assets: ['Reactor R-101', 'FBD Unit FB-2', 'Blender BL-5'], signals: ['JACKET_TEMP', 'RPM_IMPELLER', 'MOISTURE_PCT', 'VAC_MBAR'], systems: ['DCS-BATCH', 'EBR-CORE'], datasets: ['DS-BATCH-REC', 'DS-CPP-TRACE'], kpis: ['KPI-RFT-PCT', 'KPI-CYCLE-HRS'], roles: ['Batch Operator', 'Compounding SPV', 'Prod Manager'] },
      { id: 'TAB', name: 'Compression & Blister', territory: 'shop_floor', domain: 'filling_packaging', subUnits: ['Tablet Press', 'Film Coater', 'Blister Serial'], assets: ['Press TP-04', 'Coater FC-02', 'Serial Cam SC-9'], signals: ['FORCE_KN', 'HARDNESS_N', 'VISION_FAIL', 'SERIAL_OK'], systems: ['MES-PACK', 'TRACK-TRACE'], datasets: ['DS-IPC-TEST', 'DS-SERIAL-LOG'], kpis: ['KPI-OEE-PACK', 'KPI-REJECT-PPM'], roles: ['Press Operator', 'Pack Lead', 'Ops Manager'] },
      { id: 'HVAC', name: 'Cleanroom & WFI Utilities', territory: 'shop_floor', domain: 'utilities_energy', subUnits: ['WFI Loop', 'AHU ISO-5/7', 'Compressed N2'], assets: ['WFI Still W-01', 'AHU Fan A-06', 'Part Counter PC-3'], signals: ['PART_05UM', 'DP_PA', 'WFI_COND', 'N2_PURITY'], systems: ['BMS-GMP', 'EMS-MONITOR'], datasets: ['DS-ENV-MON', 'DS-WFI-LOG'], kpis: ['KPI-EM-EXCUR', 'KPI-KWH-BATCH'], roles: ['Utility Tech', 'Facilities SPV', 'Eng Manager'] },
      { id: 'CAL', name: 'Calibration & Engineering', territory: 'shop_floor', domain: 'maintenance_reliability', subUnits: ['Metro Lab', 'CSV Validation', 'PM Spare Vault'], assets: ['Dry Block DB-2', 'Loop Cal LC-5', 'UPS Bank U-01'], signals: ['CAL_DRIFT', 'DUE_DAYS', 'BACKUP_OK', 'MTTR_HRS'], systems: ['CMMS-GMP', 'CCMS-VAL'], datasets: ['DS-CAL-CERT', 'DS-DEV-EQ'], kpis: ['KPI-CAL-ONTIME', 'KPI-DOWNTIME'], roles: ['Inst Tech', 'Calib SPV', 'Plant Eng Mgr'] },
      { id: 'QA', name: 'QA Release & Audit Trail', territory: 'top_floor', domain: 'quality_lab', subUnits: ['QC Chem/Micro', 'Stability Chamber', 'QP Release'], assets: ['HPLC-07', 'Chamber SC-04', 'LIMS Node LN-2'], signals: ['ASSAY_PCT', 'IMPURITY_PCT', 'AUDIT_DELTA', 'STAB_TEMP'], systems: ['LIMS-21CFR', 'QMS-CAPA'], datasets: ['DS-EBR-AUDIT', 'DS-CAPA-LOG'], kpis: ['KPI-RELEASE-D', 'KPI-AUDIT-OBS'], roles: ['QC Analyst', 'QA Manager', 'Head of QA / QP'] },
      { id: 'REG', name: 'Regulatory & Pharmacovig.', territory: 'top_floor', domain: 'data_sovereignty', subUnits: ['BPOM Dossier', 'Safety Signals', 'Change Control'], assets: ['DMS Vault D-1', 'Case DB PV-1', 'eCTD Hub E-2'], signals: ['AE_REPORTS', 'CC_OVERDUE', 'DOSSIER_DAYS', 'PART11_PASS'], systems: ['DMS-REG', 'PV-SAFETY'], datasets: ['DS-AE-CASE', 'DS-CC-REG'], kpis: ['KPI-COMP-SCORE', 'KPI-SUB-ONTIME'], roles: ['Reg Specialist', 'RA Lead', 'VP Regulatory'] },
      { id: 'COM', name: 'Commercial & Hospital Tenders', territory: 'business', domain: 'commercial_finance', subUnits: ['Tender Pricing', 'Batch Margin', 'Dist. Channels'], assets: ['ERP Fin E-01', 'Demand Tool D-2', 'CRM Pharma C-1'], signals: ['TENDER_WIN', 'EXPIRY_WRITE', 'GROSS_MARGIN', 'DSO_DAYS'], systems: ['ERP-PHARMA', 'IBP-PLAN'], datasets: ['DS-ORDER-LOT', 'DS-EXPIRY-RISK'], kpis: ['KPI-EBITDA', 'KPI-OBSOLESCE'], roles: ['Finance Analyst', 'Comm Manager', 'COO / CEO'] },
    ],
  },
  {
    id: 'ind-auto',
    shortCode: 'AUTO',
    name: 'Automotive & Precision Assembly',
    nameId: 'Otomotif & Perakitan Presisi',
    companyName: 'GARUDA MOBILITY WORKS',
    tagline: 'Stamping, weld torque genealogy, paint defects, EV battery cells, JIT kanban & warranty cost.',
    accent: '#DC2626',
    blockCountLabel: '268 blocks',
    scenarioCountLabel: '104 scenarios',
    divisions: [
      { id: 'STAMP', name: 'Press & Stamping', territory: 'shop_floor', domain: 'pet_blow_molding', subUnits: ['Coil Feed', 'Transfer Press', 'Die Changeover'], assets: ['Press P-2000T', 'Die Crane DC-2', 'Laser Gauge LG-4'], signals: ['TONNAGE_KN', 'SMED_MIN', 'CRACK_PPM', 'STROKE_SPM'], systems: ['PLC-PRESS', 'MES-STAMP'], datasets: ['DS-COIL-LOT', 'DS-DIE-LIFE'], kpis: ['KPI-SMED-MIN', 'KPI-SCRAP-PCT'], roles: ['Press Operator', 'Die SPV', 'Stamp Manager'] },
      { id: 'WELD', name: 'Body-in-White Welding', territory: 'shop_floor', domain: 'filling_packaging', subUnits: ['Robo Weld Cell', 'Laser Braze', 'CMM Fixture'], assets: ['Weld Bot R-12', 'CMM Gate C-03', 'Spot Controller'], signals: ['WELD_AMPS', 'NUGGET_MM', 'CYCLE_SEC', 'CMM_DEV'], systems: ['SCADA-BIW', 'Q-DAS'], datasets: ['DS-WELD-VIN', 'DS-CMM-DIM'], kpis: ['KPI-BIW-OEE', 'KPI-WELD-CPK'], roles: ['Weld Tech', 'Cell SPV', 'Body Manager'] },
      { id: 'PAINT', name: 'Paint & Coating Shop', territory: 'shop_floor', domain: 'water_treatment', subUnits: ['ED Coat Dip', 'Base/Clear Booth', 'Bake Oven'], assets: ['Booth B-02', 'Oven OV-01', 'Spectro SP-4'], signals: ['DFT_UM', 'GLOSS_GU', 'OVEN_C', 'VOC_MG'], systems: ['DCS-PAINT', 'EMS-AIR'], datasets: ['DS-COAT-VIN', 'DS-REWORK-PNT'], kpis: ['KPI-FTT-PAINT', 'KPI-GAS-CAR'], roles: ['Paint Operator', 'Booth SPV', 'Paint Manager'] },
      { id: 'ASSY', name: 'Final Assembly & Torque', territory: 'shop_floor', domain: 'filling_packaging', subUnits: ['Trim Line', 'Chassis Marriage', 'End-of-Line Test'], assets: ['DC Nutrunner N-8', 'EOL Dyno D-01', 'Andon Board A-3'], signals: ['TORQUE_NM', 'ANGLE_DEG', 'ANDON_CALLS', 'TAKT_SEC'], systems: ['MES-ASSY', 'TORQUE-DB'], datasets: ['DS-TORQUE-VIN', 'DS-ANDON-LOG'], kpis: ['KPI-FTQ-ASSY', 'KPI-JPH'], roles: ['Line Operator', 'Team Leader', 'Assembly Mgr'] },
      { id: 'MAINT', name: 'Robotics & Maintenance', territory: 'shop_floor', domain: 'maintenance_reliability', subUnits: ['Robot PM', 'Hydraulics', 'Tooling Crib'], assets: ['Servo Mon SM-5', 'Oil Lab OL-2', 'AGV Fleet AG-9'], signals: ['SERVO_TEMP', 'HYD_BAR', 'MTTR_MIN', 'AGV_UPTIME'], systems: ['CMMS-AUTO', 'ROBOT-DIAG'], datasets: ['DS-ROBO-FLT', 'DS-SPARE-CRIT'], kpis: ['KPI-MTTR', 'KPI-LINE-AVAIL'], roles: ['Robo Tech', 'Maint SPV', 'Maint Manager'] },
      { id: 'QA', name: 'Quality, Metrology & Audit', territory: 'top_floor', domain: 'quality_lab', subUnits: ['Supplier SQE', 'Incoming Audit', 'Warranty Lab'], assets: ['CT Scanner CT-1', 'Leak Tester LT-3', '8D Portal P-1'], signals: ['DEFECT_DPU', 'SUPP_PPM', 'AUDIT_SCORE', 'RECALL_FLAG'], systems: ['QMS-IATF', 'SQE-PORTAL'], datasets: ['DS-VIN-GENEAL', 'DS-8D-CAPA'], kpis: ['KPI-DPU', 'KPI-PPM-SUPP'], roles: ['QA Inspector', 'SQE Lead', 'Head of Quality'] },
      { id: 'SCM', name: 'JIT Logistics & Suppliers', territory: 'business', domain: 'supply_warehouse', subUnits: ['Milk-Run Inbound', 'Lineside Kanban', 'Finished Yard'], assets: ['EDI Gateway E-2', 'RFID Gate RG-4', 'Yard Map YM-1'], signals: ['DOH_PARTS', 'LINE_STOP_RISK', 'ASN_DELAY', 'TRUCK_TAT'], systems: ['WMS-JIT', 'ERP-MRP'], datasets: ['DS-ASN-FLOW', 'DS-KANBAN-GAP'], kpis: ['KPI-INV-TURNS', 'KPI-ZERO-STOP'], roles: ['PC&L Clerk', 'Material SPV', 'SCM Director'] },
      { id: 'WAR', name: 'Dealer Sales & Warranty', territory: 'business', domain: 'commercial_finance', subUnits: ['Dealer Claims', 'Cost per Unit', 'Fleet Contracts'], assets: ['CRM Dealer C-1', 'Warranty BI W-2', 'ERP Ledger E-1'], signals: ['WARR_CPU', 'DEALER_DAYS', 'EBITDA_CAR', 'ORDER_BACKLOG'], systems: ['ERP-FIN', 'DMS-WARR'], datasets: ['DS-WARR-CLAIM', 'DS-CAR-MARGIN'], kpis: ['KPI-WARR-COST', 'KPI-UNIT-EBIT'], roles: ['Warranty Analyst', 'Finance Mgr', 'COO / CEO'] },
    ],
  },
  {
    id: 'ind-oil',
    shortCode: 'OGAS',
    name: 'Oil, Gas & Petrochemical',
    nameId: 'Minyak, Gas & Petrokimia',
    companyName: 'MARITIM ENERGY REFINERY',
    tagline: 'Safety interlocks (SIS), flare loss balance, corrosion monitoring, crude assay & turnaround PdM.',
    accent: '#0F766E',
    blockCountLabel: '268 blocks',
    scenarioCountLabel: '104 scenarios',
    divisions: [
      { id: 'WELL', name: 'Intake & Manifold', territory: 'shop_floor', domain: 'water_treatment', subUnits: ['Subsea Pipeline', 'Slug Catcher', 'Custody Meter'], assets: ['Coriolis M-01', 'ESD Valve E-02', 'Separator S-1'], signals: ['FLOW_BPD', 'BSW_PCT', 'PRESS_PSI', 'ESD_STATE'], systems: ['SCADA-PIPE', 'SIS-SAFETY'], datasets: ['DS-CUSTODY-M', 'DS-CRUDE-ASSAY'], kpis: ['KPI-LACT-ERR', 'KPI-SAFE-ESD'], roles: ['Field Operator', 'Pad SPV', 'Field Manager'] },
      { id: 'CDU', name: 'Distillation & Refining', territory: 'shop_floor', domain: 'utilities_energy', subUnits: ['Crude Heater', 'CDU Column', 'Catalyst Bed'], assets: ['Column T-101', 'Furnace F-202', 'Compressor K-4'], signals: ['TOP_TEMP_C', 'DELTA_P_BED', 'O2_FLUE_PCT', 'YIELD_DIST'], systems: ['DCS-PROC', 'APC-OPT'], datasets: ['DS-MASS-BAL', 'DS-CAT-LIFE'], kpis: ['KPI-DIST-YIELD', 'KPI-FUEL-BURN'], roles: ['Board Operator', 'Shift Supt', 'Refinery Mgr'] },
      { id: 'FLR', name: 'Flare, Sulfur & Emissions', territory: 'shop_floor', domain: 'quality_lab', subUnits: ['Flare Stack', 'Amine Treater', 'CEMS Monitor'], assets: ['Flare Meter F-9', 'CEMS Probe C-3', 'Scrubber SC-2'], signals: ['FLARE_MMCFD', 'SOX_PPM', 'NOX_PPM', 'H2S_PPM'], systems: ['EMS-CEMS', 'ENV-REPORT'], datasets: ['DS-FLARE-LOSS', 'DS-CEMS-DAY'], kpis: ['KPI-FLARE-PCT', 'KPI-GHG-INT'], roles: ['Env Tech', 'Safety SPV', 'HSE Director'] },
      { id: 'TANK', name: 'Tank Farm & Blending', territory: 'shop_floor', domain: 'supply_warehouse', subUnits: ['Crude Tanks', 'Inline Blender', 'Marine Jetty'], assets: ['Radar Gauge RG-7', 'Blender BL-1', 'Loading Arm L-3'], signals: ['LEVEL_M', 'REID_VP', 'OCTANE_RON', 'JETTY_RATE'], systems: ['TMIS-TANK', 'BLEND-OPT'], datasets: ['DS-TANK-INV', 'DS-CARGO-BL'], kpis: ['KPI-SPEC-GIVE', 'KPI-DEMURRAGE'], roles: ['Gauger Op', 'Terminal SPV', 'Terminal Mgr'] },
      { id: 'CORR', name: 'Inspection & Turnaround', territory: 'shop_floor', domain: 'maintenance_reliability', subUnits: ['RBI Corrosion', 'Rotating PdM', 'Turnaround Scope'], assets: ['UT Probe UT-8', 'Gas Turb GT-2', 'Vib Node VN-12'], signals: ['WALL_MM', 'CORR_MPY', 'BEARING_C', 'TA_BUDGET'], systems: ['CMMS-SAP', 'RBI-ASSET'], datasets: ['DS-RBI-WALL', 'DS-TA-SCOPE'], kpis: ['KPI-MECH-AVAIL', 'KPI-TA-SPI'], roles: ['Inspector', 'Reliability Lead', 'Asset Director'] },
      { id: 'HSE', name: 'Process Safety & SIS', territory: 'top_floor', domain: 'data_sovereignty', subUnits: ['Bypass Control', 'PTW Digital', 'Near-Miss Intel'], assets: ['SIS Logic L-01', 'Gas Det GD-40', 'PTW Tablet T-9'], signals: ['BYPASS_CNT', 'SIF_TEST_OK', 'TRIR_RATE', 'PTW_DELAY'], systems: ['PTW-DIGITAL', 'HSE-MS'], datasets: ['DS-SIS-TRIP', 'DS-INCIDENT'], kpis: ['KPI-ZERO-LOPC', 'KPI-TRIR'], roles: ['Safety Officer', 'PSM Lead', 'VP HSE'] },
      { id: 'LAB', name: 'Lab & Custody Certs', territory: 'top_floor', domain: 'quality_lab', subUnits: ['Fuel Cert Lab', 'ASTM Methods', 'Dispute Claims'], assets: ['GC Analyzer G-5', 'Sulfur Unit S-2', 'Flash Point F-1'], signals: ['SULFUR_PPM', 'FLASH_C', 'WATER_PPM', 'CERT_HRS'], systems: ['LIMS-OGAS', 'DOC-CONTROL'], datasets: ['DS-CERT-CARGO', 'DS-LAB-QC'], kpis: ['KPI-LAB-TAT', 'KPI-RETEST-0'], roles: ['Chem Analyst', 'Lab SPV', 'QA Manager'] },
      { id: 'TRD', name: 'Trading, Hedging & Margin', territory: 'business', domain: 'commercial_finance', subUnits: ['Crack Spread', 'Cargo Sales', 'CAPEX Board'], assets: ['ETRM Desk E-1', 'ERP Fin F-01', 'LP Model L-02'], signals: ['CRACK_USD', 'INV_GAIN', 'NETBACK_USD', 'OPEX_BBL'], systems: ['ERP-ENERGY', 'ETRM-CORE'], datasets: ['DS-CARGO-PNL', 'DS-LP-PLAN'], kpis: ['KPI-GRR-MARGIN', 'KPI-EBITDA'], roles: ['Trade Analyst', 'Commercial Mgr', 'CFO / CEO'] },
    ],
  },
  {
    id: 'ind-mine',
    shortCode: 'MINE',
    name: 'Mining & Metals Processing',
    nameId: 'Pertambangan & Pengolahan Mineral',
    companyName: 'KALIMANTAN MINERAL CORP',
    tagline: 'Haul-truck fuel theft, crusher uptime, ore grade reconciliation, tailings safety & export port.',
    accent: '#92400E',
    blockCountLabel: '268 blocks',
    scenarioCountLabel: '104 scenarios',
    divisions: [
      { id: 'PIT', name: 'Pit Drilling & Blasting', territory: 'shop_floor', domain: 'pet_blow_molding', subUnits: ['Survey Drone', 'Drill Rigs', 'Blast Pattern'], assets: ['Drill Rig DR-4', 'Drone LiDAR D-1', 'Seismo Sensor S-2'], signals: ['HOLE_DEPTH_M', 'POWDER_KG', 'FRAG_P80', 'PPV_MMS'], systems: ['FMS-PIT', 'MINE-PLAN'], datasets: ['DS-BLAST-LOG', 'DS-GRADE-MOD'], kpis: ['KPI-P80-SPEC', 'KPI-DRILL-M'], roles: ['Drill Operator', 'Blast Eng', 'Pit Manager'] },
      { id: 'HAUL', name: 'Haul Fleet & Fuel Control', territory: 'shop_floor', domain: 'supply_warehouse', subUnits: ['Dump Trucks', 'Fuel Farm', 'Dispatch Loop'], assets: ['Haul Truck HT-22', 'Fuel Bowzer FB-3', 'GPS Node G-22'], signals: ['FUEL_LPH', 'PAYLOAD_T', 'IDLE_PCT', 'CYCLE_MIN'], systems: ['DISPATCH-FMS', 'FUEL-TELEM'], datasets: ['DS-HAUL-TRIP', 'DS-FUEL-REC'], kpis: ['KPI-USD-BCM', 'KPI-FUEL-GAP'], roles: ['Truck Driver', 'Dispatch SPV', 'Fleet Manager'] },
      { id: 'CRUSH', name: 'Crushing & Mill Plant', territory: 'shop_floor', domain: 'filling_packaging', subUnits: ['Primary Crusher', 'SAG Mill', 'Flotation Cells'], assets: ['Crusher CR-01', 'SAG Mill SG-2', 'Belt Scale BS-5'], signals: ['TPH_FEED', 'POWER_MW', 'MILL_LOAD_PCT', 'REC_PCT'], systems: ['DCS-MILL', 'PI-HISTORIAN'], datasets: ['DS-MILL-RUN', 'DS-RECOVERY'], kpis: ['KPI-TPH-AVG', 'KPI-MET-REC'], roles: ['Mill Operator', 'Plant SPV', 'Process Mgr'] },
      { id: 'PWR', name: 'Power & Tailings Dam', territory: 'shop_floor', domain: 'utilities_energy', subUnits: ['Diesel/Solar Grid', 'Thickener', 'Tailings Piezo'], assets: ['GenSet GS-08', 'Piezo Node P-14', 'Pump Slurry SL-4'], signals: ['KW_TON', 'PIEZ_KPA', 'WATER_LVL_M', 'TURB_NTU'], systems: ['BMS-POWER', 'DAM-MONITOR'], datasets: ['DS-GRID-LOAD', 'DS-TAIL-SAFE'], kpis: ['KPI-KWH-ORE', 'KPI-DAM-SAFE'], roles: ['Utility Tech', 'Geotech SPV', 'Infra Manager'] },
      { id: 'MNT', name: 'Heavy Equipment Workshop', territory: 'shop_floor', domain: 'maintenance_reliability', subUnits: ['Rebuild Bay', 'Lube Oil Lab', 'Tire Mgmt'], assets: ['Excavator EX-7', 'Oil Anal OA-2', 'Tire TPMS T-11'], signals: ['IRON_PPM', 'TIRE_TEMP_C', 'PA_PCT', 'MTBF_HRS'], systems: ['CMMS-MINE', 'OIL-LAB'], datasets: ['DS-EQ-FAIL', 'DS-TIRE-LIFE'], kpis: ['KPI-PA-FLEET', 'KPI-MAINT-T'], roles: ['Mechanic', 'Workshop SPV', 'Maint Director'] },
      { id: 'GEO', name: 'Geology & Assay Lab', territory: 'top_floor', domain: 'quality_lab', subUnits: ['Core Logging', 'XRF Assay Lab', 'Grade Recon'], assets: ['XRF Unit X-03', 'Sample Prep SP-2', 'Block DB B-1'], signals: ['GRADE_PCT', 'MOIST_PCT', 'SPLIT_BIAS', 'RECON_F3'], systems: ['LIMS-ASSAY', 'GEO-MODEL'], datasets: ['DS-ASSAY-LOT', 'DS-RECON-MO'], kpis: ['KPI-F3-RECON', 'KPI-LAB-TURN'], roles: ['Geo Tech', 'Chief Geo', 'Tech Director'] },
      { id: 'PORT', name: 'Stockpile & Barge Export', territory: 'business', domain: 'supply_warehouse', subUnits: ['ROM Stockpile', 'Jetty Loader', 'Survey Draft'], assets: ['Stacker ST-2', 'Conveyor CV-9', 'Draft Gauge DG-1'], signals: ['BARGE_TON', 'DEMURRAGE_H', 'MOIST_LOAD', 'TURN_TIME'], systems: ['PORT-OPS', 'ERP-LOG'], datasets: ['DS-SHIP-BL', 'DS-STOCK-BAL'], kpis: ['KPI-DEMURRAGE', 'KPI-LOAD-RATE'], roles: ['Port Clerk', 'Jetty SPV', 'Logistics Mgr'] },
      { id: 'FIN', name: 'Royalty, ESG & Board', territory: 'business', domain: 'commercial_finance', subUnits: ['Spot Contracts', 'Royalty Tax', 'ESG Closure'], assets: ['ERP Core E-1', 'BI Exec B-2', 'ESG Hub E-3'], signals: ['AISC_USD_T', 'SPOT_IDX', 'EBITDA_USD', 'REHAB_HA'], systems: ['ERP-MINING', 'ESG-PORTAL'], datasets: ['DS-COST-TON', 'DS-ESG-AUDIT'], kpis: ['KPI-AISC', 'KPI-EBITDA'], roles: ['Cost Analyst', 'VP Finance', 'COO / CEO'] },
    ],
  },
  {
    id: 'ind-textile',
    shortCode: 'TXTL',
    name: 'Textile, Dyeing & Apparel',
    nameId: 'Tekstil, Pewarnaan & Garmen',
    companyName: 'SENAYAN TEXTILE GROUP',
    tagline: 'Dye-lot color delta, boiler steam/water ratio, needle defects, line SAM & fast-fashion OTIF.',
    accent: '#DB2777',
    blockCountLabel: '268 blocks',
    scenarioCountLabel: '104 scenarios',
    divisions: [
      { id: 'SPIN', name: 'Spinning & Yarn Prep', territory: 'shop_floor', domain: 'pet_blow_molding', subUnits: ['Carding', 'Ring Frame', 'Yarn Winding'], assets: ['Ring Frame RF-8', 'Winder WD-4', 'Uster Test UT-1'], signals: ['NE_COUNT', 'TWIST_TPI', 'BREAK_RATE', 'HUMID_RH'], systems: ['MES-SPIN', 'LAB-YARN'], datasets: ['DS-YARN-LOT', 'DS-BREAK-LOG'], kpis: ['KPI-EFF-SPIN', 'KPI-YARN-CV'], roles: ['Spin Operator', 'Frame SPV', 'Spinning Mgr'] },
      { id: 'WEAV', name: 'Weaving & Knitting', territory: 'shop_floor', domain: 'filling_packaging', subUnits: ['Air-Jet Looms', 'Circular Knit', 'Greige Inspect'], assets: ['Loom AJ-24', 'Knit M-11', 'Defect Cam DC-5'], signals: ['PICK_RPM', 'WARP_STOP', 'DEFECT_100M', 'AIR_BAR'], systems: ['SCADA-LOOM', 'QC-VISION'], datasets: ['DS-LOOM-RUN', 'DS-GREIGE-PT'], kpis: ['KPI-LOOM-OEE', 'KPI-GRADE-A'], roles: ['Weaver', 'Shed SPV', 'Weaving Mgr'] },
      { id: 'DYE', name: 'Dye House & Finishing', territory: 'shop_floor', domain: 'water_treatment', subUnits: ['Jet Dyeing', 'Stenter Frame', 'Color Kitchen'], assets: ['Jet Vat JV-06', 'Stenter ST-02', 'Spectro SP-8'], signals: ['DELTA_E', 'PH_BATH', 'TEMP_C', 'PICKUP_PCT'], systems: ['DCS-DYE', 'COLOR-MATCH'], datasets: ['DS-DYE-LOT', 'DS-RECIPE-DB'], kpis: ['KPI-RFT-DYE', 'KPI-REPROCESS'], roles: ['Dye Tech', 'Recipe SPV', 'Dye House Mgr'] },
      { id: 'WWTP', name: 'Boiler & Wastewater ETP', territory: 'shop_floor', domain: 'utilities_energy', subUnits: ['Coal/Gas Boiler', 'ETP Bio/RO', 'Steam Traps'], assets: ['Boiler B-01', 'ETP Basin E-2', 'Flow Meter FM-6'], signals: ['STEAM_KG', 'COD_MGL', 'WATER_M3T', 'PH_OUT'], systems: ['BMS-STEAM', 'EMS-ETP'], datasets: ['DS-STEAM-USE', 'DS-ETP-COMP'], kpis: ['KPI-WATER-KG', 'KPI-COD-PASS'], roles: ['Boiler Op', 'Utility SPV', 'Utility Mgr'] },
      { id: 'SEW', name: 'Cutting & Sewing Lines', territory: 'shop_floor', domain: 'filling_packaging', subUnits: ['CAD Spreading', 'Sewing Floor', 'Needle Safety'], assets: ['Auto Cutter AC-2', 'Sew Line L-14', 'Needle Det ND-4'], signals: ['SAM_EFF', 'DHU_PCT', 'NEEDLE_ERR', 'CUT_YIELD'], systems: ['MES-SEW', 'RFID-BUNDLE'], datasets: ['DS-BUNDLE-HR', 'DS-DHU-LOG'], kpis: ['KPI-LINE-EFF', 'KPI-DHU-PCT'], roles: ['Sew Operator', 'Line SPV', 'Factory Mgr'] },
      { id: 'QA', name: 'QA Lab & Compliance', territory: 'top_floor', domain: 'quality_lab', subUnits: ['Color Fastness', 'AQL 2.5 Audit', 'OEKO-TEX'], assets: ['Wash Test WT-2', 'Tensile TM-1', 'Audit Pad AP-5'], signals: ['AQL_PASS', 'SHRINK_PCT', 'CHEM_PASS', 'BUYER_HOLD'], systems: ['QMS-APPAREL', 'PLM-SPEC'], datasets: ['DS-AQL-REP', 'DS-LAB-TEST'], kpis: ['KPI-AQL-FIRST', 'KPI-CLAIM-0'], roles: ['QA Auditor', 'Lab Lead', 'QA Director'] },
      { id: 'MER', name: 'Merchandising & Planning', territory: 'business', domain: 'supply_warehouse', subUnits: ['Order Booking', 'Fabric TNA', 'Export Ship'], assets: ['ERP-TEX E-1', 'TNA Board T-2', 'Container Gate C-1'], signals: ['TNA_DELAY_D', 'OTIF_BUYER', 'AIR_FRT_USD', 'WIP_DAYS'], systems: ['PLM-BUYER', 'ERP-TNA'], datasets: ['DS-PO-STATUS', 'DS-FAB-INV'], kpis: ['KPI-OTIF-EXP', 'KPI-AIR-COST'], roles: ['Merchandiser', 'Planning Mgr', 'SCM Head'] },
      { id: 'FIN', name: 'Costing & Buyer Margin', territory: 'business', domain: 'commercial_finance', subUnits: ['FOB Costing', 'Scrap Salvage', 'Margin BI'], assets: ['BI Suite B-1', 'Ledger E-2', 'Portal P-3'], signals: ['FOB_MARGIN', 'DYE_COST_KG', 'CHARGEBACK', 'DSO_DAYS'], systems: ['ERP-FIN', 'COST-ENGINE'], datasets: ['DS-STYLE-PNL', 'DS-CHARGEBK'], kpis: ['KPI-GROSS-MGN', 'KPI-EBITDA'], roles: ['Cost Analyst', 'Finance Mgr', 'COO / CEO'] },
    ],
  },
  {
    id: 'ind-elec',
    shortCode: 'ELEC',
    name: 'Electronics & Semiconductor',
    nameId: 'Elektronik & Semikonduktor',
    companyName: 'NUSACHIP MICROELECTRONICS',
    tagline: 'SMT yield drift, AOI/SPI defects, ESD safety, moisture MSL tracking & field test escapes.',
    accent: '#4F46E5',
    blockCountLabel: '268 blocks',
    scenarioCountLabel: '104 scenarios',
    divisions: [
      { id: 'SMT', name: 'SMT Placement Lines', territory: 'shop_floor', domain: 'filling_packaging', subUnits: ['Solder Paste', 'Pick & Place', 'Reflow Oven'], assets: ['Printer SP-01', 'Mounter PP-06', 'Reflow RF-02'], signals: ['PASTE_VOL', 'PPM_DROP', 'PEAK_TEMP_C', 'CYCLE_MS'], systems: ['MES-SMT', 'SPI-INLINE'], datasets: ['DS-PCB-SN', 'DS-PASTE-LOG'], kpis: ['KPI-FPY-SMT', 'KPI-UPH'], roles: ['SMT Operator', 'Line Lead', 'SMT Manager'] },
      { id: 'AOI', name: 'AOI, X-Ray & ICT Test', territory: 'shop_floor', domain: 'quality_lab', subUnits: ['3D AOI Gate', 'AXI BGA X-Ray', 'ICT Bed-of-Nails'], assets: ['AOI Gate A-04', 'X-Ray AX-02', 'ICT Jig IC-07'], signals: ['FALSE_CALL', 'VOID_PCT', 'TEST_PASS', 'RETEST_CNT'], systems: ['AOI-SERVER', 'TEST-EXEC'], datasets: ['DS-DEFECT-IMG', 'DS-ICT-PARAM'], kpis: ['KPI-FALSE-C', 'KPI-ESCAPE-0'], roles: ['Test Tech', 'Yield Eng', 'Test Manager'] },
      { id: 'ASSY', name: 'Box Build & Burn-In', territory: 'shop_floor', domain: 'pet_blow_molding', subUnits: ['Final Assy', 'Thermal Burn-In', 'Firmware Flash'], assets: ['Torque Bot TB-3', 'Burn Rack BR-8', 'Flash Jig FJ-5'], signals: ['BURN_FAIL', 'FLASH_OK', 'TORQUE_CNM', 'CUR_MA'], systems: ['MES-BOX', 'FW-VAULT'], datasets: ['DS-SN-TREE', 'DS-BURN-LOG'], kpis: ['KPI-FPY-BOX', 'KPI-TAKT-S'], roles: ['Assembly Op', 'Box SPV', 'Ops Manager'] },
      { id: 'ESD', name: 'ESD, Cleanroom & MSL', territory: 'shop_floor', domain: 'utilities_energy', subUnits: ['Wrist/Mat Mon', 'Dry Cabinets', 'HVAC Ionizers'], assets: ['ESD Mon EM-12', 'Dry Cab DC-4', 'Ionizer IO-6'], signals: ['ESD_OHM', 'CAB_RH_PCT', 'MSL_HRS_LEFT', 'PART_CNT'], systems: ['EMS-ESD', 'MSL-TRACK'], datasets: ['DS-ESD-AUDIT', 'DS-MSL-AGE'], kpis: ['KPI-ESD-PASS', 'KPI-MSL-EX'], roles: ['ESD Tech', 'Facility SPV', 'Eng Manager'] },
      { id: 'EQP', name: 'Equipment & Feeder PM', territory: 'shop_floor', domain: 'maintenance_reliability', subUnits: ['Nozzle Clean', 'Feeder Cal', 'Stencil Life'], assets: ['Feeder Cal FC-2', 'Nozzle Cam NC-1', 'Oven Prof OP-3'], signals: ['PICK_ERR_PPM', 'CAL_OFFSET', 'STENCIL_CNT', 'MTBF_H'], systems: ['CMMS-FAB', 'FEEDER-DB'], datasets: ['DS-FEEDER-PM', 'DS-STOP-CODE'], kpis: ['KPI-PICK-ERR', 'KPI-MTTR'], roles: ['Equip Tech', 'PM SPV', 'Maint Mgr'] },
      { id: 'QA', name: 'Reliability & RMA Lab', territory: 'top_floor', domain: 'quality_lab', subUnits: ['HALT/HAST', 'FA Failure Lab', 'IPC Audit'], assets: ['Temp Chamber TC-2', 'SEM Scope S-1', 'RMA DB R-1'], signals: ['RMA_PPM', 'HALT_FAIL', 'ROOT_CODE', 'AUDIT_PTS'], systems: ['QMS-ISO9001', 'RMA-PORTAL'], datasets: ['DS-FA-CASE', 'DS-RMA-SN'], kpis: ['KPI-DPPM-FLD', 'KPI-8D-DAYS'], roles: ['FA Engineer', 'QA Lead', 'Head of Quality'] },
      { id: 'SCM', name: 'Component Supply & BOM', territory: 'business', domain: 'supply_warehouse', subUnits: ['IC Shortage', 'Reel Warehouse', 'Customer Ship'], assets: ['Reel Tower RT-3', 'EDI Link E-4', 'ERP MRP M-1'], signals: ['SHORT_LINES', 'LEAD_WKS', 'ALT_PN_OK', 'OTIF_PCT'], systems: ['WMS-REEL', 'ERP-SC'], datasets: ['DS-BOM-RISK', 'DS-REEL-LOT'], kpis: ['KPI-INV-DOS', 'KPI-OTIF-CUST'], roles: ['Buyer', 'Mat Planner', 'SCM Director'] },
      { id: 'FIN', name: 'Yield Cost & Customer P&L', territory: 'business', domain: 'commercial_finance', subUnits: ['Scrap Dollar', 'NRE & Test Cost', 'Warranty Reserve'], assets: ['BI Yield Y-1', 'ERP Fin E-1', 'CRM OEM C-2'], signals: ['YIELD_LOSS_$', 'COST_UNIT', 'RMA_RESERVE', 'GROSS_MGN'], systems: ['ERP-FIN', 'YIELD-BI'], datasets: ['DS-SKU-MARGIN', 'DS-SCRAP-USD'], kpis: ['KPI-COPQ-PCT', 'KPI-EBITDA'], roles: ['Cost Analyst', 'Biz Unit Mgr', 'COO / CEO'] },
    ],
  },
  {
    id: 'ind-cold',
    shortCode: 'COLD',
    name: 'Logistics, Cold Chain & Warehousing',
    nameId: 'Logistik, Rantai Dingin & Gudang',
    companyName: 'NUSANTARA COLD LOGISTICS',
    tagline: 'Reefer excursions, FEFO expiry control, phantom stock, dock turnaround & fuel cost per drop.',
    accent: '#059669',
    blockCountLabel: '268 blocks',
    scenarioCountLabel: '104 scenarios',
    divisions: [
      { id: 'INB', name: 'Inbound Receiving & Dock', territory: 'shop_floor', domain: 'supply_warehouse', subUnits: ['Gate Check-In', 'Cold Dock Seal', 'Pallet QC'], assets: ['Dock Door DD-8', 'Pallet Scale PS-3', 'Scan Gun SG-12'], signals: ['GATE_WAIT_M', 'CORE_TEMP_C', 'QTY_VAR', 'DOCK_SEAL'], systems: ['YMS-GATE', 'WMS-RECV'], datasets: ['DS-ASN-REC', 'DS-TEMP-IN'], kpis: ['KPI-DOCK-TAT', 'KPI-REC-ACC'], roles: ['Receiving Op', 'Dock SPV', 'DC Manager'] },
      { id: 'STO', name: 'Cold Storage & Racking', territory: 'shop_floor', domain: 'water_treatment', subUnits: ['Blast Freezer', 'Chiller Zone', 'AS/RS Crane'], assets: ['Crane AS-02', 'Temp Grid TG-24', 'Door Air DA-5'], signals: ['ZONE_TEMP_C', 'RH_PCT', 'OCCUPANCY_PCT', 'DOOR_OPEN_M'], systems: ['WMS-COLD', 'BMS-TEMP'], datasets: ['DS-BIN-MAP', 'DS-ZONE-LOG'], kpis: ['KPI-UTIL-PLT', 'KPI-TEMP-SLA'], roles: ['Forklift Op', 'Zone SPV', 'Warehouse Mgr'] },
      { id: 'PICK', name: 'Picking, FEFO & Pack', territory: 'shop_floor', domain: 'filling_packaging', subUnits: ['Voice Picking', 'FEFO Engine', 'Label Check'], assets: ['RF Gun RF-18', 'Checkweigh CW-2', 'Wrapper WP-1'], signals: ['PICK_LPH', 'FEFO_MISS', 'SHORT_PICK', 'PACK_TIME_S'], systems: ['WMS-PICK', 'VOICE-SYS'], datasets: ['DS-PICK-ERR', 'DS-FEFO-AGE'], kpis: ['KPI-PICK-ACC', 'KPI-INV-ACC'], roles: ['Picker', 'Shift Lead', 'Ops Manager'] },
      { id: 'FLT', name: 'Reefer Fleet & Routing', territory: 'shop_floor', domain: 'utilities_energy', subUnits: ['Reefer Trucks', 'Route AI', 'Fuel Cards'], assets: ['Reefer TR-34', 'GPS Temp G-34', 'Fuel Sensor F-34'], signals: ['REEFER_C', 'FUEL_KMPL', 'DROP_DELAY_M', 'IDLING_M'], systems: ['TMS-ROUTE', 'TELEM-GPS'], datasets: ['DS-TRIP-TEMP', 'DS-FUEL-DROP'], kpis: ['KPI-OTIF-DROP', 'KPI-COST-KM'], roles: ['Driver', 'Dispatch SPV', 'Fleet Director'] },
      { id: 'REF', name: 'Refrigeration & Fleet PM', territory: 'shop_floor', domain: 'maintenance_reliability', subUnits: ['Compressor Plant', 'Defrost Loop', 'Truck Workshop'], assets: ['Rack Comp RC-3', 'Condenser CD-2', 'Thermoking TK-9'], signals: ['EVAP_BAR', 'KW_PLT', 'DEFROST_OK', 'TRUCK_AVAIL'], systems: ['CMMS-COLD', 'REEFER-DIAG'], datasets: ['DS-REF-FAULT', 'DS-KWH-ZONE'], kpis: ['KPI-KWH-PLT', 'KPI-UPTIME-RF'], roles: ['Refrig Tech', 'Maint SPV', 'Eng Manager'] },
      { id: 'QA', name: 'GDP/Food Quality & Claims', territory: 'top_floor', domain: 'quality_lab', subUnits: ['Excursion CAPA', 'Calibration', 'Customer Claims'], assets: ['Logger USB L-20', 'Cal Bath CB-1', 'CAPA Hub C-1'], signals: ['EXCUR_CNT', 'REJECT_PLT', 'CLAIM_IDR', 'CERT_VALID'], systems: ['QMS-GDP', 'DMS-CERT'], datasets: ['DS-EXCUR-LOG', 'DS-CLAIM-CASE'], kpis: ['KPI-CLAIM-PCT', 'KPI-GDP-PASS'], roles: ['QA Tech', 'QA Lead', 'Compliance Mgr'] },
      { id: 'CUST', name: 'Key Accounts & SLA', territory: 'business', domain: 'data_sovereignty', subUnits: ['Retail Contracts', 'EDI Feeds', 'Cycle Count'], assets: ['EDI API E-1', 'Portal B2B P-2', 'BI SLA S-1'], signals: ['SLA_PENALTY', 'PHANTOM_QTY', 'COUNT_VAR', 'POD_HOURS'], systems: ['ERP-3PL', 'CRM-B2B'], datasets: ['DS-SLA-AUDIT', 'DS-POD-PROOF'], kpis: ['KPI-DIFOT', 'KPI-SHRINK-0'], roles: ['CS Rep', 'Account Mgr', 'VP Operations'] },
      { id: 'FIN', name: 'Billing, Fuel & Margin', territory: 'business', domain: 'commercial_finance', subUnits: ['Pallet Storage Fee', 'Accessorial Bill', 'Fleet P&L'], assets: ['ERP Fin F-1', 'BI Margin M-2', 'Rate DB R-1'], signals: ['REV_PLT', 'UNBILLED_FEE', 'ENERGY_SHARE', 'EBITDA_PCT'], systems: ['ERP-BILL', 'BI-FIN'], datasets: ['DS-CUST-PNL', 'DS-RATE-CARD'], kpis: ['KPI-DSO-DAYS', 'KPI-EBITDA'], roles: ['Billing Analyst', 'Finance Mgr', 'COO / CEO'] },
    ],
  },
  {
    id: 'ind-hosp',
    shortCode: 'HOSP',
    name: 'Hospital & Healthcare Operations',
    nameId: 'Rumah Sakit & Layanan Kesehatan',
    companyName: 'SENTRA MEDIKA HOSPITAL',
    tagline: 'ER wait times, ICU bed flow, pharmacy stockout, lab TAT, biomedical PM & BPJS claim integrity.',
    accent: '#0284C7',
    blockCountLabel: '268 blocks',
    scenarioCountLabel: '104 scenarios',
    divisions: [
      { id: 'ER', name: 'ER, Triage & Ambulance', territory: 'shop_floor', domain: 'supply_warehouse', subUnits: ['Triage Bay', 'Resus Room', 'Ambulance Dispatch'], assets: ['Monitor ER-12', 'Defib DF-04', 'Amb GPS A-06'], signals: ['WAIT_MIN', 'LWBS_PCT', 'TRIAGE_ESI', 'AMB_RESP_M'], systems: ['HIS-ER', 'DISPATCH-AM'], datasets: ['DS-ER-VISIT', 'DS-TRIAGE-LOG'], kpis: ['KPI-ER-WAIT', 'KPI-DOOR-DOC'], roles: ['ER Nurse', 'Charge Nurse', 'ER Director'] },
      { id: 'ICU', name: 'ICU, OR & Inpatient Beds', territory: 'shop_floor', domain: 'filling_packaging', subUnits: ['Operating Rooms', 'ICU Pods', 'Bed Management'], assets: ['Ventilator V-18', 'OR Table OT-6', 'Bed Sensor B-120'], signals: ['BED_OCC_PCT', 'OR_TURN_M', 'ALOS_DAYS', 'CODE_BLUE'], systems: ['EHR-CLIN', 'OR-SCHED'], datasets: ['DS-BED-FLOW', 'DS-OR-UTIL'], kpis: ['KPI-OR-UTIL', 'KPI-ALOS'], roles: ['ICU Nurse', 'OR Coordinator', 'Head of Nursing'] },
      { id: 'PHAR', name: 'Pharmacy & Cold Meds', territory: 'shop_floor', domain: 'water_treatment', subUnits: ['Central Dispense', 'Vaccine Fridge', 'Narcotics Vault'], assets: ['Med Fridge MF-5', 'Auto Disp AD-3', 'Barcode BC-9'], signals: ['STOCKOUT_CNT', 'FRIDGE_TEMP_C', 'EXPIRY_DAYS', 'DISP_MIN'], systems: ['PHIS-MED', 'TEMP-IOT'], datasets: ['DS-RX-ORDER', 'DS-DRUG-LOT'], kpis: ['KPI-FILL-RATE', 'KPI-EXP-WASTE'], roles: ['Pharm Tech', 'Shift Pharm', 'Chief Pharm'] },
      { id: 'LAB', name: 'Lab & Radiology (PACS)', territory: 'shop_floor', domain: 'quality_lab', subUnits: ['Chem/Hemato Lab', 'CT/MRI Imaging', 'Blood Bank'], assets: ['Analyzer LA-04', 'CT Scanner CT-2', 'MRI Unit MR-1'], signals: ['TAT_MIN', 'CRIT_VAL_M', 'SCAN_QUEUE', 'QC_DRIFT'], systems: ['LIS-LAB', 'PACS-RAD'], datasets: ['DS-LAB-TAT', 'DS-RAD-STUDY'], kpis: ['KPI-LAB-TAT', 'KPI-SCAN-UTIL'], roles: ['Lab Analyst', 'Rad Tech', 'Head of Diag'] },
      { id: 'BME', name: 'Biomedical & Facilities', territory: 'shop_floor', domain: 'maintenance_reliability', subUnits: ['Med Device PM', 'O2/Vac Plant', 'Backup GenSet'], assets: ['O2 Tank O-01', 'UPS Core U-02', 'Cal Sim CS-4'], signals: ['O2_BAR', 'CAL_OVERDUE', 'MTTR_H', 'GEN_READY'], systems: ['CMMS-BIOMED', 'BMS-HOSP'], datasets: ['DS-BME-PM', 'DS-MEDGAS'], kpis: ['KPI-BME-COMP', 'KPI-SAFE-UTIL'], roles: ['Biomed Tech', 'Facility SPV', 'Infra Director'] },
      { id: 'QUAL', name: 'Patient Safety & KARS', territory: 'top_floor', domain: 'data_sovereignty', subUnits: ['Infection Ctrl', 'Sentinel Review', 'Accreditation'], assets: ['Audit App Q-1', 'Hand Hyg HH-8', 'Incident DB I-1'], signals: ['HAI_RATE', 'MED_ERR_CNT', 'FALL_RATE', 'KARS_SCORE'], systems: ['QMS-SAFETY', 'EHR-AUDIT'], datasets: ['DS-INC-REPORT', 'DS-KARS-GAP'], kpis: ['KPI-ZERO-HARM', 'KPI-NPS-PAT'], roles: ['Safety Nurse', 'IPC Lead', 'Medical Dir'] },
      { id: 'SCM', name: 'Medical Supply & Vendor', territory: 'business', domain: 'supply_warehouse', subUnits: ['Implant Consign', 'CSSD Sterile', 'PO Procurement'], assets: ['CSSD Autoc AC-3', 'RFID Cab RC-6', 'ERP PO P-1'], signals: ['STERILE_OK', 'PAR_STOCK_D', 'PRICE_VAR', 'EXPIRY_VAL'], systems: ['ERP-SUPPLY', 'CSSD-TRACK'], datasets: ['DS-PO-DEVICE', 'DS-CSSD-LOT'], kpis: ['KPI-INV-DAYS', 'KPI-CSSD-PASS'], roles: ['CSSD Tech', 'Procurement SPV', 'SCM Head'] },
      { id: 'REV', name: 'Revenue Cycle & BPJS Claims', territory: 'business', domain: 'commercial_finance', subUnits: ['INA-CBG Coding', 'Claim Denial', 'Hospital P&L'], assets: ['Claim Hub C-1', 'ERP Fin E-1', 'Exec BI B-2'], signals: ['DENIAL_PCT', 'AR_DAYS', 'REIMB_GAP', 'EBITDA_PCT'], systems: ['HIS-BILLING', 'ERP-FIN'], datasets: ['DS-CLAIM-BPJS', 'DS-DEPT-PNL'], kpis: ['KPI-CLAIM-OK', 'KPI-AR-DAYS'], roles: ['Claim Coder', 'Revenue Mgr', 'Hospital CEO'] },
    ],
  },
];

const workspaceCache = new Map<string, BuiltIndustryWorkspace>();

function buildAdjacencyAndChildren(nodes: GraphNode[], edges: GraphEdge[]) {
  const nodeMap = new Map<string, GraphNode>();
  const childrenMap = new Map<string, string[]>();
  const adjacencyMap = new Map<string, { neighborId: string; edge: GraphEdge; dir: 'out' | 'in' }[]>();

  for (const n of nodes) {
    nodeMap.set(n.id, n);
    childrenMap.set(n.id, []);
    adjacencyMap.set(n.id, []);
  }
  for (const e of edges) {
    if (e.isPrimaryHierarchy && e.relation === 'contains') {
      childrenMap.get(e.source)?.push(e.target);
    }
    adjacencyMap.get(e.source)?.push({ neighborId: e.target, edge: e, dir: 'out' });
    adjacencyMap.get(e.target)?.push({ neighborId: e.source, edge: e, dir: 'in' });
  }
  return { nodeMap, childrenMap, adjacencyMap };
}

function makeMeta(owner: string, sourceSystem: string) {
  return {
    ownerDeptId: owner,
    stewardDeptId: `${owner} Lead`,
    sourceSystem,
    updateFrequency: 'Real-time / Shift',
    classification: 'Internal Operational' as const,
  };
}

export function buildIndustryWorkspace(industryId: string): BuiltIndustryWorkspace | null {
  const bp = INDUSTRY_WORKSPACE_CATALOG.find((x) => x.id === industryId);
  if (!bp || bp.isCanonicalAmdk) return null;

  const cached = workspaceCache.get(industryId);
  if (cached) return cached;

  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  const scenarios: IndustrialScenario[] = [];
  let edgeSeq = 1;
  const addEdge = (
    source: string,
    target: string,
    relation: EdgeRelation,
    isPrimaryHierarchy = false,
    isCrossDomain = false
  ) => {
    edges.push({
      id: `${bp.shortCode}-E-${edgeSeq++}`,
      source,
      target,
      relation,
      isPrimaryHierarchy,
      isCrossDomain,
      direction: 'directed',
    });
  };

  // Root + 3 Territories (SF, TF, BIZ) — identical architecture to main FACTORY site
  nodes.push({
    id: 'ROOT-FACTORY',
    label: bp.companyName,
    shortLabel: bp.shortCode,
    nodeClass: 'company',
    domain: 'data_sovereignty',
    territory: 'root',
    depth: 0,
    provenance: 'verified_reference',
    summary: `${bp.name} — ${bp.tagline}`,
    meta: makeMeta('Board / CEO', 'Enterprise Knowledge Graph'),
  });

  const zoneDefs: { id: string; territory: Exclude<TerritoryId, 'root'>; label: string; shortLabel: string; summary: string }[] = [
    { id: 'ZONE-SHOP-FLOOR', territory: 'shop_floor', label: 'SHOP FLOOR DIVISION', shortLabel: 'SHOP FLOOR', summary: 'Physical operations, assets, lines, sensors, utilities, and frontline execution.' },
    { id: 'ZONE-TOP-FLOOR', territory: 'top_floor', label: 'TOP FLOOR', shortLabel: 'TOP FLOOR', summary: 'Quality, governance, safety, executable scenarios, audit rules, and targets.' },
    { id: 'ZONE-BUSINESS', territory: 'business', label: 'BUSINESS', shortLabel: 'BUSINESS', summary: 'Supply chain, logistics, customer claims, commercial margins, and board KPIs.' },
  ];

  for (const z of zoneDefs) {
    nodes.push({
      id: z.id,
      label: z.label,
      shortLabel: z.shortLabel,
      nodeClass: 'territory',
      domain: z.territory === 'shop_floor' ? 'water_treatment' : z.territory === 'top_floor' ? 'data_sovereignty' : 'commercial_finance',
      territory: z.territory,
      parentId: 'ROOT-FACTORY',
      depth: 1,
      provenance: 'verified_reference',
      summary: z.summary,
      meta: makeMeta('COO', 'Canonical Blueprint'),
    });
    addEdge('ROOT-FACTORY', z.id, 'contains', true, false);
  }

  const divNodeIds: string[] = [];
  const zoneForTerritory = (t: Exclude<TerritoryId, 'root'>) =>
    t === 'shop_floor' ? 'ZONE-SHOP-FLOOR' : t === 'top_floor' ? 'ZONE-TOP-FLOOR' : 'ZONE-BUSINESS';

  // Generate 268+ nodes across 8 divisions
  bp.divisions.forEach((div, dIdx) => {
    const deptId = `DEPT-${bp.shortCode}-${div.id}`;
    divNodeIds.push(deptId);
    const parentZone = zoneForTerritory(div.territory);

    nodes.push({
      id: deptId,
      label: div.name,
      shortLabel: div.name.length > 22 ? `${div.name.slice(0, 20)}…` : div.name,
      nodeClass: 'department',
      domain: div.domain,
      territory: div.territory,
      parentId: parentZone,
      depth: 2,
      provenance: 'verified_reference',
      summary: `${bp.name} division overseeing ${div.subUnits.join(', ')}.`,
      meta: makeMeta(div.roles[2], div.systems[0]),
    });
    addEdge(parentZone, deptId, 'contains', true, false);

    // 3 Sub-units
    const subIds: string[] = [];
    div.subUnits.forEach((su, i) => {
      const id = `SUB-${bp.shortCode}-${div.id}-${i + 1}`;
      subIds.push(id);
      nodes.push({
        id,
        label: su,
        shortLabel: su,
        nodeClass: 'subassembly',
        domain: div.domain,
        territory: div.territory,
        parentId: deptId,
        depth: 3,
        provenance: 'verified_reference',
        summary: `Operational sub-unit inside ${div.name}.`,
        meta: makeMeta(div.roles[1], div.systems[0]),
      });
      addEdge(deptId, id, 'contains', true, false);
    });

    // 3 Physical Assets
    const assetIds: string[] = [];
    div.assets.forEach((as, i) => {
      const id = `AST-${bp.shortCode}-${div.id}-${i + 1}`;
      assetIds.push(id);
      nodes.push({
        id,
        label: as,
        shortLabel: as,
        nodeClass: 'machine',
        domain: div.domain,
        territory: div.territory,
        parentId: subIds[i % subIds.length],
        depth: 4,
        provenance: 'validated',
        summary: `Primary physical asset in ${div.name} feeding telemetry to ${div.systems[0]}.`,
        meta: makeMeta(div.roles[0], div.systems[0]),
      });
      addEdge(subIds[i % subIds.length], id, 'contains', true, false);
    });

    // 4 Sensors / Signals
    const sigIds: string[] = [];
    div.signals.forEach((sg, i) => {
      const id = `SIG-${bp.shortCode}-${div.id}-${i + 1}`;
      sigIds.push(id);
      nodes.push({
        id,
        label: sg,
        shortLabel: sg,
        nodeClass: 'instrument',
        domain: div.domain,
        territory: div.territory,
        parentId: assetIds[i % assetIds.length],
        depth: 5,
        provenance: 'validated',
        summary: `Live sensor/variable ${sg} captured from ${div.assets[i % div.assets.length]}.`,
        meta: makeMeta(div.roles[0], div.systems[0]),
      });
      addEdge(assetIds[i % assetIds.length], id, 'contains', true, false);
      addEdge(id, assetIds[i % assetIds.length], 'measures', false, false);
    });

    // 2 Systems / Tools
    const sysIds: string[] = [];
    div.systems.forEach((sy, i) => {
      const id = `SYS-${bp.shortCode}-${div.id}-${i + 1}`;
      sysIds.push(id);
      nodes.push({
        id,
        label: sy,
        shortLabel: sy,
        nodeClass: 'source_system',
        domain: div.domain,
        territory: div.territory,
        parentId: deptId,
        depth: 3,
        provenance: 'validated',
        summary: `Enterprise / OT software system supporting ${div.name}.`,
        meta: makeMeta(div.roles[2], sy),
      });
      addEdge(deptId, id, 'contains', true, false);
    });

    // 2 Datasets
    const dsIds: string[] = [];
    div.datasets.forEach((ds, i) => {
      const id = `DS-${bp.shortCode}-${div.id}-${i + 1}`;
      dsIds.push(id);
      nodes.push({
        id,
        label: ds,
        shortLabel: ds,
        nodeClass: 'dataset',
        domain: div.domain,
        territory: div.territory,
        parentId: sysIds[i % sysIds.length],
        depth: 4,
        provenance: 'validated',
        summary: `Canonical dataset ${ds} aggregated inside ${div.systems[i % div.systems.length]}.`,
        meta: makeMeta(div.roles[1], div.systems[i % div.systems.length]),
      });
      addEdge(sysIds[i % sysIds.length], id, 'contains', true, false);
      addEdge(sigIds[i * 2], id, 'records', false, false);
      addEdge(sigIds[i * 2 + 1], id, 'records', false, false);
    });

    // 2 KPIs
    const kpiIds: string[] = [];
    div.kpis.forEach((kp, i) => {
      const id = `KPI-${bp.shortCode}-${div.id}-${i + 1}`;
      kpiIds.push(id);
      nodes.push({
        id,
        label: kp,
        shortLabel: kp,
        nodeClass: 'kpi',
        domain: div.domain,
        territory: div.territory,
        parentId: deptId,
        depth: 3,
        provenance: 'verified_reference',
        summary: `Executive KPI governing ${div.name} performance.`,
        meta: makeMeta(div.roles[2], div.systems[0]),
      });
      addEdge(deptId, id, 'contains', true, false);
      addEdge(dsIds[i % dsIds.length], id, 'contributes_to', false, false);
    });

    // 3 Job Roles
    const roleIds: string[] = [];
    div.roles.forEach((rl, i) => {
      const id = `ROLE-${bp.shortCode}-${div.id}-${i + 1}`;
      roleIds.push(id);
      nodes.push({
        id,
        label: rl,
        shortLabel: rl,
        nodeClass: 'job_role',
        domain: div.domain,
        territory: div.territory,
        parentId: deptId,
        depth: 3,
        provenance: 'verified_reference',
        summary: `Accountable role (${['Frontline', 'Supervisory', 'Executive'][i]}) in ${div.name}.`,
        meta: makeMeta(div.roles[2], 'HR / RACI'),
      });
      addEdge(deptId, id, 'contains', true, false);
      addEdge(id, i === 2 ? kpiIds[0] : assetIds[i % assetIds.length], i === 2 ? 'owns' : 'operates', false, false);
    });

    // 13 Scenarios per division -> 104 total executable scenarios!
    SCENARIO_ARCHETYPES.forEach((arch, sIdx) => {
      const num = dIdx * SCENARIO_ARCHETYPES.length + sIdx + 1;
      const scId = `${bp.shortCode}-${String(num).padStart(3, '0')}`;
      const assetName = div.assets[sIdx % div.assets.length];
      const sigName = div.signals[sIdx % div.signals.length];
      const kpiName = div.kpis[sIdx % div.kpis.length];
      const contribDiv = bp.divisions[(dIdx + 1 + (sIdx % 3)) % bp.divisions.length];
      const contribDeptId = `DEPT-${bp.shortCode}-${contribDiv.id}`;

      const scNodeId = `SCNODE-${scId}`;
      nodes.push({
        id: scNodeId,
        label: `${scId}: ${div.name.split(' ')[0]} · ${arch.label.split(' ')[0]}`,
        shortLabel: `${scId} · ${arch.label.slice(0, 14)}`,
        nodeClass: 'scenario',
        domain: div.domain,
        territory: 'top_floor',
        parentId: 'ZONE-TOP-FLOOR',
        depth: 2,
        provenance: 'validated',
        summary: arch.questionTpl(div.name, assetName, sigName, kpiName),
        meta: makeMeta(div.roles[2], div.systems[0]),
      });
      addEdge('ZONE-TOP-FLOOR', scNodeId, 'contains', true, false);
      addEdge(scNodeId, deptId, 'evidences', false, div.territory !== 'top_floor');
      addEdge(scNodeId, contribDeptId, 'correlates_with', false, true);
      addEdge(scNodeId, assetIds[sIdx % assetIds.length], 'monitors', false, div.territory !== 'top_floor');
      addEdge(scNodeId, dsIds[sIdx % dsIds.length], 'derived_from', false, div.territory !== 'top_floor');
      addEdge(scNodeId, kpiIds[sIdx % kpiIds.length], 'affects', false, div.territory !== 'top_floor');
      addEdge(scNodeId, roleIds[sIdx < 3 ? 0 : sIdx < 7 ? 1 : 2], 'supports_decision', false, div.territory !== 'top_floor');

      scenarios.push({
        id: scId,
        title: `${div.name}: ${arch.label}`,
        question: arch.questionTpl(div.name, assetName, sigName, kpiName),
        domain: div.domain,
        category: `${div.name} · ${arch.level}`,
        industrialContext: `${bp.companyName} (${bp.name}) integrating ${div.systems.join(' + ')} across ${div.name} & ${contribDiv.name}.`,
        triggerEvent: arch.triggerTpl(sigName),
        responsibleDeptId: deptId,
        contributingDeptIds: [contribDeptId],
        equipmentIds: [assetIds[sIdx % assetIds.length]],
        datasetIds: [dsIds[sIdx % dsIds.length], dsIds[(sIdx + 1) % dsIds.length]],
        requiredFields: ['timestamp_utc', 'asset_id', sigName.toLowerCase(), kpiName.toLowerCase()],
        units: [arch.unit, 'UTC'],
        sourceSystems: [...div.systems],
        integrationKeys: ['lot_id', 'asset_id', 'shift_date'],
        joinLogic: `Time-aligned join on ${sigName} & ${div.datasets[0]} linked to ${contribDiv.datasets[0]}.`,
        dataOwnership: `${div.name} (${arch.level})`,
        dataClassification: sIdx >= 11 ? 'Restricted OT / Critical' : 'Internal Operational',
        dqChecks: ['Timestamp NTP drift < 2s', 'Zero null readings', 'Unit consistency validated'],
        analyticalMethod: arch.label,
        calculationLogic: `Deterministic ${bp.shortCode} evaluation over ${arch.paramLabel} = ${arch.paramDefault} ${arch.unit}.`,
        assumptions: ['Baseline seeded from conceptual plant blueprint', 'Physical inspection confirms sensor health'],
        alternativeHypotheses: [
          `Calibration bias on ${sigName}`,
          `Cross-shift handover delay from ${contribDiv.name}`,
          'Raw material or utility quality variation',
        ],
        downstreamImpacts: [`Direct impact on ${kpiName}`, `Secondary spillover into ${contribDiv.kpis[0]}`],
        affectedKpiIds: [kpiIds[sIdx % kpiIds.length]],
        decisionAuthority: `${div.roles[2]} / COO`,
        validationProcedure: `Verify ${assetName} locally, reconcile ${div.systems[0]} vs logbook, then close CAPA.`,
        engineType: ENGINE_CYCLE[arch.engineIdx % ENGINE_CYCLE.length],
        seedOffset: 100 + num * 7,
        parameters: [
          {
            key: 'threshold',
            label: arch.paramLabel,
            unit: arch.unit,
            min: arch.paramMin,
            max: arch.paramMax,
            step: arch.paramMax > 20 ? 1 : 0.05,
            defaultValue: arch.paramDefault,
          },
          {
            key: 'windowDays',
            label: 'Analysis Window',
            unit: 'days',
            min: 7,
            max: 90,
            step: 1,
            defaultValue: 30,
          },
        ],
      });
    });
  });

  // Add rich cross-division links so Shop Floor <-> Top Floor <-> Business Data Flow shines immediately
  for (let i = 0; i < divNodeIds.length; i++) {
    const next = divNodeIds[(i + 1) % divNodeIds.length];
    const far = divNodeIds[(i + 3) % divNodeIds.length];
    addEdge(divNodeIds[i], next, 'transfers', false, true);
    addEdge(divNodeIds[i], far, 'supports_decision', false, true);
  }

  const { nodeMap, childrenMap, adjacencyMap } = buildAdjacencyAndChildren(nodes, edges);
  const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();

  const built: BuiltIndustryWorkspace = {
    blueprint: bp,
    graph: {
      nodes,
      edges,
      nodeMap,
      childrenMap,
      adjacencyMap,
      buildTimeMs: Math.round(t1 - t0),
    },
    scenarios,
  };

  workspaceCache.set(industryId, built);
  return built;
}
