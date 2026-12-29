import type { DomainClusterId, NodeClass, ProvenanceStatus, TerritoryId } from '../types/graph';

export type NodeShape = 'circle' | 'roundedRect' | 'hexagon' | 'diamond' | 'square' | 'octagon';

export interface NodeVisualSpec {
  shape: NodeShape;
  fill: string;
  stroke: string;
  text: string;
  radius: number;
  categoryLabel: string;
}

export const TERRITORY_META: Record<
  TerritoryId,
  {
    label: string;
    short: string;
    tint: string;
    stroke: string;
    hatchColor: string;
    accent: string;
    angleCenter: number;
  }
> = {
  root: {
    label: 'FACTORY',
    short: 'FACTORY',
    tint: 'rgba(15, 23, 42, 0.04)',
    stroke: '#0F172A',
    hatchColor: 'rgba(15, 23, 42, 0.06)',
    accent: '#0F172A',
    angleCenter: 0,
  },
  shop_floor: {
    label: 'SHOP FLOOR DIVISION',
    short: 'Shop Floor',
    tint: 'rgba(2, 132, 199, 0.045)',
    stroke: 'rgba(2, 132, 199, 0.36)',
    hatchColor: 'rgba(2, 132, 199, 0.09)',
    accent: '#0284C7',
    angleCenter: (150 * Math.PI) / 180, // Lower-left sector
  },
  top_floor: {
    label: 'TOP FLOOR',
    short: 'Top Floor',
    tint: 'rgba(15, 23, 42, 0.04)',
    stroke: 'rgba(15, 23, 42, 0.30)',
    hatchColor: 'rgba(15, 23, 42, 0.075)',
    accent: '#0F172A',
    angleCenter: (-90 * Math.PI) / 180, // Upper sector
  },
  business: {
    label: 'BUSINESS',
    short: 'Business',
    tint: 'rgba(217, 119, 6, 0.05)',
    stroke: 'rgba(217, 119, 6, 0.38)',
    hatchColor: 'rgba(217, 119, 6, 0.095)',
    accent: '#D97706',
    angleCenter: (30 * Math.PI) / 180, // Lower-right sector
  },
};

