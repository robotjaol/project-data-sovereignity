export type NodeClass =
  | 'company'
  | 'domain'
  | 'department'
  | 'subdepartment'
  | 'role'
  | 'process'
  | 'process_stage'
  | 'production_line'
  | 'machine'
  | 'component'
  | 'instrument'
  | 'sensor_tag'
  | 'plc'
  | 'io_module'
  | 'control_loop'
  | 'alarm'
  | 'event'
  | 'production_order'
  | 'batch'
  | 'product_sku'
  | 'recipe'
  | 'material'
  | 'material_lot'
  | 'supplier'
  | 'customer'
  | 'dataset'
  | 'data_field'
  | 'source_system'
  | 'kpi'
  | 'formula'
  | 'algorithm'
  | 'scenario'
  | 'insight'
  | 'hypothesis'
  | 'risk'
  | 'decision'
  | 'work_order'
  | 'lab_sample'
  | 'quality_result'
  | 'utility_meter'
  | 'regulation'
  | 'standard'
  | 'access_policy'
  | 'data_owner'
  | 'data_steward'
  | 'audit_record'
  | 'oem'
  | 'network_zone'
  | 'territory'
  | 'job_role'
  | 'tool_software'
  | 'tool_document'
  | 'raw_record'
  | 'canonical_field'
  | 'data_conflict'
  | 'business_entity'
  | 'contract'
  | 'transaction'
  | 'variable'
  // Extended Industrial & Automation Ontology Types
  | 'subassembly'
  | 'mechanical_component'
  | 'electrical_component'
  | 'actuator'
  | 'valve'
  | 'pump'
  | 'motor'
  | 'drive_vfd'
  | 'filter'
  | 'piping'
  | 'tank'
  | 'conveyor'
  | 'robot'
  | 'hmi_panel'
  | 'network_device'
  | 'firmware'
  | 'function_block'
  | 'control_routine'
  | 'safety_function'
  | 'operating_mode'
  | 'interlock'
  | 'recipe_step'
  | 'spare_part'
  | 'consumable'
  | 'machine_model'
  | 'protocol'
  // Enterprise Document & Engineering Artifact Types
  | 'document'
  | 'drawing'
  | 'sop'
  | 'work_instruction'
  | 'datasheet'
  | 'manual'
  | 'calibration_cert'
  | 'inspection_record'
  | 'ncr'
  | 'capa'
  | 'ecn'
  // Governance, Reporting, Collaboration & Tech Stack Types
  | 'report'
  | 'meeting'
  | 'action_item'
  | 'policy'
  | 'control_matrix'
  | 'cost_center'
  | 'gl_account'
  | 'budget_line'
  | 'strategic_objective'
  | 'project'
  | 'training_record'
  | 'audit_finding'
  | 'software_platform'
  | 'source_reference'
  // External Commercial & Business Ecosystem Types
  | 'contractor'
  | 'service_provider'
  | 'distributor'
  | 'channel'
  | 'retailer'
  | 'market_segment'
  | 'competitor'
  | 'partner'
  | 'lender'
  | 'insurer'
  | 'association'
  | 'quotation'
  | 'purchase_order'
  | 'goods_receipt'
  | 'sales_order'
  | 'shipment'
  | 'invoice'
  | 'payment_record'
  | 'complaint'
  | 'credit_note';

export type TerritoryId = 'root' | 'shop_floor' | 'top_floor' | 'business';

export type MachineIllustrationId =
  | 'filler'
  | 'capper'
  | 'blower'
  | 'ro'
  | 'compressor'
  | 'labeller'
  | 'palletizer'
  | 'washer'
  | 'lab';

