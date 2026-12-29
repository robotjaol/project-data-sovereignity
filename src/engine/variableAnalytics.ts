import { getSeededDatabase } from '../data/seedGenerator';
import type { GraphNode, VariableSeriesKey } from '../types/graph';

export interface SeriesPoint {
  xLabel: string;
  value: number;
}

export interface VariableSeriesData {
  nodeId: string;
  label: string;
  unit: string;
  scope: 'daily_30d' | 'cycle_sample' | 'order_run';
  sourceSystem: string;
  points: SeriesPoint[];
  mean: number;
  stdDev: number;
  min: number;
  max: number;
}

export function extractVariableSeries(node: GraphNode): VariableSeriesData | null {
  const key = node.variableSeriesKey;
  if (!key) return null;
  const db = getSeededDatabase();

  let points: SeriesPoint[] = [];
  let scope: 'daily_30d' | 'cycle_sample' | 'order_run' = node.variableTimeScope ?? 'daily_30d';

  const ro2 = db.roTelemetry.filter((r) => r.train_id === 'RO-02');
  const ro1 = db.roTelemetry.filter((r) => r.train_id === 'RO-01');

  const buildDaily = (vals: number[], prefix = 'D'): SeriesPoint[] =>
    vals.map((value, i) => ({ xLabel: `${prefix}${i + 1}`, value }));

  switch (key as VariableSeriesKey) {
    case 'ro2_dp_bar':
      points = buildDaily(ro2.map((r) => r.ro_membrane_differential_pressure_bar));
      break;
    case 'ro1_dp_bar':
      points = buildDaily(ro1.map((r) => r.ro_membrane_differential_pressure_bar));
      break;
    case 'ro2_recovery_pct':
      points = buildDaily(ro2.map((r) => r.ro_recovery_ratio_pct));
      break;
    case 'ro2_perm_flow_m3h':
      points = buildDaily(ro2.map((r) => r.ro_permeate_flow_m3_h));
      break;
    case 'ro2_cond_uscm':
      points = buildDaily(ro2.map((r) => r.treated_water_conductivity_us_cm));
      break;
    case 'ro2_pump_kw':
      points = buildDaily(ro2.map((r) => r.pump_power_kw));
      break;
    case 'wb_intake_m3':
      points = buildDaily(db.waterBalance.map((r) => r.intake_m3));
      break;
    case 'wb_bottled_m3':
      points = buildDaily(db.waterBalance.map((r) => r.bottled_volume_m3));
      break;
    case 'wb_loss_m3':
      points = buildDaily(db.waterBalance.map((r) => r.unaccounted_loss_m3));
      break;
    case 'wb_ratio_l_l':
      points = buildDaily(db.waterBalance.map((r) => r.water_ratio_l_per_l));
      break;
    case 'utl_air_nm3_1k':
      points = buildDaily(db.utilityReadings.map((r) => r.specific_air_nm3_per_1k));
      break;
    case 'utl_energy_kwh_1k':
      points = buildDaily(db.utilityReadings.map((r) => r.specific_energy_kwh_per_1k));
      break;
    case 'utl_air_leak_cnt':
      points = buildDaily(db.utilityReadings.map((r) => r.air_leak_events));
      break;
    case 'utl_comp_kw':
      points = buildDaily(db.utilityReadings.map((r) => r.compressor_power_kw));
      break;
    case 'lab_ozone_mg_l':
      points = db.labSamples.slice(0, 30).map((r, i) => ({ xLabel: `S${i + 1}`, value: r.ozone_residual_mg_l }));
      break;
    case 'lab_online_ozone_mg_l':
      points = db.labSamples.slice(0, 30).map((r, i) => ({ xLabel: `S${i + 1}`, value: r.online_ozone_mg_l }));
      break;
    case 'cost_per_1k_idr':
      points = buildDaily(db.costLedger.map((r) => r.actual_cost_per_1k_idr));
      break;
    case 'maint_cost_idr':
      points = buildDaily(db.costLedger.map((r) => r.maintenance_cost_idr));
      break;
    case 'sbm_wall_mm':
      scope = 'cycle_sample';
      points = db.blowMoldingCycles.slice(0, 30).map((r, i) => ({ xLabel: `C${i + 1}`, value: r.wall_thickness_mm }));
      break;
    case 'sbm_topload_n':
      scope = 'cycle_sample';
      points = db.blowMoldingCycles.slice(0, 30).map((r, i) => ({ xLabel: `C${i + 1}`, value: r.top_load_n }));
      break;
    case 'sbm_ir_z4_c':
      scope = 'cycle_sample';
      points = db.blowMoldingCycles.slice(0, 30).map((r, i) => ({ xLabel: `C${i + 1}`, value: r.ir_zone_04_c }));
      break;
    case 'sbm_blow_bar':
      scope = 'cycle_sample';
      points = db.blowMoldingCycles.slice(0, 30).map((r, i) => ({ xLabel: `C${i + 1}`, value: r.blow_pressure_bar }));
      break;
    case 'fil_vol_dev_ml':
      scope = 'cycle_sample';
      points = db.fillingCapping.slice(0, 30).map((r, i) => ({ xLabel: `V${i + 1}`, value: r.filling_volume_deviation_ml }));
      break;
    case 'fil_speed_bpm':
      scope = 'cycle_sample';
      points = db.fillingCapping.slice(0, 30).map((r, i) => ({ xLabel: `V${i + 1}`, value: r.line_speed_bpm }));
      break;
    case 'fil_torque_nm':
      scope = 'cycle_sample';
      points = db.fillingCapping.slice(0, 30).map((r, i) => ({ xLabel: `V${i + 1}`, value: r.cap_torque_nm }));
      break;
    case 'oee_pct':
      scope = 'order_run';
      points = db.productionOrders.slice(0, 30).map((r, i) => ({ xLabel: `O${i + 1}`, value: r.oee_pct }));
      break;
    case 'oee_avail_pct':
      scope = 'order_run';
      points = db.productionOrders.slice(0, 30).map((r, i) => ({ xLabel: `O${i + 1}`, value: r.availability_pct }));
      break;
    default:
      return null;
  }

  const values = points.map((p) => p.value);
  const n = Math.max(1, values.length);
  const mean = values.reduce((s, v) => s + v, 0) / n;
  const variance = values.reduce((s, v) => s + (v - mean) ** 2, 0) / Math.max(1, n - 1);
  return {
    nodeId: node.id,
    label: node.shortLabel ?? node.label,
    unit: node.unit ?? node.meta.unit ?? '',
    scope,
    sourceSystem: node.meta.sourceSystem ?? 'SIM-2026.1-SEED',
    points,
    mean,
    stdDev: Math.sqrt(variance),
    min: Math.min(...values),
    max: Math.max(...values),
  };
}

