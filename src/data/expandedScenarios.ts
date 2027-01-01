import type { DomainClusterId, IndustrialScenario, ScenarioEngineType, ScenarioParameter, SovereigntyClass } from '../types/graph';
import { DIVISION_ZONE_MAP, type FactoryDivision, type ResponsibilityLevel } from './factoryJobDesks';

export interface RoleTaggedScenarioMeta {
  division: FactoryDivision;
  responsibilityLevel: ResponsibilityLevel;
  zone: 'shop_floor' | 'top_floor' | 'business';
}

const ROLE_RING: ResponsibilityLevel[] = [
  'Staff / Operator',
  'Senior Staff',
  'Supervisor',
  'Assistant Manager',
  'Manager',
  'General Manager',
  'Head of Factory',
  'COO',
  'CEO',
];

interface DivisionTemplate {
  division: FactoryDivision;
  code: string;
  domain: DomainClusterId;
  respDept: string;
  contribDepts: string[];
  equip: string[];
  datasets: string[];
  kpis: string[];
  systems: string[];
  owner: string;
  cls: SovereigntyClass;
  engineCycle: ScenarioEngineType[];
  titles: [string, string, string][]; // [shortTitle, question, calculationHint]
}

const DIVISION_TEMPLATES: DivisionTemplate[] = [
  {
    division: 'Production & Bottling',
    code: 'PRD',
    domain: 'filling_packaging',
    respDept: 'DEPT-FIL',
    contribDepts: ['DEPT-BLW', 'DEPT-QA', 'DEPT-MAINT'],
    equip: ['M-FIL-01', 'M-CAP-01'],
    datasets: ['DS-MES-ORD', 'DS-FIL-CAP', 'DS-BLW-CYC'],
    kpis: ['KPI-OEE', 'KPI-COST-1K'],
    systems: ['MES-CORE', 'SCADA-L1'],
    owner: 'Production Manager',
    cls: 'Internal Operational',
    engineCycle: ['oee_loss_bridge', 'microstop_pareto', 'fill_volume_cpk', 'cap_torque_leak', 'blow_molding_defect'],
    titles: [
      ['Line 1 Hourly Target Slip vs Rated Speed', 'Why is Line 1 bottling 9% fewer cases per hour than rated SKU speed?', 'Speed Loss = (Rated − Actual) × RunMin'],
      ['Preform Heater Zone Fluctuation at Startup', 'Why do the first 200 bottles after warm-up fail base thickness check?', 'Startup Reject % = BadStartup / TotalStartup'],
      ['Valve #4 Drip Causing Wet Conveyor Slip', 'Why does filler valve #4 overfill and spill water onto conveyor guides?', 'Cpk(Valve 4) vs LSL/USL Fill Spec'],
      ['Cap Chute Starvation During Peak Speed', 'Why does the cap elevator pause filling every 12 minutes?', 'Micro-Stop Sum (min/shift) × Line Rate'],
      ['Labeler Splice Misses on High-Speed Run', 'Why does Line 1 stop 6 times per shift during label roll splicing?', 'Splice Loss Min = Count × AvgResetMin'],
      ['SKU Changeover Exceeding 45-Min Standard', 'Why did switching from 600mL to 1500mL take 78 minutes instead of 45?', 'SMED Gap = Actual − Standard Min'],
      ['Shift B vs Shift A Micro-Stop Gap', 'Why does Shift B log 2.1× more brief jams than Shift A on the same SKU?', 'Shift Pareto Δ = ShiftB − ShiftA'],
      ['Case Packer Flap Jam Escalating Scrap', 'Why are corrugated cartons tearing inside packer M-PKR-01?', 'Carton Scrap IDR = Torn × UnitCost'],
      ['Palletizer Wrap Tension Breaking Corner Boxes', 'Why do bottom cartons crush on pallet stacks leaving Line 1?', 'Reject Pallet % vs Wrap Tension'],
      ['Missing End-of-Shift Counter Reconciliation', 'Why does HMI show 4,820 cases while pallet scan counts only 4,765?', 'Count Gap = HMI − WMS Receipt'],
      ['Temp Operator Reject Spike on Night Shift', 'Why did label skew defects jump after onboarding temporary crew?', 'Defect PPM (Temp) vs (Certified)'],
      ['Blow Mold Cavity #8 Asymmetric Wall Thinning', 'Why do bottles from Cavity #8 crush under light cap torque?', 'Cavity Wall σ vs 0.24mm Floor'],
      ['19L Gallon Line Rinse Cycle Slowdown', 'Why did 19L throughput drop 140 gallons/hour this week?', 'Cycle Time Delta × Shift Hours'],
      ['Frequent Emergency Stop Resets at Starwheel', 'Why are operators hitting E-stop near the infeed starwheel?', 'Safety E-Stop Frequency / 1000 btl'],
      ['Unplanned Overtime Driven by Short Runs', 'Why did weekend overtime rise 32% despite flat monthly volume?', 'OT Cost IDR vs Changeover Count'],
      ['Date Coder Ribbon Drift & Unreadable Batch', 'Why were 4 pallets placed on hold for faded expiry printing?', 'Hold Pallets × Rework Cost'],
      ['Unbalanced Staffing Between Line 1 & Line 2', 'How should GM reallocate crew when Line 2 drops below 60% load?', 'Cases / Man-Hour Across Lines'],
      ['Bottleneck Shift Between Blow & Filler', 'Should Factory invest in faster capper or eliminate starwheel jams?', 'Unlocked Capacity = OEE Gain × Rate'],
      ['Multi-Line CapEx vs Debottlenecking Review', 'For COO: add Line 4 or raise Lines 1–3 OEE from 68% to 80%?', 'ROI Payback: Fix vs Buy New'],
      ['Annual Plant Throughput Capacity Strategy', 'For CEO: can current site hit +25% 2027 demand with zero new land?', 'Net Headroom = Peak Cap − Forecast'],
    ],
  },
  {
    division: 'Water Treatment & Process',
    code: 'WTR',
    domain: 'water_treatment',
    respDept: 'DEPT-WT',
    contribDepts: ['DEPT-QA', 'DEPT-UTL', 'DEPT-EHS'],
    equip: ['M-RO-01', 'M-RO-02', 'M-UVOZ-01'],
    datasets: ['DS-RO-TEL', 'DS-CIP-LOG', 'DS-LIMS-RES'],
    kpis: ['KPI-WATER-RATIO', 'KPI-ENERGY-1K'],
    systems: ['SCADA-WT', 'HIST-OT'],
    owner: 'Water Treatment Manager',
    cls: 'Restricted OT / Critical',
    engineCycle: ['ro_fouling', 'water_balance', 'water_quality_deviation', 'cip_sanitation_audit', 'energy_cost_intensity'],
    titles: [
      ['2-Hourly Manual Gauge vs SCADA Flow Gap', 'Why did the operator clipboard flow differ from SCADA by 6.2 m³/h?', 'Bias = |Manual − SCADA| / SCADA'],
      ['Cartridge Filter 5 µm Plugging in 3 Days', 'Why are 5-micron cartridges choking twice as fast after rain?', 'ΔP Rise Rate (bar/day)'],
      ['Sand Filter Backwash Running 12 Min Too Long', 'How much raw water is wasted when backwash runs on timer instead of turbidity?', 'Wasted m³ = ExtraMin × Flow'],
      ['Antiscalant Pump Air-Lock Dropping Dose', 'Why did silica scale appear on RO-02 Stage 2 pressure vessels?', 'Actual Dose vs Target ppm'],
      ['RO-01 Permeate Conductivity Slow Drift', 'Why is RO-01 permeate conductivity climbing 1.2 µS/cm every week?', 'Salt Passage % Trend'],
      ['CIP Final Rinse Retest Adding 2h Delay', 'Why did the RO-02 clean cycle take 3 extra rinse flushes to pass?', 'Rinse m³ & Lost Run Hours'],
      ['UV Reactor Lamp Output Approaching Floor', 'Which UV quartz sleeve or lamp needs swapping before disinfection risk?', 'UV Dose (mJ/cm²) Decay Projection'],
      ['Ozone Generator Destruct Vent Odor Alert', 'Why did the ambient ozone monitor ping near the treated tank?', 'Peak ppb vs 100 ppb Safety Limit'],
      ['Activated Carbon Chlorine Breakthrough Check', 'Is residual chlorine leaking past carbon bed into RO membrane?', 'Free Cl₂ ppm vs 0.05 ppm Limit'],
      ['Treated Water Tank Low Turnover Stagnation', 'Did Tank 2 water sit longer than 18 hours during weekend idle?', 'Residence Time (h) = Vol / Outflow'],
      ['RO-02 Brine Reject Ratio Exceeding 32%', 'Why is RO-02 dumping more reject water than RO-01 at same feed?', 'Recovery % = Perm / (Perm + Reject)'],
      ['Raw Borewell Drawdown Monitoring (Dry Season)', 'Is Borewell #2 static water level declining faster than recharge?', 'Drawdown m/month vs Quota'],
      ['High-Pressure Pump Specific Power Creep', 'Why does RO pump use +0.11 kWh more per cubic meter this month?', 'kWh/m³ vs Baseline ΔP'],
      ['WWTP Neutralization pH Swing After CIP', 'Why did wastewater pH hit 9.6 right after caustic CIP discharge?', 'Buffer Dose Needed vs pH'],
      ['Brine Recovery Loop ROI Evaluation', 'Can recycling RO reject to cooling/floor wash cut water ratio 12%?', 'Saved m³/yr × Water Fee'],
      ['Aquifer Extraction vs SIPA Permit Trajectory', 'Are we trending to breach our annual government SIPA quota?', 'YTD Extraction / Annual Cap %'],
      ['Online Ozone vs Lab DPD Discrepancy Escalation', 'Which source should release filling when SCADA and Lab disagree?', 'EWMA Drift = Online − Lab DPD'],
      ['Factory Water Ratio Boardroom Benchmark', 'For Head of Factory: how do we push ratio from 1.58 to 1.38 L/L?', 'Water Cost + Permit Runway'],
      ['Dual-Source Borewell Contingency Architecture', 'For COO: what happens if Borewell #1 drops 40% during El Niño?', 'Demand Cover Days vs Backup Flow'],
      ['Long-Term Water Stewardship & ESG Commitment', 'For CEO: how does watershed replenishment defend license-to-operate?', 'Net Water Positive Index (%)'],
    ],
  },
  {
    division: 'Quality & Lab (QA/QC)',
    code: 'QAL',
    domain: 'quality_lab',
    respDept: 'DEPT-QA',
    contribDepts: ['DEPT-LAB', 'DEPT-FIL', 'DEPT-WH'],
    equip: ['M-CAP-01', 'M-FIL-01', 'M-UVOZ-01'],
    datasets: ['DS-LIMS-RES', 'DS-CUST-CMP', 'DS-MAT-LOT'],
    kpis: ['KPI-COMPLAINT-PPM', 'KPI-DQ-SCORE'],
    systems: ['LIMS-LAB', 'QMS-CAPA'],
    owner: 'QA/QC Manager',
    cls: 'Restricted OT / Critical',
    engineCycle: ['water_quality_deviation', 'cap_torque_leak', 'genealogy_traceback', 'supplier_lot_exposure', 'fill_volume_cpk'],
    titles: [
      ['Delayed DPD Ozone Sample Testing Bias', 'Why do samples held 12 min before titration read 0.08 ppm lower?', 'Decay Bias vs Hold Minutes'],
      ['Torque Tester Zero-Drift Calibration Check', 'Are we over-rejecting good caps because the torque gauge reads low?', 'Gauge Offset (N·cm) vs Standard'],
      ['Single Capping Head #7 Loose Seal Alert', 'Why are 80% of leaking bottles traced to capping head #7?', 'Head #7 Fail Rate vs Fleet Avg'],
      ['White Plastic Haze in Heated Preform Base', 'Why did pearlescence appear right after humidity jumped overnight?', 'IR Temp vs Moisture Dew Point'],
      ['Micro Incubator Temp Excursion Overnight', 'Did a 2°C incubator drop invalidate yesterday’s APC micro release?', 'Hold Exposure Hours vs SOP'],
      ['Supplier Cap Lot Cracking Under Drop Test', 'Which incoming cap supplier batch caused carton seepage claims?', 'Defect Rate by Supplier Lot ID'],
      ['Label Adhesive Peeling Inside Cold Storage', 'Why are labels curling off 600mL bottles in chilled retail displays?', 'Peel Force N vs Cold Humidity'],
      ['19L Gallon Odor Rejection Spike at Rinsing', 'Why are returned gallons carrying chemical/fuel smell into wash bay?', 'Reject % by Distributor Route'],
      ['Missing QA Green Release Tag Near Dock', 'How did 2 unreleased pallets reach the staging door before micro sign-off?', 'Scan Audit: ReleaseTime vs LoadTime'],
      ['Online Conductivity Probe Biofilm Fouling', 'Why does the inline meter disagree with benchtop TDS by 18 µS/cm?', 'Drift Slope Since Last Clean'],
      ['Customer Taste Complaint Backward Trace', 'Which line, tank, and hour produced complaint code AQ-2612?', 'Backward Genealogy Graph Trace'],
      ['Slow Mock Recall Exceeding 2-Hour Target', 'Why did our annual recall drill take 4h 20m to trace 18 pallets?', 'Trace Bottleneck (Manual vs WMS)'],
      ['BPOM/SNI Certificate Renewal Readiness Audit', 'Which mandatory quarterly lab proofs expire within 30 days?', 'Days-to-Expiry Risk Matrix'],
      ['Supplier COA vs Actual Incoming Lab Gap', 'Which resin supplier consistently ships IV below their signed COA?', 'COA − Lab IV Residual'],
      ['CAPA Actions Overdue Past 30-Day SLA', 'Why do 9 quality corrective actions remain open across Production?', 'Aging Days × Severity Score'],
      ['Cross-Unit Fill Weight Legal Compliance Check', 'Are any 1500mL batches breaching Indonesia net-content legal floor?', 'Mean & T1/T2 Defect Count'],
      ['Quarterly Food-Safety Risk Profile Review', 'For GM: which process step carries the highest consumer hazard?', 'RPN = Severity × Occur × Detect'],
      ['Halal & Traceability Zero-Defect Guarantee', 'For Head of Factory: prove every batch has immutable lot lineage.', 'Lineage Completeness (%)'],
      ['Multi-Distributor Claim Exposure Control', 'For COO: what is total Rp recall exposure across 5 regional DCs?', 'Exposed Cases × Unit Claim IDR'],
      ['Brand Protection & Zero-Recall Governance', 'For CEO: how does quality intelligence shield national retail trust?', 'PPM Trend vs Market Share Risk'],
    ],
  },
  {
    division: 'Maintenance & Reliability',
    code: 'MNT',
    domain: 'maintenance_reliability',
    respDept: 'DEPT-MAINT',
    contribDepts: ['DEPT-OT', 'DEPT-FIL', 'DEPT-PPIC'],
    equip: ['M-RO-02', 'M-CMP-HP1', 'M-BLW-01'],
    datasets: ['DS-CMMS-WO', 'DS-RO-TEL', 'DS-MAT-LOT'],
    kpis: ['KPI-MTBF', 'KPI-OEE'],
    systems: ['CMMS-CORE', 'PLC-OT'],
    owner: 'Maintenance Manager',
    cls: 'Internal Operational',
    engineCycle: ['maintenance_reliability', 'microstop_pareto', 'inventory_stockout_risk', 'compressed_air_intensity', 'sovereignty_governance_audit'],
    titles: [
      ['Conveyor Belt Slipping Every Shift Startup', 'Why does main packing belt slip after washdown water dries?', 'Tension Check + Slip Frequency'],
      ['Loose Photo-Eye Sensor Causing Ghost Jams', 'Why does filler think the track is full when the conveyor is empty?', 'False Trigger Count / Shift'],
      ['Delayed Lubrication on Filler Carousel Gear', 'Why did carousel bearing noise spike right after skipped PM?', 'PM Delay Days vs Noise dB'],
      ['Same Bearing Replaced 3 Times in 60 Days', 'Why does motor #2 keep eating bearings despite fresh grease?', 'Weibull β (Alignment vs Part)'],
      ['Air Solenoid Valve Leak Wasting Bar Pressure', 'How much energy does one hissing valve drain across 3 shifts?', 'Leak L/min × kWh/m³ × Hours'],
      ['Servo Drive Over-Temp Trip at Noon Heat', 'Why does the capper servo cabinet trip around 13:30 daily?', 'Cabinet °C vs Ambient Load'],
      ['Vague CMMS Closure Codes ("Fixed OK")', 'How many breakdowns lack real part and failure mode codes?', 'Coded WO % vs Total WOs'],
      ['Critical Servo Spare Stockout Halting Line', 'Why did a Rp 4M sensor wait 4 days for urgent air courier?', 'Lead Time vs Min/Max Reorder'],
      ['Unbalanced Coupling Vibration on RO Pump', 'Is shaft misalignment driving RO-02 pump seal leaks?', 'RMS Velocity (mm/s) vs ISO 10816'],
      ['Outside Vendor Repair Failing Under 3 Weeks', 'Which contractor repair work orders bounce back fastest?', '30-Day Rework % by Vendor'],
      ['Missing PLC Backup After Emergency Tweak', 'When was the latest verified PLC/HMI program stored off-line?', 'Backup Age (Days) Risk'],
      ['Repair Handover Delay Waiting for Signature', 'Why does Line 1 sit idle 22 minutes after technician finishes repair?', 'Wait-for-Handover Min / Job'],
      ['Transformer & Switchgear Thermal Hotspot', 'Which breaker panel lug shows ΔT > 15°C under full load?', 'IR Thermal ΔT Severity'],
      ['Overdue Hydraulic Seal Swap on Compressor', 'Can HP Compressor #1 safely run another 300 hours before overhaul?', 'Oil Particle + Hours Left'],
      ['OEM vs Local Spare Cost-Per-Hour Audit', 'Do cheaper local belts actually cost more due to frequent stops?', 'Total Cost = Price + Downtime IDR'],
      ['Bad-Actor Asset Pareto (Top 5 Machines)', 'Which 5 machines consume 70% of all maintenance overtime hours?', 'Asset Hrs × Criticality'],
      ['Reliability-Centered PM Schedule Balancing', 'For GM: optimize Sunday shutdown plan to lift PM compliance > 92%.', 'Backlog Hours vs Crew Cap'],
      ['Condition-Based PdM Investment Business Case', 'For Head of Factory: payback of wireless vibration sensors on 12 motors.', 'Avoided Downtime IDR / CapEx'],
      ['Spares Working Capital vs Uptime Trade-off', 'For COO: trim slow MRO dead stock without risking line outage.', 'Insurance Spare Criticality'],
      ['Zero-Unplanned-Stoppage Asset Lifecycle Plan', 'For CEO: 5-year replacement roadmap for aging bottling assets.', 'Residual Useful Life vs CapEx'],
    ],
  },
  {
    division: 'PPIC, Warehouse & Logistics',
    code: 'SCL',
    domain: 'supply_warehouse',
    respDept: 'DEPT-PPIC',
    contribDepts: ['DEPT-WH', 'DEPT-LOG', 'DEPT-SLS'],
    equip: ['M-PAL-01', 'M-PKR-01'],
    datasets: ['DS-WH-PLT', 'DS-LOG-SHP', 'DS-MAT-LOT'],
    kpis: ['KPI-COST-1K', 'KPI-OEE'],
    systems: ['ERP-MRP', 'WMS-CORE'],
    owner: 'PPIC & Logistics Manager',
    cls: 'Confidential Commercial',
    engineCycle: ['inventory_stockout_risk', 'logistics_delivery_delay', 'genealogy_traceback', 'cost_variance_bridge', 'oee_loss_bridge'],
    titles: [
      ['WMS Screen Shows Stock, Rack Is Empty', 'Why did forklift spend 25 minutes hunting phantom preform pallets?', 'Variance = Physical − WMS Qty'],
      ['Forgotten Older Pallets Breaking FEFO Rule', 'How many pallets older than 90 days sit buried behind fresh stock?', 'Aged Pallet % vs FEFO Target'],
      ['Loading Dock Truck Queue > 3 Hours', 'Why are 7 distributor trucks idling at Gate B between 10:00–13:00?', 'Avg Gate-In to Gate-Out (min)'],
      ['Wrong SKU Loaded on Distributor Dispatch', 'How did 600mL cartons ride onto a 1500mL retail delivery order?', 'Scan Mismatch Audit'],
      ['Cracked 19L Return Gallons Slipping Unsorted', 'What % of inbound empty gallons fail visual crack/odor sorting?', 'Defect % by Truck / Area'],
      ['Late Preform Delivery Almost Halting Line 1', 'Which supplier missed promised lead time more than twice this month?', 'Supplier OTIF & Delay σ'],
      ['Manual Surat Jalan Before WMS Scan', 'Why are dispatch docs printed before forklift barcode confirmation?', 'Unscanned Dispatch %'],
      ['Damaged Corner Stacks From Forklift Handling', 'Which shift or bay drives the highest pallet re-wrap loss?', 'Rework Pallets / 1000 Shipped'],
      ['Expired Forklift Operator License Alert', 'Are any drivers operating reach trucks past certificate validity?', 'License Days-to-Expiry'],
      ['Urgent Sales Order Breaking Frozen Schedule', 'How much changeover cost did 4 rush orders inflict this week?', 'Extra Changeover + OT IDR'],
      ['Safety Stock Too Thin for Rainy-Season Delays', 'Which SKUs or cartons sit below real dynamic reorder point?', 'Days-of-Cover vs Lead Time'],
      ['Dead & Slow-Moving Packaging Stock Tie-Up', 'How much cash is trapped in obsolete promo labels & cartons?', 'Slow-Stock Value (IDR)'],
      ['Freight Demurrage & Idle Truck Fee Creep', 'Why did monthly transport penalty bills jump 28% MoM?', 'Demurrage IDR / Route'],
      ['DC Split Optimization (Bekasi vs Bandung)', 'Should West Java volume ship direct or cross-dock via DC?', 'Cost/Case Direct vs Hub'],
      ['Seasonal Peak Buffer Capacity Forecast', 'Do we have enough pallet racks for Ramadan/Lebaran peak demand?', 'Peak Pallets vs Rack Slots'],
      ['Returnable Gallon Fleet Loss & Shrinkage', 'How many 19L polycarbonate assets disappear unreturned per quarter?', 'Issued − Returned Gallons'],
      ['S&OP Forecast Bias vs Actual Shipments', 'For GM: why is Sales forecast consistently +18% above real pull?', 'MAPE & Bias % by Region'],
      ['End-to-End OTIF Recovery Plan (90% → 97%)', 'For Head of Factory: eliminate top 3 delay sources from dock to retail.', 'OTIF Bridge (%)'],
      ['Working Capital vs Service-Level Policy', 'For COO: set optimal finished-goods cover days per ABC SKU class.', 'Cash Freed vs Stockout Risk'],
      ['National Distribution Network Resilience', 'For CEO: evaluate second regional plant or satellite 3PL hubs.', 'Freight Cost + SLA Coverage'],
    ],
  },
  {
    division: 'Utilities & EHS',
    code: 'EHS',
    domain: 'utilities_energy',
    respDept: 'DEPT-EHS',
    contribDepts: ['DEPT-UTL', 'DEPT-MAINT', 'DEPT-HR'],
    equip: ['M-CMP-HP1', 'M-RO-02', 'M-BLW-01'],
    datasets: ['DS-UTL-ENG', 'DS-RO-TEL', 'DS-CMMS-WO'],
    kpis: ['KPI-ENERGY-1K', 'KPI-AIR-INT'],
    systems: ['EMS-METERS', 'EHS-PORTAL'],
    owner: 'Utilities & EHS Manager',
    cls: 'Internal Operational',
    engineCycle: ['energy_cost_intensity', 'compressed_air_intensity', 'water_balance', 'maintenance_reliability', 'sovereignty_governance_audit'],
    titles: [
      ['Night Idle Air Compressor Power Drain', 'Why does HP air stay energized at 40% load when lines stop at night?', 'Idle kWh × Night Hours × Tariff'],
      ['Wet Floor Slip Near-Miss Near Filler Drain', 'Why does standing water keep pooling near Line 1 walkway?', 'Drainage Flow + Near-Miss Count'],
      ['Safety Guard Switch Bypassed for Speed', 'Which station logged door-open running events inside PLC audit?', 'Interlock Bypass Alert Count'],
      ['High-Pressure Blow Air Leak Ultrasonic Survey', 'How much Rupiah leaks monthly from 14 tagged fitting leaks?', 'Leak L/min × kW × IDR/kWh'],
      ['WBP Peak-Hour Heavy Load Overlap', 'Why do chiller, RO-02, and blow molding all start at 17:30?', 'Peak kVA Demand Spike'],
      ['Chiller Condenser Approach Temp Rising', 'Is fouled condenser coil forcing chiller power up +14%?', 'Approach ΔT vs kW/TR'],
      ['Expired Boiler / Pressure Vessel Inspection', 'Which utility assets approach mandatory Disnaker recertification?', 'Permit Days-to-Expiry'],
      ['Chemical Secondary Containment Crack Check', 'Are caustic & acid dosing drums sealed with 110% spill volume?', 'Containment Audit Score'],
      ['Cooling Tower Makeup Water Evaporation Jump', 'Why did tower makeup surge 18 m³/day with steady ambient heat?', 'Cycles of Concentration Audit'],
      ['Lighting & HVAC Running in Empty Packaging Bay', 'What baseload kWh vanishes by automating weekend occupancy timers?', 'Weekend kWh vs Weekday Idle'],
      ['Ozone & CO₂ Ambient Gas Detector Calibration', 'Are all wall safety sensors calibrated and logging into SCADA?', 'Overdue Sensor Count'],
      ['Power Factor Penalty on PLN Monthly Invoice', 'Why did capacitor bank failure trigger reactive power kVARh fee?', 'Cos φ vs 0.85 PLN Floor'],
      ['Heat-Stress Index on Blow Molding Mezzanine', 'Does mezzanine air temp exceed safe comfort threshold in dry season?', 'WBGT Index vs Shift Breaks'],
      ['WWTP COD / TSS Discharge Monthly Trend', 'Will effluent stay comfortably inside municipal river limit?', 'COD mg/L Margin to Limit'],
      ['LOTO Energy Isolation Drill Pass Rate', 'Do 100% of technicians pass live lock-out tag-out verification?', 'LOTO Audit Pass (%)'],
      ['Compressed Air Setpoint Drop Trial (38 → 35 bar)', 'Can trimming blow pressure 2 bar save kWh with zero thin-base scrap?', 'Saved kW vs Wall-Thickness Cpk'],
      ['Monthly Energy Intensity Bridge (kWh/1k btl)', 'For GM: rank utility waste projects by fastest payback < 6 months.', 'Payback Months = CapEx / Saving'],
      ['Zero-LTI Safety Culture Transformation', 'For Head of Factory: close top 5 recurring unsafe-condition hazards.', 'TRIFR & Near-Miss Closure %'],
      ['Solar Rooftop & Peak-Shaving Economics', 'For COO: offset 28% daytime PLN bill with 1.8 MWp rooftop PPA.', 'LCOE vs PLN Tariff Spread'],
      ['Net-Zero Carbon & ESG Investor Roadmap', 'For CEO: commit science-based CO₂/L reduction target for 2030.', 'Scope 1+2 tCO₂e / Million L'],
    ],
  },
  {
    division: 'Finance & Cost Accounting',
    code: 'FIN',
    domain: 'commercial_finance',
    respDept: 'DEPT-FIN',
    contribDepts: ['DEPT-SLS', 'DEPT-FIL', 'DEPT-WH'],
    equip: ['M-FIL-01', 'M-PKR-01'],
    datasets: ['DS-FIN-COST', 'DS-MES-ORD', 'DS-CUST-CMP'],
    kpis: ['KPI-COST-1K', 'KPI-DQ-SCORE'],
    systems: ['ERP-FIN', 'BI-COST'],
    owner: 'Plant Finance Controller',
    cls: 'Confidential Commercial',
    engineCycle: ['cost_variance_bridge', 'oee_loss_bridge', 'energy_cost_intensity', 'logistics_delivery_delay', 'sovereignty_governance_audit'],
    titles: [
      ['3-Way Match Block on Supplier Resin Invoice', 'Why do 11 supplier invoices mismatch PO price or received weight?', 'Price × Qty Variance (IDR)'],
      ['MES Case Output vs ERP Receipt Gap', 'Why does Finance show 1,450 fewer cases than Production board?', 'Count Gap = MES − ERP'],
      ['Unrecorded Scrap Bin Cost Eroding BOM Margin', 'How much plastic preform waste never hits the ERP scrap ledger?', 'Weighed Scrap vs Booked Scrap'],
      ['Manual Excel Override in Month-End Close', 'Which cost sheet cells were edited manually outside ERP audit?', 'Override Delta (IDR)'],
      ['Overtime Spike Without Output Lift Check', 'Why did labor cost per case jump 16% on weekends?', 'OT IDR / Incremental Cases'],
      ['Emergency Air Freight & Courier Bleed', 'Which department triggered the highest rush shipping cost?', 'Rush Freight IDR by Cause'],
      ['Customer Rebate & Discount Margin Erosion', 'Which top-10 accounts drop below 8% net margin after rebates?', 'Net Margin = Gross − Rebates − Claims'],
      ['Complaint Credit Claims Per Distributor', 'Why did one distributor absorb 41% of all annual leakage claims?', 'Claim IDR / Revenue %'],
      ['Packaging Price Inflation Variance Bridge', 'Split Q4 resin/cap cost jump into market price vs plant usage waste.', 'ΔPrice vs ΔUsage (IDR)'],
      ['Energy Cost Allocation Per SKU Line', 'Which SKUs actually burn the most kWh & water per case?', 'True Utility Cost / 1k btl'],
      ['Slow Month-End Financial Close Bottleneck', 'How do we cut close cycle from Day 12 down to Day 4 using canonical data?', 'Manual Hours by Ledger Step'],
      ['Maintenance Repair vs Capitalize Audit', 'Were major overhaul costs wrongly expensed or capitalized?', 'OpEx/CapEx Classification Check'],
      ['Dead Stock Provision & Write-Off Forecast', 'How much aging finished-goods/packaging inventory risks write-off?', 'Aged > 180d Value (IDR)'],
      ['Idle Line Depreciation Drag Analysis', 'How much fixed overhead sits unabsorbed when Line 3 runs 35%?', 'Unabsorbed Fixed Cost / Case'],
      ['SKU Contribution Margin Ranking (Keep/Kill)', 'Which low-volume SKUs consume changeover cost and lose money?', 'CM per Machine-Hour'],
      ['Cash Conversion Cycle & DSO/DPO Squeeze', 'Where can better inventory & billing speed unlock Rp 4B cash?', 'DIO + DSO − DPO Days'],
      ['Budget vs Actual Conversion Cost Variance', 'For GM: explain top 5 cost variances before quarterly review.', 'Bridge to Operating Budget'],
      ['Site P&L Truth Reconciliation (Zero Excel)', 'For Head of Factory: tie every plant KPI straight to real Rupiah.', 'Plant EBIT Walk'],
      ['CapEx Prioritization by Risk-Adjusted ROI', 'For COO: rank RO recycle vs solar vs robotic palletizer by IRR.', 'NPV & Payback Ranking'],
      ['Long-Range Margin & Shareholder Value Model', 'For CEO: test ±10% resin, energy, and volume shocks on EBITDA.', 'EBITDA Sensitivity Tornado'],
    ],
  },
  {
    division: 'Executive & Data Governance',
    code: 'GOV',
    domain: 'data_sovereignty',
    respDept: 'DEPT-DATA',
    contribDepts: ['DEPT-BOARD', 'DEPT-PLANT', 'DEPT-AUDIT'],
    equip: ['M-SEC', 'M-TOOL'],
    datasets: ['DS-GOV-AUD', 'DS-FIN-COST', 'DS-RO-TEL'],
    kpis: ['KPI-DQ-SCORE', 'KPI-COST-1K'],
    systems: ['ONTOLOGY-DB', 'ERP-FIN'],
    owner: 'Data Sovereignty Lead',
    cls: 'Restricted OT / Critical',
    engineCycle: ['sovereignty_governance_audit', 'water_quality_deviation', 'cost_variance_bridge', 'genealogy_traceback', 'oee_loss_bridge'],
    titles: [
      ['PLC-to-MES Timestamp Drift Audit', 'Why do machine stops jump shifts when clocks drift 6 minutes?', 'Max |Δt| Across OT Nodes'],
      ['Duplicate Master SKU Codes Across Systems', 'Why does ERP list 600mL as SKU-A while WMS calls it BW-06?', 'Unmapped Alias Count'],
      ['Missing Operator ID on Paper Log Entry', 'How many shift records cannot prove who entered or approved them?', 'Anonymous Record %'],
      ['Vendor Remote-Access Session Expiration', 'Are any third-party OEM VPN accounts still open after repair?', 'Stale Open Sessions > 24h'],
      ['Historian 5-Minute Blind Spot Detection', 'Where did OT data drop out during yesterday’s power flicker?', 'Gap Seconds / Day'],
      ['Unit Mismatch Risk (kPa vs bar, Cases vs Btl)', 'Prevent silent 100× formula errors from inconsistent sensor units.', 'Unconverted Tag Count'],
      ['Unverified Excel Shadow Reports Audit', 'How many departmental decisions still rely on offline Excel copies?', 'Shadow Sheet Inventory'],
      ['OT-IT Firewall Read-Only Diode Verification', 'Can any business PC accidentally write commands to filling PLC?', 'Write-Rule Violations (Goal: 0)'],
      ['Single Point of Failure (SPOF) Knowledge Risk', 'Which critical PLC/report only one engineer knows how to maintain?', 'Bus-Factor = 1 Asset Count'],
      ['Data Privacy (UU PDP) Access Control Check', 'Who holds export access to HR, payroll, and customer contact logs?', 'Over-Privileged User Count'],
      ['Automated Data Quality Gate Pass Trend', 'Which dataset drops below 95% completeness & timeliness SLA?', 'DQ Gate Pass % (30d)'],
      ['Canonical Ontology Drift After New Machine', 'Was the newly installed labeler wired into graph, CMMS & ERP?', 'Unlinked Asset Count'],
      ['Weekly Management Meeting Alignment Score', 'Cut meeting time spent debating numbers from 40 min to 0 min.', 'Truth Collision Count'],
      ['Cross-Site Data Standardization Blueprint', 'Are naming rules ready to clone this plant model to Site #2?', 'Schema Portability %'],
      ['Disaster Recovery & Offline Backup Drill', 'How fast can historian & ERP restore after ransomware simulation?', 'RTO / RPO Drill Minutes'],
      ['AI/Analytics Readiness & Bias Certification', 'Are training datasets clean enough for predictive maintenance models?', 'Model Data Trust Score'],
      ['Cross-Division Accountability SLA Governance', 'For GM: enforce signed owner + due date for every open conflict.', 'Overdue Governance Items'],
      ['Plant Digital Sovereignty Maturity Score', 'For Head of Factory: move site from Level 2 Siloed to Level 4 Unified.', 'Sovereignty Index (0–100)'],
      ['Enterprise Risk & SPOF Board Exposure', 'For COO: eliminate top 5 structural blind spots across operations.', 'Exposure Index Reduction'],
      ['Strategic Data Asset Valuation & M&A Ready', 'For CEO: turn clean operational data into durable competitive moat.', 'Enterprise Data Readiness (%)'],
    ],
  },
  // === BUSINESS (BIZ) DIVISIONS — 10 role-tiered cases each (Staff/Operator -> CEO) ===
  {
    division: 'Sales & Key Accounts',
    code: 'SLS',
    domain: 'commercial_finance',
    respDept: 'DEPT-SLS',
    contribDepts: ['DEPT-LOG', 'DEPT-FIN', 'DEPT-WH'],
    equip: ['M-TOOL'],
    datasets: ['DS-SLS-ORD', 'DS-FIN-COST', 'DS-CUST-CMP'],
    kpis: ['KPI-OTIF', 'KPI-COST-1K'],
    systems: ['ERP-FIN', 'CRM-SALES'],
    owner: 'Head of Sales & Key Accounts',
    cls: 'Confidential Commercial',
    engineCycle: ['cost_variance_bridge', 'logistics_delivery_delay', 'inventory_stockout_risk', 'genealogy_traceback', 'sovereignty_governance_audit'],
    titles: [
      ['Modern Trade Daily PO Entry Cutoff Miss', 'Why did 6 retail DC orders miss the same-day EDI upload cutoff?', 'Late PO % = Missed / Total Daily POs'],
      ['Distributor Rebate Accrual Calculation Gap', 'Why do monthly sales rebate claims differ from ERP promo rules?', 'Rebate Drift (IDR) = Claim − Accrued'],
      ['Key Account Fill-Rate Dip on 600mL Pack', 'Which SKU allocation rule caused modern trade DC Bekasi to run short?', 'Fill Rate % = Shipped / Ordered Cases'],
      ['Field Sales Promo Discount Override Audit', 'Why are spot discounts exceeding approved channel margin floors?', 'Override Margin Leakage (IDR/mo)'],
      ['Channel Price Elasticity vs Volume Growth', 'Which distributor tier responds best to 3% off-peak bundle pricing?', 'ΔVolume % / ΔPrice % by Tier'],
      ['Regional Key Account Churn Early Warning', 'Which top 5 retail buyers reduced order cadence over the last 6 weeks?', 'Order Interval Drift (%)'],
      ['Modern Trade Penalty Risk & SLA Protection', 'How much retailer chargeback can be avoided with 48h stock alerts?', 'Chargeback Exposure (IDR/qtr)'],
      ['National Sales Territory Capacity Balance', 'Can current distributor network absorb +20% peak Ramadan demand?', 'Peak Demand / Depot Capacity (%)'],
      ['Omnichannel Mix vs EBITDA Margin Bridge', 'For COO: shift volume toward direct B2B or high-velocity GT channels?', 'Net Margin per Case by Channel'],
      ['Annual Commercial Expansion & Brand Share', 'For CEO: which 2 regions deliver highest ROIC for a new DC launch?', 'NPV / Payback by Region'],
    ],
  },
  {
    division: 'Procurement & Suppliers',
    code: 'PRC',
    domain: 'supply_warehouse',
    respDept: 'DEPT-PROC',
    contribDepts: ['DEPT-QA', 'DEPT-FIN', 'DEPT-WH'],
    equip: ['M-TOOL'],
    datasets: ['DS-MAT-LOT', 'DS-FIN-COST', 'DS-CUST-CMP'],
    kpis: ['KPI-DQ-SCORE', 'KPI-COST-1K'],
    systems: ['ERP-FIN', 'WMS-CORE'],
    owner: 'Head of Procurement',
    cls: 'Confidential Commercial',
    engineCycle: ['supplier_lot_exposure', 'cost_variance_bridge', 'inventory_stockout_risk', 'genealogy_traceback', 'sovereignty_governance_audit'],
    titles: [
      ['Incoming Preform Goods-Receipt Qty Mismatch', 'Why do 4 supplier deliveries arrive 1.5% short vs packing list weight?', 'Receipt Gap % = (GR − DN) / DN'],
      ['Resin & Cap Lead-Time Variance Tracker', 'Which approved vendor slipped delivery SLA twice in 30 days?', 'Avg Lead-Time Drift (days)'],
      ['Cap Supplier Lot Defect Escalation', 'Why did PT Indo Closure Sentosa caps trigger higher torque rejects?', 'Defect PPM by Vendor Lot'],
      ['Emergency Spot-Buy Premium Control', 'How much extra cost came from urgent air/rush resin orders?', 'Spot Premium = (Spot − Contract) × Qty'],
      ['Dual-Sourcing Risk for Single-Vendor SKUs', 'Which packaging item faces immediate line stop if one vendor fails?', 'Single-Source Revenue at Risk (IDR)'],
      ['Supplier Scorecard: Price vs Quality Trade-off', 'Does the cheaper preform supplier cost more once scrap is included?', 'Total Landed Cost + Scrap IDR'],
      ['Contract Volume Rebate Utilization Review', 'Are we leaving quarterly tiered resin discounts uncollected?', 'Remaining Volume to Next Tier'],
      ['Vendor Audit & BPOM Certification Expiry', 'Which food-contact packaging vendor cert expires within 60 days?', 'Certs Expiring ≤ 60d Count'],
      ['Strategic Resin Hedging vs Spot Policy', 'For COO: lock 6-month PET resin contracts or stay index-linked?', 'EBITDA Sensitivity per $50/MT PET'],
      ['Supply Resilience & Nearshoring Strategy', 'For CEO: approve secondary local mold/cap plant partnership?', 'Supply Risk Reduction vs CapEx'],
    ],
  },
  {
    division: '3PL & Customer Claims',
    code: 'CLM',
    domain: 'supply_warehouse',
    respDept: 'DEPT-LOG',
    contribDepts: ['DEPT-QA', 'DEPT-SLS', 'DEPT-FIN'],
    equip: ['M-TOOL'],
    datasets: ['DS-CUST-CMP', 'DS-MAT-LOT', 'DS-MES-ORD'],
    kpis: ['KPI-OTIF', 'KPI-COMPLAINT-PPM'],
    systems: ['WMS-CORE', 'QMS-CAPA'],
    owner: 'Customer Service & 3PL Manager',
    cls: 'Internal Operational',
    engineCycle: ['logistics_delivery_delay', 'genealogy_traceback', 'cost_variance_bridge', 'water_quality_deviation', 'sovereignty_governance_audit'],
    titles: [
      ['3PL Proof-of-Delivery Photo & Delay Log', 'Why are 12% of distributor deliveries missing signed POD within 24h?', 'Missing POD % by Carrier'],
      ['Crushed Carton Transit Damage Claim Check', 'Which route or truck suspension causes most outer-box claims?', 'Damage Claims / 1,000 Shipments'],
      ['Truck Loading Dock Turnaround Bottleneck', 'Why do 3PL wingboxes wait 95 minutes past scheduled slot?', 'Dock TAT = Exit − Gate-In (min)'],
      ['Cold/Heat Exposure Return Validation', 'Did pallet taste complaints originate from warehouse sun exposure?', 'Return Rate vs Ambient Route Temp'],
      ['Mock Recall Traceability SLA (< 4 Hours)', 'Can team trace every pallet from a flagged batch across all 3PL hubs?', 'Elapsed Trace Time (min) vs 240m'],
      ['Carrier OTIF Penalty & Bonus Reconciliation', 'Which freight vendor missed agreed 95% on-time arrival KPI?', 'Carrier OTIF % & Fee Adjustment'],
      ['Distributor Credit-Note Leakage Audit', 'Are duplicate or unverified shortage credit notes being approved?', 'Unverified Claim Value (IDR/mo)'],
      ['Reverse Logistics Gallon Return Cycle', 'Why are 19L empty gallons staying 11 days longer at depots?', 'Depot Turn Days vs Asset Cap'],
      ['National 3PL Hub Footprint Optimization', 'For COO: consolidate 3 satellite warehouses to cut freight/case 8%?', 'Total Freight + Rent per Case'],
      ['Zero-Recall Brand Protection Readiness', 'For CEO: certify nationwide digital lot recall before peak season?', 'Recall Readiness Score (%)'],
    ],
  },
  {
    division: 'Commercial & OEM Contracts',
    code: 'OEM',
    domain: 'commercial_finance',
    respDept: 'DEPT-BOARD',
    contribDepts: ['DEPT-FIN', 'DEPT-MAINT', 'DEPT-PROC'],
    equip: ['M-TOOL'],
    datasets: ['DS-FIN-COST', 'DS-GOV-AUD', 'DS-MES-ORD'],
    kpis: ['KPI-COST-1K', 'KPI-DQ-SCORE'],
    systems: ['ERP-FIN', 'ONTOLOGY-DB'],
    owner: 'Commercial & Legal Director',
    cls: 'Confidential Commercial',
    engineCycle: ['cost_variance_bridge', 'sovereignty_governance_audit', 'maintenance_reliability', 'oee_loss_bridge', 'genealogy_traceback'],
    titles: [
      ['OEM Spare-Part Warranty Claim Tracking', 'Which Krones/Sidel parts failed inside warranty without refund?', 'Unclaimed Warranty Value (IDR)'],
      ['Service SLA Contract Penalty Verification', 'Did OEM remote-support meet the 4-hour response SLA clause?', 'Breached SLA Tickets / Quarter'],
      ['Customer Contract Price Escalation Trigger', 'Which annual buyer contracts allow fuel/resin CPI pass-through?', 'Eligible Pass-Through Revenue (IDR)'],
      ['Machine Lease vs Buy Depreciation Check', 'Are leased utility skids costing more than direct purchase over 5 yrs?', 'NPV Lease vs Purchase Gap'],
      ['Data Privacy (UU PDP) Vendor Addendum Check', 'Which external SaaS or 3PL contract lacks signed PDP data clauses?', 'Missing DPA Contracts Count'],
      ['Co-Packing Private Label Margin Audit', 'Is retail private-label SKU still profitable after utility inflation?', 'Contribution Margin / Case (IDR)'],
      ['OEM Vendor Lock-In & Export Portability', 'Can we extract raw PLC/historian tags if we switch vendors?', 'Open-Format Tag Coverage (%)'],
      ['Insurance Renewal Risk Profile & Loss History', 'Which safety/reliability upgrades cut annual plant insurance premium?', 'Premium Savings vs Control Cost'],
      ['Multi-Year OEM CapEx Negotiation Playbook', 'For COO: standardize spare parts across Lines 1–3 to cut inventory 22%?', 'Working Capital Release (IDR)'],
      ['Strategic Commercial Portfolio & M&A Readiness', 'For CEO: which contract mix maximizes enterprise valuation multiple?', 'Recurring Contract Revenue (%)'],
    ],
  },
];