export const NODE_VISUALS: Record<NodeClass, NodeVisualSpec> = {
  company: { shape: 'circle', fill: '#0F172A', stroke: '#0F172A', text: '#FFFFFF', radius: 30, categoryLabel: 'Factory Root' },
  territory: { shape: 'circle', fill: '#0F172A', stroke: '#0284C7', text: '#FFFFFF', radius: 22, categoryLabel: 'Primary Territory' },
  domain: { shape: 'hexagon', fill: '#1E293B', stroke: '#334155', text: '#FFFFFF', radius: 17, categoryLabel: 'Division / Domain' },
  department: { shape: 'roundedRect', fill: '#0F172A', stroke: '#0F172A', text: '#FFFFFF', radius: 14, categoryLabel: 'Department' },
  subdepartment: { shape: 'roundedRect', fill: '#0369A1', stroke: '#075985', text: '#FFFFFF', radius: 12.5, categoryLabel: 'Sub-Department' },
  role: { shape: 'circle', fill: '#E0F2FE', stroke: '#0284C7', text: '#0F172A', radius: 11, categoryLabel: 'Job Role' },
  job_role: { shape: 'circle', fill: '#E0F2FE', stroke: '#0284C7', text: '#0F172A', radius: 12, categoryLabel: 'Job Role' },
  tool_software: { shape: 'roundedRect', fill: '#FFFFFF', stroke: '#0284C7', text: '#0369A1', radius: 12, categoryLabel: 'Software Tool' },
  tool_document: { shape: 'roundedRect', fill: '#FFFBEB', stroke: '#D97706', text: '#92400E', radius: 11.5, categoryLabel: 'Document / SOP' },
  process: { shape: 'circle', fill: '#0284C7', stroke: '#0369A1', text: '#FFFFFF', radius: 12, categoryLabel: 'Process' },
  process_stage: { shape: 'circle', fill: '#E0F2FE', stroke: '#0284C7', text: '#0F172A', radius: 10.5, categoryLabel: 'Process Stage' },
  production_line: { shape: 'roundedRect', fill: '#0284C7', stroke: '#0F172A', text: '#FFFFFF', radius: 13.5, categoryLabel: 'Production Line' },
  machine: { shape: 'square', fill: '#FFFFFF', stroke: '#0F172A', text: '#0F172A', radius: 17, categoryLabel: 'Machine / Equipment' },
  component: { shape: 'square', fill: '#F1F5F9', stroke: '#475569', text: '#0F172A', radius: 11, categoryLabel: 'Sub-Assembly / Component' },
  instrument: { shape: 'circle', fill: '#FFFFFF', stroke: '#0284C7', text: '#0369A1', radius: 10.5, categoryLabel: 'Instrument' },
  sensor_tag: { shape: 'circle', fill: '#0284C7', stroke: '#0F172A', text: '#FFFFFF', radius: 9.5, categoryLabel: 'Sensor Tag' },
  plc: { shape: 'square', fill: '#0F172A', stroke: '#0284C7', text: '#38BDF8', radius: 12, categoryLabel: 'PLC Controller' },
  io_module: { shape: 'square', fill: '#E2E8F0', stroke: '#475569', text: '#0F172A', radius: 10, categoryLabel: 'I/O Module' },
  control_loop: { shape: 'circle', fill: '#F0F9FF', stroke: '#0369A1', text: '#0369A1', radius: 10, categoryLabel: 'Control Loop' },
  alarm: { shape: 'diamond', fill: '#FEF2F2', stroke: '#DC2626', text: '#991B1B', radius: 10.5, categoryLabel: 'Alarm' },
  event: { shape: 'circle', fill: '#FEF3C7', stroke: '#D97706', text: '#92400E', radius: 10, categoryLabel: 'Operational Event' },
  production_order: { shape: 'roundedRect', fill: '#FFFFFF', stroke: '#334155', text: '#0F172A', radius: 11, categoryLabel: 'Production Order' },
  batch: { shape: 'roundedRect', fill: '#F1F5F9', stroke: '#0369A1', text: '#0F172A', radius: 10.5, categoryLabel: 'Batch' },
  product_sku: { shape: 'roundedRect', fill: '#FEF3C7', stroke: '#D97706', text: '#92400E', radius: 11, categoryLabel: 'Product SKU' },
  recipe: { shape: 'roundedRect', fill: '#FFFFFF', stroke: '#64748B', text: '#0F172A', radius: 10, categoryLabel: 'Recipe' },
  material: { shape: 'square', fill: '#FEF3C7', stroke: '#D97706', text: '#92400E', radius: 10.5, categoryLabel: 'Material' },
  material_lot: { shape: 'square', fill: '#FFFBEB', stroke: '#B45309', text: '#78350F', radius: 11.5, categoryLabel: 'Material Lot' },
  supplier: { shape: 'hexagon', fill: '#FFFBEB', stroke: '#D97706', text: '#92400E', radius: 12.5, categoryLabel: 'Supplier' },
  customer: { shape: 'hexagon', fill: '#FFFBEB', stroke: '#B45309', text: '#78350F', radius: 12.5, categoryLabel: 'Customer' },
  business_entity: { shape: 'hexagon', fill: '#D97706', stroke: '#92400E', text: '#FFFFFF', radius: 14, categoryLabel: 'Business Ecosystem' },
  contract: { shape: 'roundedRect', fill: '#FFFBEB', stroke: '#D97706', text: '#92400E', radius: 11, categoryLabel: 'Contract / SLA' },
  transaction: { shape: 'roundedRect', fill: '#F8FAFC', stroke: '#0F172A', text: '#0F172A', radius: 10.5, categoryLabel: 'Transaction' },
  dataset: { shape: 'diamond', fill: '#FFFFFF', stroke: '#0284C7', text: '#0369A1', radius: 12.5, categoryLabel: 'Governed Dataset' },
  data_field: { shape: 'circle', fill: '#F1F5F9', stroke: '#64748B', text: '#0F172A', radius: 8.5, categoryLabel: 'Data Field' },
  raw_record: { shape: 'diamond', fill: '#FFFBEB', stroke: '#D97706', text: '#92400E', radius: 11, categoryLabel: 'Raw Messy Record' },
  canonical_field: { shape: 'diamond', fill: '#ECFEFF', stroke: '#0284C7', text: '#0369A1', radius: 11, categoryLabel: 'Canonical Field' },
  data_conflict: { shape: 'diamond', fill: '#FEF2F2', stroke: '#DC2626', text: '#B91C1C', radius: 11.5, categoryLabel: 'Data Conflict' },
  variable: { shape: 'circle', fill: '#0EA5E9', stroke: '#0369A1', text: '#FFFFFF', radius: 11.5, categoryLabel: 'Chartable Variable' },
  source_system: { shape: 'roundedRect', fill: '#1E293B', stroke: '#0284C7', text: '#FFFFFF', radius: 11.5, categoryLabel: 'Source System' },
  kpi: { shape: 'diamond', fill: '#F59E0B', stroke: '#92400E', text: '#FFFFFF', radius: 13.5, categoryLabel: 'KPI Metric' },
  formula: { shape: 'diamond', fill: '#F0F9FF', stroke: '#0284C7', text: '#0369A1', radius: 10, categoryLabel: 'Formula' },
  algorithm: { shape: 'diamond', fill: '#1E293B', stroke: '#38BDF8', text: '#FFFFFF', radius: 11, categoryLabel: 'Algorithm' },
  scenario: { shape: 'circle', fill: '#FFFFFF', stroke: '#0284C7', text: '#0369A1', radius: 10, categoryLabel: 'Scenario' },
  insight: { shape: 'circle', fill: '#FEF3C7', stroke: '#D97706', text: '#92400E', radius: 10, categoryLabel: 'Insight' },
  hypothesis: { shape: 'circle', fill: '#F8FAFC', stroke: '#64748B', text: '#334155', radius: 10, categoryLabel: 'Hypothesis' },
  risk: { shape: 'diamond', fill: '#FEF2F2', stroke: '#B91C1C', text: '#991B1B', radius: 12, categoryLabel: 'Business Risk' },
  decision: { shape: 'octagon', fill: '#0F172A', stroke: '#F59E0B', text: '#FFFFFF', radius: 12.5, categoryLabel: 'Decision' },
  work_order: { shape: 'roundedRect', fill: '#F1F5F9', stroke: '#475569', text: '#0F172A', radius: 10.5, categoryLabel: 'Work Order' },
  lab_sample: { shape: 'circle', fill: '#E0F2FE', stroke: '#0284C7', text: '#0369A1', radius: 10, categoryLabel: 'Lab Sample' },
  quality_result: { shape: 'circle', fill: '#CCFBF1', stroke: '#0F766E', text: '#115E59', radius: 10, categoryLabel: 'Quality Result' },
  utility_meter: { shape: 'square', fill: '#F0F9FF', stroke: '#0284C7', text: '#0369A1', radius: 11, categoryLabel: 'Utility Meter' },
  regulation: { shape: 'octagon', fill: '#0F172A', stroke: '#D97706', text: '#FEF3C7', radius: 11.5, categoryLabel: 'Mandatory Regulation' },
  standard: { shape: 'octagon', fill: '#FFFFFF', stroke: '#0369A1', text: '#0369A1', radius: 11, categoryLabel: 'Standard / SNI / ISO' },
  access_policy: { shape: 'octagon', fill: '#334155', stroke: '#0F172A', text: '#FFFFFF', radius: 11.5, categoryLabel: 'Sovereignty Policy' },
  data_owner: { shape: 'circle', fill: '#0F172A', stroke: '#F59E0B', text: '#FFFFFF', radius: 10.5, categoryLabel: 'Data Owner' },
  data_steward: { shape: 'circle', fill: '#F1F5F9', stroke: '#0369A1', text: '#0369A1', radius: 10.5, categoryLabel: 'Data Steward' },
  audit_record: { shape: 'roundedRect', fill: '#F8FAFC', stroke: '#64748B', text: '#334155', radius: 10, categoryLabel: 'Audit Record' },
  oem: { shape: 'hexagon', fill: '#FFFFFF', stroke: '#D97706', text: '#92400E', radius: 11, categoryLabel: 'OEM Reference' },
  network_zone: { shape: 'octagon', fill: '#F1F5F9', stroke: '#334155', text: '#0F172A', radius: 12, categoryLabel: 'OT Network Zone' },
  // Extended Industrial & Automation Ontology Visuals
  subassembly: { shape: 'square', fill: '#F1F5F9', stroke: '#475569', text: '#0F172A', radius: 10.5, categoryLabel: 'Sub-Assembly' },
  mechanical_component: { shape: 'square', fill: '#F8FAFC', stroke: '#64748B', text: '#334155', radius: 9.5, categoryLabel: 'Mechanical Part' },
  electrical_component: { shape: 'square', fill: '#EFF6FF', stroke: '#0284C7', text: '#0369A1', radius: 9.5, categoryLabel: 'Electrical Part' },
  actuator: { shape: 'circle', fill: '#E0F2FE', stroke: '#0369A1', text: '#0F172A', radius: 9.5, categoryLabel: 'Actuator' },
  valve: { shape: 'diamond', fill: '#E0F2FE', stroke: '#0284C7', text: '#0369A1', radius: 9.5, categoryLabel: 'Valve' },
  pump: { shape: 'circle', fill: '#BAE6FD', stroke: '#0369A1', text: '#0F172A', radius: 10, categoryLabel: 'Pump' },
  motor: { shape: 'square', fill: '#E2E8F0', stroke: '#334155', text: '#0F172A', radius: 10, categoryLabel: 'Motor' },
  drive_vfd: { shape: 'square', fill: '#0F172A', stroke: '#0284C7', text: '#38BDF8', radius: 10, categoryLabel: 'VFD Drive' },
  filter: { shape: 'roundedRect', fill: '#ECFEFF', stroke: '#0284C7', text: '#0369A1', radius: 10, categoryLabel: 'Filter' },
  piping: { shape: 'roundedRect', fill: '#F1F5F9', stroke: '#64748B', text: '#334155', radius: 9.5, categoryLabel: 'Piping' },
  tank: { shape: 'roundedRect', fill: '#E0F2FE', stroke: '#0284C7', text: '#0369A1', radius: 11, categoryLabel: 'Storage Tank' },
  conveyor: { shape: 'roundedRect', fill: '#E2E8F0', stroke: '#475569', text: '#0F172A', radius: 10, categoryLabel: 'Conveyor' },
  robot: { shape: 'square', fill: '#1E293B', stroke: '#38BDF8', text: '#FFFFFF', radius: 11, categoryLabel: 'Robot' },
  hmi_panel: { shape: 'roundedRect', fill: '#0F172A', stroke: '#38BDF8', text: '#FFFFFF', radius: 10, categoryLabel: 'HMI Panel' },
  network_device: { shape: 'octagon', fill: '#E2E8F0', stroke: '#334155', text: '#0F172A', radius: 10, categoryLabel: 'Network Device' },
  firmware: { shape: 'roundedRect', fill: '#F8FAFC', stroke: '#475569', text: '#334155', radius: 9.5, categoryLabel: 'Firmware' },
  function_block: { shape: 'square', fill: '#F0F9FF', stroke: '#0284C7', text: '#0369A1', radius: 9.5, categoryLabel: 'Function Block' },
  control_routine: { shape: 'circle', fill: '#F0F9FF', stroke: '#0369A1', text: '#0369A1', radius: 9.5, categoryLabel: 'Control Routine' },
  safety_function: { shape: 'octagon', fill: '#FEF2F2', stroke: '#DC2626', text: '#991B1B', radius: 10, categoryLabel: 'Safety Function' },
  operating_mode: { shape: 'circle', fill: '#F1F5F9', stroke: '#475569', text: '#0F172A', radius: 9.5, categoryLabel: 'Operating Mode' },
  interlock: { shape: 'diamond', fill: '#FEF2F2', stroke: '#B91C1C', text: '#991B1B', radius: 10, categoryLabel: 'Interlock' },
  recipe_step: { shape: 'roundedRect', fill: '#F8FAFC', stroke: '#0284C7', text: '#0369A1', radius: 9.5, categoryLabel: 'Recipe Step' },
  spare_part: { shape: 'square', fill: '#FFFBEB', stroke: '#D97706', text: '#92400E', radius: 9.5, categoryLabel: 'Spare Part' },
  consumable: { shape: 'square', fill: '#FEF3C7', stroke: '#B45309', text: '#78350F', radius: 9.5, categoryLabel: 'Consumable' },
  machine_model: { shape: 'hexagon', fill: '#FFFFFF', stroke: '#0284C7', text: '#0369A1', radius: 11, categoryLabel: 'OEM Machine Model' },
  protocol: { shape: 'octagon', fill: '#0F172A', stroke: '#38BDF8', text: '#FFFFFF', radius: 10, categoryLabel: 'Industrial Protocol' },
  // Documents & Engineering Artifacts
  document: { shape: 'roundedRect', fill: '#FFFFFF', stroke: '#64748B', text: '#334155', radius: 10, categoryLabel: 'Document' },
  drawing: { shape: 'roundedRect', fill: '#EFF6FF', stroke: '#0284C7', text: '#0369A1', radius: 10, categoryLabel: 'Drawing / P&ID' },
  sop: { shape: 'roundedRect', fill: '#FFFBEB', stroke: '#D97706', text: '#92400E', radius: 10, categoryLabel: 'SOP' },
  work_instruction: { shape: 'roundedRect', fill: '#FFFBEB', stroke: '#B45309', text: '#78350F', radius: 9.5, categoryLabel: 'Work Instruction' },
  datasheet: { shape: 'roundedRect', fill: '#F8FAFC', stroke: '#0284C7', text: '#0369A1', radius: 9.5, categoryLabel: 'Datasheet' },
  manual: { shape: 'roundedRect', fill: '#F1F5F9', stroke: '#475569', text: '#0F172A', radius: 9.5, categoryLabel: 'Manual' },
  calibration_cert: { shape: 'roundedRect', fill: '#ECFDF5', stroke: '#047857', text: '#065F46', radius: 9.5, categoryLabel: 'Calibration Cert' },
  inspection_record: { shape: 'roundedRect', fill: '#F0F9FF', stroke: '#0284C7', text: '#0369A1', radius: 9.5, categoryLabel: 'Inspection Record' },
  ncr: { shape: 'diamond', fill: '#FEF2F2', stroke: '#DC2626', text: '#991B1B', radius: 10, categoryLabel: 'NCR' },
  capa: { shape: 'diamond', fill: '#FFFBEB', stroke: '#D97706', text: '#92400E', radius: 10, categoryLabel: 'CAPA' },
  ecn: { shape: 'diamond', fill: '#EFF6FF', stroke: '#0284C7', text: '#0369A1', radius: 10, categoryLabel: 'ECN' },
  // Governance, Reporting, Collaboration & Tech Stack
  report: { shape: 'roundedRect', fill: '#F8FAFC', stroke: '#0F172A', text: '#0F172A', radius: 10.5, categoryLabel: 'Management Report' },
  meeting: { shape: 'circle', fill: '#F1F5F9', stroke: '#334155', text: '#0F172A', radius: 10, categoryLabel: 'Meeting Forum' },
  action_item: { shape: 'circle', fill: '#FEF3C7', stroke: '#D97706', text: '#92400E', radius: 9.5, categoryLabel: 'Action Item' },
  policy: { shape: 'octagon', fill: '#334155', stroke: '#0F172A', text: '#FFFFFF', radius: 10.5, categoryLabel: 'Policy' },
  control_matrix: { shape: 'octagon', fill: '#F0F9FF', stroke: '#0369A1', text: '#0369A1', radius: 10, categoryLabel: 'Control Matrix' },
  cost_center: { shape: 'roundedRect', fill: '#F1F5F9', stroke: '#0F172A', text: '#0F172A', radius: 10.5, categoryLabel: 'Cost Center' },
  gl_account: { shape: 'roundedRect', fill: '#FFFFFF', stroke: '#334155', text: '#0F172A', radius: 9.5, categoryLabel: 'GL Account Template' },
  budget_line: { shape: 'roundedRect', fill: '#F8FAFC', stroke: '#64748B', text: '#334155', radius: 9.5, categoryLabel: 'Budget Line' },
  strategic_objective: { shape: 'hexagon', fill: '#0F172A', stroke: '#F59E0B', text: '#FFFFFF', radius: 11.5, categoryLabel: 'Strategic Objective' },
  project: { shape: 'roundedRect', fill: '#EFF6FF', stroke: '#1D4ED8', text: '#1E3A8A', radius: 10, categoryLabel: 'Project' },
  training_record: { shape: 'roundedRect', fill: '#ECFDF5', stroke: '#0D9488', text: '#115E59', radius: 9.5, categoryLabel: 'Training Record' },
  audit_finding: { shape: 'diamond', fill: '#FEF2F2', stroke: '#B91C1C', text: '#991B1B', radius: 10, categoryLabel: 'Audit Finding' },
  software_platform: { shape: 'roundedRect', fill: '#1E293B', stroke: '#0284C7', text: '#FFFFFF', radius: 11, categoryLabel: 'Software Platform' },
  source_reference: { shape: 'roundedRect', fill: '#ECFDF5', stroke: '#047857', text: '#065F46', radius: 10, categoryLabel: 'Primary Source Ref' },
  // External Commercial & Business Ecosystem
  contractor: { shape: 'hexagon', fill: '#FFFBEB', stroke: '#D97706', text: '#92400E', radius: 10.5, categoryLabel: 'Contractor' },
  service_provider: { shape: 'hexagon', fill: '#FEF3C7', stroke: '#B45309', text: '#78350F', radius: 10.5, categoryLabel: 'Service Provider' },
  distributor: { shape: 'hexagon', fill: '#FFFBEB', stroke: '#D97706', text: '#92400E', radius: 10.5, categoryLabel: 'Distributor' },
  channel: { shape: 'hexagon', fill: '#F59E0B', stroke: '#92400E', text: '#FFFFFF', radius: 11, categoryLabel: 'Sales Channel' },
  retailer: { shape: 'hexagon', fill: '#FFFFFF', stroke: '#D97706', text: '#92400E', radius: 10, categoryLabel: 'Retailer' },
  market_segment: { shape: 'circle', fill: '#FEF3C7', stroke: '#D97706', text: '#92400E', radius: 10, categoryLabel: 'Market Segment' },
  competitor: { shape: 'hexagon', fill: '#FEF2F2', stroke: '#B91C1C', text: '#991B1B', radius: 10.5, categoryLabel: 'Competitor Ref' },
  partner: { shape: 'hexagon', fill: '#ECFDF5', stroke: '#047857', text: '#065F46', radius: 10.5, categoryLabel: 'Partner' },
  lender: { shape: 'hexagon', fill: '#F8FAFC', stroke: '#0F172A', text: '#0F172A', radius: 10.5, categoryLabel: 'Lender Class' },
  insurer: { shape: 'hexagon', fill: '#F8FAFC', stroke: '#334155', text: '#334155', radius: 10.5, categoryLabel: 'Insurer Class' },
  association: { shape: 'octagon', fill: '#FFFFFF', stroke: '#0369A1', text: '#0369A1', radius: 10.5, categoryLabel: 'Association' },
  quotation: { shape: 'roundedRect', fill: '#FFFBEB', stroke: '#D97706', text: '#92400E', radius: 9.5, categoryLabel: 'Quotation' },
  purchase_order: { shape: 'roundedRect', fill: '#FFFBEB', stroke: '#B45309', text: '#78350F', radius: 10, categoryLabel: 'Purchase Order' },
  goods_receipt: { shape: 'roundedRect', fill: '#F0F9FF', stroke: '#0284C7', text: '#0369A1', radius: 9.5, categoryLabel: 'Goods Receipt' },
  sales_order: { shape: 'roundedRect', fill: '#EFF6FF', stroke: '#0284C7', text: '#0369A1', radius: 10, categoryLabel: 'Sales Order' },
  shipment: { shape: 'roundedRect', fill: '#F8FAFC', stroke: '#0F172A', text: '#0F172A', radius: 10, categoryLabel: 'Shipment' },
  invoice: { shape: 'roundedRect', fill: '#FFFFFF', stroke: '#0F172A', text: '#0F172A', radius: 10, categoryLabel: 'Invoice' },
  payment_record: { shape: 'roundedRect', fill: '#ECFDF5', stroke: '#047857', text: '#065F46', radius: 9.5, categoryLabel: 'Payment Record' },
  complaint: { shape: 'diamond', fill: '#FEF2F2', stroke: '#DC2626', text: '#991B1B', radius: 10, categoryLabel: 'Customer Complaint' },
  credit_note: { shape: 'roundedRect', fill: '#FEF2F2', stroke: '#B91C1C', text: '#991B1B', radius: 9.5, categoryLabel: 'Credit Note' },
};

