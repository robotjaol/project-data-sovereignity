import type { GraphNode, TerritoryId, VariableSeriesKey } from '../types/graph';

export type IndustrialDataType =
  | 'BOOL'
  | 'INT'
  | 'DINT'
  | 'UINT'
  | 'REAL'
  | 'LREAL'
  | 'STRING'
  | 'ENUM'
  | 'DATE'
  | 'TIME'
  | 'TIMESTAMP'
  | 'STRUCT'
  | 'ARRAY';

export type VariableCategory =
  | 'Process'
  | 'Control'
  | 'Equipment'
  | 'Electrical'
  | 'Instrumentation'
  | 'Quality'
  | 'Production'
  | 'Maintenance'
  | 'Energy'
  | 'Environmental'
  | 'Inventory'
  | 'Financial'
  | 'Workforce'
  | 'Supply Chain'
  | 'Logistics'
  | 'Executive KPI';

export type InformationStatus =
  | 'VERIFIED'
  | 'REPORTED'
  | 'CALCULATED'
  | 'SIMULATED'
  | 'ASSUMED'
  | 'INFERRED'
  | 'STALE'
  | 'MISSING'
  | 'UNRESOLVED';

export interface IndustrialVariableSpec {
  id: string;
  canonicalName: string;
  originalSourceTag: string;
  alternativeTagNames: string[];
  engineeringDescription: string;
  businessDescription: string;
  category: VariableCategory;
  territory: Exclude<TerritoryId, 'root'>;
  parentId: string;
  dataType: IndustrialDataType;
  unit: string;
  rangeMin?: number;
  rangeMax?: number;
  normalMin?: number;
  normalMax?: number;
  warningThreshold?: string;
  alarmThreshold?: string;
  tripThreshold?: string;
  setpoint?: string;
  deadband?: string;
  precision: number;
  samplingFrequency: string;
  aggregationMethod: string;
  sourceSystem: string;
  protocol: string;
  equipmentRef?: string;
  plcAddressNote: string;
  ownerDept: string;
  infoStatus: InformationStatus;
  missingRatioPct: number;
  staleStatus: 'Fresh' | 'Watch' | 'Stale';
  calibrationRef?: string;
  formula?: string;
  downstreamIds?: string[];
  seriesKey?: VariableSeriesKey;
  timeScope?: 'daily_30d' | 'cycle_sample' | 'order_run';
}

type RawVarTuple = [
  id: string,
  canonicalName: string,
  category: VariableCategory,
  territory: Exclude<TerritoryId, 'root'>,
  parentId: string,
  dataType: IndustrialDataType,
  unit: string,
  normalRange: string,
  alarm: string,
  sampling: string,
  sourceSystem: string,
  protocol: string,
  infoStatus: InformationStatus,
  ownerDept: string,
  engDesc: string,
  bizDesc: string,
  seriesKey?: VariableSeriesKey,
  timeScope?: 'daily_30d' | 'cycle_sample' | 'order_run',
  formula?: string
];