function buildParams(engine: ScenarioEngineType, seed: number): ScenarioParameter[] {
  const s = (seed % 5) * 0.5;
  switch (engine) {
    case 'ro_fouling':
      return [
        { key: 'dpAlarmBar', label: 'RO ΔP Trigger Threshold', min: 1.8, max: 3.0, step: 0.1, defaultValue: 2.2, unit: 'bar' },
        { key: 'minRecoveryPct', label: 'Target Recovery Floor', min: 64, max: 78, step: 1, defaultValue: 71, unit: '%' },
        { key: 'timeWindowDays', label: 'Lookback Window', min: 7, max: 90, step: 1, defaultValue: 30, unit: 'd' },
      ];
    case 'oee_loss_bridge':
    case 'microstop_pareto':
      return [
        { key: 'targetOeePct', label: 'Target OEE %', min: 65, max: 90, step: 1, defaultValue: 78, unit: '%' },
        { key: 'timeWindowDays', label: 'Lookback Window', min: 7, max: 60, step: 1, defaultValue: 30, unit: 'd' },
      ];
    case 'energy_cost_intensity':
    case 'compressed_air_intensity':
      return [
        { key: 'tariffIdrKwh', label: 'Tariff Rate', min: 1000, max: 2200, step: 50, defaultValue: 1450, unit: 'IDR/kWh' },
        { key: 'timeWindowDays', label: 'Analysis Window', min: 7, max: 60, step: 1, defaultValue: 30, unit: 'd' },
      ];
    default:
      return [
        { key: 'thresholdPct', label: 'Alert Threshold', min: 1, max: 20, step: 0.5, defaultValue: Number((4 + s).toFixed(1)), unit: '%' },
        { key: 'timeWindowDays', label: 'Lookback Window', min: 7, max: 90, step: 1, defaultValue: 30, unit: 'd' },
      ];
  }
}

