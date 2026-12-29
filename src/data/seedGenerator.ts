import type {
  BlowMoldingRow,
  CipCycleRow,
  ComplaintRow,
  CostLedgerRow,
  CustomerRecord,
  FillingCappingRow,
  GovernanceAuditRow,
  LabSampleRow,
  LineRecord,
  MaintenanceWorkOrderRow,
  MaterialLotRecord,
  MicroStopRow,
  PalletRow,
  ProductionOrderRow,
  RoTelemetryRow,
  SeededDatabase,
  ShiftRecord,
  ShipmentRow,
  SkuRecord,
  SupplierRecord,
  UtilityReadingRow,
  WaterBalanceRow,
} from '../types/graph';

/** Deterministic Mulberry32 PRNG so every run is 100% reproducible */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function round(val: number, digits = 2): number {
  const f = Math.pow(10, digits);
  return Math.round(val * f) / f;
}

function pad(n: number, width = 3): string {
  return String(n).padStart(width, '0');
}

function dayDate(dayIndex: number): string {
  const base = new Date(Date.UTC(2026, 10, 1 + dayIndex)); // Starts Nov 1, 2026
  return base.toISOString().slice(0, 10);
}

function isoHour(dayIndex: number, hour: number): string {
  const base = new Date(Date.UTC(2026, 10, 1 + dayIndex, hour, 0, 0));
  return base.toISOString().replace('T', ' ').slice(0, 16);
}

let cachedDb: SeededDatabase | null = null;