export type EdgeRelation =
  | 'contains'
  | 'owns'
  | 'operates'
  | 'controls'
  | 'measures'
  | 'monitors'
  | 'consumes'
  | 'produces'
  | 'transforms'
  | 'supplies'
  | 'maintains'
  | 'validates'
  | 'samples'
  | 'calibrates'
  | 'records'
  | 'processes'
  | 'stores'
  | 'transfers'
  | 'governs'
  | 'depends_on'
  | 'contributes_to'
  | 'correlates_with'
  | 'affects'
  | 'triggers'
  | 'approves'
  | 'derived_from'
  | 'manufactured_by'
  | 'references'
  | 'escalates_to'
  | 'stewards'
  | 'reports_to'
  | 'uses_tool'
  | 'executes'
  | 'reconciles_to'
  | 'conflicts_with'
  | 'allocates_cost_to'
  | 'evidences'
  | 'supports_decision'
  | 'supersedes'
  | 'same_entity_as'
  | 'physically_connected_to'
  | 'material_flow_to'
  | 'utility_feed_to'
  | 'causes_validated'
  | 'inferred_link'
  | 'catalog_reference'
  | 'documented_by'
  | 'governed_by'
  | 'reported_in'
  | 'discussed_in'
  | 'assigned_to'
  | 'funded_by'
  | 'sourced_from'
  | 'sold_to'
  | 'contracted_with'
  | 'uses_protocol'
  | 'runs_firmware'
  | 'backed_by_source'
  | 'mitigates'
  | 'triggers_capa'
  | 'replaces'
  | 'compatible_with'
  | 'supported_by';

/** 16 Formal Semantic Relationship Categories required by the Graph Ontology */
export type SemanticRelationCategory =
  | 'hierarchical_containment'
  | 'organizational_reporting'
  | 'responsibility'
  | 'process_execution'
  | 'physical_connection'
  | 'material_flow'
  | 'utility_dependency'
  | 'control_dependency'
  | 'information_consumption'
  | 'data_production'
  | 'ownership'
  | 'data_lineage'
  | 'financial_allocation'
  | 'statistical_correlation'
  | 'inferred_association'
  | 'validated_causality';

export type EpistemicClass =
  | 'verified'
  | 'inferred'
  | 'statistical'
  | 'causal'
  | 'reference';

export type ClearanceLevel = 'public_internal' | 'operational' | 'confidential' | 'restricted_ot' | 'all';

export interface TemporalValidity {
  validFrom: string; // ISO date e.g. '2024-01-01'
  validTo?: string; // undefined = currently active
  version: string; // e.g. 'v2.1'
  changeNote?: string;
  supersedesId?: string;
}

export interface SourceProvenance {
  sourceSystem: string;
  sourceRecordId?: string;
  status: ProvenanceStatus;
  acquisitionMethod?: string;
  lastVerified?: string;
  note?: string;
}

export interface EntityOwnership {
  owner: string;
  steward: string;
  departmentId?: string;
}

export interface EntityContract {
  id: string;
  entityType: NodeClass;
  canonicalName: string;
  aliases: string[];
  parentRefs: string[];
  childRefs: string[];
  attributes: Record<string, string | number | boolean | string[]>;
  metadata: NodeBaseMetadata;
  sourceProvenance: SourceProvenance;
  ownership: EntityOwnership;
  accessClassification: SovereigntyClass;
  temporalValidity: TemporalValidity;
  associatedEvidence: string[];
}

export type ProvenanceStatus =
  | 'verified_reference'
  | 'configurable_reference'
  | 'user_provided'
  | 'simulated'
  | 'calculated'
  | 'inferred'
  | 'hypothesized'
  | 'proposed'
  | 'unresolved'
  | 'validated';

export type DomainClusterId =
  | 'root'
  | 'executive'
  | 'water_treatment'
  | 'pet_blow_molding'
  | 'filling_packaging'
  | 'gallon_19l'
  | 'quality_lab'
  | 'maintenance_reliability'
  | 'utilities_energy'
  | 'supply_warehouse'
  | 'commercial_finance'
  | 'hr_ehs'
  | 'it_ot_automation'
  | 'data_sovereignty'
  | 'oem_registry'
  | 'scenarios_intel';

export type SovereigntyClass =
  | 'Public'
  | 'Internal Operational'
  | 'Confidential Commercial'
  | 'Restricted OT / Critical'
  | 'Personal Data (PDP)';