const RAW_VARIABLE_CATALOG: RawVarTuple[] = [
  // Water Treatment & Process Variables
  ['IV-WT-RAWFLOW', 'Raw Water Intake Flow', 'Process', 'shop_floor', 'PROC-WT-INT', 'REAL', 'm³/h', '55–82', '> 88 / < 45', '15s', 'SCADA-WT (SIM)', 'OPC UA (Ref)', 'SIMULATED', 'Water Treatment', 'Volumetric flow rate of raw source water entering pretreatment.', 'Drives plant water availability and extraction permit compliance.', 'wb_intake_m3', 'daily_30d'],
  ['IV-WT-RAWPRES', 'Raw Water Supply Pressure', 'Process', 'shop_floor', 'PROC-WT-INT', 'REAL', 'bar', '2.8–4.2', '< 2.0 / > 5.0', '5s', 'SCADA-WT (SIM)', '4–20 mA / PLC', 'SIMULATED', 'Water Treatment', 'Head pressure upstream of sand and carbon filtration vessels.', 'Low pressure starves RO feed and forces line throttling.'],
  ['IV-WT-FLTDP', 'Filtration Differential Pressure (Sand/AC)', 'Process', 'shop_floor', 'PROC-WT-PRET', 'REAL', 'bar', '0.2–0.8', '> 1.1 warn / > 1.4 alarm', '30s', 'SCADA-WT (SIM)', 'OPC UA (Ref)', 'SIMULATED', 'Water Treatment', 'ΔP across multimedia sand and activated carbon vessels indicating bed loading.', 'Triggers backwash scheduling before particulate breakthrough occurs.'],
  ['IV-RO-FEEDP', 'RO Feed Pressure', 'Process', 'shop_floor', 'M-RO-02', 'REAL', 'bar', '10.5–13.5', '> 15.0 alarm / > 16.2 trip', '5s', 'SCADA-WT (SIM)', 'OPC UA (Ref)', 'SIMULATED', 'Water Treatment', 'High-pressure pump discharge into RO vessel array.', 'Tracks hydraulic resistance and pumping energy demand.', 'ro2_dp_bar', 'daily_30d'],
  ['IV-RO-PERMP', 'RO Permeate Pressure', 'Process', 'shop_floor', 'M-RO-02', 'REAL', 'bar', '1.4–2.6', '> 3.2 back-pressure', '10s', 'SCADA-WT (SIM)', 'OPC UA (Ref)', 'SIMULATED', 'Water Treatment', 'Product water manifold pressure exiting RO pressure vessels.', 'High back-pressure degrades permeate flux and membrane life.'],
  ['IV-RO-REC', 'RO Recovery Ratio', 'Process', 'shop_floor', 'M-RO-02', 'REAL', '%', '72–78', '< 70 warn / < 67 alarm', '1m', 'Historian (SIM)', 'Calculated Tag', 'CALCULATED', 'Water Treatment', 'Permeate flow divided by total feed flow expressed as percentage.', 'Lower recovery raises raw water withdrawal and wastewater cost per bottle.', 'ro2_recovery_pct', 'daily_30d', 'Q_permeate / Q_feed × 100'],
  ['IV-RO-PCOND', 'RO Permeate Conductivity', 'Quality', 'shop_floor', 'M-RO-02', 'REAL', 'µS/cm', '8–28', '> 40 warn / > 60 alarm', '15s', 'SCADA-WT (SIM)', 'Modbus TCP (Ref)', 'SIMULATED', 'Quality Control', 'Ionic conductivity of treated permeate leaving RO train.', 'Primary real-time indicator of membrane integrity & mineral taste profile.', 'ro2_cond_uscm', 'daily_30d'],
  ['IV-RO-RCOND', 'RO Reject (Concentrate) Conductivity', 'Environmental', 'shop_floor', 'PROC-WT-RO', 'REAL', 'µS/cm', '480–820', '> 950 discharge check', '1m', 'SCADA-WT (SIM)', 'Modbus TCP (Ref)', 'SIMULATED', 'Water Treatment', 'Dissolved solids proxy in RO concentrate stream.', 'Monitors scaling tendency and WWTP neutralization load.'],
  ['IV-WT-PH', 'Product Water pH', 'Quality', 'shop_floor', 'PROC-WT-POST', 'REAL', 'pH', '6.6–7.6', '< 6.2 / > 8.2 alarm', '30s', 'Online Analyzer / LIMS', 'OPC UA / Manual', 'REPORTED', 'Quality Lab', 'Hydrogen ion activity of treated drinking water.', 'Mandatory potable envelope compliance (SNI 3553 reference).'],
  ['IV-WT-TURB', 'Treated Water Turbidity', 'Quality', 'shop_floor', 'PROC-WT-POST', 'REAL', 'NTU', '0.05–0.35', '> 0.8 warn / > 1.0 hold', '30s', 'SCADA-WT (SIM)', '4–20 mA / PLC', 'SIMULATED', 'Quality Control', 'Optical clarity scatter measurement after cartridge polishing.', 'Prevents hazy appearance complaints and microbiological shielding.'],
  ['IV-WT-TEMP', 'Water Temperature', 'Process', 'shop_floor', 'PROC-WT-POST', 'REAL', '°C', '18–26', '> 30 warn', '1m', 'SCADA-WT (SIM)', 'RTD PT100 (Ref)', 'SIMULATED', 'Water Treatment', 'Fluid temperature affecting RO viscosity, ozone solubility, and fill density.', 'Governs ozonation decay rate and cold-room conditioning load.'],
  ['IV-WT-CHEM', 'Chemical Dosing Rate (Antiscalant/NaOCl)', 'Control', 'shop_floor', 'PROC-WT-PRET', 'REAL', 'L/h', '0.8–2.4', '0 flow interlock', '30s', 'Dosing PLC (SIM)', 'Modbus RTU (Ref)', 'ASSUMED', 'Water Treatment', 'Stroke/speed dosing rate proportional to raw water flow.', 'Balances membrane fouling protection against chemical spend.'],
  ['IV-WT-UV', 'UV Disinfection Intensity', 'Quality', 'shop_floor', 'PROC-WT-POST', 'REAL', 'mW/cm²', '40–95', '< 35 warn / < 30 divert', '10s', 'UV Controller (SIM)', '4–20 mA / PLC', 'SIMULATED', 'Food Safety', 'Irradiance measured inside UV-C reactor chamber.', 'Critical barrier protecting microbiological release readiness.'],
  ['IV-WT-OZONE', 'Dissolved Ozone Residual', 'Quality', 'shop_floor', 'PROC-WT-POST', 'REAL', 'mg/L', '0.18–0.38', '< 0.12 / > 0.50 hold', '15s', 'Online Probe / LIMS', 'OPC UA / Manual', 'UNRESOLVED', 'Quality Lab', 'Residual sanitizer concentration entering filler bowl.', 'Unresolved probe-vs-LIMS calibration offset flagged in conflict CONF-LAB-OZONE.', 'lab_ozone_mg_l', 'daily_30d'],
  ['IV-TK-LVL', 'Treated Water Tank Level', 'Process', 'shop_floor', 'TK-TR-01', 'REAL', '%', '45–88', '< 25 low / > 95 high', '5s', 'SCADA-WT (SIM)', 'Radar Level / PLC', 'SIMULATED', 'Water Treatment', 'Hygienic storage buffer percentage serving filling lines.', 'Buffer protects line uptime during RO backwash or CIP windows.'],
  ['IV-TK-IN', 'Treated Tank Inlet Flow', 'Process', 'shop_floor', 'TK-TR-01', 'REAL', 'm³/h', '38–62', '> 70 overfill warn', '15s', 'SCADA-WT (SIM)', 'OPC UA (Ref)', 'SIMULATED', 'Water Treatment', 'Net RO permeate flow recharging buffer tank.', 'Inputs to daily plant mass-balance reconciliation.'],
  ['IV-TK-OUT', 'Treated Tank Outlet Flow', 'Process', 'shop_floor', 'TK-TR-01', 'REAL', 'm³/h', '34–58', 'Mismatch vs fill vol', '15s', 'SCADA-WT (SIM)', 'OPC UA (Ref)', 'SIMULATED', 'Filling Operations', 'Combined product draw into Line 1, Line 2, and rinsing.', 'Compared against bottled volume to expose unaccounted water loss.', 'wb_bottled_m3', 'daily_30d'],

  // Pumps, Motors & Vibration (Equipment + Electrical)
  ['IV-PMP-SUCT', 'RO HP Pump Suction Pressure', 'Equipment', 'shop_floor', 'M-RO-02', 'REAL', 'bar', '2.4–3.8', '< 1.8 cavitation trip', '2s', 'SCADA-WT (SIM)', '4–20 mA / PLC', 'SIMULATED', 'Maintenance', 'Positive suction head entering multistage centrifugal pump.', 'Prevents impeller cavitation damage and unplanned outages.'],
  ['IV-PMP-DISCH', 'RO HP Pump Discharge Pressure', 'Equipment', 'shop_floor', 'M-RO-02', 'REAL', 'bar', '11.0–14.2', '> 16.0 relief trip', '2s', 'SCADA-WT (SIM)', '4–20 mA / PLC', 'SIMULATED', 'Maintenance', 'Total head developed by high-pressure RO feed pump.', 'Tracks pump hydraulic curve wear and seal loading.'],
  ['IV-PMP-SPD', 'Feed Pump VFD Speed', 'Control', 'shop_floor', 'M-RO-02', 'REAL', 'rpm', '2100–2850', '> 2960 overspeed', '5s', 'VFD Drive (SIM)', 'PROFINET (Ref)', 'SIMULATED', 'Automation', 'Variable-frequency drive rotational speed command/feedback.', 'Primary actuator matching permeate flow without throttling losses.'],
  ['IV-MTR-CURR', 'Main Motor Phase Current', 'Electrical', 'shop_floor', 'M-RO-02', 'REAL', 'A', '42–68', '> 74 overload warn', '5s', 'MCC Power Meter', 'Modbus TCP (Ref)', 'SIMULATED', 'Electrical', 'Three-phase RMS current drawn by drive motor.', 'Rising current at equal flow signals bearing drag or fouling.'],
  ['IV-MTR-VOLT', 'Motor Line-to-Line Voltage', 'Electrical', 'shop_floor', 'PROC-PWR', 'REAL', 'V', '385–412', '< 360 / > 425 trip', '10s', 'MCC Power Meter', 'Modbus TCP (Ref)', 'SIMULATED', 'Electrical', 'Utility bus RMS voltage feeding production MCCs.', 'Voltage sag trips VFDs and degrades line restart efficiency.'],
  ['IV-MTR-PWR', 'RO High-Pressure Pump Power', 'Energy', 'shop_floor', 'M-RO-02', 'REAL', 'kW', '26–44', '> 48 warn', '15s', 'Energy Meter (SIM)', 'Modbus TCP (Ref)', 'SIMULATED', 'Utilities & Energy', 'Active electrical power absorbed by RO pumping skid.', 'Directly links RO membrane fouling to electricity cost per bottle.', 'ro2_pump_kw', 'daily_30d'],
  ['IV-MTR-FREQ', 'VFD Output Frequency', 'Electrical', 'shop_floor', 'M-RO-02', 'REAL', 'Hz', '36–48', '> 50.5 clamp', '5s', 'VFD Drive (SIM)', 'PROFINET (Ref)', 'SIMULATED', 'Electrical', 'Inverter drive output frequency controlling motor speed.', 'Confirms closed-loop speed regulation health.'],
  ['IV-MTR-TEMP', 'Motor Winding Temperature', 'Equipment', 'shop_floor', 'M-RO-02', 'REAL', '°C', '45–78', '> 95 warn / > 110 trip', '30s', 'MCC / PLC (SIM)', 'PTC / PT100', 'SIMULATED', 'Reliability', 'Stator winding thermal sensor inside motor frame.', 'Early warning for cooling fan fouling or insulation aging.'],
  ['IV-BRG-TEMP', 'Drive-End Bearing Temperature', 'Equipment', 'shop_floor', 'M-PAL-01', 'REAL', '°C', '38–62', '> 75 warn / > 85 trip', '30s', 'PdM Gateway (SIM)', 'IO-Link (Ref)', 'SIMULATED', 'Reliability', 'Housing contact temperature on critical rotating shaft bearing.', 'Detects lubrication starvation prior to seizure downtime.'],
  ['IV-VIB-RMS', 'Bearing Vibration RMS', 'Maintenance', 'shop_floor', 'M-PAL-01', 'REAL', 'mm/s RMS', '0.8–2.8', '> 4.5 ISO warn / > 7.1 alarm', '1m', 'PdM Sensor (SIM)', 'MQTT / IO-Link', 'SIMULATED', 'Reliability', 'Overall broadband RMS vibration velocity per ISO 10816 guidance.', 'Triggers preventive CMMS work orders before catastrophic failure.'],
  ['IV-VIB-VEL', 'Peak Vibration Velocity', 'Maintenance', 'shop_floor', 'M-PAL-01', 'REAL', 'mm/s', '1.2–4.0', '> 6.5 alarm', '1m', 'PdM Sensor (SIM)', 'MQTT / IO-Link', 'SIMULATED', 'Reliability', 'Unbalance/misalignment spectral velocity peak.', 'Guides shaft alignment & dynamic balancing scope.'],

  // Compressed Air, Utilities & Electrical Energy
  ['IV-AIR-PRES', 'HP Blowing Air Header Pressure', 'Control', 'shop_floor', 'M-CMP-HP1', 'REAL', 'bar', '36.5–39.5', '< 34.0 reject spike', '2s', 'PLC-UTL (SIM)', 'PROFINET (Ref)', 'SIMULATED', 'Utilities & Energy', 'High-pressure oil-free air feeding rotary PET blow molder.', 'Pressure dips create thin-wall bottles and downstream crush rejects.', 'sbm_blow_bar', 'cycle_sample'],
  ['IV-AIR-FLOW', 'Compressed Air Flow', 'Energy', 'shop_floor', 'M-CMP-HP1', 'REAL', 'Nm³/h', '420–680', '> 740 leak alert', '15s', 'Flow Meter (SIM)', 'Modbus TCP (Ref)', 'SIMULATED', 'Utilities & Energy', 'Standardized mass flow rate across LP/HP air headers.', 'Excess flow during idle hours exposes expensive air leaks.'],
  ['IV-CMP-LOAD', 'Compressor Load Factor', 'Equipment', 'shop_floor', 'M-CMP-HP1', 'REAL', '%', '62–88', '< 35 unload waste', '15s', 'Compressor PLC', 'Modbus TCP (Ref)', 'SIMULATED', 'Utilities & Energy', 'Ratio of loaded compression time vs total running time.', 'Determines lead/lag sequencing and idle-power waste.', 'utl_comp_kw', 'daily_30d'],
  ['IV-AIR-DEWP', 'Air Dryer Pressure Dew Point', 'Instrumentation', 'shop_floor', 'M-CMP-HP1', 'REAL', '°C PDP', '-42 to -32', '> -20 moisture warn', '1m', 'Dryer Controller', '4–20 mA / PLC', 'ASSUMED', 'Utilities & Energy', 'Moisture content inside instrument & blow-molding air.', 'Wet air fouls pneumatic valves and spots bottle interiors.'],
  ['IV-EL-DEM', 'Plant Electrical Demand', 'Energy', 'shop_floor', 'MTR-EL-01', 'REAL', 'kW', '640–980', '> 1050 peak tariff', '1m', 'Main PM (SIM)', 'Modbus TCP (Ref)', 'SIMULATED', 'Utilities & Energy', '15-minute rolling active power demand at main incoming feeder.', 'Drives utility demand penalty charges on monthly PLN invoice.'],
  ['IV-EL-PF', 'Power Factor (cos φ)', 'Electrical', 'shop_floor', 'MTR-EL-01', 'REAL', 'PF', '0.91–0.98', '< 0.85 penalty', '1m', 'Main PM (SIM)', 'Modbus TCP (Ref)', 'SIMULATED', 'Electrical', 'Ratio of real power (kW) to apparent power (kVA).', 'Dropping below 0.85 incurs kVARh reactive penalty charges.'],
  ['IV-EL-KWH', 'Cumulative Energy Consumption', 'Energy', 'shop_floor', 'MTR-EL-01', 'LREAL', 'kWh', '14500–21000', '> 23000/day alert', '15m', 'Main PM / ERP', 'Modbus TCP / ETL', 'SIMULATED', 'Utilities & Energy', 'Total daily metered active energy consumed by plant.', 'Numerator for energy intensity (kWh / 1,000 bottles) & electricity cost.'],

  // Blow Molding, Filling, Capping, Labeling & Packaging
  ['IV-FIL-SPD', 'Filling Machine Speed', 'Production', 'shop_floor', 'M-FIL-01', 'REAL', 'bpm', '520–620', '< 460 starvation', '5s', 'PLC-FIL (SIM)', 'OPC UA (Ref)', 'SIMULATED', 'Filling Operations', 'Rotary monoblock output velocity in bottles per minute.', 'Core throughput lever linking upstream air/water supply to revenue output.', 'fil_speed_bpm', 'cycle_sample'],
  ['IV-FIL-VLV', 'Filling Valve Actuation State', 'Control', 'shop_floor', 'CMP-FIL-VLV11', 'BOOL', 'BOOL', '0 / 1 cyclic', 'Stuck open > 1.8s', '100ms', 'PLC-FIL (SIM)', 'PROFINET (Ref)', 'SIMULATED', 'Automation', 'Discrete solenoid open/close feedback on filling valve #11.', 'Stuck valve creates underfill/overfill giveaway or cleanroom splash.'],
  ['IV-FIL-VOL', 'Actual Filling Volume', 'Quality', 'shop_floor', 'M-FIL-01', 'REAL', 'mL', '599.2–602.4', '< 597.5 legal min', 'cycle', 'Checkweigher / Flow', 'TCP/IP (Ref)', 'SIMULATED', 'Quality Control', 'Gravimetric/flowmeter net volume dispensed per 600 mL bottle.', 'Prevents regulatory net-content violation and excess water giveaway.'],
  ['IV-FIL-DEV', 'Filling Volume Deviation', 'Quality', 'shop_floor', 'M-FIL-01', 'REAL', 'mL', '-1.2 to +1.8', '|dev| > 3.0 mL', 'cycle', 'MES Fill Logger', 'OPC UA (Ref)', 'SIMULATED', 'Quality Control', 'Signed variance from SKU nominal target volume.', 'Key SPC & Cpk signal for valve seat wear and product temperature drift.', 'fil_vol_dev_ml', 'cycle_sample'],
  ['IV-BTL-PRS', 'Bottle Presence Photoeye', 'Instrumentation', 'shop_floor', 'M-FIL-01', 'BOOL', 'BOOL', '0 / 1 pulse', 'No-bottle 8s jam', '50ms', 'PLC-FIL (SIM)', 'DI Module (Ref)', 'SIMULATED', 'Automation', 'Optical starwheel infeed presence detection.', 'Prevents filling valve discharge without container (no-bottle-no-fill).'],
  ['IV-CAP-PRS', 'Cap Presence Sensor', 'Instrumentation', 'shop_floor', 'M-CAP-01', 'BOOL', 'BOOL', '1 expected', '0 = auto-reject', '50ms', 'Vision / PLC (SIM)', 'IO-Link (Ref)', 'SIMULATED', 'Quality Control', 'High-speed cap presence & skew verification after turret.', 'Eliminates uncapped leakers reaching carton packer.'],
  ['IV-CAP-TRQ', 'Magnetic Capping Torque', 'Quality', 'shop_floor', 'M-CAP-01', 'REAL', 'N·m', '1.15–1.55', '< 0.95 leak / > 1.85 crack', 'sample', 'Torque Tester / Capper', 'Manual / OPC UA', 'SIMULATED', 'Quality Control', 'Application/removal torque across rotary capping heads.', 'Directly linked to transit cap leakage & recall risk.', 'fil_torque_nm', 'cycle_sample'],
  ['IV-LBL-POS', 'Label Offset Position', 'Quality', 'shop_floor', 'M-LBL-01', 'REAL', 'mm', '-0.8 to +0.8', '|offset| > 2.0 mm', 'cycle', 'Vision Camera', 'EtherNet/IP (Ref)', 'SIMULATED', 'Packaging', 'Axial height/skew deviation of roll-fed BOPP label.', 'Protects shelf visual compliance and retail rejection avoidance.'],
  ['IV-LBL-SPD', 'Labeling Machine Speed', 'Production', 'shop_floor', 'M-LBL-01', 'REAL', 'bpm', '500–620', '< 420 splice slowdown', '5s', 'Labeler PLC (SIM)', 'PROFINET (Ref)', 'SIMULATED', 'Packaging', 'Continuous drum throughput speed synchronized with filler.', 'Tracks splice micro-stoppages and downstream accumulation.'],
  ['IV-CNV-SPD', 'Conveyor Belt Speed', 'Control', 'shop_floor', 'M-LBL-01', 'REAL', 'm/s', '1.1–1.9', 'Mismatch > 12% jam', '2s', 'Line PLC (SIM)', 'VFD / PROFINET', 'SIMULATED', 'Filling Operations', 'Accumulation conveyor linear speed regulating line buffer.', 'Balances filler speed vs packer micro-stops.'],
  ['IV-CNV-CURR', 'Conveyor Motor Current', 'Electrical', 'shop_floor', 'M-LBL-01', 'REAL', 'A', '1.8–3.6', '> 4.4 friction alert', '10s', 'MCC / VFD', 'Modbus TCP (Ref)', 'SIMULATED', 'Maintenance', 'RMS current on line transfer motor indicating belt drag.', 'Spikes expose seized rollers or guide-rail jams.'],
  ['IV-PKR-SPD', 'Shrink Wrapper / Packer Speed', 'Production', 'shop_floor', 'M-PKR-01', 'REAL', 'bpm', '500–615', 'Starvation / block', '5s', 'Packer PLC (SIM)', 'OPC UA (Ref)', 'SIMULATED', 'Packaging', 'Equivalent bottle throughput entering shrink tunnel.', 'Exposes downstream bottleneck starving the rotary filler.'],
  ['IV-PKR-CTN', 'Accepted Carton / Pack Count', 'Production', 'shop_floor', 'M-PKR-01', 'DINT', 'cartons', '800–1450/h', 'Delta vs palletizer', '1m', 'MES / Barcode', 'OPC UA (Ref)', 'REPORTED', 'Warehouse', 'Count of good finished shrink-packs exiting tunnel.', 'Reconciled against palletizer scan & FG warehouse receipt.'],
  ['IV-REJ-CNT', 'Line Rejection Count', 'Quality', 'shop_floor', 'M-FIL-01', 'DINT', 'units', '45–180/h', '> 320/h hold', '1m', 'Vision / Checkweigher', 'OPC UA (Ref)', 'SIMULATED', 'Quality Control', 'Cumulative rejected containers across blower, filler, capper, vision.', 'Feeds scrap cost, yield loss, and material variance.'],
  ['IV-ACC-CNT', 'Accepted Good Product Count', 'Production', 'shop_floor', 'M-PAL-01', 'DINT', 'units', '28000–36000/h', 'Gap vs raw counter', '1m', 'MES / Palletizer', 'OPC UA (Ref)', 'REPORTED', 'Production', 'Net salable finished units confirmed onto wrapped pallets.', 'Numerator of Yield, OEE Quality Rate, and ERP goods receipt.'],

  // Production, OEE, Downtime & Planning
  ['IV-PRD-QTY', 'Production Quantity (Actual)', 'Production', 'shop_floor', 'DEPT-PLANT', 'DINT', 'units', '450k–620k/d', '< 88% of plan', 'shift', 'MES', 'API / SQL (Ref)', 'REPORTED', 'PPIC', 'Total physical units produced in shift/day window.', 'Primary link from factory floor to sales order fulfillment.'],
  ['IV-PRD-PLAN', 'Planned Production Quantity', 'Production', 'top_floor', 'DOM-EXEC', 'DINT', 'units', '500k–650k/d', 'Unfeasible if stock<0', 'daily', 'ERP PP', 'RFC / REST (Ref)', 'VERIFIED', 'PPIC', 'Master Production Schedule (MPS) released order quantity.', 'Baseline denominator for schedule attainment & material MRP.'],
  ['IV-PRD-CYC', 'Unit Cycle Time', 'Production', 'shop_floor', 'M-BLW-01', 'REAL', 's', '0.095–0.118', '> 0.130 drift', 'cycle', 'Blow Molder PLC', 'OPC UA (Ref)', 'SIMULATED', 'Process Engineering', 'Elapsed time per bottle cycle across rotary cavities.', 'Determines theoretical maximum output rate (100% performance).'],
  ['IV-PRD-TAKT', 'Customer Takt Time', 'Production', 'top_floor', 'DOM-EXEC', 'REAL', 's', '0.105–0.135', 'Cycle > Takt deficit', 'daily', 'S&OP Model', 'Calculated', 'CALCULATED', 'PPIC', 'Available production time divided by forecasted customer demand.', 'Flags capacity deficit before customer service level drops.', undefined, undefined, 'Available_Time_s / Demand_Units'],
  ['IV-CHG-DUR', 'SKU Changeover Duration', 'Production', 'shop_floor', 'DEPT-PLANT', 'REAL', 'min', '18–42', '> 55 SMED alert', 'order', 'MES', 'Operator + PLC', 'REPORTED', 'Manufacturing Exc.', 'Elapsed minutes between last good unit of SKU A and first good unit of SKU B.', 'Key SMED opportunity reducing lost capacity on mixed-SKU schedules.'],
  ['IV-MST-DUR', 'Micro-Stoppage Duration', 'Maintenance', 'shop_floor', 'M-LBL-01', 'REAL', 's', '8–95', '> 120 classifies DT', 'event', 'Line SCADA (SIM)', 'OPC UA Event', 'SIMULATED', 'Maintenance', 'Short transient stops (< 5 min) from jams, splices, or feeder starvation.', 'Cumulatively destroys OEE Performance more than major breakdowns.'],
  ['IV-DT-PLAN', 'Planned Downtime (CIP/PM/Holiday)', 'Production', 'shop_floor', 'DEPT-PLANT', 'REAL', 'min', '45–120/d', '> 180 schedule slip', 'shift', 'CMMS / MES', 'SQL ETL (Ref)', 'REPORTED', 'PPIC', 'Scheduled shutdown minutes excluded from OEE loading time.', 'Separates deliberate sanitation/PM from unplanned reliability losses.'],
  ['IV-DT-UNPL', 'Unplanned Breakdown Downtime', 'Maintenance', 'shop_floor', 'DEPT-MAINT', 'REAL', 'min', '0–38/d', '> 60 escalates PM', 'event', 'CMMS / MES', 'API / Manual', 'SIMULATED', 'Maintenance', 'Unscheduled equipment failure duration halting line output.', 'Directly reduces Availability, volume, and unit overhead absorption.'],
  ['IV-KPI-OEE', 'Overall Equipment Effectiveness (OEE)', 'Executive KPI', 'top_floor', 'KPI-OEE', 'REAL', '%', '76–86', '< 72 executive review', 'order', 'Analytics Engine', 'Calculated', 'CALCULATED', 'Plant Management', 'Composite Availability × Performance × Quality ratio.', 'Single enterprise efficiency signal connecting shop floor to capacity ROI.', 'oee_pct', 'order_run', 'Availability × Performance × Quality'],
  ['IV-KPI-AVAIL', 'OEE Availability', 'Production', 'top_floor', 'KPI-OEE', 'REAL', '%', '88–95', '< 84 reliability flag', 'order', 'Analytics Engine', 'Calculated', 'CALCULATED', 'Maintenance', 'Operating time divided by planned loading time.', 'Quantifies breakdown + changeover loss share.', 'oee_avail_pct', 'order_run', '(Loading − Downtime) / Loading × 100'],
  ['IV-KPI-PERF', 'OEE Performance', 'Production', 'top_floor', 'KPI-OEE', 'REAL', '%', '86–96', '< 82 microstop flag', 'order', 'Analytics Engine', 'Calculated', 'CALCULATED', 'Production', 'Actual output rate vs ideal rated machine speed.', 'Reveals slow-running & micro-stoppage drag.', undefined, undefined, '(Ideal_Cycle × Total_Count) / Operating_Time'],
  ['IV-KPI-QUAL', 'OEE Quality Rate', 'Quality', 'top_floor', 'KPI-OEE', 'REAL', '%', '97.5–99.6', '< 96.5 hold audit', 'order', 'Analytics Engine', 'Calculated', 'CALCULATED', 'Quality Assurance', 'Good accepted units divided by total produced units.', 'Protects material yield and unit manufacturing cost.', undefined, undefined, 'Good_Units / Total_Units × 100'],
  ['IV-KPI-YIELD', 'First-Pass Yield', 'Quality', 'shop_floor', 'DOM-QUALITY', 'REAL', '%', '96.8–99.4', '< 95.5 RCA', 'order', 'QMS / MES', 'Calculated', 'CALCULATED', 'Quality Control', 'Percentage passing inspection first time without rework.', 'Lower yield increases packaging & water waste per salable bottle.'],
  ['IV-KPI-SCRAP', 'Scrap Rate', 'Quality', 'shop_floor', 'DOM-QUALITY', 'REAL', '%', '0.4–1.8', '> 2.5 cost variance', 'order', 'MES / ERP', 'Calculated', 'CALCULATED', 'Finance & QC', 'Unrecoverable rejected bottles/preforms/caps as % of total input.', 'Multiplies material cost variance & disposal overhead.'],
  ['IV-RWK-QTY', 'Rework Quantity', 'Quality', 'shop_floor', 'DOM-QUALITY', 'DINT', 'units', '0–1200/d', '> 3000 labor spike', 'shift', 'QMS / WMS', 'Manual / Scan', 'REPORTED', 'Quality Control', 'Units recovered via relabeling or repacking after deviation.', 'Consumes hidden direct labor and secondary packaging film.'],

  // Genealogy, Inventory, Supply Chain & Logistics
  ['IV-GEN-BATCH', 'Production Batch ID', 'Supply Chain', 'shop_floor', 'ORD-SAMPLE-19', 'STRING', 'ID', 'Unique key', 'Missing breaks trace', 'order', 'MES / ERP', 'REST / DB Key', 'VERIFIED', 'Quality Assurance', 'Primary genealogy key linking tank, order, lots, lab, and pallets.', 'Mandatory BPOM traceability anchor for targeted recall containment.'],
  ['IV-GEN-LOT', 'Incoming Material Lot ID', 'Supply Chain', 'business', 'LOT-CAP-2611B', 'STRING', 'ID', 'Unique key', 'Duplicate alias flag', 'receipt', 'ERP / WMS', 'Barcode / OCR', 'REPORTED', 'Warehouse', 'Supplier lot identifier for preforms, caps, labels, and chemicals.', 'Isolates defective supplier batches to exact customer shipments.'],
  ['IV-INV-FG', 'Finished Goods Inventory Balance', 'Inventory', 'shop_floor', 'DEPT-WH', 'DINT', 'units', '1.4M–2.6M', '< 900k stockout risk', 'hourly', 'WMS', 'API / SQL (Ref)', 'REPORTED', 'Inventory Control', 'On-hand released salable bottles across warehouse bins.', 'Buffers demand swings and supports OTIF commitments.'],
  ['IV-INV-COV', 'Days of Stock Coverage', 'Inventory', 'business', 'DEPT-WH', 'REAL', 'days', '5.5–12.0', '< 3.5 expedite alert', 'daily', 'ERP / S&OP', 'Calculated', 'CALCULATED', 'PPIC', 'Usable inventory divided by trailing daily dispatch demand.', 'Prevents lost modern-trade shelf space & emergency freight cost.', undefined, undefined, 'On_Hand_Units / Avg_Daily_Demand'],
  ['IV-LOG-OTIF', 'Order Fulfillment (OTIF)', 'Logistics', 'business', 'BUS-CAT-LOG', 'REAL', '%', '94–99.2', '< 92 SLA penalty', 'daily', 'TMS / ERP', 'Calculated', 'CALCULATED', 'Logistics', 'Orders delivered on-time and in-full vs customer requested window.', 'Directly protects modern-trade penalties & customer retention.'],
  ['IV-LOG-DISP', 'Daily Dispatch Quantity', 'Logistics', 'business', 'BUS-CAT-LOG', 'DINT', 'cartons', '18k–32k/d', 'Drop vs booked SO', 'daily', 'WMS / TMS', 'POD Scan', 'REPORTED', 'Logistics', 'Physical cartons scanned onto outbound trucks.', 'Triggers revenue recognition & transport cost accrual.'],
  ['IV-LOG-DELIV', 'Delivery Performance (On-Time)', 'Logistics', 'business', 'BUS-CAT-LOG', 'REAL', '%', '92–98.5', '< 89 delay root-cause', 'daily', 'TMS / 3PL', 'GPS / POD', 'STALE', 'Logistics', 'Share of shipments arriving inside promised customer slot (missing POD timestamps flagged).', 'Links late fleet unload times to customer service penalties.'],

  // Sustainability Intensities, Workforce & Maintenance Reliability
  ['IV-SUS-WATB', 'Water Consumption per Bottle', 'Environmental', 'top_floor', 'KPI-WATER-RATIO', 'REAL', 'L/btl', '0.78–0.94', '> 1.05 loss spike', 'daily', 'Water Balance Model', 'Calculated', 'CALCULATED', 'Sustainability', 'Total raw water intake normalized per 600 mL bottled equivalent.', 'Direct environmental stewardship & groundwater extraction cost driver.', 'wb_ratio_l_l', 'daily_30d', 'Raw_Intake_L / Bottled_Equiv_Count'],
  ['IV-SUS-ENGB', 'Energy Consumption per Bottle', 'Energy', 'top_floor', 'KPI-ENERGY-1K', 'REAL', 'kWh/btl', '0.028–0.041', '> 0.048 alert', 'daily', 'Energy Model (SIM)', 'Calculated', 'CALCULATED', 'Utilities & Energy', 'Total metered plant kWh divided by good bottles produced.', 'Links air leaks, fouling, and line idling to gross margin erosion.', 'utl_energy_kwh_1k', 'daily_30d', 'Total_kWh / Good_Bottles'],
  ['IV-SUS-PKGB', 'Packaging Resin per Bottle', 'Environmental', 'business', 'BUS-CAT-SKU', 'REAL', 'g/btl', '12.6–13.8', '> 14.4 overweight', 'order', 'Blow Molder / QC', 'Calculated', 'ASSUMED', 'Packaging Dev', 'Average PET preform + HDPE cap + BOPP label mass per unit.', 'Tracks lightweighting savings vs top-load strength risk.'],
  ['IV-MNT-RESP', 'Maintenance Response Time', 'Maintenance', 'shop_floor', 'DEPT-MAINT', 'REAL', 'min', '8–24', '> 35 escalation', 'event', 'CMMS', 'Timestamp Diff', 'REPORTED', 'Maintenance', 'Elapsed minutes from breakdown alert to technician arrival.', 'Shortens line downtime & improves OEE availability.'],
  ['IV-MNT-MTBF', 'Mean Time Between Failures (MTBF)', 'Maintenance', 'top_floor', 'KPI-MTBF', 'REAL', 'h', '85–160', '< 65 chronic asset', 'monthly', 'CMMS Analytics', 'Calculated', 'CALCULATED', 'Reliability', 'Operating hours divided by count of unplanned corrective failures.', 'Prioritizes capital overhaul vs preventive overhaul cadence.', undefined, undefined, 'Operating_Hours / Failure_Count'],
  ['IV-MNT-MTTR', 'Mean Time To Repair (MTTR)', 'Maintenance', 'top_floor', 'KPI-MTBF', 'REAL', 'min', '22–58', '> 80 spare gap', 'monthly', 'CMMS Analytics', 'Calculated', 'CALCULATED', 'Reliability', 'Total corrective repair duration divided by number of repairs.', 'Measures maintainability, technician readiness & MRO spare stock.', undefined, undefined, 'Total_Repair_Min / Failure_Count'],
  ['IV-MNT-BKLG', 'Maintenance Work-Order Backlog', 'Maintenance', 'shop_floor', 'DEPT-MAINT', 'INT', 'WOs', '12–34', '> 48 deferred risk', 'weekly', 'CMMS', 'SQL Count', 'REPORTED', 'Maintenance', 'Open overdue PM/CM work orders awaiting parts or shutdown window.', 'Growing backlog forecasts future unplanned breakdowns.'],

  // Financial & Workforce Outcomes (TOP FLOOR)
  ['IV-FIN-COSTB', 'Manufacturing Cost per Bottle', 'Financial', 'top_floor', 'KPI-COST-1K', 'REAL', 'IDR/btl', '890–1060', '> 1120 margin risk', 'daily', 'ERP FICO (SIM)', 'Calculated', 'CALCULATED', 'Cost Accounting', 'Material + packaging + energy + labor + maintenance + overhead per good bottle.', 'Core bridge translating shop floor waste directly into gross margin.', 'cost_per_1k_idr', 'daily_30d', 'Total_Conversion_&_Material_IDR / Good_Bottles'],
  ['IV-FIN-MNT', 'Maintenance Spend (Daily)', 'Financial', 'top_floor', 'TF-DIV-FIN', 'LREAL', 'IDR', '6M–18M', '> 25M variance', 'daily', 'ERP FICO / CMMS', 'GL Posting', 'SIMULATED', 'Finance', 'MRO spare parts and contractor repair cost absorbed to plant cost center.', 'Measures reliability impact on monthly OPEX budget.', 'maint_cost_idr', 'daily_30d'],
  ['IV-FIN-GM', 'Gross Margin %', 'Executive KPI', 'top_floor', 'TF-DIV-FIN', 'REAL', '%', '24–33', '< 21 board alert', 'monthly', 'ERP FICO (SIM)', 'Calculated', 'CALCULATED', 'Finance', '(Net Revenue − COGS) / Net Revenue × 100.', 'Top-line profitability consequence of volume, mix, scrap, and tariffs.', undefined, undefined, '(Net_Revenue − COGS) / Net_Revenue × 100'],
  ['IV-FIN-PPV', 'Procurement Price Variance', 'Financial', 'business', 'BUS-CAT-SUP', 'REAL', '%', '-2.5 to +2.5', '> +4.0 review', 'monthly', 'ERP MM / FICO', 'Calculated', 'ASSUMED', 'Procurement', '(Actual PO Price − Standard Cost) / Standard Cost × 100.', 'Tracks PET resin and cap price inflation impact on unit cost.'],
  ['IV-HR-LHPU', 'Labor Hours per 1,000 Bottles', 'Workforce', 'top_floor', 'TF-DIV-HR', 'REAL', 'h/1k', '0.42–0.65', '> 0.78 overtime alert', 'weekly', 'HRIS / MES', 'Calculated', 'ASSUMED', 'HR & Plant Ops', 'Direct & indirect shift labor hours normalized by good output.', 'Exposes rework surges, changeover inefficiency, and staffing imbalance.'],
];