export const EXPANDED_ROLE_SCENARIO_META: Record<string, RoleTaggedScenarioMeta> = {};

export function buildExpandedDivisionScenarios(startNumber: number): IndustrialScenario[] {
  const out: IndustrialScenario[] = [];
  let num = startNumber;

  for (const div of DIVISION_TEMPLATES) {
    div.titles.forEach(([shortTitle, question, calcHint], i) => {
      const id = `SC-${String(num).padStart(3, '0')}`;
      num++;
      const role = ROLE_RING[i % ROLE_RING.length];
      const engineType = div.engineCycle[i % div.engineCycle.length];

      EXPANDED_ROLE_SCENARIO_META[id] = {
        division: div.division,
        responsibilityLevel: role,
        zone: DIVISION_ZONE_MAP[div.division],
      };

      out.push({
        id,
        title: `[${role}] ${shortTitle}`,
        question,
        domain: div.domain,
        category: `${div.division} · ${role}`,
        industrialContext: `${div.division} case scoped for ${role} decision-making inside PT AQUAVERA NUSANTARA (${div.code}-${String(i + 1).padStart(2, '0')}).`,
        triggerEvent: `Threshold or operational signal detected in ${div.systems.join(' / ')} affecting ${div.kpis.join(', ')}.`,
        responsibleDeptId: div.respDept,
        contributingDeptIds: div.contribDepts,
        equipmentIds: div.equip,
        datasetIds: div.datasets,
        requiredFields: ['timestamp_wib', 'line_or_asset_id', 'metric_value', 'batch_or_shift_id'],
        units: ['%', 'units', 'IDR'],
        sourceSystems: div.systems,
        integrationKeys: ['asset_id', 'shift_id', 'timestamp_wib'],
        joinLogic: `Join ${div.datasets.join(' + ')} on canonical timestamp & asset/lot key to isolate root cause for ${role}.`,
        dataOwnership: `${div.owner} (${role} workflow)`,
        dataClassification: div.cls,
        dqChecks: ['NTP timestamp alignment < 2s', 'No blank mandatory keys', 'Unit normalization check', 'Physical vs system sanity gate'],
        analyticalMethod: `Combined ${div.division} diagnostic workflow for ${role}`,
        calculationLogic: calcHint,
        assumptions: ['Deterministic seeded dataset (SIM-2026.1-SEED) safe for training, simulation, and boardroom practice.'],
        alternativeHypotheses: ['Sensor/meter calibration drift', 'Unrecorded manual log override or shift handover gap', 'Upstream supplier lot variation'],
        downstreamImpacts: [`Direct impact on ${div.kpis.join(' & ')}`, `Escalates to next tier above ${role} if unresolved`],
        affectedKpiIds: div.kpis,
        decisionAuthority: `${role} executes within threshold; escalates upstream to ${div.owner} / Head of Factory for structural fix.`,
        validationProcedure: '1) Verify physical condition at floor/source · 2) Cross-check two independent data sources · 3) Assign owner, due date & action status.',
        engineType,
        seedOffset: num * 13,
        parameters: buildParams(engineType, num),
      });
    });
  }

  return out;
}