export interface NodeBaseMetadata {
  code?: string;
  location?: string;
  unit?: string;
  ownerDeptId?: string;
  stewardDeptId?: string;
  sourceSystem?: string;
  classification?: SovereigntyClass;
  zone?: string;
  criticality?: 'Critical' | 'High' | 'Medium' | 'Low';
  manufacturer?: string;
  modelFamily?: string;
  verificationNote?: string;
  statusNote?: string;
  standardType?: 'Mandatory Regulation' | 'Voluntary SNI' | 'International Reference';
  tags?: string[];
  details?: Record<string, string | number | boolean | string[]>;
  schemaFields?: DataFieldRecord[];
  sampleRows?: Record<string, string | number | boolean | null>[];
  formulaText?: string;
  responsibilities?: string[];
  roles?: string[];
  shiftCoverage?: string;
  approvalAuthority?: string;
  handovers?: string[];
  escalationPath?: string;
  ownershipConflicts?: string;
  productFamilies?: string[];
  country?: string;
  website?: string;
  oemCategory?: string;
  subassemblies?: string[];
  operatingEnvelope?: string;
  failureModes?: string[];
  scenarioId?: string;
  sovereignty?: {
    owner: string;
    custodian: string;
    classification: SovereigntyClass;
    accessRoles: string[];
    processingAuthority: string;
    storageLocation: string;
    residency: string;
    transferRestrictions: string;
    retention: string;
    deletionPolicy: string;
    thirdPartyAccess: string;
    auditHistory: string;
    ipStatus: string;
    legalJurisdiction: string;
    isa95Level?: string;
    iec62443Zone?: string;
  };
}

export interface MessyDataProfile {
  issueType:
    | 'Duplicate Identifier'
    | 'Unit Mismatch'
    | 'Naming Inconsistency'
    | 'Missing Value'
    | 'Timestamp Drift'
    | 'Conflicting Record'
    | 'Manual Entry Error'
    | 'Delayed Ingestion'
    | 'Incomplete Lineage'
    | 'OCR / Scan Ambiguity';
  originalFieldName: string;
  canonicalFieldName: string;
  exampleRawValue: string;
  normalizedValue: string;
  resolutionRule: string;
  status: 'Unresolved Conflict' | 'Reconciled with Audit' | 'Pending Validation';
}

export type VariableSeriesKey =
  | 'ro2_dp_bar'
  | 'ro2_recovery_pct'
  | 'ro1_dp_bar'
  | 'ro2_perm_flow_m3h'
  | 'ro2_cond_uscm'
  | 'ro2_pump_kw'
  | 'wb_intake_m3'
  | 'wb_bottled_m3'
  | 'wb_loss_m3'
  | 'wb_ratio_l_l'
  | 'sbm_wall_mm'
  | 'sbm_topload_n'
  | 'sbm_ir_z4_c'
  | 'sbm_blow_bar'
  | 'fil_vol_dev_ml'
  | 'fil_speed_bpm'
  | 'fil_torque_nm'
  | 'utl_air_nm3_1k'
  | 'utl_energy_kwh_1k'
  | 'utl_air_leak_cnt'
  | 'utl_comp_kw'
  | 'lab_ozone_mg_l'
  | 'lab_online_ozone_mg_l'
  | 'oee_pct'
  | 'oee_avail_pct'
  | 'cost_per_1k_idr'
  | 'maint_cost_idr';