export const DOMAIN_LABELS: Record<DomainClusterId, string> = {
  root: 'Factory Root',
  executive: 'Executive & Strategy',
  water_treatment: 'Water Treatment',
  pet_blow_molding: 'PET Blow Molding',
  filling_packaging: 'Filling & Packaging',
  gallon_19l: '19L Gallon Loop',
  quality_lab: 'QC & Laboratories',
  maintenance_reliability: 'Maintenance & PdM',
  utilities_energy: 'Utilities & Energy',
  supply_warehouse: 'Warehouse & Logistics',
  commercial_finance: 'Commercial & Finance',
  hr_ehs: 'HR & EHS',
  it_ot_automation: 'OT / PLC / SCADA',
  data_sovereignty: 'Data Sovereignty',
  oem_registry: 'OEM Reference Registry',
  scenarios_intel: 'Cases & Scenarios',
};

export const PROVENANCE_LABELS: Record<ProvenanceStatus, { label: string; colorClass: string }> = {
  verified_reference: { label: 'Verified Reference', colorClass: 'text-[#0F766E]' },
  configurable_reference: { label: 'Configurable Assumption', colorClass: 'text-[#475569]' },
  simulated: { label: 'Simulated Seed Data', colorClass: 'text-[#B45309]' },
  calculated: { label: 'Calculated Metric', colorClass: 'text-[#0369A1]' },
  inferred: { label: 'Inferred Relationship', colorClass: 'text-[#6D28D9]' },
  hypothesized: { label: 'Unresolved / Hypothesis', colorClass: 'text-[#B91C1C]' },
  validated: { label: 'Physically Validated', colorClass: 'text-[#047857]' },
  user_provided: { label: 'User Provided', colorClass: 'text-[#0369A1]' },
  proposed: { label: 'Proposed Template', colorClass: 'text-[#6D28D9]' },
  unresolved: { label: 'Unresolved Slot', colorClass: 'text-[#B45309]' },
};