/** Pearson correlation coefficient r between two equal-length series */
export function pearsonCorrelation(a: number[], b: number[]): number {
  const n = Math.min(a.length, b.length);
  if (n < 3) return 0;
  const ax = a.slice(0, n);
  const bx = b.slice(0, n);
  const meanA = ax.reduce((s, v) => s + v, 0) / n;
  const meanB = bx.reduce((s, v) => s + v, 0) / n;
  let num = 0;
  let denA = 0;
  let denB = 0;
  for (let i = 0; i < n; i++) {
    const da = ax[i] - meanA;
    const db = bx[i] - meanB;
    num += da * db;
    denA += da * da;
    denB += db * db;
  }
  const den = Math.sqrt(denA * denB);
  return den === 0 ? 0 : num / den;
}

export function buildHistogramBins(values: number[], bins = 8): { label: string; count: number }[] {
  if (values.length === 0) return [];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const width = span / bins;
  const counts = Array(bins).fill(0);
  for (const v of values) {
    const idx = Math.min(bins - 1, Math.floor((v - min) / width));
    counts[idx]++;
  }
  return counts.map((count, i) => {
    const lo = min + i * width;
    const hi = lo + width;
    const fmt = (x: number) => (Math.abs(x) >= 100 ? Math.round(x).toString() : x.toFixed(1));
    return { label: `${fmt(lo)}–${fmt(hi)}`, count };
  });
}