export interface GraphNode {
  id: string;
  label: string;
  shortLabel?: string;
  nodeClass: NodeClass;
  domain: DomainClusterId;
  territory?: TerritoryId;
  parentId?: string;
  depth: number;
  provenance: ProvenanceStatus;
  summary: string;
  unit?: string;
  highlight?: 'warning' | 'critical' | 'focus' | 'nominal';
  machineIllustration?: MachineIllustrationId;
  messyProfile?: MessyDataProfile;
  variableSeriesKey?: VariableSeriesKey;
  variableTimeScope?: 'daily_30d' | 'cycle_sample' | 'order_run';
  meta: NodeBaseMetadata;
  /** Formal Ontology Extension Fields (auto-populated by ontology normalizer) */
  aliases?: string[];
  temporalValidity?: TemporalValidity;
  sourceProvenance?: SourceProvenance;
  ownership?: EntityOwnership;
  associatedEvidence?: string[];
  isCustomEntity?: boolean;
  /** Layout coordinates managed by D3 / React */
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  relation: EdgeRelation;
  semanticCategory?: SemanticRelationCategory;
  direction?: 'directed' | 'bidirectional';
  epistemicClass?: EpistemicClass;
  label?: string;
  weight?: number;
  semanticDetail?: string;
  temporalValidity?: string;
  validFrom?: string;
  validTo?: string;
  evidence?: string;
  rationale?: string;
  transformationLogic?: string;
  isPrimaryHierarchy?: boolean;
  isCrossDomain?: boolean;
}

export interface TemporalSnapshot {
  id: string;
  label: string;
  asOfDate: string;
  description: string;
  versionTag: string;
  nodeOverrides: Record<
    string,
    {
      label?: string;
      summary?: string;
      parentId?: string;
      owner?: string;
      sourceSystem?: string;
      detailsPatch?: Record<string, string | number | boolean | string[]>;
      changeNote: string;
      status: 'active' | 'historical' | 'superseded' | 'retired';
    }
  >;
  addedInLaterVersionIds?: string[];
}

export interface CustomEntityInput {
  id?: string;
  label: string;
  nodeClass: NodeClass;
  parentId: string;
  territory: TerritoryId;
  summary: string;
  aliases?: string[];
  sourceSystem?: string;
  owner?: string;
  classification?: SovereigntyClass;
  unit?: string;
  evidence?: string;
}

export interface SavedExplorationSession {
  id: string;
  name: string;
  savedAt: string;
  expandedIds: string[];
  selectedNodeId: string | null;
  activeTerritory: TerritoryId | 'all';
  layoutMode: 'radial' | 'branch' | 'force';
  temporalSnapshotId: string;
  clearanceLevel: ClearanceLevel;
  selectedVariableIds: string[];
  note?: string;
}

export interface DataFieldRecord {
  name: string;
  displayLabel: string;
  domain: string;
  definition: string;
  dataType: 'float64' | 'int64' | 'string' | 'boolean' | 'timestamp' | 'enum';
  unit: string;
  sourceSystem: string;
  sourceRef: string;
  acquisitionMethod: string;
  frequency: string;
  businessKey: string;
  equipmentRef?: string;
  ownerDept: string;
  stewardDept: string;
  classification: SovereigntyClass;
  validationRule: string;
  expectedRange: string;
  nullable: boolean;
  retentionClass: string;
  consumers: string[];
  datasetId: string;
}

export type ScenarioEngineType =
  | 'ro_fouling'
  | 'water_balance'
  | 'blow_molding_defect'
  | 'fill_volume_cpk'
  | 'cap_torque_leak'
  | 'microstop_pareto'
  | 'oee_loss_bridge'
  | 'compressed_air_intensity'
  | 'water_quality_deviation'
  | 'genealogy_traceback'
  | 'maintenance_reliability'
  | 'supplier_lot_exposure'
  | 'energy_cost_intensity'
  | 'inventory_stockout_risk'
  | 'logistics_delivery_delay'
  | 'cost_variance_bridge'
  | 'cip_sanitation_audit'
  | 'sovereignty_governance_audit';

export interface ScenarioParameter {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  unit: string;
}

export interface IndustrialScenario {
  id: string;
  title: string;
  question: string;
  domain: DomainClusterId;
  category: string;
  industrialContext: string;
  triggerEvent: string;
  responsibleDeptId: string;
  contributingDeptIds: string[];
  equipmentIds: string[];
  datasetIds: string[];
  requiredFields: string[];
  units: string[];
  sourceSystems: string[];
  integrationKeys: string[];
  joinLogic: string;
  dataOwnership: string;
  dataClassification: SovereigntyClass;
  dqChecks: string[];
  analyticalMethod: string;
  calculationLogic: string;
  assumptions: string[];
  alternativeHypotheses: string[];
  downstreamImpacts: string[];
  affectedKpiIds: string[];
  decisionAuthority: string;
  validationProcedure: string;
  engineType: ScenarioEngineType;
  seedOffset: number;
  focusLineId?: string;
  focusAssetId?: string;
  parameters: ScenarioParameter[];
}

