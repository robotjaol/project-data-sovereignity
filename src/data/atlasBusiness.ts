import { getSeededDatabase } from './seedGenerator';
import type { AtlasBundle } from './atlasShopFloor';
import type { GraphNode, NodeClass } from '../types/graph';

const SUPPLIER_MATERIAL_CATS: { key: string; name: string; unit: string; risk: string }[] = [
  { key: 'PET-PF', name: 'PET Preforms', unit: 'pcs', risk: 'Resin IV & neck finish drift' },
  { key: 'PET-RS', name: 'Food-Grade PET Resin', unit: 'ton', risk: 'Oil/FX price volatility' },
  { key: 'CAP', name: 'HDPE Caps & Closures', unit: 'pcs', risk: 'Torque variance & single-source' },
  { key: 'LBL', name: 'BOPP Wrap & Sleeve Labels', unit: 'pcs', risk: 'Artwork & print drift' },
  { key: 'FLM', name: 'Shrink Film & Stretch Wrap', unit: 'roll', risk: 'Gauge tear & heat tunnel' },
  { key: 'CTN', name: 'Corrugated Cartons & Trays', unit: 'pcs', risk: 'Moisture crush resistance' },
  { key: 'PLT', name: 'Pallets & Load Protection', unit: 'unit', risk: 'Hygiene / ISPM-15 compliance' },
  { key: 'WCH', name: 'Water Treatment Chemicals', unit: 'kg', risk: 'Food-grade NSF cert' },
  { key: 'FLT', name: 'Filtration Media & Cartridges', unit: 'unit', risk: 'Import lead time' },
  { key: 'MEM', name: 'RO / UF Membrane Elements', unit: 'elem', risk: 'OEM lock-in' },
  { key: 'PMP', name: 'Pumps, Valves & Instrumentation', unit: 'unit', risk: 'Spare lead time 4–12 wk' },
  { key: 'ELC', name: 'Motors, Drives & PLC Spares', unit: 'unit', risk: 'Obsolescence notices' },
  { key: 'AIR', name: 'Compressed Air Parts & Oils', unit: 'kit', risk: 'ISO Class 0/1 oil-free' },
  { key: 'LAB', name: 'Lab Consumables & Reagents', unit: 'pack', risk: 'Shelf life & cold chain' },
  { key: 'SAN', name: 'CIP & Sanitation Chemicals', unit: 'L', risk: 'Residue rinse verify' },
  { key: 'MRO', name: 'General MRO & PPE Services', unit: 'job', risk: 'Contractor safety permit' },
];

const CONTRACTOR_CATEGORIES = [
  'Water Treatment EPC Contractor',
  'Electrical HV/LV Contractor',
  'OT & PLC Automation Integrator',
  'KAN-Accredited Calibration Lab',
  'Preventive Maintenance Vendor',
  'HVAC & Cleanroom Specialist',
  'IT Cloud & Network Integrator',
  'OT Cybersecurity Consultant',
  'Waste & Hazardous Disposal (B3)',
  'Legal & Regulatory Advisor',
];

const CHANNEL_SPECS = [
  { key: 'MT', label: 'Modern Trade', terms: 'Net 45–60 d', sla: 'OTIF ≥ 97%' },
  { key: 'GT', label: 'General Trade Distributors', terms: 'Net 14–30 d', sla: 'Volume rebate tier' },
  { key: 'HRC', label: 'HoReCa & Hospitality', terms: 'Net 30 d', sla: 'Direct clean drop' },
  { key: 'DEP', label: 'Direct 19L Gallon Depots', terms: 'COD / Net 7 d', sla: 'Reverse empty pickup' },
  { key: 'ECO', label: 'E-Commerce / D2C', terms: 'Prepaid / Escrow', sla: 'Last-mile SLA' },
  { key: 'INS', label: 'Institutional Buyers', terms: 'Net 30–45 d', sla: 'Annual tender' },
];

const MARKET_REGIONS = [
  'Jabodetabek', 'West Java', 'Central Java', 'East Java',
  'Bali & Nusa Tenggara', 'Sumatra Corridor', 'Kalimantan Hubs', 'Sulawesi Corridor',
];

