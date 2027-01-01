export type FactoryDivision =
  // Shop Floor (SF)
  | 'Production & Bottling'
  | 'Water Treatment & Process'
  | 'Quality & Lab (QA/QC)'
  | 'Maintenance & Reliability'
  // Top Floor (TF)
  | 'PPIC, Warehouse & Logistics'
  | 'Utilities & EHS'
  | 'Finance & Cost Accounting'
  | 'Executive & Data Governance'
  // Business (BIZ)
  | 'Sales & Key Accounts'
  | 'Procurement & Suppliers'
  | '3PL & Customer Claims'
  | 'Commercial & OEM Contracts';

export type ResponsibilityLevel =
  | 'Staff / Operator'
  | 'Senior Staff'
  | 'Supervisor'
  | 'Assistant Manager'
  | 'Manager'
  | 'General Manager'
  | 'Head of Factory'
  | 'COO'
  | 'CEO';

export const RESPONSIBILITY_ORDER: ResponsibilityLevel[] = [
  'CEO',
  'COO',
  'Head of Factory',
  'General Manager',
  'Manager',
  'Assistant Manager',
  'Supervisor',
  'Senior Staff',
  'Staff / Operator',
];

export const DIVISION_ZONE_MAP: Record<FactoryDivision, 'shop_floor' | 'top_floor' | 'business'> = {
  'Production & Bottling': 'shop_floor',
  'Water Treatment & Process': 'shop_floor',
  'Quality & Lab (QA/QC)': 'shop_floor',
  'Maintenance & Reliability': 'shop_floor',
  'PPIC, Warehouse & Logistics': 'top_floor',
  'Utilities & EHS': 'top_floor',
  'Finance & Cost Accounting': 'top_floor',
  'Executive & Data Governance': 'top_floor',
  'Sales & Key Accounts': 'business',
  'Procurement & Suppliers': 'business',
  '3PL & Customer Claims': 'business',
  'Commercial & OEM Contracts': 'business',
};

export const ALL_FACTORY_DIVISIONS: FactoryDivision[] = [
  'Production & Bottling',
  'Water Treatment & Process',
  'Quality & Lab (QA/QC)',
  'Maintenance & Reliability',
  'PPIC, Warehouse & Logistics',
  'Utilities & EHS',
  'Finance & Cost Accounting',
  'Executive & Data Governance',
  'Sales & Key Accounts',
  'Procurement & Suppliers',
  '3PL & Customer Claims',
  'Commercial & OEM Contracts',
];

export interface FactoryJobDesk {
  id: string;
  title: string;
  titleId: string;
  division: FactoryDivision;
  level: ResponsibilityLevel;
  tierOrder: number; // 1 (CEO) to 9 (Operator)
  deptId: string;
  reportsTo: string;
  manages: string;
  mission: string;
  dailyRoutine: string[];
  weeklyDuties: string[];
  kpis: string[];
  decisionAuthority: string;
  toolsSystems: string[];
  requiredDataLogs: string[];
  commonFailureModes: string[];
  escalationTriggers: string[];
}