export function shapePath(shape: NodeShape, r: number): string {
  switch (shape) {
    case 'circle':
      return `M ${-r},0 a ${r},${r} 0 1,0 ${r * 2},0 a ${r},${r} 0 1,0 ${-r * 2},0`;
    case 'square':
      return `M ${-r * 0.85},${-r * 0.85} H ${r * 0.85} V ${r * 0.85} H ${-r * 0.85} Z`;
    case 'roundedRect': {
      const w = r * 1.15;
      const h = r * 0.82;
      const c = 4.5;
      return `M ${-w + c},${-h} H ${w - c} Q ${w},${-h} ${w},${-h + c} V ${h - c} Q ${w},${h} ${w - c},${h} H ${-w + c} Q ${-w},${h} ${-w},${h - c} V ${-h + c} Q ${-w},${-h} ${-w + c},${-h} Z`;
    }
    case 'diamond':
      return `M 0,${-r * 1.15} L ${r * 1.15},0 L 0,${r * 1.15} L ${-r * 1.15},0 Z`;
    case 'hexagon': {
      const pts: string[] = [];
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
      }
      return `M ${pts.join(' L ')} Z`;
    }
    case 'octagon': {
      const pts: string[] = [];
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI / 4) * i + Math.PI / 8;
        pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
      }
      return `M ${pts.join(' L ')} Z`;
    }
  }
}