export const INDUSTRIAL_VARIABLE_REGISTRY: IndustrialVariableSpec[] = RAW_VARIABLE_CATALOG.map((t) => {
  const [
    id,
    canonicalName,
    category,
    territory,
    parentId,
    dataType,
    unit,
    normalRange,
    alarm,
    sampling,
    sourceSystem,
    protocol,
    infoStatus,
    ownerDept,
    engineeringDescription,
    businessDescription,
    seriesKey,
    timeScope,
    formula,
  ] = t;

  const isDiscrete = dataType === 'BOOL' || dataType === 'STRING' || dataType === 'DINT' || dataType === 'INT';
  const nums = normalRange.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];

  return {
    id,
    canonicalName,
    originalSourceTag: `SIM_TAG_${id.replace(/-/g, '_')}`,
    alternativeTagNames: [id, canonicalName.toLowerCase().replace(/[^a-z0-9]+/g, '_')],
    engineeringDescription,
    businessDescription,
    category,
    territory,
    parentId,
    dataType,
    unit,
    normalMin: nums.length >= 2 ? nums[0] : undefined,
    normalMax: nums.length >= 2 ? nums[1] : undefined,
    warningThreshold: alarm,
    alarmThreshold: alarm,
    precision: isDiscrete ? 0 : unit === 'mL' || unit === 'L/btl' || unit === 'mm' ? 2 : 1,
    samplingFrequency: sampling,
    aggregationMethod: dataType === 'BOOL' ? 'State transition / count' : dataType === 'STRING' ? 'Distinct key' : 'Time-weighted mean / sum',
    sourceSystem,
    protocol,
    equipmentRef: parentId.startsWith('M-') || parentId.startsWith('CMP-') || parentId.startsWith('TK-') ? parentId : undefined,
    plcAddressNote: 'Conceptual reference only — no real PLC rack/slot/Modbus address fabricated.',
    ownerDept,
    infoStatus,
    missingRatioPct: infoStatus === 'MISSING' ? 100 : infoStatus === 'STALE' ? 14.2 : infoStatus === 'UNRESOLVED' ? 4.8 : 0.0,
    staleStatus: infoStatus === 'STALE' ? 'Stale' : infoStatus === 'UNRESOLVED' ? 'Watch' : 'Fresh',
    calibrationRef: ['Quality', 'Instrumentation', 'Process'].includes(category) ? 'CAL-REF-2026 (Conceptual)' : undefined,
    formula,
    seriesKey,
    timeScope,
  };
});