const STAKEHOLDER_TYPES: { key: string; cls: NodeClass; label: string; note: string }[] = [
  { key: 'CMP', cls: 'competitor', label: 'Competitor Category', note: 'Industry class only — zero fabricated shares.' },
  { key: 'SUB', cls: 'market_segment', label: 'Substitute Beverage Segment', note: 'Home filtration, sparkling, refill kiosks.' },
  { key: 'LND', cls: 'lender', label: 'Lender / Financing Class', note: 'CAPEX & working-capital financing class.' },
  { key: 'INS', cls: 'insurer', label: 'Industrial & Liability Insurer', note: 'Property & product liability coverage class.' },
  { key: 'PRT', cls: 'partner', label: 'Recycling / Research Partner', note: 'rPET & packaging alliance class.' },
  { key: 'ASC', cls: 'association', label: 'Industry Association (ASPADIN Ref)', note: 'AMDK industry forum reference.' },
];

const COMMERCIAL_VARS: { id: string; name: string; unit: string; formula: string }[] = [
  { id: 'BV-PPV', name: 'Purchase Price Variance (PPV)', unit: 'IDR / %', formula: '(Actual_PO - Standard) × Qty' },
  { id: 'BV-SPV', name: 'Supplier Price Variance (SPV)', unit: 'IDR / %', formula: '(Invoice - Contract) × Qty' },
  { id: 'BV-LC', name: 'Landed Cost per Unit', unit: 'IDR/unit', formula: '(PO + Freight + Duties) / Qty' },
  { id: 'BV-TCO', name: 'Total Cost of Ownership', unit: 'IDR', formula: 'Acq + Ops + Quality + Maint' },
  { id: 'BV-HHI-SUP', name: 'Supplier Spend Concentration (HHI)', unit: 'index', formula: 'Σ (Spend_Share_Pct)²' },
  { id: 'BV-HHI-CST', name: 'Customer Rev Concentration (HHI)', unit: 'index', formula: 'Σ (Rev_Share_Pct)²' },
  { id: 'BV-OTIF', name: 'On-Time In-Full (OTIF)', unit: '%', formula: 'Orders_OTIF / Total_Orders' },
  { id: 'BV-DSO', name: 'Days Sales Outstanding (DSO)', unit: 'days', formula: '(AR / Credit_Sales) × Days' },
  { id: 'BV-DPO', name: 'Days Payable Outstanding (DPO)', unit: 'days', formula: '(AP / COGS) × Days' },
  { id: 'BV-ITR', name: 'Inventory Turnover Ratio', unit: 'x/yr', formula: 'COGS / Average_Inventory' },
  { id: 'BV-CM', name: 'Contribution Margin %', unit: '%', formula: '(Price - Var_Cost) / Price' },
  { id: 'BV-GM', name: 'Gross Margin %', unit: '%', formula: '(Net_Rev - COGS) / Net_Rev' },
  { id: 'BV-CLMR', name: 'Claim Rate vs Revenue %', unit: '%', formula: 'Claims_IDR / Net_Rev_IDR' },
  { id: 'BV-FXEXP', name: 'Imported Resin FX Exposure', unit: 'IDR', formula: 'USD_Spend × Spot_Vol' },
  { id: 'BV-ARAG', name: 'AR >60-Day Aging Share', unit: '%', formula: 'AR_gt_60d / Total_AR' },
  { id: 'BV-CUSTP', name: 'Customer Net Profitability', unit: 'IDR', formula: 'GP - Disc - Freight - Claims' },
  { id: 'BV-SUPPPM', name: 'Supplier Quality (PPM)', unit: 'PPM', formula: 'Rejected / Received × 1e6' },
  { id: 'BV-LEAD', name: 'Actual vs Promised Lead Time', unit: 'days', formula: 'GR_Date - PO_Issue_Date' },
];

/**
 * Lean, Zero-Duplication Business Canonical Atlas.
 * Preserves 1-to-1 seeded DB parity (8 suppliers, 6 customers, 6 SKUs), direct accounting voucher bridge,
 * and unique category/channel/region/stakeholder/commercial variable types (no x144/x267/x500 clones!).
 */