export const FACTORY_JOB_DESKS: FactoryJobDesk[] = [
  // EXECUTIVE & GOVERNANCE
  {
    id: 'JD-CEO',
    title: 'Chief Executive Officer (CEO)',
    titleId: 'Direktur Utama (CEO)',
    division: 'Executive & Data Governance',
    level: 'CEO',
    tierOrder: 1,
    deptId: 'DEPT-BOARD',
    reportsTo: 'Board of Commissioners / Shareholders',
    manages: 'COO, CFO, Commercial Director, Head of Corporate Governance',
    mission: 'Protects long-term company profitability, water-source license sustainability, brand trust, and strategic capital allocation.',
    dailyRoutine: [
      'Review morning executive pulse: net revenue, plant availability, zero food-safety incidents',
      'Check critical escalations affecting brand recall, SIPA permit, or key retail accounts',
    ],
    weeklyDuties: [
      'Chair executive business review reconciling production output vs gross margin',
      'Approve major CapEx investments (new lines, RO skids, solar rooftop, ERP modernization)',
      'Validate quarterly ESG & aquifer replenishment commitments',
    ],
    kpis: ['EBITDA Margin (%)', 'Brand Trust / Zero Recall Events', 'ROIC (%)', 'SIPA Permit Compliance (%)'],
    decisionAuthority: 'Final approval for CapEx > Rp 2B, public recall statements, pricing policy, and multi-site expansion.',
    toolsSystems: ['Executive BI Dashboard', 'ERP Financial Suite', 'Boardroom Deck', 'Risk Register'],
    requiredDataLogs: ['Monthly P&L', 'EBITDA Variance Bridge', 'Mock Recall Readiness Audit', 'ESG Water Ratio Summary'],
    commonFailureModes: [
      'Deciding expansion on unverified spreadsheet forecasts instead of live line capacity',
      'Slow executive awareness of creeping quality or aquifer depletion risk',
    ],
    escalationTriggers: ['Product recall or BPOM/SNI non-conformance', 'Gross margin drop > 3% MoM', 'SIPA extraction > 95% quota'],
  },
  {
    id: 'JD-COO',
    title: 'Chief Operating Officer (COO)',
    titleId: 'Direktur Operasional (COO)',
    division: 'Executive & Data Governance',
    level: 'COO',
    tierOrder: 2,
    deptId: 'DEPT-BOARD',
    reportsTo: 'CEO',
    manages: 'Head of Factory, Supply Chain Director, Engineering & Quality Directors',
    mission: 'Aligns multi-division plant output, OT/IT data integrity, supply continuity, and unit conversion cost across the entire value chain.',
    dailyRoutine: [
      'Review OTIF delivery SLA, plant-wide OEE, top 3 downtime losses, and stockout warnings',
      'Resolve cross-department trade-offs between Sales rush orders and Maintenance PM windows',
    ],
    weeklyDuties: [
      'Run S&OP alignment meeting balancing forecast vs machine & resin/preform supply',
      'Audit truth collisions between Shop Floor counts, Warehouse WMS, and Finance COGS',
      'Track top 5 SPOF bottlenecks and remediation deadlines',
    ],
    kpis: ['Plant-Wide OEE (%)', 'OTIF Delivery (%)', 'Conversion Cost per 1,000 Bottles (IDR)', 'Data Sovereignty Score (%)'],
    decisionAuthority: 'Approves production reallocations, emergency supplier onboarding, CapEx Rp 500M–2B, and cross-plant SLA changes.',
    toolsSystems: ['ERP-SAP', 'MES Analytics', 'Sovereignty Fusion Engine', 'S&OP Planning Suite'],
    requiredDataLogs: ['Cross-Line OEE Bridge', 'Supplier OTIF & Claim Ledger', 'COGS Variance Report', 'SPOF Risk Register'],
    commonFailureModes: [
      'Conflicting KPIs causing Sales to break frozen production plans',
      'Hidden overtime & energy peak costs eroding operating profit',
    ],
    escalationTriggers: ['OTIF drops below 92%', 'Unplanned stoppage > 6 hours on primary line', 'Major customer claim > Rp 50M'],
  },
  {
    id: 'JD-HOF',
    title: 'Head of Factory / Plant Director',
    titleId: 'Kepala Pabrik (Head of Factory)',
    division: 'Executive & Data Governance',
    level: 'Head of Factory',
    tierOrder: 3,
    deptId: 'DEPT-PLANT',
    reportsTo: 'COO',
    manages: 'GM Operations, Production Mgr, QA/QC Mgr, Maintenance Mgr, PPIC Mgr, Utility/EHS Mgr',
    mission: 'Accountable for safe, food-grade, on-cost, on-time execution of daily bottling operations inside one site.',
    dailyRoutine: [
      'Lead 08:00 Tier-3 morning stand-up (SQDCME: Safety, Quality, Delivery, Cost, Morale, Environment)',
      'Gemba walk through Water Room, Filling Hall, Packing, and Loading Dock',
      'Sign off critical quarantine holds, emergency overtime, or line recovery plans',
    ],
    weeklyDuties: [
      'Review Pareto top-5 downtime losses and verify root-cause permanence',
      'Chair weekly food-safety HACCP & audit readiness checkpoint',
      'Balance utility bills (PLN peak tariff, water ratio) with shift schedule',
    ],
    kpis: ['Total Case Output vs Plan (%)', 'Zero LTI Safety Days', 'Right-First-Time Quality (%)', 'Water Ratio (L/L)', 'Energy kWh/1k btl'],
    decisionAuthority: 'Halt/release suspect batches, approve plant OpEx/overtime, enforce LOTO/GMP shutdowns, approve local spares < Rp 250M.',
    toolsSystems: ['MES Tier-3 Board', 'SCADA Overview', 'CMMS', 'LIMS Release Dashboard', 'ERP Production Module'],
    requiredDataLogs: ['Daily Tier-3 SQDCME Pack', 'Shift Handover Summary', 'Non-Conformance Hold Log', 'PLN Peak Load Log'],
    commonFailureModes: [
      'Spending meetings arguing about whose Excel sheet is right',
      'Accepting temporary workarounds instead of permanent engineering fixes',
    ],
    escalationTriggers: ['Any safety near-miss with LOTO bypass', 'Microbiology/Ozone spec breach', 'Water recovery < 68%'],
  },
  {
    id: 'JD-GM-OPS',
    title: 'General Manager Operations',
    titleId: 'General Manager Operasional',
    division: 'Executive & Data Governance',
    level: 'General Manager',
    tierOrder: 4,
    deptId: 'DEPT-PLANT',
    reportsTo: 'Head of Factory / COO',
    manages: 'Department Managers (Production, Maintenance, PPIC, Warehouse)',
    mission: 'Translates annual plant targets into quarterly productivity, SMED changeover, reliability, and labor efficiency programs.',
    dailyRoutine: [
      'Compare Shift A vs B vs C throughput, scrap %, and changeover minutes',
      'Clear inter-department escalations blocking today’s filling schedule',
    ],
    weeklyDuties: [
      'Approve rolling 4-week maintenance shutdown windows and labor roster',
      'Audit material yield variances (preforms, caps, labels, cartons)',
    ],
    kpis: ['Line Utilization (%)', 'SMED Changeover Time (min)', 'Scrap & Rework Rate (%)', 'Labor Output (cases/man-hr)'],
    decisionAuthority: 'Approves shift roster changes, cross-line SKU moves, and maintenance shutdown windows.',
    toolsSystems: ['MES OEE Module', 'ERP MRP', 'Power BI Ops Suite', 'Workforce Roster Tool'],
    requiredDataLogs: ['Shift Benchmarking Sheet', 'Material Yield Variance', 'Changeover Loss Log', 'Overtime Ledger'],
    commonFailureModes: [
      'Uncalibrated shift targets masking true machine speed losses',
      'Skipping planned cleaning/PM to chase short-term volume',
    ],
    escalationTriggers: ['Shift variance > 8% for 3 straight days', 'Overtime budget > 110% of plan'],
  },

  // PRODUCTION & BOTTLING
  {
    id: 'JD-MGR-PROD',
    title: 'Production Manager',
    titleId: 'Manajer Produksi',
    division: 'Production & Bottling',
    level: 'Manager',
    tierOrder: 5,
    deptId: 'DEPT-FIL',
    reportsTo: 'GM Operations / Head of Factory',
    manages: 'Assistant Production Managers, Shift Supervisors, Line Leaders',
    mission: 'Delivers daily SKU bottling volume across Lines 1–3 at target speed, fill accuracy, and minimal scrap with zero safety compromise.',
    dailyRoutine: [
      'Review prior 24h line output, micro-stoppages, cap/preform waste, and Cpk fill weight',
      'Assign line priorities and confirm material staging with PPIC & Warehouse',
    ],
    weeklyDuties: [
      'Lead 5-Why / Fault Tree reviews for any unplanned stop > 30 minutes',
      'Coach supervisors on standardized shift handover & operator skill matrix',
    ],
    kpis: ['Line OEE (%)', 'Scrap % (Preform/Cap/Label)', 'Schedule Attainment (%)', 'Fill Volume Cpk'],
    decisionAuthority: 'Reassigns crews between lines, approves short-term overtime, initiates Maintenance work orders.',
    toolsSystems: ['MES Production', 'HMI/SCADA Trends', 'Andon Escalation Board', 'Skill Matrix'],
    requiredDataLogs: ['Hourly Line Output Log', 'Downtime Reason Codes', 'Scrap Weighing Sheet', 'Shift Handover Sign-Off'],
    commonFailureModes: [
      'Logging vague downtime reason "Other" so true root cause vanishes',
      'Operators running fast with dirty sensors causing hidden label/cap rejects',
    ],
    escalationTriggers: ['Fill Cpk < 1.33', 'Line stops > 45 min without ETA', 'Preform waste > 1.2%'],
  },
  {
    id: 'JD-AMGR-PROD',
    title: 'Assistant Production Manager',
    titleId: 'Asisten Manajer Produksi',
    division: 'Production & Bottling',
    level: 'Assistant Manager',
    tierOrder: 6,
    deptId: 'DEPT-FIL',
    reportsTo: 'Production Manager',
    manages: 'Shift Supervisors (Blow, Fill, Cap, Pack) & Line Captains',
    mission: 'Coordinates rapid SKU changeovers, startup checklists, and real-time bottleneck balancing between Blow Molding, Filling, and Palletizing.',
    dailyRoutine: [
      'Verify line startup readiness: raw material lots, recipe setpoints, QC first-piece approval',
      'Audit mid-shift scrap bins and enforce real-time counter reconciliation',
    ],
    weeklyDuties: [
      'Time-study changeovers and run SMED workshops to cut idle minutes',
      'Update SOP visual boards and verify temporary operator certification',
    ],
    kpis: ['Changeover Duration (min)', 'First-Hour Startup Yield (%)', 'Unaccounted Scrap Variance (%)'],
    decisionAuthority: 'Stops line for quality drift, requests immediate technician intervention, approves lot changeover.',
    toolsSystems: ['MES Job Dispatch', 'Recipe HMI', 'Barcode Lot Scanner', 'Visual SOP System'],
    requiredDataLogs: ['Changeover Checklist', 'First-Piece Release Log', 'Lot Consumption Scan'],
    commonFailureModes: [
      'Forgotten mold cavity tuning after SKU changeover causing thin bottle base',
      'Unscanned cap/preform lot swaps breaking traceability',
    ],
    escalationTriggers: ['Changeover exceeds standard by > 15 min', 'Two consecutive lot-scan mismatches'],
  },
  {
    id: 'JD-SPV-PROD',
    title: 'Shift Production Supervisor',
    titleId: 'Supervisor Produksi (Shift)',
    division: 'Production & Bottling',
    level: 'Supervisor',
    tierOrder: 7,
    deptId: 'DEPT-FIL',
    reportsTo: 'Assistant Production Manager',
    manages: '8–18 Machine Operators & Packers per shift',
    mission: 'Runs one 8-hour shift smoothly: safety briefing, accurate hourly counts, fast micro-stop recovery, and honest handover notes.',
    dailyRoutine: [
      'Conduct 5-minute pre-shift toolbox talk (safety, SKU target, yesterday’s issue)',
      'Log hourly good cases, rejects, micro-stops, and material lot numbers',
      'Walk outgoing-to-incoming handover directly at the machine with next shift supervisor',
    ],
    weeklyDuties: [
      'Audit PPE/LOTO compliance and spot-check cleaning logs',
      'Train new temporary staff on critical reject inspection points',
    ],
    kpis: ['Shift Output vs Target (%)', 'Hourly Log Completeness (%)', 'Micro-Stop Count', 'Handover On-Time (%)'],
    decisionAuthority: 'Reallocates operators inside line, triggers stop-the-line for unsafe/defective output, logs urgent CMMS ticket.',
    toolsSystems: ['MES Line Terminal', 'Shift Logbook / Tablet', 'Barcode Scanner', 'Andon Pager'],
    requiredDataLogs: ['Hourly Output Sheet', 'Downtime Timestamp Log', 'Reject Bin Count', 'Handover Notes'],
    commonFailureModes: [
      'Filling hourly logs from memory at end of shift instead of real time',
      'Verbal-only shift handover losing critical abnormal vibration/leak clues',
    ],
    escalationTriggers: ['3+ repeat jams on same conveyor/starwheel in 1 hour', 'Safety door interlock issue'],
  },
  {
    id: 'JD-OP-FILL',
    title: 'Filling & Capping Line Operator',
    titleId: 'Operator Mesin Filling & Capping',
    division: 'Production & Bottling',
    level: 'Staff / Operator',
    tierOrder: 9,
    deptId: 'DEPT-FIL',
    reportsTo: 'Shift Production Supervisor',
    manages: 'Assigned Filler/Capper Monoblock Station',
    mission: 'Keeps the filling monoblock clean, safely guarded, fed with approved materials, and producing sealed, accurately filled bottles.',
    dailyRoutine: [
      'Pre-start check: filler bowl pressure, rinse nozzles, guard switches, CIP confirmation tag',
      'Check sample bottle fill height, cap torque & date code every 30 minutes',
      'Immediately isolate dented/leaking bottles and enter real stop reason on HMI',
    ],
    weeklyDuties: [
      'Execute Autonomous Maintenance (AM Step 1–2): clean, inspect, tighten loose guides',
      'Flag abnormal noises, cap chutes jamming, or wet floor drips early',
    ],
    kpis: ['Line Station Uptime (%)', 'Visual Check Compliance (%)', 'Zero Guard-Bypass Incidents'],
    decisionAuthority: 'Presses emergency stop for safety/defect hazard; escalates abnormal torque/fill immediately to Supervisor.',
    toolsSystems: ['Machine HMI Panel', 'Torque Gauge', 'Manual Checksheet / Tablet', 'Date Coder'],
    requiredDataLogs: ['30-Min Torque & Fill Check', 'Reject Count', 'Lot Number Sticker Log'],
    commonFailureModes: [
      'Skipping cap torque check during rush leaving loose caps for retail leak claims',
      'Taping or bypassing safety door switch to clear minor jams faster',
    ],
    escalationTriggers: ['Underfill > 2 bottles in a sample', 'Torque out of spec', 'Any leak near capping head'],
  },

  // WATER TREATMENT & PROCESS
  {
    id: 'JD-MGR-WT',
    title: 'Water Treatment & Process Manager',
    titleId: 'Manajer Pengolahan Air (Water Treatment)',
    division: 'Water Treatment & Process',
    level: 'Manager',
    tierOrder: 5,
    deptId: 'DEPT-WT',
    reportsTo: 'Head of Factory',
    manages: 'Water Supervisors, Process Technicians, CIP Specialists',
    mission: 'Guarantees uninterrupted food-safe treated water supply matching SNI/BPOM mineral & ozone standards while safeguarding raw aquifer yield.',
    dailyRoutine: [
      'Audit borewell drawdown, RO-01/RO-02 recovery %, ΔP trend, and UV/Ozone residual stability',
      'Reconcile raw water extracted vs treated water bottled (Water Mass Balance)',
    ],
    weeklyDuties: [
      'Schedule CIP membrane cleaning before ΔP exceeds 2.2 bar irreversible fouling limit',
      'Review antiscalant/caustic dosing cost and aquifer SIPA monthly submission',
    ],
    kpis: ['RO Recovery (%)', 'Water Ratio (L raw / L product)', 'Ozone In-Spec Time (%)', 'CIP First-Pass Pass Rate (%)'],
    decisionAuthority: 'Switches RO trains, authorizes CIP chemical wash, halts supply to filling if ozone/micro drops out of spec.',
    toolsSystems: ['SCADA Water Treatment', 'OT Historian', 'LIMS Interface', 'SIPA Compliance Log'],
    requiredDataLogs: ['RO Telemetry (ΔP, Flow, Conductivity)', 'CIP Cycle Log', 'Well Static Level', 'Ozone DPD Comparison'],
    commonFailureModes: [
      'Trusting drifted online ozone analyzer without daily lab DPD cross-check',
      'Delaying RO CIP until membrane fouling spikes pump kWh permanently',
    ],
    escalationTriggers: ['RO ΔP > 2.2 bar', 'Raw turbidity spike > 2.0 NTU', 'Ozone < 0.2 ppm or > 0.5 ppm'],
  },
  {
    id: 'JD-OP-WT',
    title: 'Water Treatment Operator',
    titleId: 'Operator Water Treatment / RO',
    division: 'Water Treatment & Process',
    level: 'Staff / Operator',
    tierOrder: 9,
    deptId: 'DEPT-WT',
    reportsTo: 'Water Treatment Supervisor',
    manages: 'Sand/Carbon Filters, Cartridge Housings, RO Skids, UV/Ozone Units',
    mission: 'Monitors pressure, flow, conductivity, and chemical tank levels hourly to keep pure water flowing smoothly to all filling lines.',
    dailyRoutine: [
      'Record pressure gauges, RO permeate flow, reject flow, and conductivity every 2 hours',
      'Check antiscalant & chlorine/ozone generator status; inspect cartridge filter ΔP',
      'Trigger scheduled backwash and verify final rinse conductivity returns to baseline',
    ],
    weeklyDuties: [
      'Swap 5 µm cartridge filters safely and log batch lot number',
      'Check brine/CIP chemical secondary containment for leaks',
    ],
    kpis: ['Log Accuracy (%)', 'Cartridge Changeover On-Time (%)', 'Backwash Water Discipline (m³/cycle)'],
    decisionAuthority: 'Executes standard backwash and alerts Supervisor/QA immediately on turbidity/odor/alarm deviations.',
    toolsSystems: ['SCADA-WT HMI', 'Conductivity Meter', 'DP Gauge', 'Chemical Dosing Skid'],
    requiredDataLogs: ['2-Hourly RO Sheet', 'Backwash Duration Log', 'Chemical Level Refill Log'],
    commonFailureModes: [
      'Running filter backwash too long wasting thousands of liters of raw water',
      'Not noticing slow antiscalant pump air-lock leading to membrane scaling',
    ],
    escalationTriggers: ['Permeate conductivity jumps > 15%', 'Ozone destruct alarm', 'Chemical tank < 20%'],
  },

  // QUALITY & LAB (QA/QC)
  {
    id: 'JD-MGR-QA',
    title: 'QA / QC & Food Safety Manager',
    titleId: 'Manajer QA/QC & Keamanan Pangan',
    division: 'Quality & Lab (QA/QC)',
    level: 'Manager',
    tierOrder: 5,
    deptId: 'DEPT-QA',
    reportsTo: 'Head of Factory',
    manages: 'Lab Analysts, QA Supervisors, Hygiene/Sanitation Inspectors, Halal/BPOM Officer',
    mission: 'Acts as independent guardian of consumer safety, SNI/BPOM/Halal compliance, supplier lot quality, and immutable batch release.',
    dailyRoutine: [
      'Approve/hold finished goods batches based on LIMS micro, ozone, torque & fill proofs',
      'Review customer complaint genealogy traces and supplier COA deviations',
    ],
    weeklyDuties: [
      'Verify calibration status of online sensors vs wet-chemistry lab DPD/pH standards',
      'Lead mock traceability drill (< 2 hour full backward & forward pallet trace)',
    ],
    kpis: ['Customer Complaint Rate (PPM)', 'Mock Recall Trace Time (min)', 'COA Reject Rate (%)', 'Audit Findings Open'],
    decisionAuthority: 'Independent veto to quarantine/block ANY production batch or supplier lot; cannot be overridden by Production.',
    toolsSystems: ['LIMS', 'QMS / CAPA Tracker', 'ERP Quality Hold', 'Traceability Graph'],
    requiredDataLogs: ['Lab Release Certificate', 'Online-vs-Lab Drift Log', 'CAPA Sheet', 'Supplier COA Ledger'],
    commonFailureModes: [
      'Paper lab records transcribed late allowing shipment before micro clearance',
      'Missing link between complaint code, warehouse pallet, and cap/preform supplier lot',
    ],
    escalationTriggers: ['Positive micro plate', 'Repeat customer leak complaint from same lot', 'Calibration overdue > 7 days'],
  },
  {
    id: 'JD-LAB-QA',
    title: 'QC Lab Analyst / In-Line Inspector',
    titleId: 'Analis Lab QC / Inspektor In-Line',
    division: 'Quality & Lab (QA/QC)',
    level: 'Senior Staff',
    tierOrder: 8,
    deptId: 'DEPT-QA',
    reportsTo: 'QA Supervisor',
    manages: 'Sampling Bench, Wet Chemistry, Torque/Drop Tests, Micro Incubator',
    mission: 'Executes accurate, unbiased physical, chemical, and microbiological sampling to catch defects before pallets leave the factory.',
    dailyRoutine: [
      'Run hourly DPD ozone titration, pH, TDS, conductivity, and sensory taste/odor checks',
      'Test cap removal torque, bottle wall thickness, and label/expiry legibility',
      'Enter results directly into LIMS with exact sample timestamp & batch code',
    ],
    weeklyDuties: [
      'Prepare reagents, verify zero-drift buffers, and log incubator temperatures',
    ],
    kpis: ['Sampling On-Time (%)', 'Lab Re-Test Variance (%)', 'LIMS Entry Timeliness (min)'],
    decisionAuthority: 'Flags red hold tag immediately on any out-of-spec sample and alerts QA Supervisor & Line Leader.',
    toolsSystems: ['LIMS Bench Client', 'DPD Photometer', 'Torque Tester', 'Vernier/Base Thickness Gauge'],
    requiredDataLogs: ['LIMS Raw Sample Record', 'Torque/Wall Check Sheet', 'Reagent Expiry Log'],
    commonFailureModes: [
      'Testing water sample 10 minutes after collection causing artificially low ozone reading',
      'Averaging bad & good torque values hiding one failing capping head (#7)',
    ],
    escalationTriggers: ['Any failed seal/drop test', 'Sensor vs lab ozone gap > 0.08 ppm'],
  },

  // MAINTENANCE & RELIABILITY
  {
    id: 'JD-MGR-MNT',
    title: 'Maintenance & Reliability Manager',
    titleId: 'Manajer Maintenance & Reliabilitas',
    division: 'Maintenance & Reliability',
    level: 'Manager',
    tierOrder: 5,
    deptId: 'DEPT-MAINT',
    reportsTo: 'Head of Factory',
    manages: 'Maintenance Supervisors, Mechanical/Electrical/Automation Techs, Spare Storekeeper',
    mission: 'Eliminates unplanned machine breakdowns through preventive maintenance, condition monitoring (vibration/thermal), and disciplined spare parts control.',
    dailyRoutine: [
      'Prioritize urgent breakdowns and verify root-cause coding on yesterday’s CMMS tickets',
      'Check critical spare stockout alerts (bearings, seals, servo drives, UV lamps)',
    ],
    weeklyDuties: [
      'Review repeat-failure Pareto (bad actor machines) and lock PM compliance > 90%',
      'Audit outside vendor repair warranty & PLC/HMI backup integrity',
    ],
    kpis: ['MTBF (hrs)', 'MTTR (min)', 'PM Compliance (%)', 'Unplanned Downtime (%)', 'MRO Stockout Events'],
    decisionAuthority: 'Locks out unsafe equipment (LOTO), approves emergency spare purchases, authorizes PM window deferral with Risk Sign-off.',
    toolsSystems: ['CMMS Core', 'Vibration/Thermal Analyzer', 'PLC Engineering Laptop', 'MRO ERP Inventory'],
    requiredDataLogs: ['CMMS Work Orders', 'Bearing Vibration Log', 'PLC Version Backup Audit', 'Spare Parts Min/Max'],
    commonFailureModes: [
      'Fire-fighting mentality skipping scheduled lubrication/belt changes',
      'Running cheap non-OEM bearing repeatedly instead of fixing shaft misalignment',
    ],
    escalationTriggers: ['Motor bearing temp > 85°C', 'Critical spare stock = 0', 'Same fault recurs 3× in 30 days'],
  },
  {
    id: 'JD-SPV-MNT',
    title: 'Maintenance Supervisor',
    titleId: 'Supervisor Maintenance',
    division: 'Maintenance & Reliability',
    level: 'Supervisor',
    tierOrder: 7,
    deptId: 'DEPT-MAINT',
    reportsTo: 'Maintenance Manager',
    manages: 'Shift Mechanical, Electrical & Instrumentation Technicians',
    mission: 'Dispatches fast, safe LOTO repairs and confirms every completed job has proper root-cause notes and clean machine handover.',
    dailyRoutine: [
      'Assign PM & breakdown work orders at shift start and verify required spares are staged',
      'Inspect line cleanliness and test-run safety guards before signing handover back to Production',
    ],
    weeklyDuties: [
      'Audit open work orders > 14 days old and validate CMMS failure codes',
    ],
    kpis: ['Work Order Closure Rate (%)', 'Repeat Breakdown < 7d (%)', 'LOTO Audit Pass (%)'],
    decisionAuthority: 'Clears equipment back to Production only after safe functional test; escalates parts shortage immediately.',
    toolsSystems: ['CMMS Mobile', 'LOTO Permit Board', 'Multimeter / Fluke', 'Spare Parts Catalog'],
    requiredDataLogs: ['Permit-to-Work Log', 'CMMS Closure Notes', 'Handover Signature Sheet'],
    commonFailureModes: [
      'Closing CMMS ticket with "Fixed OK" and zero detail on part/cause',
      'Delaying Production handover waiting for missing paper sign-off',
    ],
    escalationTriggers: ['Breakdown exceeds 30 min MTTR', 'Unsafe wiring or bypassed interlock found'],
  },
  {
    id: 'JD-TECH-OT',
    title: 'Automation / PLC & Maintenance Technician',
    titleId: 'Teknisi Otomasi PLC & Maintenance',
    division: 'Maintenance & Reliability',
    level: 'Senior Staff',
    tierOrder: 8,
    deptId: 'DEPT-OT',
    reportsTo: 'Maintenance Supervisor / OT Lead',
    manages: 'PLCs, HMIs, Sensors, Servo Drives, Industrial Network Switches',
    mission: 'Keeps machines, sensors, clocks, and control loops calibrated, backed up, and accurately reporting into SCADA/MES.',
    dailyRoutine: [
      'Check PLC fault buffers, photo-eye alignment, NTP clock sync, and historian ingestion drops',
      'Perform preventive sensor cleaning, torque calibration, and pneumatic leak checks',
    ],
    weeklyDuties: [
      'Archive versioned PLC/HMI program backups after any parameter tweak',
      'Inspect OT firewall logs and revoke expired vendor remote-access tokens',
    ],
    kpis: ['Sensor Uptime (%)', 'NTP Clock Drift (< 2s)', 'PLC Backup Freshness (%)', 'Air Leak Fixes/wk'],
    decisionAuthority: 'Blocks unauthorized vendor USB/remote access; performs sensor swap & calibration under LOTO.',
    toolsSystems: ['PLC IDE (TIA/Studio)', 'SCADA Tag Browser', 'Ultrasonic Leak Detector', 'OT Historian'],
    requiredDataLogs: ['Firmware/Setpoint Change Log', 'Calibration Sticker Log', 'Data Gap Alarm Log'],
    commonFailureModes: [
      'Quickly modifying PLC speed/reject timer without documenting setpoint change',
      'Timestamp drift causing MES and SCADA alarms to disagree by 5–15 minutes',
    ],
    escalationTriggers: ['Historian data gap > 5 min', 'Unauthorized network device / remote session'],
  },

  // PPIC, WAREHOUSE & LOGISTICS
  {
    id: 'JD-MGR-SC',
    title: 'PPIC, Warehouse & Logistics Manager',
    titleId: 'Manajer PPIC, Gudang & Logistik',
    division: 'PPIC, Warehouse & Logistics',
    level: 'Manager',
    tierOrder: 5,
    deptId: 'DEPT-PPIC',
    reportsTo: 'GM Operations / COO',
    manages: 'Planners, Warehouse Supervisors, Forklift Drivers, Fleet Dispatchers',
    mission: 'Keeps the right packaging & raw stock available without overstocking, maintains strict FEFO rotation, and ships customer trucks on time.',
    dailyRoutine: [
      'Check material days-of-cover (preforms, caps, labels, cartons) against frozen 7-day schedule',
      'Review WMS stock accuracy, aged pallets, dock waiting hours, and truck OTIF',
    ],
    weeklyDuties: [
      'Lock next week’s SKU plan minimizing unnecessary blow-mold changeovers',
      'Evaluate supplier lead-time drift and transporter demurrage penalties',
    ],
    kpis: ['Inventory Accuracy (%)', 'OTIF (%)', 'FEFO Compliance (%)', 'Dock Turnaround (min)', 'Stockout Days'],
    decisionAuthority: 'Holds/expedites inbound POs, allocates DC pallets, enforces cutoff for urgent sales order insertions.',
    toolsSystems: ['ERP MRP/PPIC', 'WMS Barcode System', 'TMS Fleet Dispatch', 'Dock Scheduler'],
    requiredDataLogs: ['Daily Stock Cover Sheet', 'Cycle Count Variance', 'FEFO Aging Report', 'Truck Gate-In/Out Log'],
    commonFailureModes: [
      'Urgent sales overrides forcing constant expensive mold changeovers',
      'Forklift dropping pallets without scanning leaving phantom stock in ERP',
    ],
    escalationTriggers: ['Any packaging material < 3 days cover', 'Truck wait > 3 hours', 'Wrong SKU shipped'],
  },
  {
    id: 'JD-SPV-WH',
    title: 'Warehouse & Dispatch Supervisor',
    titleId: 'Supervisor Gudang & Pengiriman',
    division: 'PPIC, Warehouse & Logistics',
    level: 'Supervisor',
    tierOrder: 7,
    deptId: 'DEPT-WH',
    reportsTo: 'PPIC / Logistics Manager',
    manages: 'Warehouse Admins, Forklift Operators, Checkers, Loading Crew',
    mission: 'Ensures every pallet put away or loaded onto a truck is scanned cleanly, rotated FEFO, undamaged, and matched to the delivery order.',
    dailyRoutine: [
      'Reconcile physical count of top 10 fast-moving SKUs vs WMS screen',
      'Verify QA-Released status tag before loading any finished-goods truck',
      'Audit 19L returnable gallon sorting area for cracked/odor rejections',
    ],
    weeklyDuties: [
      'Run forklift license expiry & pre-use inspection checks',
      'Clear slow-moving or damaged quarantine zone with QA & Finance',
    ],
    kpis: ['Picking Accuracy (%)', 'FEFO Misses', 'Loading Time/Truck (min)', 'Forklift Incident Rate'],
    decisionAuthority: 'Blocks truck loading if QA tag missing, pallet damaged, or wrong batch scanned.',
    toolsSystems: ['WMS Handheld Scanner', 'Gate Pass Printer', 'Delivery Order Sheet'],
    requiredDataLogs: ['Outbound Pallet Scan Log', 'Physical Cycle Count', 'Returnable Gallon Sort Log'],
    commonFailureModes: [
      'Loading newer front pallets instead of moving older back pallets (FEFO break)',
      'Writing manual surat jalan before scanning into WMS',
    ],
    escalationTriggers: ['QA Hold pallet found near dispatch bay', 'Expired forklift license'],
  },

  // UTILITIES & EHS
  {
    id: 'JD-MGR-EHS',
    title: 'Utilities & EHS Manager',
    titleId: 'Manajer Utilitas & K3 (EHS)',
    division: 'Utilities & EHS',
    level: 'Manager',
    tierOrder: 5,
    deptId: 'DEPT-EHS',
    reportsTo: 'Head of Factory',
    manages: 'Utility Techs, WWTP Operators, Safety Officers',
    mission: 'Controls electricity/compressed-air/chiller energy waste, wastewater discharge compliance, and zero-injury safety culture.',
    dailyRoutine: [
      'Check kWh/1,000 bottles, peak-hour PLN load profile, air compressor idle pressure, and WWTP effluent pH/COD',
      'Review daily permit-to-work, chemical safety, and near-miss slip/fall observations',
    ],
    weeklyDuties: [
      'Schedule energy-intensive loads (chiller pre-cool, high-pressure compressors) outside WBP peak tariff',
      'Audit emergency eyewash, ozone detectors, fire suppression, and operator certifications',
    ],
    kpis: ['kWh / 1,000 Bottles', 'Compressed Air Specific Power', 'WWTP Compliance (%)', 'Zero LTI Safety Days'],
    decisionAuthority: 'Immediate stop-work authority for unsafe conditions, chemical spills, or environmental exceedance.',
    toolsSystems: ['Energy EMS Meters', 'SCADA Utilities', 'EHS Incident Portal', 'WWTP Lab Log'],
    requiredDataLogs: ['15-Min PLN kW Profile', 'Compressor Flow/kW', 'WWTP Discharge Log', 'Near-Miss Register'],
    commonFailureModes: [
      'Running spare air compressor all night feeding silent pipe leaks',
      'Wet bottling floor puddles logged verbally but never drained/fixed',
    ],
    escalationTriggers: ['Peak kW demand > contract limit', 'WWTP pH < 6 or > 9', 'Any LOTO/guard bypass'],
  },

  // FINANCE & COST ACCOUNTING
  {
    id: 'JD-MGR-FIN',
    title: 'Plant Finance Controller / Cost Manager',
    titleId: 'Manajer Keuangan Pabrik / Cost Controller',
    division: 'Finance & Cost Accounting',
    level: 'Manager',
    tierOrder: 5,
    deptId: 'DEPT-FIN',
    reportsTo: 'CFO / Head of Factory (dotted)',
    manages: 'Cost Accountants, AP/AR Clerks, Inventory Reconciliation Analysts',
    mission: 'Turns real factory material, labor, scrap, utility, and claim data into trustworthy SKU profit & loss with zero spreadsheet manipulation.',
    dailyRoutine: [
      'Reconcile ERP finished-goods receipt quantities against MES bottling line counts',
      'Track abnormal discount requests, customer claim credits, and emergency freight bills',
    ],
    weeklyDuties: [
      'Publish Cost per 1,000 Bottles variance bridge (material, packaging, energy, conversion)',
      'Verify supplier invoice price/qty against PO and Goods Receipt (3-way match)',
    ],
    kpis: ['COGS per 1k btl Variance (%)', 'Order Net Margin (%)', 'MES-vs-ERP Count Gap (%)', 'Close Cycle (days)'],
    decisionAuthority: 'Flags/blocks margin-negative customer discounts and unapproved CapEx/OpEx spending.',
    toolsSystems: ['ERP General Ledger', 'Cost Accounting BI', '3-Way Match AP', 'Margin Audit Sheet'],
    requiredDataLogs: ['Production Order Cost Ledger', 'Scrap Valuation Log', 'Customer Discount/Claim Sheet', 'PLN Invoice'],
    commonFailureModes: [
      'Manual Excel edits masking true line reject cost at month-end close',
      'Evaluating customer profitability on gross sales without subtracting freight & claims',
    ],
    escalationTriggers: ['MES vs ERP variance > 1.5%', 'Order net margin drops below floor threshold'],
  },

  // DATA & GOVERNANCE
  {
    id: 'JD-MGR-DATA',
    title: 'Data Sovereignty & IT/OT Lead',
    titleId: 'Lead Kedaulatan Data & IT/OT',
    division: 'Executive & Data Governance',
    level: 'Assistant Manager',
    tierOrder: 6,
    deptId: 'DEPT-DATA',
    reportsTo: 'COO / Head of Factory',
    manages: 'OT Network Admins, BI Analysts, Data Stewards',
    mission: 'Ensures one clean, timely, auditable source of truth connecting Shop Floor machines to ERP/Finance with zero blind spots or clock drift.',
    dailyRoutine: [
      'Monitor data pipeline freshness, NTP time-sync alerts, and duplicate/missing batch keys',
      'Resolve schema/unit mismatches (e.g., kPa vs bar, cases vs bottles) between systems',
    ],
    weeklyDuties: [
      'Run 8-point Ontology Integrity Audit & update SPOF risk register',
      'Train supervisors on fast root-cause lookup without manual spreadsheet copying',
    ],
    kpis: ['Pipeline Freshness SLA (%)', 'Clock Sync Drift (< 2s)', 'Data Quality Gate Pass (%)', 'Unresolved Truth Collisions'],
    decisionAuthority: 'Enforces canonical naming, read-only OT-to-IT diode rules, and mandatory data-quality sign-off gates.',
    toolsSystems: ['Ontology Console', 'Sovereignty Fusion Engine', 'Data Quality Gates', 'NTP Server / Firewall'],
    requiredDataLogs: ['Ingestion Health Log', 'Conflict Resolution Ledger', 'Access Audit Trail'],
    commonFailureModes: [
      'Allowing each department to maintain its own disconnected copy of master SKU/machine IDs',
      'Missing automated timestamp join key between SCADA, LIMS, and ERP',
    ],
    escalationTriggers: ['Truth collision between two authoritative systems', 'Critical pipeline down > 15 min'],
  },
];

export function getJobDesksByDivision(division?: FactoryDivision | 'all'): FactoryJobDesk[] {
  if (!division || division === 'all') return FACTORY_JOB_DESKS;
  return FACTORY_JOB_DESKS.filter((j) => j.division === division);
}

export function getJobDeskByDeptId(deptId: string): FactoryJobDesk | undefined {
  return FACTORY_JOB_DESKS.find((j) => j.deptId === deptId);
}