export interface ScenarioRunChartPoint {
  label: string;
  primary: number;
  secondary?: number;
  threshold?: number;
}

export interface ScenarioRunResult {
  scenarioId: string;
  runLabel: string;
  algorithmVersion: string;
  datasetVersion: string;
  fingerprint: string;
  executedAtLogical: string;
  parametersUsed: Record<string, number>;
  timeWindowHours: number;
  epistemicStatus: ProvenanceStatus;
  headlineMetric: {
    label: string;
    value: string;
    unit: string;
    deltaLabel: string;
    severity: 'nominal' | 'warning' | 'critical';
  };
  secondaryMetrics: {
    label: string;
    value: string;
    unit: string;
  }[];
  intermediateSteps: {
    step: number;
    name: string;
    formula: string;
    value: string;
    note: string;
  }[];
  evidenceRows: Record<string, string | number>[];
  evidenceColumns: string[];
  chartTitle: string;
  chartPrimaryLabel: string;
  chartSecondaryLabel?: string;
  chartUnit: string;
  chartPoints: ScenarioRunChartPoint[];
  interpretation: string;
  uncertaintyAndLimits: string[];
  recommendedValidation: string[];
  dataQualityScorePct: number;
}

export interface SeededDatabase {
  version: string;
  companyName: string;
  plantLocation: string;
  lines: LineRecord[];
  skus: SkuRecord[];
  shifts: ShiftRecord[];
  suppliers: SupplierRecord[];
  customers: CustomerRecord[];
  materialLots: MaterialLotRecord[];
  roTelemetry: RoTelemetryRow[];
  waterBalance: WaterBalanceRow[];
  blowMoldingCycles: BlowMoldingRow[];
  fillingCapping: FillingCappingRow[];
  microStops: MicroStopRow[];
  productionOrders: ProductionOrderRow[];
  labSamples: LabSampleRow[];
  maintenanceWorkOrders: MaintenanceWorkOrderRow[];
  utilityReadings: UtilityReadingRow[];
  warehousePallets: PalletRow[];
  shipments: ShipmentRow[];
  complaints: ComplaintRow[];
  cipCycles: CipCycleRow[];
  costLedger: CostLedgerRow[];
  governanceAudits: GovernanceAuditRow[];
}

export interface LineRecord {
  id: string;
  name: string;
  format: string;
  ratedSpeedBpm: number;
  primarySku: string;
  area: string;
}

export interface SkuRecord {
  id: string;
  name: string;
  volumeMl: number;
  packConfig: string;
  targetWeightG: number;
  targetTorqueNm: number;
  pricePerCaseIdr: number;
  returnable: boolean;
}

export interface ShiftRecord {
  id: string;
  name: string;
  window: string;
  supervisorRole: string;
}

export interface SupplierRecord {
  id: string;
  name: string;
  materialGroup: string;
  country: string;
  qualityTier: string;
  leadTimeDays: number;
}

export interface CustomerRecord {
  id: string;
  name: string;
  channel: string;
  region: string;
  tier: string;
}

export interface MaterialLotRecord {
  material_lot_id: string;
  material_code: string;
  material_type: 'PET_PREFORM' | 'HDPE_CAP' | 'BOPP_LABEL' | 'SHRINK_FILM' | 'GALLON_PC' | 'SODIUM_HYPO' | 'ANTISCALANT';
  supplier_id: string;
  purchase_order_id: string;
  goods_receipt_id: string;
  received_quantity: number;
  rejected_quantity: number;
  incoming_defect_ppm: number;
  iv_dl_g?: number;
  weight_avg_g?: number;
  warehouse_location: string;
  inventory_age_days: number;
  safety_stock: number;
  stock_on_hand: number;
  reorder_point: number;
  supplier_quality_rating: number;
}