export function buildBusinessAtlas(): AtlasBundle {
  const nodes: GraphNode[] = [];
  const edges: AtlasBundle['edges'] = [];
  const db = getSeededDatabase();

  const pushNode = (n: GraphNode) => nodes.push(n);
  const pushEdge = (source: string, target: string, relation: AtlasBundle['edges'][number]['relation'], detail: string) =>
    edges.push({ source, target, relation, detail });

  // 1) Seeded DB → Graph Parity (exact simulated counterparties)
  for (const s of db.suppliers) {
    if (s.id === 'SUP-CAP-02') continue;
    pushNode({
      id: s.id,
      label: s.name,
      shortLabel: s.id,
      nodeClass: 'supplier',
      domain: 'supply_warehouse',
      territory: 'business',
      parentId: 'BUS-CAT-SUP',
      depth: 3,
      provenance: 'simulated',
      summary: `Simulated AMDK supplier (${s.materialGroup}, ${s.country}). Tier: ${s.qualityTier}, lead time: ${s.leadTimeDays} days.`,
      meta: { code: s.materialGroup, details: { Tier: s.qualityTier, 'Lead Time d': s.leadTimeDays } },
    });
  }

  for (const c of db.customers) {
    if (c.id === 'CUST-MT-01') continue;
    pushNode({
      id: c.id,
      label: c.name,
      shortLabel: c.id,
      nodeClass: 'customer',
      domain: 'commercial_finance',
      territory: 'business',
      parentId: 'BUS-CAT-CUST',
      depth: 3,
      provenance: 'simulated',
      summary: `Simulated ${c.channel} customer in ${c.region} (${c.tier}). UU PDP compliant (no PII).`,
      meta: { code: c.channel, details: { Region: c.region, Tier: c.tier } },
    });
  }

  for (const sku of db.skus) {
    const id = `SKU-${sku.id}`;
    if (id === 'SKU-AQV-600' || id === 'SKU-AQV-19L') continue;
    pushNode({
      id,
      label: `${sku.id} (${sku.name})`,
      shortLabel: sku.id,
      nodeClass: 'product_sku',
      domain: 'commercial_finance',
      territory: 'business',
      parentId: 'BUS-CAT-SKU',
      depth: 3,
      provenance: 'simulated',
      summary: `${sku.packConfig}, weight ${sku.targetWeightG}g, list price ${sku.pricePerCaseIdr.toLocaleString('en-US')} IDR/case.`,
      meta: { code: sku.packConfig, details: { 'List IDR/Case': sku.pricePerCaseIdr, Returnable: sku.returnable } },
    });
  }

  // 2) Direct canonical accounting voucher bridge (RAW-SUP-INV -> AP-INV-CAP02 -> TXN-GL-COST)
  pushNode({
    id: 'AP-INV-CAP02',
    label: 'AP Invoice Voucher (3-Way Match)',
    shortLabel: 'AP-INV-CAP02',
    nodeClass: 'invoice',
    domain: 'commercial_finance',
    territory: 'business',
    parentId: 'BUS-CAT-SUP',
    depth: 3,
    provenance: 'simulated',
    summary: 'Three-way matched AP voucher resolving OCR invoice RAW-SUP-INV directly into General Ledger TXN-GL-COST.',
    meta: { code: 'AP-VOUCHER' },
  });
  pushEdge('RAW-SUP-INV', 'AP-INV-CAP02', 'reconciles_to', 'Direct OCR invoice to AP voucher reconciliation');
  pushEdge('AP-INV-CAP02', 'TXN-GL-COST', 'allocates_cost_to', 'Direct AP voucher posting into General Ledger');

  // 3) Unique Supplier Material Category Types
  const matGrp = 'BUS-GRP-MATCATS';
  pushNode({
    id: matGrp,
    label: 'Material & Input Categories',
    shortLabel: 'Material Types',
    nodeClass: 'business_entity',
    domain: 'supply_warehouse',
    territory: 'business',
    parentId: 'BUS-CAT-SUP',
    depth: 3,
    provenance: 'configurable_reference',
    summary: 'Unique procured raw, packaging, chemical, spare, and lab material categories.',
    meta: { code: 'MAT-CAT' },
  });
  for (const m of SUPPLIER_MATERIAL_CATS) {
    pushNode({
      id: `BUS-MAT-${m.key}`,
      label: m.name,
      shortLabel: m.name,
      nodeClass: 'material',
      domain: 'supply_warehouse',
      territory: 'business',
      parentId: matGrp,
      depth: 4,
      provenance: 'configurable_reference',
      unit: m.unit,
      summary: `${m.name} (${m.unit}) — Key risk: ${m.risk}.`,
      meta: { code: m.key, unit: m.unit },
    });
  }

  // 4) Unique Contractor & Service Provider Types
  const ctrGrp = 'BUS-GRP-CONTRACTORS';
  pushNode({
    id: ctrGrp,
    label: 'Contractor & Service Provider Types',
    shortLabel: 'Contractor Types',
    nodeClass: 'business_entity',
    domain: 'supply_warehouse',
    territory: 'business',
    parentId: 'BUS-CAT-SUP',
    depth: 3,
    provenance: 'configurable_reference',
    summary: 'Unique external EPC, calibration, cybersecurity, disposal, and advisory service provider classes.',
    meta: { code: 'SRV-CAT' },
  });
  CONTRACTOR_CATEGORIES.forEach((name, idx) => {
    pushNode({
      id: `BUS-CTR-${idx + 1}`,
      label: name,
      shortLabel: name,
      nodeClass: 'contractor',
      domain: 'supply_warehouse',
      territory: 'business',
      parentId: ctrGrp,
      depth: 4,
      provenance: 'configurable_reference',
      summary: `External specialist class: ${name}.`,
      meta: { code: 'Contractor' },
    });
  });

  // 5) Unique Sales Channels & Regional Market Types
  const mktGrp = 'BUS-GRP-MARKETS';
  pushNode({
    id: mktGrp,
    label: 'Sales Channels & Regional Markets',
    shortLabel: 'Channels & Regions',
    nodeClass: 'business_entity',
    domain: 'commercial_finance',
    territory: 'business',
    parentId: 'BUS-CAT-CUST',
    depth: 3,
    provenance: 'configurable_reference',
    summary: 'Distinct distribution channels and Indonesian market corridor classes (no duplicated benchmark matrices).',
    meta: { code: 'MKT-CAT' },
  });
  for (const ch of CHANNEL_SPECS) {
    pushNode({
      id: `BUS-CH-${ch.key}`,
      label: ch.label,
      shortLabel: ch.label,
      nodeClass: 'channel',
      domain: 'commercial_finance',
      territory: 'business',
      parentId: mktGrp,
      depth: 4,
      provenance: 'configurable_reference',
      summary: `${ch.label} — Terms: ${ch.terms}, SLA: ${ch.sla}.`,
      meta: { code: ch.terms },
    });
  }
  for (const reg of MARKET_REGIONS) {
    const slug = reg.toUpperCase().replace(/[^A-Z0-9]+/g, '-');
    pushNode({
      id: `BUS-REG-${slug}`,
      label: reg,
      shortLabel: reg,
      nodeClass: 'market_segment',
      domain: 'commercial_finance',
      territory: 'business',
      parentId: mktGrp,
      depth: 4,
      provenance: 'configurable_reference',
      summary: `Indonesian regional market corridor: ${reg}.`,
      meta: { code: 'Region' },
    });
  }

  // 6) External Ecosystem Stakeholder Classes
  const stkGrp = 'BUS-GRP-STAKEHOLDERS';
  pushNode({
    id: stkGrp,
    label: 'External Stakeholder Classes',
    shortLabel: 'Stakeholders',
    nodeClass: 'business_entity',
    domain: 'oem_registry',
    territory: 'business',
    parentId: 'BUS-CAT-REG',
    depth: 3,
    provenance: 'configurable_reference',
    summary: 'Non-customer, non-supplier ecosystem participants (competitors, lenders, insurers, partners, associations).',
    meta: { code: 'ECO-CLS' },
  });
  for (const st of STAKEHOLDER_TYPES) {
    pushNode({
      id: `BUS-STK-${st.key}`,
      label: st.label,
      shortLabel: st.label,
      nodeClass: st.cls,
      domain: 'oem_registry',
      territory: 'business',
      parentId: stkGrp,
      depth: 4,
      provenance: 'configurable_reference',
      summary: st.note,
      meta: { code: st.key },
    });
  }

  // 7) Unique Commercial & Financial Variable Types
  const cvGrp = 'BUS-GRP-VARIABLES';
  pushNode({
    id: cvGrp,
    label: 'Commercial & Financial Variable Types',
    shortLabel: 'Business Variables',
    nodeClass: 'business_entity',
    domain: 'commercial_finance',
    territory: 'business',
    parentId: 'BUS-CAT-SKU',
    depth: 3,
    provenance: 'calculated',
    summary: 'Canonical commercial KPI and variance formulas (PPV, TCO, HHI, OTIF, DSO, DPO, GM%, Claim Rate).',
    meta: { code: 'BIZ-VAR' },
  });
  for (const v of COMMERCIAL_VARS) {
    pushNode({
      id: v.id,
      label: v.name,
      shortLabel: v.name,
      nodeClass: 'variable',
      domain: 'commercial_finance',
      territory: 'business',
      parentId: cvGrp,
      depth: 4,
      provenance: 'calculated',
      unit: v.unit,
      summary: `${v.name} (${v.unit}) — Formula: ${v.formula}.`,
      meta: { code: v.id, unit: v.unit, formulaText: v.formula },
    });
  }

  return { nodes, edges };
}