/** Builds canonical GraphNodes for all registered first-class industrial variables */
export function buildIndustrialVariableNodes(): GraphNode[] {
  return INDUSTRIAL_VARIABLE_REGISTRY.map((v) => ({
    id: v.id,
    label: v.canonicalName,
    shortLabel: v.canonicalName.slice(0, 24),
    nodeClass: 'variable',
    domain:
      v.territory === 'business'
        ? 'oem_registry'
        : v.territory === 'top_floor'
        ? v.category === 'Financial' || v.category === 'Executive KPI'
          ? 'commercial_finance'
          : 'data_sovereignty'
        : v.category === 'Quality'
        ? 'quality_lab'
        : v.category === 'Maintenance' || v.category === 'Equipment'
        ? 'maintenance_reliability'
        : v.category === 'Energy' || v.category === 'Electrical'
        ? 'utilities_energy'
        : 'water_treatment',
    territory: v.territory,
    parentId: v.parentId,
    depth: 5,
    provenance:
      v.infoStatus === 'CALCULATED'
        ? 'calculated'
        : v.infoStatus === 'VERIFIED' || v.infoStatus === 'REPORTED'
        ? 'configurable_reference'
        : v.infoStatus === 'UNRESOLVED' || v.infoStatus === 'MISSING'
        ? 'hypothesized'
        : 'simulated',
    summary: `${v.engineeringDescription} ${v.businessDescription}`,
    unit: v.unit,
    highlight:
      v.infoStatus === 'UNRESOLVED' || v.infoStatus === 'STALE'
        ? 'warning'
        : v.category === 'Executive KPI'
        ? 'focus'
        : undefined,
    variableSeriesKey: v.seriesKey,
    variableTimeScope: v.timeScope,
    aliases: [v.originalSourceTag, ...v.alternativeTagNames],
    meta: {
      code: v.id,
      unit: v.unit,
      sourceSystem: v.sourceSystem,
      formulaText: v.formula,
      verificationNote: `[${v.infoStatus}] ${v.plcAddressNote}`,
      details: {
        'Info Status': v.infoStatus,
        'Category': v.category,
        'Data Type': v.dataType,
        'Unit': v.unit,
        'Normal Operating Range': v.normalMin !== undefined ? `${v.normalMin} – ${v.normalMax} ${v.unit}` : 'Discrete / Key',
        'Alarm Threshold': v.alarmThreshold ?? 'N/A',
        'Sampling Frequency': v.samplingFrequency,
        'Protocol / Interface': v.protocol,
        'Aggregation': v.aggregationMethod,
        'Missing Ratio': `${v.missingRatioPct}%`,
        'Stale Status': v.staleStatus,
        'Owner Dept': v.ownerDept,
        ...(v.calibrationRef ? { 'Calibration Ref': v.calibrationRef } : {}),
        'Source Tag (Simulated)': v.originalSourceTag,
      },
    },
  }));
}

export const VARIABLE_CATEGORIES: VariableCategory[] = [
  'Process',
  'Control',
  'Equipment',
  'Electrical',
  'Instrumentation',
  'Quality',
  'Production',
  'Maintenance',
  'Energy',
  'Environmental',
  'Inventory',
  'Financial',
  'Workforce',
  'Supply Chain',
  'Logistics',
  'Executive KPI',
];