export function getSeededDatabase(): SeededDatabase {
  if (cachedDb) return cachedDb;
  const rng = mulberry32(20261228);

  const lines: LineRecord[] = [
    {
      id: 'LINE-01',
      name: 'Line 1 — 600 mL High-Speed PET',
      format: 'PET 600 mL',
      ratedSpeedBpm: 600,
      primarySku: 'AQV-600',
      area: 'Hall A — High-Speed Bottling',
    },
    {
      id: 'LINE-02',
      name: 'Line 2 — Multi-SKU PET (330 / 1500 mL)',
      format: 'PET 330 mL / 1500 mL',
      ratedSpeedBpm: 420,
      primarySku: 'AQV-1500',
      area: 'Hall A — Flexible PET',
    },
    {
      id: 'LINE-03',
      name: 'Line 3 — 19L Returnable Gallon',
      format: 'PC 19 L Returnable',
      ratedSpeedBpm: 38,
      primarySku: 'AQV-19L',
      area: 'Hall B — Returnable Loop',
    },
  ];

  const skus: SkuRecord[] = [
    { id: 'AQV-330', name: 'AQUAVERA Still 330 mL', volumeMl: 330, packConfig: '24 × 330 mL', targetWeightG: 11.8, targetTorqueNm: 1.45, pricePerCaseIdr: 36500, returnable: false },
    { id: 'AQV-600', name: 'AQUAVERA Still 600 mL', volumeMl: 600, packConfig: '24 × 600 mL', targetWeightG: 16.4, targetTorqueNm: 1.55, pricePerCaseIdr: 44000, returnable: false },
    { id: 'AQV-1500', name: 'AQUAVERA Family 1500 mL', volumeMl: 1500, packConfig: '12 × 1500 mL', targetWeightG: 29.8, targetTorqueNm: 1.75, pricePerCaseIdr: 49500, returnable: false },
    { id: 'AQV-19L', name: 'AQUAVERA Returnable 19 L', volumeMl: 19000, packConfig: '1 × 19 L Gallon', targetWeightG: 720.0, targetTorqueNm: 0, pricePerCaseIdr: 19500, returnable: true },
    { id: 'AQV-600-S', name: 'AQUAVERA Sport 600 mL', volumeMl: 600, packConfig: '24 × 600 mL Sport Cap', targetWeightG: 17.5, targetTorqueNm: 1.65, pricePerCaseIdr: 52000, returnable: false },
    { id: 'AQV-220-C', name: 'AQUAVERA Cup 220 mL', volumeMl: 220, packConfig: '48 × 220 mL Cup', targetWeightG: 3.1, targetTorqueNm: 0, pricePerCaseIdr: 31000, returnable: false },
  ];

  const shifts: ShiftRecord[] = [
    { id: 'SH-A', name: 'Shift A (Morning)', window: '06:00–14:00 WIB', supervisorRole: 'Shift Lead A' },
    { id: 'SH-B', name: 'Shift B (Afternoon)', window: '14:00–22:00 WIB', supervisorRole: 'Shift Lead B' },
    { id: 'SH-C', name: 'Shift C (Night)', window: '22:00–06:00 WIB', supervisorRole: 'Shift Lead C' },
  ];

  const suppliers: SupplierRecord[] = [
    { id: 'SUP-PREF-01', name: 'PT Nusantara Preform Industri', materialGroup: 'PET Preforms', country: 'Indonesia', qualityTier: 'Preferred', leadTimeDays: 5 },
    { id: 'SUP-PREF-02', name: 'PT Karya Resin Kemasan', materialGroup: 'PET Preforms', country: 'Indonesia', qualityTier: 'Conditional', leadTimeDays: 7 },
    { id: 'SUP-CAP-01', name: 'PT Presisi Tutup Botol', materialGroup: 'HDPE Caps & Gallon Seals', country: 'Indonesia', qualityTier: 'Preferred', leadTimeDays: 6 },
    { id: 'SUP-CAP-02', name: 'PT Indo Closure Sentosa', materialGroup: 'HDPE Caps', country: 'Indonesia', qualityTier: 'Watchlist', leadTimeDays: 9 },
    { id: 'SUP-LBL-01', name: 'PT Prima Grafika Kemasan', materialGroup: 'BOPP Wrap Labels', country: 'Indonesia', qualityTier: 'Preferred', leadTimeDays: 8 },
    { id: 'SUP-CHEM-01', name: 'PT Tirta Kimia Mandiri', materialGroup: 'Water Treatment Chemicals', country: 'Indonesia', qualityTier: 'Preferred', leadTimeDays: 4 },
    { id: 'SUP-FILM-01', name: 'PT Polimer Film Jawa Barat', materialGroup: 'Shrink Film & Stretch Wrap', country: 'Indonesia', qualityTier: 'Preferred', leadTimeDays: 6 },
    { id: 'SUP-PC-01', name: 'PT Galon Polikarbonat Sejahtera', materialGroup: '19L PC Containers', country: 'Indonesia', qualityTier: 'Preferred', leadTimeDays: 12 },
  ];

  const customers: CustomerRecord[] = [
    { id: 'CUST-MT-01', name: 'PT Ritel Nusantara Tbk (DC Bekasi)', channel: 'Modern Trade', region: 'Jabodetabek', tier: 'Key Account' },
    { id: 'CUST-MT-02', name: 'CV Sejahtera Minimart (DC Bandung)', channel: 'Modern Trade', region: 'West Java', tier: 'Key Account' },
    { id: 'CUST-GT-01', name: 'UD Sumber Jaya Distributor', channel: 'General Trade', region: 'Central Java', tier: 'Regional' },
    { id: 'CUST-GT-02', name: 'PT Mitra Distribusi Surabaya', channel: 'General Trade', region: 'East Java', tier: 'Regional' },
    { id: 'CUST-HC-01', name: 'PT Horisontal Hospitality Group', channel: 'HoReCa', region: 'Bali', tier: 'Institutional' },
    { id: 'CUST-DS-01', name: 'Agen Galon Mandiri Bogor', channel: 'Direct Depot', region: 'West Java', tier: 'Depot' },
  ];

  const materialLots: MaterialLotRecord[] = [
    { material_lot_id: 'LOT-PF-2611A', material_code: 'RM-PF-600-16G', material_type: 'PET_PREFORM', supplier_id: 'SUP-PREF-01', purchase_order_id: 'PO-2610-401', goods_receipt_id: 'GR-2610-811', received_quantity: 480000, rejected_quantity: 620, incoming_defect_ppm: 1290, iv_dl_g: 0.80, weight_avg_g: 16.41, warehouse_location: 'RM-A01', inventory_age_days: 6, safety_stock: 180000, stock_on_hand: 312000, reorder_point: 220000, supplier_quality_rating: 96.4 },
    { material_lot_id: 'LOT-PF-2611B', material_code: 'RM-PF-600-16G', material_type: 'PET_PREFORM', supplier_id: 'SUP-PREF-02', purchase_order_id: 'PO-2610-418', goods_receipt_id: 'GR-2611-009', received_quantity: 360000, rejected_quantity: 2340, incoming_defect_ppm: 6500, iv_dl_g: 0.76, weight_avg_g: 16.18, warehouse_location: 'RM-A04', inventory_age_days: 14, safety_stock: 180000, stock_on_hand: 142000, reorder_point: 220000, supplier_quality_rating: 83.2 },
    { material_lot_id: 'LOT-PF-2611C', material_code: 'RM-PF-1500-30G', material_type: 'PET_PREFORM', supplier_id: 'SUP-PREF-01', purchase_order_id: 'PO-2611-022', goods_receipt_id: 'GR-2611-044', received_quantity: 210000, rejected_quantity: 310, incoming_defect_ppm: 1476, iv_dl_g: 0.82, weight_avg_g: 29.82, warehouse_location: 'RM-A07', inventory_age_days: 9, safety_stock: 90000, stock_on_hand: 118000, reorder_point: 110000, supplier_quality_rating: 95.8 },
    { material_lot_id: 'LOT-CAP-2611A', material_code: 'PM-CAP-2925', material_type: 'HDPE_CAP', supplier_id: 'SUP-CAP-01', purchase_order_id: 'PO-2610-455', goods_receipt_id: 'GR-2611-014', received_quantity: 620000, rejected_quantity: 480, incoming_defect_ppm: 774, weight_avg_g: 1.48, warehouse_location: 'PM-B02', inventory_age_days: 5, safety_stock: 250000, stock_on_hand: 410000, reorder_point: 300000, supplier_quality_rating: 97.9 },
    { material_lot_id: 'LOT-CAP-2611B', material_code: 'PM-CAP-2925', material_type: 'HDPE_CAP', supplier_id: 'SUP-CAP-02', purchase_order_id: 'PO-2611-031', goods_receipt_id: 'GR-2611-058', received_quantity: 400000, rejected_quantity: 3920, incoming_defect_ppm: 9800, weight_avg_g: 1.41, warehouse_location: 'PM-B05', inventory_age_days: 17, safety_stock: 250000, stock_on_hand: 196000, reorder_point: 300000, supplier_quality_rating: 78.5 },
    { material_lot_id: 'LOT-LBL-2611A', material_code: 'PM-LBL-600-OPP', material_type: 'BOPP_LABEL', supplier_id: 'SUP-LBL-01', purchase_order_id: 'PO-2611-012', goods_receipt_id: 'GR-2611-032', received_quantity: 850000, rejected_quantity: 1120, incoming_defect_ppm: 1317, warehouse_location: 'PM-C01', inventory_age_days: 11, safety_stock: 300000, stock_on_hand: 520000, reorder_point: 380000, supplier_quality_rating: 94.6 },
    { material_lot_id: 'LOT-SHK-2611A', material_code: 'PM-FLM-LDPE65', material_type: 'SHRINK_FILM', supplier_id: 'SUP-FILM-01', purchase_order_id: 'PO-2611-040', goods_receipt_id: 'GR-2611-061', received_quantity: 14500, rejected_quantity: 85, incoming_defect_ppm: 5862, warehouse_location: 'PM-D02', inventory_age_days: 19, safety_stock: 6000, stock_on_hand: 5100, reorder_point: 7500, supplier_quality_rating: 91.2 },
    { material_lot_id: 'LOT-CHM-2611A', material_code: 'CH-ANTISCAL-RO', material_type: 'ANTISCALANT', supplier_id: 'SUP-CHEM-01', purchase_order_id: 'PO-2611-048', goods_receipt_id: 'GR-2611-070', received_quantity: 1200, rejected_quantity: 0, incoming_defect_ppm: 0, warehouse_location: 'CH-Z01', inventory_age_days: 8, safety_stock: 400, stock_on_hand: 340, reorder_point: 550, supplier_quality_rating: 98.4 },
    { material_lot_id: 'LOT-GAL-2611A', material_code: 'PM-PC-19L', material_type: 'GALLON_PC', supplier_id: 'SUP-PC-01', purchase_order_id: 'PO-2611-019', goods_receipt_id: 'GR-2611-039', received_quantity: 4200, rejected_quantity: 42, incoming_defect_ppm: 10000, warehouse_location: 'RM-G03', inventory_age_days: 22, safety_stock: 1500, stock_on_hand: 1750, reorder_point: 2000, supplier_quality_rating: 92.1 },
  ];

  // 1) RO Telemetry: 30 days × 2 trains (RO-01 healthy, RO-02 showing progressive fouling)
  const roTelemetry: RoTelemetryRow[] = [];
  for (let d = 0; d < 30; d++) {
    for (const train of ['RO-01', 'RO-02'] as const) {
      const foulingFactor = train === 'RO-02' ? Math.max(0, d - 6) * 0.045 : d * 0.006;
      const feedFlow = train === 'RO-01' ? 42.5 + (rng() - 0.5) * 1.6 : 41.8 + (rng() - 0.5) * 1.8;
      const recovery = train === 'RO-01'
        ? 75.2 - foulingFactor * 0.9 + (rng() - 0.5) * 0.8
        : 74.6 - foulingFactor * 8.4 + (rng() - 0.5) * 1.1;
      const permeateFlow = feedFlow * (recovery / 100);
      const concentrateFlow = feedFlow - permeateFlow;
      const feedCond = 265 + d * 0.8 + (rng() - 0.5) * 14;
      const dp = train === 'RO-01'
        ? 1.42 + foulingFactor * 0.35 + (rng() - 0.5) * 0.08
        : 1.55 + foulingFactor * 1.92 + (rng() - 0.5) * 0.12;
      const feedP = 11.4 + dp * 0.85 + (rng() - 0.5) * 0.2;
      const concP = feedP - dp;
      const permP = 1.85 + (rng() - 0.5) * 0.15;
      const permCond = train === 'RO-01' ? 6.8 + rng() * 1.6 : 7.4 + foulingFactor * 7.8 + rng() * 1.9;
      roTelemetry.push({
        timestamp: isoHour(d, 8),
        day_index: d,
        train_id: train,
        raw_water_flow_m3_h: round(feedFlow + 2.4, 2),
        raw_water_turbidity_ntu: round(0.45 + (d >= 18 && d <= 22 ? 0.65 : 0) + rng() * 0.25, 2),
        raw_water_ph: round(7.05 + (rng() - 0.5) * 0.28, 2),
        feed_conductivity_us_cm: round(feedCond, 1),
        ro_feed_pressure_bar: round(feedP, 2),
        ro_permeate_pressure_bar: round(permP, 2),
        ro_concentrate_pressure_bar: round(concP, 2),
        ro_permeate_flow_m3_h: round(permeateFlow, 2),
        ro_concentrate_flow_m3_h: round(concentrateFlow, 2),
        ro_recovery_ratio_pct: round(recovery, 2),
        ro_membrane_differential_pressure_bar: round(dp, 2),
        treated_water_conductivity_us_cm: round(permCond, 2),
        treated_water_turbidity_ntu: round(0.06 + (train === 'RO-02' && d > 20 ? 0.08 : 0) + rng() * 0.03, 3),
        ozone_concentration_mg_l: round(0.28 + (d >= 23 && d <= 25 ? -0.11 : 0) + (rng() - 0.5) * 0.04, 3),
        uv_intensity_mw_cm2: round(44.5 - d * 0.16 + (rng() - 0.5) * 1.2, 1),
        pump_power_kw: round(22.4 + dp * 3.1 + (rng() - 0.5) * 0.8, 2),
        membrane_age_days: train === 'RO-01' ? 412 + d : 768 + d,
        days_since_cip: train === 'RO-01' ? 12 + d : 34 + d,
      });
    }
  }

  // 2) Water Balance (30 days) with an injected pipe/backwash anomaly on days 17–24
  const waterBalance: WaterBalanceRow[] = [];
  for (let d = 0; d < 30; d++) {
    const anomaly = d >= 17 && d <= 24 ? 26 + rng() * 14 : 0;
    const bottled = 640 + (rng() - 0.5) * 85;
    const cip = 62 + (d % 4 === 0 ? 28 : 0) + rng() * 10;
    const cooling = 38 + rng() * 8;
    const treated = bottled + cip * 0.45 + 14 + rng() * 6;
    const tankDelta = (rng() - 0.5) * 12;
    const intake = treated + 195 + cip * 0.55 + cooling + anomaly + tankDelta;
    const loss = intake - (bottled + cip + cooling + tankDelta + 165);
    waterBalance.push({
      date: dayDate(d),
      day_index: d,
      intake_m3: round(intake, 1),
      treated_output_m3: round(treated, 1),
      bottled_volume_m3: round(bottled, 1),
      cip_backwash_m3: round(cip, 1),
      cooling_makeup_m3: round(cooling, 1),
      tank_level_delta_m3: round(tankDelta, 1),
      unaccounted_loss_m3: round(Math.max(4, loss), 1),
      water_ratio_l_per_l: round(intake / bottled, 3),
    });
  }

  // 3) Blow Molding Cycles (60 samples across lots A and B, showing defect drift on LOT-PF-2611B)
  const blowMoldingCycles: BlowMoldingRow[] = [];
  for (let i = 0; i < 60; i++) {
    const d = Math.floor(i / 2);
    const badLot = i >= 26 && i <= 44;
    const lineId = i % 3 === 0 ? 'LINE-02' : 'LINE-01';
    const preformLot = badLot ? 'LOT-PF-2611B' : lineId === 'LINE-02' ? 'LOT-PF-2611C' : 'LOT-PF-2611A';
    const targetWeight = lineId === 'LINE-02' ? 29.8 : 16.4;
    const ir4 = badLot ? 109.2 + (rng() - 0.5) * 3.8 : 103.5 + (rng() - 0.5) * 1.4;
    const blowP = badLot ? 31.4 + (rng() - 0.5) * 2.1 : 35.8 + (rng() - 0.5) * 0.7;
    const wall = badLot ? 0.21 + (rng() - 0.5) * 0.05 : 0.29 + (rng() - 0.5) * 0.025;
    const produced = lineId === 'LINE-01' ? 28000 : 19500;
    const rejRate = badLot ? 0.032 + rng() * 0.018 : 0.0055 + rng() * 0.003;
    const rej = Math.round(produced * rejRate);
    blowMoldingCycles.push({
      timestamp: isoHour(d, i % 2 === 0 ? 7 : 19),
      day_index: d,
      line_id: lineId,
      preform_lot_id: preformLot,
      mold_id: `MLD-${lineId === 'LINE-01' ? '600' : '1500'}-${pad((i % 8) + 1, 2)}`,
      shift_id: shifts[i % 3].id,
      preform_weight_g: round(targetWeight + (badLot ? -0.24 : 0.02) + (rng() - 0.5) * 0.09, 2),
      ir_zone_01_c: round(112.0 + (rng() - 0.5) * 2.0, 1),
      ir_zone_04_c: round(ir4, 1),
      ir_zone_08_c: round(96.5 + (badLot ? 3.4 : 0) + (rng() - 0.5) * 1.6, 1),
      mold_cooling_temp_c: round(11.5 + (badLot ? 2.8 : 0) + (rng() - 0.5) * 0.6, 1),
      preblow_pressure_bar: round(10.8 + (rng() - 0.5) * 0.6, 2),
      blow_pressure_bar: round(blowP, 2),
      high_pressure_air_nm3_h: round(badLot ? 1085 + rng() * 90 : 940 + rng() * 45, 1),
      stretch_rod_position_mm: round(224.0 + (rng() - 0.5) * 0.5, 2),
      cycle_time_ms: round(lineId === 'LINE-01' ? 1680 + rng() * 35 : 2150 + rng() * 45, 0),
      bottle_weight_g: round(targetWeight - 0.05 + (rng() - 0.5) * 0.14, 2),
      wall_thickness_mm: round(wall, 3),
      top_load_n: round(badLot ? 168 + rng() * 24 : 235 + rng() * 18, 1),
      burst_pressure_bar: round(badLot ? 6.9 + rng() * 0.8 : 9.4 + rng() * 0.7, 2),
      reject_reason: badLot ? (i % 2 === 0 ? 'Thin Base / Pearlescence' : 'Low Top Load') : 'Minor Neck Flash',
      rejected_count: rej,
      produced_count: produced,
    });
  }

  // 4) Production Orders (30 orders linked to lots, lines, shifts, OEE & cost)
  const productionOrders: ProductionOrderRow[] = [];
  for (let i = 0; i < 30; i++) {
    const line = lines[i % 3];
    const sku = line.id === 'LINE-01' ? skus[1] : line.id === 'LINE-02' ? (i % 2 === 0 ? skus[2] : skus[0]) : skus[3];
    const shift = shifts[i % 3];
    const badPreform = i >= 12 && i <= 17 && line.id === 'LINE-01';
    const badCap = i >= 18 && i <= 23 && line.id !== 'LINE-03';
    const plannedMin = 480;
    const changeover = line.id === 'LINE-02' ? 36 + Math.round(rng() * 18) : 18 + Math.round(rng() * 10);
    const breakdown = i % 5 === 0 ? 44 + Math.round(rng() * 38) : Math.round(rng() * 14);
    const microstop = 14 + Math.round(rng() * (badPreform ? 32 : 16));
    const matShort = i === 14 || i === 25 ? 32 : 0;
    const runMin = Math.max(220, plannedMin - changeover - breakdown - microstop - matShort);
    const targetRate = line.ratedSpeedBpm;
    const actualRate = round(targetRate * (0.87 + rng() * 0.11), 1);
    const plannedUnits = targetRate * (plannedMin - changeover);
    const actualUnits = Math.round(actualRate * runMin);
    const rejPct = (badPreform ? 0.036 : 0.008) + (badCap ? 0.019 : 0) + rng() * 0.004;
    const rejUnits = Math.round(actualUnits * rejPct);
    const goodUnits = actualUnits - rejUnits;
    const avail = round(runMin / (plannedMin - changeover), 4);
    const perf = round(Math.min(1, actualRate / targetRate), 4);
    const qual = round(goodUnits / Math.max(1, actualUnits), 4);
    const oee = round(avail * perf * qual * 100, 2);
    const costPerUnit = sku.id === 'AQV-19L' ? 6850 : sku.id === 'AQV-1500' ? 1980 : sku.id === 'AQV-600' ? 1045 : 790;
    productionOrders.push({
      production_order_id: `PO-PRD-${pad(i + 1, 3)}`,
      production_batch_id: `BAT-2611-${pad(i + 1, 3)}`,
      product_sku: sku.id,
      line_id: line.id,
      shift_id: shift.id,
      day_index: i,
      preform_lot_id: badPreform ? 'LOT-PF-2611B' : sku.id === 'AQV-1500' ? 'LOT-PF-2611C' : line.id === 'LINE-03' ? 'LOT-GAL-2611A' : 'LOT-PF-2611A',
      cap_lot_id: badCap ? 'LOT-CAP-2611B' : 'LOT-CAP-2611A',
      label_lot_id: 'LOT-LBL-2611A',
      source_tank_id: line.id === 'LINE-03' ? 'TK-TR-02' : 'TK-TR-01',
      planned_quantity_units: plannedUnits,
      actual_quantity_units: actualUnits,
      good_quantity_units: goodUnits,
      rejected_quantity_units: rejUnits,
      planned_minutes: plannedMin,
      changeover_duration_min: changeover,
      breakdown_duration_min: breakdown,
      microstop_duration_min: microstop,
      material_shortage_min: matShort,
      target_rate_bpm: targetRate,
      actual_rate_bpm: actualRate,
      availability_pct: round(avail * 100, 2),
      performance_pct: round(perf * 100, 2),
      quality_pct: round(qual * 100, 2),
      oee_pct: oee,
      production_cost_idr: Math.round(actualUnits * costPerUnit * (1 + (badPreform ? 0.08 : 0))),
    });
  }

  // 5) Filling & Capping records (64 records across valves & heads; Head #7 torque drift, Valve #11 underfill)
  const fillingCapping: FillingCappingRow[] = [];
  for (let i = 0; i < 64; i++) {
    const order = productionOrders[i % 24];
    const isLine1 = order.line_id === 'LINE-01';
    const targetVol = order.product_sku === 'AQV-19L' ? 19000 : order.product_sku === 'AQV-1500' ? 1500 : order.product_sku === 'AQV-330' ? 330 : 600;
    const valveNum = (i % 16) + 1;
    const headNum = (i % 8) + 1;
    const isFaultyValve = valveNum === 11 && targetVol === 600;
    const isFaultyHead = headNum === 7 && order.cap_lot_id === 'LOT-CAP-2611B';
    const volDev = isFaultyValve ? -6.4 - rng() * 3.8 : (rng() - 0.48) * (targetVol === 19000 ? 35 : 2.8);
    const fillVol = targetVol + volDev;
    const torque = targetVol === 19000 ? 0 : isFaultyHead ? 0.96 + rng() * 0.18 : 1.56 + (rng() - 0.5) * 0.18;
    const leak = isFaultyHead ? rng() < 0.72 : torque > 0 && torque < 1.2 ? rng() < 0.35 : rng() < 0.025;
    fillingCapping.push({
      timestamp: isoHour(order.day_index, 6 + (i % 12)),
      day_index: order.day_index,
      production_order_id: order.production_order_id,
      line_id: order.line_id,
      valve_id: `VLV-${pad(valveNum, 2)}`,
      capping_head_id: `CAPH-${pad(headNum, 2)}`,
      cap_lot_id: order.cap_lot_id,
      label_lot_id: order.label_lot_id,
      line_speed_bpm: isLine1 ? round(545 + (rng() - 0.5) * 35, 0) : order.actual_rate_bpm,
      product_temp_c: round(21.4 + (isFaultyValve ? 3.2 : 0) + (rng() - 0.5) * 1.1, 1),
      filling_tank_level_pct: round(71 + (isFaultyValve ? -14 : 0) + (rng() - 0.5) * 8, 1),
      filling_pressure_bar: round(2.15 + (rng() - 0.5) * 0.25, 2),
      target_volume_ml: targetVol,
      filling_volume_ml: round(fillVol, 2),
      filling_volume_deviation_ml: round(volDev, 2),
      cap_torque_nm: round(torque, 2),
      checkweigher_weight_g: round(fillVol + (targetVol === 600 ? 17.9 : targetVol === 1500 ? 31.8 : targetVol === 330 ? 13.1 : 720), 2),
      label_offset_mm: round((rng() - 0.5) * 2.2, 2),
      leak_detected: leak,
      vision_reject: leak || Math.abs(volDev) > 5.5,
    });
  }

  // 6) Micro-stoppages (48 records)
  const microStops: MicroStopRow[] = [];
  const causeList: MicroStopRow['cause_group'][] = [
    'Downstream Starvation',
    'Cap Feeder',
    'Infeed Jam',
    'Label Splice',
    'Vision Trigger',
    'Air Pressure Dip',
  ];
  for (let i = 0; i < 48; i++) {
    const r = rng();
    const cause =
      r < 0.31 ? 'Cap Feeder' :
      r < 0.55 ? 'Downstream Starvation' :
      r < 0.72 ? 'Infeed Jam' :
      r < 0.84 ? 'Label Splice' :
      r < 0.93 ? 'Vision Trigger' : 'Air Pressure Dip';
    const lineId = i % 3 === 0 ? 'LINE-02' : 'LINE-01';
    const d = Math.floor(rng() * 30);
    const dur = cause === 'Cap Feeder' ? 42 + Math.round(rng() * 68) : 18 + Math.round(rng() * 44);
    microStops.push({
      event_id: `MS-${pad(i + 1, 3)}`,
      timestamp: isoHour(d, 6 + (i % 16)),
      day_index: d,
      line_id: lineId,
      shift_id: shifts[i % 3].id,
      machine_id: cause === 'Cap Feeder' ? 'M-CAP-01' : cause === 'Label Splice' ? 'M-LBL-01' : cause === 'Downstream Starvation' ? 'M-PKR-01' : 'M-FIL-01',
      alarm_code: cause === 'Cap Feeder' ? 'ALM-412' : cause === 'Infeed Jam' ? 'ALM-205' : cause === 'Air Pressure Dip' ? 'ALM-701' : causeList.indexOf(cause) === 3 ? 'ALM-518' : 'ALM-310',
      alarm_category: cause,
      sensor_tag: cause === 'Cap Feeder' ? 'CAP-01.PE_CHUTE' : cause === 'Downstream Starvation' ? 'CNV-04.PE_ACCUM' : 'FIL-01.PE_INFEED',
      duration_s: dur,
      cause_group: cause,
      operator_intervention_s: Math.round(dur * 0.65),
    });
  }

  // 7) Laboratory Samples (36 records)
  const labSamples: LabSampleRow[] = [];
  for (let i = 0; i < 36; i++) {
    const order = productionOrders[i % 30];
    const deviation = i === 23 || i === 24 || i === 25;
    const onlineOzone = round(0.27 + (deviation ? -0.02 : 0) + (rng() - 0.5) * 0.04, 3);
    const labOzone = round(deviation ? onlineOzone - 0.11 : onlineOzone - 0.01 + (rng() - 0.5) * 0.03, 3);
    const cfu = deviation ? 4 + Math.round(rng() * 8) : rng() < 0.08 ? 1 : 0;
    labSamples.push({
      sample_id: `SMP-2611-${pad(i + 1, 3)}`,
      timestamp: isoHour(order.day_index, 10),
      day_index: order.day_index,
      production_batch_id: order.production_batch_id,
      sampling_point_id: i % 3 === 0 ? 'SP-TK-TR01' : i % 3 === 1 ? 'SP-FIL-01' : 'SP-FG-QA',
      source_tank_id: order.source_tank_id,
      lab_method_id: deviation ? 'SNI-3554-MIC' : 'SNI-3554-PHY',
      analyst_id: `ANL-${(i % 4) + 1}`,
      instrument_cal_status: deviation ? 'Overdue' : i % 9 === 0 ? 'Due Soon' : 'Valid',
      ph_result: round(7.12 + (rng() - 0.5) * 0.22, 2),
      conductivity_us_cm: round(11.2 + (deviation ? 9.4 : 0) + (rng() - 0.5) * 2.1, 2),
      turbidity_ntu: round(0.08 + (deviation ? 0.18 : 0) + rng() * 0.04, 3),
      tds_mg_l: round(7.4 + (deviation ? 6.1 : 0) + (rng() - 0.5) * 1.4, 1),
      ozone_residual_mg_l: Math.max(0.04, labOzone),
      online_ozone_mg_l: onlineOzone,
      colony_count_cfu_ml: cfu,
      cap_torque_lab_nm: order.product_sku === 'AQV-19L' ? 0 : round(1.52 + (i % 6 === 0 ? -0.34 : 0) + (rng() - 0.5) * 0.12, 2),
      release_status: deviation ? 'Hold' : cfu > 0 ? 'Deviation' : 'Released',
    });
  }

  // 8) Maintenance Work Orders (28 records)
  const maintenanceWorkOrders: MaintenanceWorkOrderRow[] = [];
  const assetList = [
    { id: 'M-RO-02', tag: 'P-RO-02A', mode: 'Mechanical Seal Weep' },
    { id: 'M-BLW-01', tag: 'SBM-01-OVN', mode: 'IR Lamp Drift' },
    { id: 'M-FIL-01', tag: 'FIL-01-VLV11', mode: 'Diaphragm Stick' },
    { id: 'M-CAP-01', tag: 'CAP-01-HD07', mode: 'Magnetic Clutch Slip' },
    { id: 'M-CMP-HP1', tag: 'CMP-HP-01', mode: 'Discharge Valve Wear' },
    { id: 'M-PAL-01', tag: 'PAL-01-DRV', mode: 'Bearing Vibration High' },
    { id: 'M-LBL-01', tag: 'LBL-01-KNF', mode: 'Cutter Blade Dull' },
  ];
  for (let i = 0; i < 28; i++) {
    const asset = assetList[i % assetList.length];
    const order = productionOrders[i % 28];
    const isHighVib = asset.id === 'M-PAL-01' || asset.id === 'M-RO-02';
    const dt = i % 4 === 0 ? 52 + Math.round(rng() * 58) : 18 + Math.round(rng() * 28);
    maintenanceWorkOrders.push({
      work_order_id: `WO-2611-${pad(i + 1, 3)}`,
      notification_id: `NOTIF-${pad(i + 101, 4)}`,
      asset_id: asset.id,
      asset_tag: asset.tag,
      day_index: order.day_index,
      production_order_id: order.production_order_id,
      failure_code: `FM-${pad((i % 7) + 1, 2)}`,
      failure_mode: asset.mode,
      maintenance_type: i % 4 === 0 ? 'Corrective' : i % 3 === 0 ? 'Predictive' : i % 5 === 0 ? 'Calibration' : 'Preventive',
      downtime_minutes: dt,
      lost_units: dt * (order.line_id === 'LINE-01' ? 540 : 320),
      spare_part_id: `SP-${pad((i % 12) + 1, 3)}`,
      spare_part_qty: 1 + (i % 3),
      maintenance_cost_idr: Math.round((1450000 + rng() * 6800000) / 1000) * 1000,
      bearing_vibration_mm_s: round(isHighVib ? 5.2 + rng() * 2.9 : 1.4 + rng() * 1.1, 2),
      motor_current_a: round(38 + (isHighVib ? 7.5 : 0) + (rng() - 0.5) * 4, 1),
      motor_temp_c: round(58 + (isHighVib ? 16 : 0) + (rng() - 0.5) * 6, 1),
      gearbox_temp_c: round(52 + (isHighVib ? 12 : 0) + (rng() - 0.5) * 5, 1),
      verification_status: i % 7 === 0 ? 'Re-check' : i % 5 === 0 ? 'Pending' : 'Verified',
    });
  }

  // 9) Utility Readings (30 days)
  const utilityReadings: UtilityReadingRow[] = [];
  for (let d = 0; d < 30; d++) {
    const out1k = 465 + (rng() - 0.5) * 65;
    const airLeakSpike = d >= 14 && d <= 22 ? 1.24 : 1.0;
    const airNm3 = out1k * (12.6 * airLeakSpike + rng() * 0.9);
    const kwh = out1k * (18.4 + (airLeakSpike > 1 ? 2.3 : 0) + rng() * 1.2);
    utilityReadings.push({
      date: dayDate(d),
      day_index: d,
      area: 'Plant Utilities & Blowing',
      line_id: d % 2 === 0 ? 'LINE-01' : 'LINE-02',
      output_thousand_bottles: round(out1k, 1),
      compressor_power_kw: round(142 * airLeakSpike + rng() * 10, 1),
      discharge_pressure_bar: round(36.2 - (airLeakSpike > 1 ? 1.9 : 0) + (rng() - 0.5) * 0.8, 2),
      compressed_air_nm3: round(airNm3, 1),
      air_leak_events: airLeakSpike > 1 ? 4 + Math.round(rng() * 3) : Math.round(rng() * 1.5),
      idle_hours: round(1.8 + (d % 6 === 0 ? 2.2 : 0) + rng() * 0.8, 1),
      electrical_energy_kwh: round(kwh, 0),
      chiller_power_kw: round(68 + rng() * 9, 1),
      cooling_water_m3: round(39 + rng() * 7, 1),
      wastewater_m3: round(128 + rng() * 24, 1),
      specific_air_nm3_per_1k: round(airNm3 / out1k, 2),
      specific_energy_kwh_per_1k: round(kwh / out1k, 2),
    });
  }

  // 10) Pallets, Shipments, Complaints (complete backward genealogy chain!)
  const warehousePallets: PalletRow[] = [];
  const shipments: ShipmentRow[] = [];
  const complaints: ComplaintRow[] = [];
  for (let i = 0; i < 30; i++) {
    const order = productionOrders[i];
    const palletId = `PLT-2611-${pad(i + 1, 3)}`;
    warehousePallets.push({
      pallet_id: palletId,
      production_order_id: order.production_order_id,
      production_batch_id: order.production_batch_id,
      product_sku: order.product_sku,
      units_on_pallet: order.product_sku === 'AQV-19L' ? 40 : order.product_sku === 'AQV-1500' ? 600 : 1200,
      warehouse_bin: `FG-R${(i % 6) + 1}-C${(i % 5) + 1}`,
      palletized_day: order.day_index,
      status: i < 24 ? 'Dispatched' : i === 24 || i === 25 ? 'Quarantine' : 'In Stock',
    });
    if (i < 24) {
      const cust = customers[i % customers.length];
      shipments.push({
        shipment_id: `SHP-2611-${pad(i + 1, 3)}`,
        pallet_id: palletId,
        customer_id: cust.id,
        truck_id: `TRK-B-${pad((i % 8) + 1, 2)}`,
        region: cust.region,
        route_distance_km: cust.region === 'East Java' ? 780 : cust.region === 'Central Java' ? 430 : cust.region === 'Bali' ? 1180 : 68 + (i % 5) * 18,
        dispatch_day: order.day_index + 1,
        delivery_delay_min: i % 12 === 0 ? 45 + Math.round(rng() * 90) : 0,
        returned_units: order.cap_lot_id === 'LOT-CAP-2611B' ? 48 + Math.round(rng() * 36) : 0,
        vehicle_fill_pct: round(82 + rng() * 16, 1),
      });
    }
  }
  const complaintTypes: ComplaintRow['complaint_type'][] = ['Cap Leakage', 'Underfill', 'Label Defect', 'Taste/Odor', 'Crushed Bottle', 'Gallon Seal'];
  for (let i = 0; i < 14; i++) {
    const sh = shipments[(i + 10) % shipments.length];
    const pl = warehousePallets.find((p) => p.pallet_id === sh.pallet_id)!;
    const ord = productionOrders.find((o) => o.production_order_id === pl.production_order_id)!;
    const cType = ord.cap_lot_id === 'LOT-CAP-2611B' ? 'Cap Leakage' : ord.preform_lot_id === 'LOT-PF-2611B' ? 'Crushed Bottle' : complaintTypes[i % complaintTypes.length];
    const aff = cType === 'Cap Leakage' ? 120 + Math.round(rng() * 240) : 24 + Math.round(rng() * 80);
      const skuRef = skus.find((s) => s.id === ord.product_sku)!;
      const packSize = ord.product_sku === 'AQV-19L' ? 1 : ord.product_sku === 'AQV-220-C' ? 48 : ord.product_sku === 'AQV-1500' ? 12 : 24;
      const unitSellingIdr = skuRef.pricePerCaseIdr / packSize;
      complaints.push({
        complaint_id: `CMP-2611-${pad(i + 1, 3)}`,
        shipment_id: sh.shipment_id,
        pallet_id: pl.pallet_id,
        customer_id: sh.customer_id,
        production_order_id: ord.production_order_id,
        complaint_type: cType,
        severity: cType === 'Cap Leakage' || cType === 'Taste/Odor' ? 'High' : cType === 'Crushed Bottle' ? 'Medium' : 'Low',
        affected_units: aff,
        claim_value_idr: Math.round(aff * unitSellingIdr),
        day_index: sh.dispatch_day + 2,
      });
  }

  // 11) CIP Sanitation Cycles
  const cipCycles: CipCycleRow[] = [];
  for (let i = 0; i < 20; i++) {
    const retest = i === 6 || i === 14;
    cipCycles.push({
      cip_id: `CIP-2611-${pad(i + 1, 3)}`,
      day_index: i + 5,
      target_asset_id: i % 3 === 0 ? 'M-RO-02' : i % 3 === 1 ? 'M-FIL-01' : 'M-GLW-01',
      caustic_conc_pct: round(retest ? 1.15 : 1.85 + (rng() - 0.5) * 0.18, 2),
      temp_c: round(retest ? 61.5 : 74.2 + (rng() - 0.5) * 2.4, 1),
      duration_min: retest ? 52 : 68 + Math.round(rng() * 12),
      final_rinse_conductivity_us_cm: round(retest ? 18.4 : 4.2 + rng() * 2.1, 2),
      water_used_m3: round(14.5 + rng() * 4.2, 1),
      result: retest ? 'Retest' : 'Pass',
    });
  }

  // 12) Cost Ledger (reconciled 1:1 with productionOrders & SKU list prices)
  const costLedger: CostLedgerRow[] = [];
  for (let d = 0; d < 30; d++) {
    const ord = productionOrders[d];
    const skuRef = skus.find((s) => s.id === ord.product_sku)!;
    const packSize = ord.product_sku === 'AQV-19L' ? 1 : ord.product_sku === 'AQV-220-C' ? 48 : ord.product_sku === 'AQV-1500' ? 12 : 24;
    const out1k = Math.max(0.1, ord.good_quantity_units / 1000);
    const rev = Math.round((ord.good_quantity_units / packSize) * skuRef.pricePerCaseIdr);
    // Keep component shares realistic for both PET bottles and 19L returnable gallons
    const isGallon = ord.product_sku === 'AQV-19L';
    const unitRevPer1k = rev / out1k;
    const plannedPer1k = isGallon ? 12800000 : 985000;
    const targetCogsScale = isGallon ? 0.64 : 0.72;
    const baseCogs = rev * targetCogsScale;
    const mat = baseCogs * 0.43 * (ord.preform_lot_id === 'LOT-PF-2611B' ? 1.07 : 1);
    const pkg = baseCogs * 0.30 * (ord.cap_lot_id === 'LOT-CAP-2611B' ? 1.04 : 1);
    const energy = baseCogs * 0.10 * (d >= 14 && d <= 22 ? 1.16 : 1);
    const maint = baseCogs * 0.06 * (ord.breakdown_duration_min > 30 ? 1.28 : 1);
    const conv = baseCogs * 0.11;
    const totalCost = Math.round(mat) + Math.round(pkg) + Math.round(energy) + Math.round(maint) + Math.round(conv);
    const actualPer1k = totalCost / out1k;
    // Sync production order stored cost for strict 0.0% reconciliation
    ord.production_cost_idr = totalCost;
    costLedger.push({
      period: dayDate(d),
      day_index: d,
      cost_center_id: ord.line_id === 'LINE-01' ? 'CC-4101' : ord.line_id === 'LINE-02' ? 'CC-4102' : 'CC-4103',
      line_id: ord.line_id,
      output_thousand_bottles: round(out1k, 2),
      planned_cost_per_1k_idr: Math.round(Math.min(plannedPer1k, unitRevPer1k * 0.78)),
      material_cost_idr: Math.round(mat),
      packaging_cost_idr: Math.round(pkg),
      energy_cost_idr: Math.round(energy),
      maintenance_cost_idr: Math.round(maint),
      conversion_cost_idr: Math.round(conv),
      actual_cost_per_1k_idr: Math.round(actualPer1k),
      net_revenue_idr: rev,
      gross_margin_pct: round(((rev - totalCost) / rev) * 100, 2),
    });
  }

  // 13) Governance & Sovereignty Audit Records
  const governanceAudits: GovernanceAuditRow[] = [
    { audit_event_id: 'AUD-001', dataset_id: 'DS-RO-TEL', day_index: 2, owner_dept: 'Water Treatment', zone_transition: 'Zone 2 (OT Control) → Zone 3.5 (DMZ)', classification: 'Restricted OT / Critical', dq_completeness_pct: 99.4, dq_timeliness_pct: 99.1, dq_validity_pct: 98.7, policy_check: 'Compliant', issue_summary: 'OPC UA unidirectional push verified via DMZ historian broker.' },
    { audit_event_id: 'AUD-002', dataset_id: 'DS-FIL-CAP', day_index: 5, owner_dept: 'Filling Operations', zone_transition: 'Zone 2 → Zone 3.5 → Zone 4 (Analytics)', classification: 'Internal Operational', dq_completeness_pct: 97.2, dq_timeliness_pct: 96.8, dq_validity_pct: 95.4, policy_check: 'Review Required', issue_summary: '3.1% missing torque readings during Shift C changeover window.' },
    { audit_event_id: 'AUD-003', dataset_id: 'DS-LIMS-RES', day_index: 9, owner_dept: 'Laboratory', zone_transition: 'Zone 3 (Lab LIMS) → Zone 4 (Enterprise)', classification: 'Confidential Commercial', dq_completeness_pct: 99.8, dq_timeliness_pct: 98.9, dq_validity_pct: 99.2, policy_check: 'Compliant', issue_summary: 'Batch release records signed with analyst role verification.' },
    { audit_event_id: 'AUD-004', dataset_id: 'DS-CUST-CMP', day_index: 12, owner_dept: 'Customer Service', zone_transition: 'External Portal → Zone 4 (CRM)', classification: 'Personal Data (PDP)', dq_completeness_pct: 96.5, dq_timeliness_pct: 97.4, dq_validity_pct: 97.9, policy_check: 'Review Required', issue_summary: 'Contact masking required before sharing complaint dataset with QA vendors (UU PDP ref).' },
    { audit_event_id: 'AUD-005', dataset_id: 'DS-CMMS-WO', day_index: 15, owner_dept: 'Maintenance', zone_transition: 'Zone 3 (CMMS) → Zone 4 (Data Lake)', classification: 'Internal Operational', dq_completeness_pct: 94.1, dq_timeliness_pct: 93.2, dq_validity_pct: 91.8, policy_check: 'Exception', issue_summary: 'Failure code missing on 4 corrective work orders before closeout.' },
    { audit_event_id: 'AUD-006', dataset_id: 'DS-FIN-COST', day_index: 18, owner_dept: 'Finance', zone_transition: 'Zone 4 (ERP) → Executive BI', classification: 'Confidential Commercial', dq_completeness_pct: 99.9, dq_timeliness_pct: 99.5, dq_validity_pct: 99.6, policy_check: 'Compliant', issue_summary: 'Cost center allocation reconciled with MES output quantities.' },
    { audit_event_id: 'AUD-007', dataset_id: 'DS-UTL-ENG', day_index: 21, owner_dept: 'Utilities Management', zone_transition: 'Zone 1/2 (Power Meters) → Zone 3.5', classification: 'Restricted OT / Critical', dq_completeness_pct: 98.6, dq_timeliness_pct: 97.9, dq_validity_pct: 98.1, policy_check: 'Compliant', issue_summary: 'Modbus TCP polling isolated behind read-only industrial firewall.' },
    { audit_event_id: 'AUD-008', dataset_id: 'DS-BLW-CYC', day_index: 24, owner_dept: 'Bottle Blow Molding', zone_transition: 'Zone 2 (SBM PLC) → Zone 3.5', classification: 'Internal Operational', dq_completeness_pct: 98.2, dq_timeliness_pct: 99.0, dq_validity_pct: 96.4, policy_check: 'Compliant', issue_summary: 'High-frequency IR zone tags downsampled cleanly at edge historian.' },
  ];

  cachedDb = {
    version: 'SIM-2026.1-SEED',
    companyName: 'PT AQUAVERA NUSANTARA',
    plantLocation: 'Ciawi / Bogor Foothills Facility (Conceptual Single-Site Blueprint)',
    lines,
    skus,
    shifts,
    suppliers,
    customers,
    materialLots,
    roTelemetry,
    waterBalance,
    blowMoldingCycles,
    fillingCapping,
    microStops,
    productionOrders,
    labSamples,
    maintenanceWorkOrders,
    utilityReadings,
    warehousePallets,
    shipments,
    complaints,
    cipCycles,
    costLedger,
    governanceAudits,
  };

  return cachedDb;
}