export function getScenarioRoleMeta(scenario: IndustrialScenario): RoleTaggedScenarioMeta {
  const cached = EXPANDED_ROLE_SCENARIO_META[scenario.id];
  if (cached) return cached;

  // Infer cleanly for legacy SC-001..SC-187 scenarios or non-AMDK industry workspaces
  const cat = scenario.category.toLowerCase();
  const title = scenario.title.toLowerCase();
  let division: FactoryDivision = 'Production & Bottling';
  if (scenario.domain === 'water_treatment' || cat.includes('water') || cat.includes('membrane') || cat.includes('ro')) division = 'Water Treatment & Process';
  else if (scenario.domain === 'quality_lab' || cat.includes('quality') || cat.includes('complaint') || cat.includes('haccp') || cat.includes('trace')) division = 'Quality & Lab (QA/QC)';
  else if (scenario.domain === 'maintenance_reliability' || cat.includes('maint') || cat.includes('spare')) division = 'Maintenance & Reliability';
  else if (cat.includes('sales') || cat.includes('retail') || cat.includes('account') || cat.includes('tender')) division = 'Sales & Key Accounts';
  else if (cat.includes('procure') || cat.includes('supplier') || cat.includes('vendor')) division = 'Procurement & Suppliers';
  else if (cat.includes('claim') || cat.includes('3pl') || cat.includes('fleet') || cat.includes('cold chain')) division = '3PL & Customer Claims';
  else if (cat.includes('oem') || cat.includes('contract') || cat.includes('warranty') || cat.includes('trading')) division = 'Commercial & OEM Contracts';
  else if (scenario.domain === 'supply_warehouse' || cat.includes('warehouse') || cat.includes('logistics') || cat.includes('inventory')) division = 'PPIC, Warehouse & Logistics';
  else if (scenario.domain === 'utilities_energy' || cat.includes('energy') || cat.includes('ehs') || cat.includes('safety')) division = 'Utilities & EHS';
  else if (scenario.domain === 'commercial_finance' || cat.includes('cost') || cat.includes('margin') || cat.includes('budget')) division = 'Finance & Cost Accounting';
  else if (scenario.domain === 'data_sovereignty' || cat.includes('governance') || cat.includes('cyber') || cat.includes('report')) division = 'Executive & Data Governance';

  let responsibilityLevel: ResponsibilityLevel = 'Manager';
  if (cat.includes('staff / operator') || cat.includes('operator')) responsibilityLevel = 'Staff / Operator';
  else if (cat.includes('senior staff') || cat.includes('technician') || cat.includes('analyst')) responsibilityLevel = 'Senior Staff';
  else if (cat.includes('assistant manager')) responsibilityLevel = 'Assistant Manager';
  else if (cat.includes('general manager')) responsibilityLevel = 'General Manager';
  else if (cat.includes('head of factory')) responsibilityLevel = 'Head of Factory';
  else if (cat.includes('supervisor') || title.includes('shift')) responsibilityLevel = 'Supervisor';
  else if (cat.includes('ceo') || title.includes('board') || title.includes('capex') || title.includes('buy a new')) responsibilityLevel = 'CEO';
  else if (cat.includes('coo') || scenario.decisionAuthority.toLowerCase().includes('coo')) responsibilityLevel = 'COO';
  else if (scenario.decisionAuthority.toLowerCase().includes('plant director') || scenario.decisionAuthority.toLowerCase().includes('head of factory')) responsibilityLevel = 'Head of Factory';
  else if (title.includes('lab') || title.includes('sensor')) responsibilityLevel = 'Senior Staff';

  return { division, responsibilityLevel, zone: DIVISION_ZONE_MAP[division] };
}