export interface RoTelemetryRow {
  timestamp: string;
  day_index: number;
  train_id: 'RO-01' | 'RO-02';
  raw_water_flow_m3_h: number;
  raw_water_turbidity_ntu: number;
  raw_water_ph: number;
  feed_conductivity_us_cm: number;
  ro_feed_pressure_bar: number;
  ro_permeate_pressure_bar: number;
  ro_concentrate_pressure_bar: number;
  ro_permeate_flow_m3_h: number;
  ro_concentrate_flow_m3_h: number;
  ro_recovery_ratio_pct: number;
  ro_membrane_differential_pressure_bar: number;
  treated_water_conductivity_us_cm: number;
  treated_water_turbidity_ntu: number;
  ozone_concentration_mg_l: number;
  uv_intensity_mw_cm2: number;
  pump_power_kw: number;
  membrane_age_days: number;
  days_since_cip: number;
}

export interface WaterBalanceRow {
  date: string;
  day_index: number;
  intake_m3: number;
  treated_output_m3: number;
  bottled_volume_m3: number;
  cip_backwash_m3: number;
  cooling_makeup_m3: number;
  tank_level_delta_m3: number;
  unaccounted_loss_m3: number;
  water_ratio_l_per_l: number;
}

export interface BlowMoldingRow {
  timestamp: string;
  day_index: number;
  line_id: string;
  preform_lot_id: string;
  mold_id: string;
  shift_id: string;
  preform_weight_g: number;
  ir_zone_01_c: number;
  ir_zone_04_c: number;
  ir_zone_08_c: number;
  mold_cooling_temp_c: number;
  preblow_pressure_bar: number;
  blow_pressure_bar: number;
  high_pressure_air_nm3_h: number;
  stretch_rod_position_mm: number;
  cycle_time_ms: number;
  bottle_weight_g: number;
  wall_thickness_mm: number;
  top_load_n: number;
  burst_pressure_bar: number;
  reject_reason: string;
  rejected_count: number;
  produced_count: number;
}

export interface FillingCappingRow {
  timestamp: string;
  day_index: number;
  production_order_id: string;
  line_id: string;
  valve_id: string;
  capping_head_id: string;
  cap_lot_id: string;
  label_lot_id: string;
  line_speed_bpm: number;
  product_temp_c: number;
  filling_tank_level_pct: number;
  filling_pressure_bar: number;
  target_volume_ml: number;
  filling_volume_ml: number;
  filling_volume_deviation_ml: number;
  cap_torque_nm: number;
  checkweigher_weight_g: number;
  label_offset_mm: number;
  leak_detected: boolean;
  vision_reject: boolean;
}

export interface MicroStopRow {
  event_id: string;
  timestamp: string;
  day_index: number;
  line_id: string;
  shift_id: string;
  machine_id: string;
  alarm_code: string;
  alarm_category: string;
  sensor_tag: string;
  duration_s: number;
  cause_group: 'Downstream Starvation' | 'Infeed Jam' | 'Cap Feeder' | 'Label Splice' | 'Vision Trigger' | 'Air Pressure Dip';
  operator_intervention_s: number;
}

export interface ProductionOrderRow {
  production_order_id: string;
  production_batch_id: string;
  product_sku: string;
  line_id: string;
  shift_id: string;
  day_index: number;
  preform_lot_id: string;
  cap_lot_id: string;
  label_lot_id: string;
  source_tank_id: string;
  planned_quantity_units: number;
  actual_quantity_units: number;
  good_quantity_units: number;
  rejected_quantity_units: number;
  planned_minutes: number;
  changeover_duration_min: number;
  breakdown_duration_min: number;
  microstop_duration_min: number;
  material_shortage_min: number;
  target_rate_bpm: number;
  actual_rate_bpm: number;
  availability_pct: number;
  performance_pct: number;
  quality_pct: number;
  oee_pct: number;
  production_cost_idr: number;
}