export const LAYER_FILTER_GROUPS: { id: string; label: string; classes: NodeClass[] }[] = [
  { id: 'org', label: 'Organization & Jobs', classes: ['department', 'subdepartment', 'role', 'job_role'] },
  { id: 'tools', label: 'Tools, Software & Docs', classes: ['tool_software', 'tool_document'] },
  { id: 'assets', label: 'Machines & Components', classes: ['production_line', 'machine', 'component', 'utility_meter'] },
  { id: 'ot', label: 'Automation & Sensors', classes: ['plc', 'io_module', 'control_loop', 'instrument', 'sensor_tag', 'network_zone'] },
  { id: 'data', label: 'Variables, Raw & Canonical', classes: ['dataset', 'data_field', 'variable', 'raw_record', 'canonical_field', 'data_conflict', 'source_system'] },
  { id: 'ops', label: 'Orders, Labs & Events', classes: ['production_order', 'batch', 'material_lot', 'lab_sample', 'work_order', 'alarm', 'event'] },
  { id: 'biz', label: 'Business & OEM Catalog', classes: ['business_entity', 'supplier', 'customer', 'oem', 'product_sku', 'contract', 'transaction', 'risk'] },
  { id: 'gov', label: 'Governance, KPIs & Scenarios', classes: ['access_policy', 'regulation', 'standard', 'data_owner', 'data_steward', 'audit_record', 'kpi', 'decision', 'scenario'] },
];