export interface LabSampleRow {
  sample_id: string;
  timestamp: string;
  day_index: number;
  production_batch_id: string;
  sampling_point_id: string;
  source_tank_id: string;
  lab_method_id: string;
  analyst_id: string;
  instrument_cal_status: 'Valid' | 'Due Soon' | 'Overdue';
  ph_result: number;
  conductivity_us_cm: number;
  turbidity_ntu: number;
  tds_mg_l: number;
  ozone_residual_mg_l: number;
  online_ozone_mg_l: number;
  colony_count_cfu_ml: number;
  cap_torque_lab_nm: number;
  release_status: 'Released' | 'Hold' | 'Deviation';
}

export interface MaintenanceWorkOrderRow {
  work_order_id: string;
  notification_id: string;
  asset_id: string;
  asset_tag: string;
  day_index: number;
  production_order_id: string;
  failure_code: string;
  failure_mode: string;
  maintenance_type: 'Preventive' | 'Corrective' | 'Predictive' | 'Calibration';
  downtime_minutes: number;
  lost_units: number;
  spare_part_id: string;
  spare_part_qty: number;
  maintenance_cost_idr: number;
  bearing_vibration_mm_s: number;
  motor_current_a: number;
  motor_temp_c: number;
  gearbox_temp_c: number;
  verification_status: 'Verified' | 'Pending' | 'Re-check';
}

export interface UtilityReadingRow {
  date: string;
  day_index: number;
  area: string;
  line_id: string;
  output_thousand_bottles: number;
  compressor_power_kw: number;
  discharge_pressure_bar: number;
  compressed_air_nm3: number;
  air_leak_events: number;
  idle_hours: number;
  electrical_energy_kwh: number;
  chiller_power_kw: number;
  cooling_water_m3: number;
  wastewater_m3: number;
  specific_air_nm3_per_1k: number;
  specific_energy_kwh_per_1k: number;
}

export interface PalletRow {
  pallet_id: string;
  production_order_id: string;
  production_batch_id: string;
  product_sku: string;
  units_on_pallet: number;
  warehouse_bin: string;
  palletized_day: number;
  status: 'In Stock' | 'Dispatched' | 'Quarantine';
}

export interface ShipmentRow {
  shipment_id: string;
  pallet_id: string;
  customer_id: string;
  truck_id: string;
  region: string;
  route_distance_km: number;
  dispatch_day: number;
  delivery_delay_min: number;
  returned_units: number;
  vehicle_fill_pct: number;
}

export interface ComplaintRow {
  complaint_id: string;
  shipment_id: string;
  pallet_id: string;
  customer_id: string;
  production_order_id: string;
  complaint_type: 'Cap Leakage' | 'Underfill' | 'Label Defect' | 'Taste/Odor' | 'Crushed Bottle' | 'Gallon Seal';
  severity: 'Low' | 'Medium' | 'High';
  affected_units: number;
  claim_value_idr: number;
  day_index: number;
}

export interface CipCycleRow {
  cip_id: string;
  day_index: number;
  target_asset_id: string;
  caustic_conc_pct: number;
  temp_c: number;
  duration_min: number;
  final_rinse_conductivity_us_cm: number;
  water_used_m3: number;
  result: 'Pass' | 'Retest';
}

export interface CostLedgerRow {
  period: string;
  day_index: number;
  cost_center_id: string;
  line_id: string;
  output_thousand_bottles: number;
  planned_cost_per_1k_idr: number;
  material_cost_idr: number;
  packaging_cost_idr: number;
  energy_cost_idr: number;
  maintenance_cost_idr: number;
  conversion_cost_idr: number;
  actual_cost_per_1k_idr: number;
  net_revenue_idr: number;
  gross_margin_pct: number;
}

export interface GovernanceAuditRow {
  audit_event_id: string;
  dataset_id: string;
  day_index: number;
  owner_dept: string;
  zone_transition: string;
  classification: SovereigntyClass;
  dq_completeness_pct: number;
  dq_timeliness_pct: number;
  dq_validity_pct: number;
  policy_check: 'Compliant' | 'Review Required' | 'Exception';
  issue_summary: string;
}
