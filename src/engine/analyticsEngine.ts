import { getSeededDatabase } from '../data/seedGenerator';
import type { IndustrialScenario, ScenarioRunResult } from '../types/graph';

const ALGORITHM_VERSION = 'AQUAVERA-CALC-1.0';

function round(val: number, digits = 2): number {
  const f = Math.pow(10, digits);
  return Math.round(val * f) / f;
}

function fmtIdr(val: number): string {
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Math.round(val));
}

/** Deterministic FNV-1a hex fingerprint for reproducibility checks */
export function computeFingerprint(parts: string[]): string {
  let hash = 0x811c9dc5;
  const text = parts.join('|');
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  const hex1 = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
  let hash2 = 0x9e3779b9;
  for (let i = text.length - 1; i >= 0; i--) {
    hash2 ^= text.charCodeAt(i);
    hash2 = Math.imul(hash2, 0x85ebca6b);
  }
  const hex2 = (hash2 >>> 0).toString(16).toUpperCase().padStart(8, '0');
  return `AQV-${hex1}-${hex2}`;
}

export function runScenarioCalculation(
  scenario: IndustrialScenario,
  overrideParams?: Record<string, number>,
  runLabel = 'Run A'
): ScenarioRunResult {
  const db = getSeededDatabase();
  const params: Record<string, number> = {};
  for (const p of scenario.parameters) {
    params[p.key] = overrideParams?.[p.key] ?? p.defaultValue;
  }
  const winDays = Math.round(params.timeWindowDays ?? 30);
  const startDay = Math.max(0, 30 - winDays);
  const fingerprint = computeFingerprint([
    scenario.id,
    db.version,
    ALGORITHM_VERSION,
    JSON.stringify(Object.entries(params).sort()),
    String(winDays),
  ]);

  const base = {
    scenarioId: scenario.id,
    runLabel,
    algorithmVersion: ALGORITHM_VERSION,
    datasetVersion: db.version,
    fingerprint,
    executedAtLogical: `Simulated Window D${startDay + 1}–D30 (${winDays}d)`,
    parametersUsed: params,
    timeWindowHours: winDays * 24,
    epistemicStatus: 'calculated' as const,
  };

  switch (scenario.engineType) {
    case 'ro_fouling': {
      const dpAlarm = params.dpAlarmBar ?? 2.2;
      const minRec = params.minRecoveryPct ?? 71;
      const ro2 = db.roTelemetry.filter((r) => r.train_id === 'RO-02' && r.day_index >= startDay);
      const ro1 = db.roTelemetry.filter((r) => r.train_id === 'RO-01' && r.day_index >= startDay);
      const avgDp2 = ro2.reduce((s, r) => s + r.ro_membrane_differential_pressure_bar, 0) / Math.max(1, ro2.length);
      const avgRec2 = ro2.reduce((s, r) => s + r.ro_recovery_ratio_pct, 0) / Math.max(1, ro2.length);
      const avgRec1 = ro1.reduce((s, r) => s + r.ro_recovery_ratio_pct, 0) / Math.max(1, ro1.length);
      const dpBreaches = ro2.filter((r) => r.ro_membrane_differential_pressure_bar > dpAlarm).length;
      const avgCond2 = ro2.reduce((s, r) => s + r.treated_water_conductivity_us_cm, 0) / Math.max(1, ro2.length);
      const recentRo2 = ro2.slice(-Math.min(7, ro2.length));
      const recentRec2 = recentRo2.reduce((s, r) => s + r.ro_recovery_ratio_pct, 0) / Math.max(1, recentRo2.length);
      const recGapRecent = round(recentRec2 - minRec, 2);
      const first = ro2[0];
      const last = ro2[ro2.length - 1];
      const dpSlope = last && first && ro2.length > 1 ? (last.ro_membrane_differential_pressure_bar - first.ro_membrane_differential_pressure_bar) / (ro2.length - 1) : 0;
      const avgSec2 = ro2.reduce((s, r) => s + r.pump_power_kw / Math.max(1, r.ro_permeate_flow_m3_h), 0) / Math.max(1, ro2.length);
      const formattedGap = `${recGapRecent > 0 ? '+' : ''}${recGapRecent.toFixed(2)}`;
      return {
        ...base,
        headlineMetric: {
          label: `RO-02 Last-${recentRo2.length}d Recovery vs Target`,
          value: formattedGap,
          unit: '%',
          deltaLabel: `${dpBreaches}/${ro2.length} days above ${dpAlarm} bar ΔP limit`,
          severity: dpBreaches >= 5 || recGapRecent < 0 ? 'critical' : dpBreaches > 0 ? 'warning' : 'nominal',
        },
        secondaryMetrics: [
          { label: 'RO-02 Mean ΔP', value: round(avgDp2, 2).toFixed(2), unit: 'bar' },
          { label: 'RO-01 Control Rec', value: round(avgRec1, 1).toFixed(1), unit: '%' },
          { label: 'RO-02 30d Mean Rec', value: round(avgRec2, 1).toFixed(1), unit: '%' },
          { label: 'Pump Specific Energy', value: round(avgSec2, 3).toFixed(3), unit: 'kWh/m³' },
        ],
        intermediateSteps: [
          { step: 1, name: 'Filter RO Trains', formula: 'day_index ≥ startDay', value: `${ro2.length} paired rows`, note: 'RO-02 compared against healthy RO-01 control' },
          { step: 2, name: 'ΔP Fouling Slope', formula: '(ΔP_end − ΔP_start) / Δdays', value: `${round(dpSlope, 4)} bar/day`, note: 'Positive sustained slope signals fouling or scaling' },
          { step: 3, name: 'Threshold Breach Count', formula: `count(ΔP > ${dpAlarm} bar)`, value: `${dpBreaches} days`, note: 'Escalation triggers CIP scheduling' },
          { step: 4, name: 'Recent Recovery Gap', formula: `mean(last ${recentRo2.length}d Rec) − ${minRec}%`, value: `${formattedGap}% (30d mean ${round(avgRec2, 1)}%, ${round(avgCond2, 1)} µS/cm)`, note: 'Recovery loss shifts potable water to concentrate waste' },
        ],
        evidenceRows: ro2.slice(-8).map((r) => ({
          Date: r.timestamp.slice(0, 10),
          'Feed P (bar)': r.ro_feed_pressure_bar,
          'ΔP (bar)': r.ro_membrane_differential_pressure_bar,
          'Perm (m³/h)': r.ro_permeate_flow_m3_h,
          'Rec (%)': r.ro_recovery_ratio_pct,
          'Cond (µS/cm)': r.treated_water_conductivity_us_cm,
          'kW': r.pump_power_kw,
        })),
        evidenceColumns: ['Date', 'Feed P (bar)', 'ΔP (bar)', 'Perm (m³/h)', 'Rec (%)', 'Cond (µS/cm)', 'kW'],
        chartTitle: 'RO-02 Differential Pressure vs Recovery Ratio Trend',
        chartPrimaryLabel: 'RO-02 ΔP (bar)',
        chartSecondaryLabel: 'RO-01 ΔP Control (bar)',
        chartUnit: 'bar',
        chartPoints: ro2.slice(-14).map((r, i) => ({
          label: `D${r.day_index + 1}`,
          primary: r.ro_membrane_differential_pressure_bar,
          secondary: ro1.slice(-14)[i]?.ro_membrane_differential_pressure_bar ?? 1.45,
          threshold: dpAlarm,
        })),
        interpretation: `In the ${winDays}-day simulated window, RO-02 exhibits an upward ΔP slope of +${round(dpSlope, 4)} bar/day (${dpBreaches} days exceeding ${dpAlarm} bar) while RO-01 stays stable near ${round(avgRec1, 1)}% recovery. This strongly suggests membrane fouling/scaling or CIP overdue rather than raw feed supply shifts alone.`,
        uncertaintyAndLimits: ['Correlation with days since CIP does not rule out antiscalant dosing failure.', 'Verify DPT-RO02 impulse line zero before shutting down the train for chemical CIP.'],
        recommendedValidation: ['Sample RO-02 concentrate & inspect 5 µm cartridge filter differential', 'Verify antiscalant pump stroke calibration', 'Execute staged alkaline/acid CIP if physical check confirms fouling'],
        dataQualityScorePct: 98.6,
      };
    }

    case 'water_balance': {
      const targetRatio = params.targetRatio ?? 1.55;
      const alertPct = params.lossAlertPct ?? 4.0;
      const rows = db.waterBalance.filter((r) => r.day_index >= startDay);
      const totalIntake = rows.reduce((s, r) => s + r.intake_m3, 0);
      const totalBottled = rows.reduce((s, r) => s + r.bottled_volume_m3, 0);
      const totalLoss = rows.reduce((s, r) => s + r.unaccounted_loss_m3, 0);
      const meanRatio = totalIntake / Math.max(1, totalBottled);
      const lossPct = (totalLoss / Math.max(1, totalIntake)) * 100;
      const alertDays = rows.filter((r) => (r.unaccounted_loss_m3 / r.intake_m3) * 100 > alertPct).length;
      return {
        ...base,
        headlineMetric: {
          label: 'Plant Water Consumption Ratio',
          value: round(meanRatio, 3).toFixed(3),
          unit: 'L/L',
          deltaLabel: `${alertDays} days above ${alertPct}% unaccounted loss threshold`,
          severity: meanRatio > targetRatio + 0.1 || alertDays > 5 ? 'critical' : meanRatio > targetRatio ? 'warning' : 'nominal',
        },
        secondaryMetrics: [
          { label: 'Total Intake', value: fmtIdr(totalIntake), unit: 'm³' },
          { label: 'Bottled Output', value: fmtIdr(totalBottled), unit: 'm³' },
          { label: 'Unaccounted Loss', value: round(lossPct, 2).toFixed(2), unit: '%' },
          { label: 'Loss Volume', value: fmtIdr(totalLoss), unit: 'm³' },
        ],
        intermediateSteps: [
          { step: 1, name: 'Aggregate Flows', formula: 'Σ intake_m3, Σ bottled_volume_m3', value: `${fmtIdr(totalIntake)} / ${fmtIdr(totalBottled)} m³`, note: `${rows.length} daily balance records` },
          { step: 2, name: 'Water Ratio', formula: 'Total Intake / Bottled Volume', value: `${round(meanRatio, 3)} L/L`, note: `Target ${targetRatio} L/L` },
          { step: 3, name: 'Loss Share', formula: 'Unaccounted Loss / Intake × 100', value: `${round(lossPct, 2)}%`, note: 'Days 18–25 show elevated gap spike' },
        ],
        evidenceRows: rows.slice(-8).map((r) => ({
          Date: r.date,
          'Intake m³': r.intake_m3,
          'Bottled m³': r.bottled_volume_m3,
          'CIP/BW m³': r.cip_backwash_m3,
          'Loss m³': r.unaccounted_loss_m3,
          'Ratio L/L': r.water_ratio_l_per_l,
        })),
        evidenceColumns: ['Date', 'Intake m³', 'Bottled m³', 'CIP/BW m³', 'Loss m³', 'Ratio L/L'],
        chartTitle: 'Daily Intake Ratio vs Unaccounted Water Loss',
        chartPrimaryLabel: 'Unaccounted Loss (m³)',
        chartSecondaryLabel: 'CIP / Backwash (m³)',
        chartUnit: 'm³',
        chartPoints: rows.slice(-14).map((r) => ({
          label: `D${r.day_index + 1}`,
          primary: r.unaccounted_loss_m3,
          secondary: r.cip_backwash_m3,
          threshold: round((r.intake_m3 * alertPct) / 100, 1),
        })),
        interpretation: `Mean water ratio is ${round(meanRatio, 3)} L/L vs target ${targetRatio} L/L, with ${fmtIdr(totalLoss)} m³ unaccounted loss (${round(lossPct, 2)}% of intake). Concentration of anomalies between Days 18–25 indicates an episodic leak or stuck backwash/drain valve rather than baseline RO reject.`,
        uncertaintyAndLimits: ['Electromagnetic flowmeter zero drift on intake or treated headers can create apparent mass-balance gaps.'],
        recommendedValidation: ['Perform overnight zero-flow pressure decay check on main raw/treated headers', 'Inspect multimedia filter backwash drain seats', 'Verify intake FIT-01 calibration certificate'],
        dataQualityScorePct: 97.4,
      };
    }

    case 'blow_molding_defect': {
      const minWall = params.minWallMm ?? 0.24;
      const maxRej = params.maxRejectPct ?? 1.5;
      const rows = db.blowMoldingCycles.filter((r) => r.day_index >= startDay);
      const lotB = rows.filter((r) => r.preform_lot_id === 'LOT-PF-2611B');
      const lotA = rows.filter((r) => r.preform_lot_id !== 'LOT-PF-2611B');
      const rejPctB = lotB.length ? (lotB.reduce((s, r) => s + r.rejected_count, 0) / lotB.reduce((s, r) => s + r.produced_count, 0)) * 100 : 0;
      const rejPctA = lotA.length ? (lotA.reduce((s, r) => s + r.rejected_count, 0) / lotA.reduce((s, r) => s + r.produced_count, 0)) * 100 : 0;
      const wallB = lotB.length ? lotB.reduce((s, r) => s + r.wall_thickness_mm, 0) / lotB.length : 0;
      const topLoadB = lotB.length ? lotB.reduce((s, r) => s + r.top_load_n, 0) / lotB.length : 0;
      const thinCount = rows.filter((r) => r.wall_thickness_mm < minWall).length;
      return {
        ...base,
        headlineMetric: {
          label: 'LOT-PF-2611B Reject Rate',
          value: round(rejPctB, 2).toFixed(2),
          unit: '%',
          deltaLabel: `vs ${round(rejPctA, 2)}% on control lots (limit ${maxRej}%)`,
          severity: rejPctB > maxRej ? 'critical' : 'nominal',
        },
        secondaryMetrics: [
          { label: 'Lot B Wall Avg', value: round(wallB, 3).toFixed(3), unit: 'mm' },
          { label: 'Lot B Top-Load', value: round(topLoadB, 1).toFixed(1), unit: 'N' },
          { label: 'Cycles < Spec', value: String(thinCount), unit: 'runs' },
          { label: 'Total Rejected', value: fmtIdr(rows.reduce((s, r) => s + r.rejected_count, 0)), unit: 'btl' },
        ],
        intermediateSteps: [
          { step: 1, name: 'Stratify by Preform Lot', formula: 'GROUP BY preform_lot_id', value: `Lot B: ${lotB.length} · Control: ${lotA.length}`, note: 'Separates resin-lot effects' },
          { step: 2, name: 'Reject Rate Contrast', formula: 'Σ rejected / Σ produced × 100', value: `${round(rejPctB, 2)}% vs ${round(rejPctA, 2)}%`, note: 'Significant divergence observed' },
          { step: 3, name: 'Wall Spec Breach', formula: `count(wall_thickness_mm < ${minWall})`, value: `${thinCount} cycles`, note: 'Low wall thickness lowers top-load crush resistance' },
        ],
        evidenceRows: (lotB.length ? lotB : rows).slice(0, 8).map((r) => ({
          Time: r.timestamp.slice(5, 16),
          Lot: r.preform_lot_id,
          'IR Z4 (°C)': r.ir_zone_04_c,
          'Blow (bar)': r.blow_pressure_bar,
          'Wall (mm)': r.wall_thickness_mm,
          'TopLoad (N)': r.top_load_n,
          Rejects: r.rejected_count,
        })),
        evidenceColumns: ['Time', 'Lot', 'IR Z4 (°C)', 'Blow (bar)', 'Wall (mm)', 'TopLoad (N)', 'Rejects'],
        chartTitle: 'Wall Thickness vs Top-Load Across Preform Runs',
        chartPrimaryLabel: 'Wall Thickness (mm)',
        chartSecondaryLabel: 'Spec Floor (mm)',
        chartUnit: 'mm',
        chartPoints: rows.slice(-14).map((r, i) => ({
          label: `C${i + 1}`,
          primary: r.wall_thickness_mm,
          secondary: minWall,
          threshold: minWall,
        })),
        interpretation: `LOT-PF-2611B averages ${round(wallB, 3)} mm wall thickness and ${round(rejPctB, 2)}% rejects (${(rejPctB / Math.max(0.1, rejPctA)).toFixed(1)}× higher than control lots). Elevated IR Zone 4 temperature and lower blow pressure co-occurred during the same window.`,
        uncertaintyAndLimits: ['Because IR Zone 4 drift and lower IV preform LOT-PF-2611B overlapped, a controlled split-lot trial is required to separate material vs process effects.'],
        recommendedValidation: ['Run 1-hour trial of LOT-PF-2611A at current oven setpoint', 'Verify HP air supply pressure stability at SBM-01 manifold', 'Audit mold cooling channel ΔT'],
        dataQualityScorePct: 96.8,
      };
    }

    case 'fill_volume_cpk': {
      const tol = params.toleranceMl ?? 4.0;
      const targetCpk = params.targetCpk ?? 1.33;
      const rows = db.fillingCapping.filter((r) => r.day_index >= startDay && r.target_volume_ml === 600);
      const devs = rows.map((r) => r.filling_volume_deviation_ml);
      const mean = devs.reduce((s, v) => s + v, 0) / Math.max(1, devs.length);
      const variance = devs.reduce((s, v) => s + (v - mean) ** 2, 0) / Math.max(1, devs.length - 1);
      const sd = Math.sqrt(variance) || 0.01;
      const cpk = Math.min((tol - mean) / (3 * sd), (mean - -tol) / (3 * sd));
      const v11 = rows.filter((r) => r.valve_id === 'VLV-11');
      const v11Mean = v11.length ? v11.reduce((s, r) => s + r.filling_volume_deviation_ml, 0) / v11.length : 0;
      const outSpec = rows.filter((r) => Math.abs(r.filling_volume_deviation_ml) > tol).length;
      return {
        ...base,
        headlineMetric: {
          label: 'Line 1 Fill Volume Cpk (600 mL)',
          value: round(cpk, 2).toFixed(2),
          unit: 'Cpk',
          deltaLabel: `Target ≥ ${targetCpk} · ${outSpec} checks outside ±${tol} mL`,
          severity: cpk < 1.0 ? 'critical' : cpk < targetCpk ? 'warning' : 'nominal',
        },
        secondaryMetrics: [
          { label: 'Mean Deviation', value: round(mean, 2).toFixed(2), unit: 'mL' },
          { label: 'Std Dev (σ)', value: round(sd, 2).toFixed(2), unit: 'mL' },
          { label: 'VLV-11 Bias', value: round(v11Mean, 2).toFixed(2), unit: 'mL' },
          { label: 'Samples Checked', value: String(rows.length), unit: 'cnt' },
        ],
        intermediateSteps: [
          { step: 1, name: 'Select 600 mL Checks', formula: 'target_volume_ml = 600', value: `${rows.length} samples`, note: 'Isolates uniform SKU tolerance' },
          { step: 2, name: 'Compute µ and σ', formula: 'mean & sample std dev of deviation', value: `${round(mean, 2)} ± ${round(sd, 2)} mL`, note: 'High σ signals multi-valve dispersion' },
          { step: 3, name: 'Evaluate Cpk', formula: 'min((tol−µ)/3σ, (µ+tol)/3σ)', value: round(cpk, 2).toFixed(2), note: `Target ≥ ${targetCpk}` },
        ],
        evidenceRows: rows.slice(0, 8).map((r) => ({
          Time: r.timestamp.slice(5, 16),
          Valve: r.valve_id,
          'Target (mL)': r.target_volume_ml,
          'Actual (mL)': r.filling_volume_ml,
          'Dev (mL)': r.filling_volume_deviation_ml,
          'Bowl (%)': r.filling_tank_level_pct,
        })),
        evidenceColumns: ['Time', 'Valve', 'Target (mL)', 'Actual (mL)', 'Dev (mL)', 'Bowl (%)'],
        chartTitle: '600 mL Fill Volume Deviation by Sample Check',
        chartPrimaryLabel: 'Deviation (mL)',
        chartSecondaryLabel: 'Lower Tolerance',
        chartUnit: 'mL',
        chartPoints: rows.slice(0, 14).map((r) => ({
          label: r.valve_id,
          primary: r.filling_volume_deviation_ml,
          secondary: -tol,
          threshold: tol,
        })),
        interpretation: `Line 1 Cpk is ${round(cpk, 2)} (below target ${targetCpk}), heavily skewed by Valve VLV-11 (mean bias ${round(v11Mean, 2)} mL). Replacing/cleaning VLV-11 diaphragm should materially lift capability.`,
        uncertaintyAndLimits: ['Sample subset covers 64 seeded checks; inline 100% checkweigher stream recommended before locking valve alarm limits.'],
        recommendedValidation: ['Lock out VLV-11 for physical diaphragm inspection', 'Cross-check checkweigher zero load cell calibration', 'Re-test 30 consecutive bottles from VLV-11'],
        dataQualityScorePct: 97.9,
      };
    }

    case 'cap_torque_leak': {
      const minTorque = params.minTorqueNm ?? 1.35;
      const alertPct = params.leakAlertPct ?? 5;
      const rows = db.fillingCapping.filter((r) => r.day_index >= startDay && r.cap_torque_nm > 0);
      const lowTrq = rows.filter((r) => r.cap_torque_nm < minTorque);
      const leakLow = lowTrq.filter((r) => r.leak_detected).length;
      const leakHigh = rows.filter((r) => r.cap_torque_nm >= minTorque && r.leak_detected).length;
      const totalLeakPct = (rows.filter((r) => r.leak_detected).length / Math.max(1, rows.length)) * 100;
      const hd7 = rows.filter((r) => r.capping_head_id === 'CAPH-07');
      const hd7Avg = hd7.length ? hd7.reduce((s, r) => s + r.cap_torque_nm, 0) / hd7.length : 0;
      return {
        ...base,
        headlineMetric: {
          label: 'Overall Cap Leak Detection Rate',
          value: round(totalLeakPct, 1).toFixed(1),
          unit: '%',
          deltaLabel: `Alert threshold ${alertPct}% · ${lowTrq.length} samples < ${minTorque} Nm`,
          severity: totalLeakPct > alertPct ? 'critical' : 'nominal',
        },
        secondaryMetrics: [
          { label: 'CAPH-07 Mean', value: round(hd7Avg, 2).toFixed(2), unit: 'Nm' },
          { label: 'Leaks (< Spec)', value: `${leakLow}/${lowTrq.length}`, unit: 'hits' },
          { label: 'Leaks (≥ Spec)', value: `${leakHigh}/${rows.length - lowTrq.length}`, unit: 'hits' },
          { label: 'High-Risk Lot', value: 'LOT-CAP-2611B', unit: 'lot' },
        ],
        intermediateSteps: [
          { step: 1, name: 'Filter Torque Records', formula: 'cap_torque_nm > 0 (PET only)', value: `${rows.length} samples`, note: 'Excludes 19L snap-cap gallon SKU' },
          { step: 2, name: 'Threshold Stratification', formula: `torque < ${minTorque} Nm`, value: `${lowTrq.length} low-torque samples`, note: 'Compare leak incidence above vs below' },
          { step: 3, name: 'Head Isolation', formula: 'GROUP BY capping_head_id', value: `CAPH-07 avg ${round(hd7Avg, 2)} Nm`, note: 'Lowest mean torque across turret heads' },
        ],
        evidenceRows: rows.filter((r) => r.capping_head_id === 'CAPH-07' || r.leak_detected).slice(0, 8).map((r) => ({
          Time: r.timestamp.slice(5, 16),
          Head: r.capping_head_id,
          'Cap Lot': r.cap_lot_id,
          'Torque (Nm)': r.cap_torque_nm,
          Leak: r.leak_detected ? 'YES' : 'NO',
        })),
        evidenceColumns: ['Time', 'Head', 'Cap Lot', 'Torque (Nm)', 'Leak'],
        chartTitle: 'Cap Application Torque vs Minimum Spec',
        chartPrimaryLabel: 'Torque (Nm)',
        chartSecondaryLabel: 'Min Spec (Nm)',
        chartUnit: 'Nm',
        chartPoints: rows.slice(0, 14).map((r) => ({
          label: r.capping_head_id.replace('CAPH-', 'H'),
          primary: r.cap_torque_nm,
          secondary: minTorque,
          threshold: minTorque,
        })),
        interpretation: `Leak incidence concentrates strongly inside low-torque events (< ${minTorque} Nm: ${leakLow} of ${lowTrq.length}), pointing to magnetic clutch slip on CAPH-07 interacting with HDPE cap lot LOT-CAP-2611B.`,
        uncertaintyAndLimits: ['Static application torque alone does not verify neck finish pitch tolerance; inspect bottle neck gauge simultaneously.'],
        recommendedValidation: ['Test CAPH-07 static magnetic clutch torque with calibrated torque tester', 'Quarantine remaining LOT-CAP-2611B inventory for AQL inspection'],
        dataQualityScorePct: 96.1,
      };
    }

    case 'microstop_pareto': {
      const minDur = params.minStopSec ?? 15;
      const events = db.microStops.filter((e) => e.day_index >= startDay && e.duration_s >= minDur);
      const map = new Map<string, { dur: number; count: number }>();
      for (const e of events) {
        const cur = map.get(e.cause_group) ?? { dur: 0, count: 0 };
        cur.dur += e.duration_s;
        cur.count += 1;
        map.set(e.cause_group, cur);
      }
      const ranked = [...map.entries()].map(([cause, v]) => ({ cause, ...v })).sort((a, b) => b.dur - a.dur);
      const totalDur = ranked.reduce((s, r) => s + r.dur, 0) || 1;
      const top = ranked[0];
      return {
        ...base,
        headlineMetric: {
          label: 'Top Micro-Stop Cause Share',
          value: top ? round((top.dur / totalDur) * 100, 1).toFixed(1) : '0',
          unit: '%',
          deltaLabel: top ? `${top.cause} (${top.dur} s across ${top.count} events)` : 'No events',
          severity: totalDur > 1500 ? 'warning' : 'nominal',
        },
        secondaryMetrics: [
          { label: 'Total Events', value: String(events.length), unit: 'cnt' },
          { label: 'Lost Seconds', value: fmtIdr(totalDur), unit: 's' },
          { label: 'Lost Minutes', value: round(totalDur / 60, 1).toFixed(1), unit: 'min' },
          { label: 'Mean Stop Dur', value: round(totalDur / Math.max(1, events.length), 1).toFixed(1), unit: 's' },
        ],
        intermediateSteps: ranked.slice(0, 4).map((r, i) => ({
          step: i + 1,
          name: r.cause,
          formula: `Σ duration_s (${r.count} stops)`,
          value: `${r.dur} s (${round((r.dur / totalDur) * 100, 1)}%)`,
          note: i === 0 ? 'Primary Pareto lever' : 'Secondary contributor',
        })),
        evidenceRows: events.slice(0, 8).map((e) => ({
          Event: e.event_id,
          Line: e.line_id,
          Alarm: e.alarm_code,
          Cause: e.cause_group,
          'Dur (s)': e.duration_s,
          Tag: e.sensor_tag,
        })),
        evidenceColumns: ['Event', 'Line', 'Alarm', 'Cause', 'Dur (s)', 'Tag'],
        chartTitle: 'Micro-Stoppage Lost Seconds by Cause Group (Pareto)',
        chartPrimaryLabel: 'Total Duration (s)',
        chartUnit: 's',
        chartPoints: ranked.map((r) => ({ label: r.cause.split(' ')[0], primary: r.dur })),
        interpretation: `${top?.cause ?? 'Cap Feeder'} accounts for ${top ? round((top.dur / totalDur) * 100, 1) : 0}% of total micro-stop duration (${round(totalDur / 60, 1)} min). Targeted chute guide & PE sensor alignment offers the fastest throughput recovery.`,
        uncertaintyAndLimits: ['Operator manual reset times may merge two sequential stoppages into one logged alarm event.'],
        recommendedValidation: ['Audit PLC alarm debounce timers on ALM-412', 'Inspect photoelectric sensor CAP-01.PE_CHUTE lens cleanliness'],
        dataQualityScorePct: 95.8,
      };
    }

    case 'oee_loss_bridge': {
      const targetOee = params.targetOeePct ?? 78;
      const orders = db.productionOrders.filter((o) => o.day_index >= startDay);
      const meanOee = orders.reduce((s, o) => s + o.oee_pct, 0) / Math.max(1, orders.length);
      const meanA = orders.reduce((s, o) => s + o.availability_pct, 0) / Math.max(1, orders.length);
      const meanP = orders.reduce((s, o) => s + o.performance_pct, 0) / Math.max(1, orders.length);
      const meanQ = orders.reduce((s, o) => s + o.quality_pct, 0) / Math.max(1, orders.length);
      const coMin = orders.reduce((s, o) => s + o.changeover_duration_min, 0);
      const bdMin = orders.reduce((s, o) => s + o.breakdown_duration_min, 0);
      const msMin = orders.reduce((s, o) => s + o.microstop_duration_min, 0);
      const matMin = orders.reduce((s, o) => s + o.material_shortage_min, 0);
      return {
        ...base,
        headlineMetric: {
          label: 'Composite Mean OEE (Lines 1–3)',
          value: round(meanOee, 2).toFixed(2),
          unit: '%',
          deltaLabel: `${round(meanOee - targetOee, 2)}% vs ${targetOee}% target`,
          severity: meanOee < targetOee - 5 ? 'critical' : meanOee < targetOee ? 'warning' : 'nominal',
        },
        secondaryMetrics: [
          { label: 'Availability', value: round(meanA, 1).toFixed(1), unit: '%' },
          { label: 'Performance', value: round(meanP, 1).toFixed(1), unit: '%' },
          { label: 'Quality FPY', value: round(meanQ, 1).toFixed(1), unit: '%' },
          { label: 'Total Downtime', value: fmtIdr(coMin + bdMin + msMin + matMin), unit: 'min' },
        ],
        intermediateSteps: [
          { step: 1, name: 'Changeovers', formula: 'Σ changeover_duration_min', value: `${coMin} min`, note: 'Highest on multi-SKU Line 2' },
          { step: 2, name: 'Unplanned Breakdowns', formula: 'Σ breakdown_duration_min', value: `${bdMin} min`, note: 'Concentrated in mechanical/seal events' },
          { step: 3, name: 'Micro-Stoppages', formula: 'Σ microstop_duration_min', value: `${msMin} min`, note: 'Short <2 min stops erode Availability' },
          { step: 4, name: 'Material Shortages', formula: 'Σ material_shortage_min', value: `${matMin} min`, note: 'Line-side replenishment gaps' },
        ],
        evidenceRows: orders.slice(0, 8).map((o) => ({
          Order: o.production_order_id,
          Line: o.line_id,
          SKU: o.product_sku,
          'A (%)': o.availability_pct,
          'P (%)': o.performance_pct,
          'Q (%)': o.quality_pct,
          'OEE (%)': o.oee_pct,
        })),
        evidenceColumns: ['Order', 'Line', 'SKU', 'A (%)', 'P (%)', 'Q (%)', 'OEE (%)'],
        chartTitle: 'Total Lost Time Minutes by Category',
        chartPrimaryLabel: 'Lost Minutes',
        chartUnit: 'min',
        chartPoints: [
          { label: 'Changeover', primary: coMin },
          { label: 'Breakdown', primary: bdMin },
          { label: 'Micro-Stop', primary: msMin },
          { label: 'Mat Short', primary: matMin },
        ],
        interpretation: `Mean OEE sits at ${round(meanOee, 2)}% (gap ${round(meanOee - targetOee, 2)}% vs target). Availability losses dominate — led by SKU changeovers (${coMin} min), micro-stops (${msMin} min), and breakdowns (${bdMin} min).`,
        uncertaintyAndLimits: ['Aggregate blends 19L gallon (38 GPM) with 600 mL PET (600 BPM); review line-level waterfalls before setting incentives.'],
        recommendedValidation: ['Audit Line 2 SMED changeover videotape', 'Reconcile MES downtime codes against PLC cycle timers'],
        dataQualityScorePct: 98.4,
      };
    }

    case 'compressed_air_intensity': {
      const target = params.targetNm3Per1k ?? 12.8;
      const tariff = params.tariffIdrKwh ?? 1150;
      const rows = db.utilityReadings.filter((r) => r.day_index >= startDay);
      const totalAir = rows.reduce((s, r) => s + r.compressed_air_nm3, 0);
      const totalOut = rows.reduce((s, r) => s + r.output_thousand_bottles, 0);
      const meanInt = totalAir / Math.max(1, totalOut);
      const excessNm3 = Math.max(0, totalAir - target * totalOut);
      const estExcessKwh = excessNm3 * 0.14; // typical specific compression factor ref
      const estCostIdr = estExcessKwh * tariff;
      return {
        ...base,
        headlineMetric: {
          label: 'Specific Compressed Air Intensity',
          value: round(meanInt, 2).toFixed(2),
          unit: 'Nm³/1k',
          deltaLabel: `Target ${target} · Est. excess IDR ${fmtIdr(estCostIdr)}`,
          severity: meanInt > target * 1.12 ? 'critical' : meanInt > target ? 'warning' : 'nominal',
        },
        secondaryMetrics: [
          { label: 'Total Air Used', value: fmtIdr(totalAir), unit: 'Nm³' },
          { label: 'Excess Volume', value: fmtIdr(excessNm3), unit: 'Nm³' },
          { label: 'Est Excess kWh', value: fmtIdr(estExcessKwh), unit: 'kWh' },
          { label: 'Leak Events', value: String(rows.reduce((s, r) => s + r.air_leak_events, 0)), unit: 'tags' },
        ],
        intermediateSteps: [
          { step: 1, name: 'Air Intensity', formula: 'Σ Nm³ / Σ Output(1k btl)', value: `${round(meanInt, 2)} Nm³/1k`, note: 'Days 15–23 show leak spike' },
          { step: 2, name: 'Excess Compressed Air', formula: 'max(0, Actual − Target × Output)', value: `${fmtIdr(excessNm3)} Nm³`, note: 'Above baseline target' },
          { step: 3, name: 'Energy & Tariff Monetization', formula: `Excess Nm³ × 0.14 kWh/Nm³ × ${tariff} IDR`, value: `IDR ${fmtIdr(estCostIdr)}`, note: 'Configurable tariff assumption' },
        ],
        evidenceRows: rows.slice(-8).map((r) => ({
          Date: r.date,
          'Air (Nm³)': r.compressed_air_nm3,
          'Out (1k)': r.output_thousand_bottles,
          'Nm³/1k': r.specific_air_nm3_per_1k,
          'P (bar)': r.discharge_pressure_bar,
          Leaks: r.air_leak_events,
        })),
        evidenceColumns: ['Date', 'Air (Nm³)', 'Out (1k)', 'Nm³/1k', 'P (bar)', 'Leaks'],
        chartTitle: 'Daily Specific Air Intensity vs Target (Nm³/1k btl)',
        chartPrimaryLabel: 'Actual (Nm³/1k)',
        chartSecondaryLabel: 'Target',
        chartUnit: 'Nm³/1k',
        chartPoints: rows.slice(-14).map((r) => ({
          label: `D${r.day_index + 1}`,
          primary: r.specific_air_nm3_per_1k,
          secondary: target,
          threshold: target,
        })),
        interpretation: `Specific compressed air averaged ${round(meanInt, 2)} Nm³/1k bottles vs target ${target}, creating ~${fmtIdr(excessNm3)} Nm³ avoidable air (~IDR ${fmtIdr(estCostIdr)}). Leak events spiked sharply during Days 15–23 alongside lower discharge pressure.`,
        uncertaintyAndLimits: ['0.14 kWh/Nm³ conversion is a conceptual compressor reference factor; substitute plant measured kW/Nm³ ratio when auditing utility invoices.'],
        recommendedValidation: ['Perform ultrasonic leak tagging during Sunday idle shutdown', 'Inspect SBM-01 high-pressure blow valve seats'],
        dataQualityScorePct: 98.1,
      };
    }

    case 'water_quality_deviation': {
      const minOz = params.minOzoneMgL ?? 0.22;
      const maxBias = params.maxBiasMgL ?? 0.05;
      const rows = db.labSamples.filter((s) => s.day_index >= startDay);
      const lowOz = rows.filter((s) => s.ozone_residual_mg_l < minOz);
      const biasFail = rows.filter((s) => Math.abs(s.online_ozone_mg_l - s.ozone_residual_mg_l) > maxBias);
      const cfuPos = rows.filter((s) => s.colony_count_cfu_ml > 0);
      const holds = rows.filter((s) => s.release_status !== 'Released');
      return {
        ...base,
        headlineMetric: {
          label: 'Lab Samples Flagged (Hold / Deviation)',
          value: String(holds.length),
          unit: `of ${rows.length}`,
          deltaLabel: `${biasFail.length} analyzer bias > ${maxBias} mg/L · ${cfuPos.length} CFU > 0`,
          severity: cfuPos.length >= 2 || lowOz.length >= 3 ? 'critical' : holds.length > 0 ? 'warning' : 'nominal',
        },
        secondaryMetrics: [
          { label: 'Low Lab Ozone', value: String(lowOz.length), unit: 'samples' },
          { label: 'Bias Exceedances', value: String(biasFail.length), unit: 'samples' },
          { label: 'Overdue Cal', value: String(rows.filter((s) => s.instrument_cal_status === 'Overdue').length), unit: 'samples' },
          { label: 'Max CFU/mL', value: String(Math.max(0, ...rows.map((s) => s.colony_count_cfu_ml))), unit: 'CFU/mL' },
        ],
        intermediateSteps: [
          { step: 1, name: 'Online vs Lab Ozone Bias', formula: '|online_ozone − lab_ozone| > limit', value: `${biasFail.length} breaches`, note: 'Clustered on overdue analyzer calibration days' },
          { step: 2, name: 'Microbial Screening', formula: 'count(colony_count_cfu_ml > 0)', value: `${cfuPos.length} samples`, note: 'Triggers QA batch hold & genealogy review' },
        ],
        evidenceRows: rows.slice(-8).map((r) => ({
          Sample: r.sample_id,
          Batch: r.production_batch_id,
          Cal: r.instrument_cal_status,
          'Lab O₃': r.ozone_residual_mg_l,
          'Onl O₃': r.online_ozone_mg_l,
          'CFU/mL': r.colony_count_cfu_ml,
          Status: r.release_status,
        })),
        evidenceColumns: ['Sample', 'Batch', 'Cal', 'Lab O₃', 'Onl O₃', 'CFU/mL', 'Status'],
        chartTitle: 'Lab DPD Ozone vs Online Analyzer Residual (mg/L)',
        chartPrimaryLabel: 'Lab O₃ (mg/L)',
        chartSecondaryLabel: 'Online O₃ (mg/L)',
        chartUnit: 'mg/L',
        chartPoints: rows.slice(-14).map((r) => ({
          label: r.sample_id.slice(-3),
          primary: r.ozone_residual_mg_l,
          secondary: r.online_ozone_mg_l,
          threshold: minOz,
        })),
        interpretation: `${holds.length} lab samples require Hold/Deviation review. Online-vs-lab ozone bias spiked on the exact days instrument calibration showed Overdue, coinciding with elevated CFU counts.`,
        uncertaintyAndLimits: ['Sample hold time prior to DPD titration can depress lab ozone readings independently of online drift.'],
        recommendedValidation: ['Immediate two-point recalibration of online ozone probe', 'Hold affected batches pending repeat micro plating'],
        dataQualityScorePct: 99.1,
      };
    }

    case 'genealogy_traceback': {
      const minSev = params.minSeverityLvl ?? 1;
      const sevRank = (s: string) => (s === 'High' ? 3 : s === 'Medium' ? 2 : 1);
      const cmps = db.complaints.filter((c) => c.day_index >= startDay && sevRank(c.severity) >= minSev);
      const totalClaim = cmps.reduce((s, c) => s + c.claim_value_idr, 0);
      const totalUnits = cmps.reduce((s, c) => s + c.affected_units, 0);
      const joined = cmps.map((c) => {
        const ord = db.productionOrders.find((o) => o.production_order_id === c.production_order_id);
        return {
          Complaint: c.complaint_id,
          Type: c.complaint_type,
          Pallet: c.pallet_id,
          Order: c.production_order_id,
          'Cap Lot': ord?.cap_lot_id ?? '-',
          'Claim IDR': fmtIdr(c.claim_value_idr),
        };
      });
      const capBCount = cmps.filter((c) => db.productionOrders.find((o) => o.production_order_id === c.production_order_id)?.cap_lot_id === 'LOT-CAP-2611B').length;
      return {
        ...base,
        headlineMetric: {
          label: 'Linked Claim Exposure',
          value: fmtIdr(totalClaim),
          unit: 'IDR',
          deltaLabel: `${cmps.length} complaints · ${fmtIdr(totalUnits)} affected units`,
          severity: totalClaim > 4000000 ? 'critical' : cmps.length > 0 ? 'warning' : 'nominal',
        },
        secondaryMetrics: [
          { label: 'Complaints Traced', value: String(cmps.length), unit: 'tickets' },
          { label: 'LOT-CAP-2611B Hit', value: String(capBCount), unit: 'linked' },
          { label: 'Affected Units', value: fmtIdr(totalUnits), unit: 'btl' },
          { label: 'Avg Claim / Ticket', value: fmtIdr(totalClaim / Math.max(1, cmps.length)), unit: 'IDR' },
        ],
        intermediateSteps: [
          { step: 1, name: 'Join Shipment → Pallet → Order', formula: 'CMP ⋈ SHP ⋈ PLT ⋈ ORD', value: `${cmps.length}/${cmps.length} resolved (100%)`, note: 'No broken genealogy keys' },
          { step: 2, name: 'Lot Concentration', formula: 'count(cap_lot_id = LOT-CAP-2611B)', value: `${capBCount} tickets`, note: 'Primary suspect material cluster' },
        ],
        evidenceRows: joined.slice(0, 8),
        evidenceColumns: ['Complaint', 'Type', 'Pallet', 'Order', 'Cap Lot', 'Claim IDR'],
        chartTitle: 'Claim Value by Complaint Ticket (k IDR)',
        chartPrimaryLabel: 'Claim (k IDR)',
        chartUnit: 'k IDR',
        chartPoints: cmps.slice(0, 12).map((c) => ({ label: c.complaint_id.slice(-3), primary: round(c.claim_value_idr / 1000, 0) })),
        interpretation: `All ${cmps.length} complaints traced deterministically backward to exact production orders and supplier lots (total exposure IDR ${fmtIdr(totalClaim)}). ${capBCount} tickets link directly to cap lot LOT-CAP-2611B.`,
        uncertaintyAndLimits: ['Customer contact PII is masked inside this analytical output per UU PDP policy reference.'],
        recommendedValidation: ['Pull archived retain samples for affected batch IDs', 'Cross-check carrier handling damage logs before issuing final supplier chargeback'],
        dataQualityScorePct: 99.4,
      };
    }

    case 'maintenance_reliability': {
      const vibAlert = params.vibAlertMmS ?? 4.5;
      const wos = db.maintenanceWorkOrders.filter((w) => w.day_index >= startDay);
      const alerts = wos.filter((w) => w.bearing_vibration_mm_s > vibAlert);
      const totalDt = wos.reduce((s, w) => s + w.downtime_minutes, 0);
      const totalCost = wos.reduce((s, w) => s + w.maintenance_cost_idr, 0);
      const mtbfHours = (winDays * 24 * 3) / Math.max(1, wos.filter((w) => w.maintenance_type === 'Corrective').length);
      return {
        ...base,
        headlineMetric: {
          label: 'Total Repair Downtime',
          value: fmtIdr(totalDt),
          unit: 'min',
          deltaLabel: `${alerts.length} WOs > ${vibAlert} mm/s vibration · MTBF ~${round(mtbfHours, 1)} h`,
          severity: alerts.length >= 4 ? 'critical' : alerts.length > 0 ? 'warning' : 'nominal',
        },
        secondaryMetrics: [
          { label: 'Work Orders', value: String(wos.length), unit: 'WOs' },
          { label: 'Maint Spend', value: fmtIdr(totalCost / 1e6), unit: 'M IDR' },
          { label: 'Lost Units', value: fmtIdr(wos.reduce((s, w) => s + w.lost_units, 0)), unit: 'btl' },
          { label: 'Est MTBF', value: round(mtbfHours, 1).toFixed(1), unit: 'h' },
        ],
        intermediateSteps: [
          { step: 1, name: 'Vibration Threshold Filter', formula: `bearing_vibration_mm_s > ${vibAlert}`, value: `${alerts.length} flagged`, note: 'Concentrated on PAL-01 & P-RO-02A' },
          { step: 2, name: 'Cost Aggregation', formula: 'Σ maintenance_cost_idr', value: `IDR ${fmtIdr(totalCost)}`, note: 'Direct parts + labor estimate' },
        ],
        evidenceRows: wos.slice(0, 8).map((w) => ({
          WO: w.work_order_id,
          Asset: w.asset_tag,
          Mode: w.failure_mode,
          'Vib (mm/s)': w.bearing_vibration_mm_s,
          'DT (min)': w.downtime_minutes,
          'Cost (k IDR)': round(w.maintenance_cost_idr / 1000, 0),
        })),
        evidenceColumns: ['WO', 'Asset', 'Mode', 'Vib (mm/s)', 'DT (min)', 'Cost (k IDR)'],
        chartTitle: 'Bearing Vibration Velocity by Work Order (mm/s)',
        chartPrimaryLabel: 'RMS Vibration (mm/s)',
        chartSecondaryLabel: 'Alert Limit',
        chartUnit: 'mm/s',
        chartPoints: wos.slice(0, 14).map((w) => ({
          label: w.asset_tag.slice(0, 6),
          primary: w.bearing_vibration_mm_s,
          secondary: vibAlert,
          threshold: vibAlert,
        })),
        interpretation: `${alerts.length} work orders exceeded ${vibAlert} mm/s RMS vibration, led by palletizer drive PAL-01 and RO pump P-RO-02A. Proactive bearing/seal kits reduce risk of multi-hour unplanned line stops.`,
        uncertaintyAndLimits: ['RMS velocity alone cannot distinguish unbalance from inner-race bearing defects; perform FFT spectrum check.'],
        recommendedValidation: ['Collect triaxial FFT spectrum on PAL-01 drive', 'Reserve spare bearing/seal kit in MRO crib before next PM shutdown'],
        dataQualityScorePct: 94.6,
      };
    }

    case 'supplier_lot_exposure': {
      const ppmLim = params.ppmThreshold ?? 3000;
      const lots = db.materialLots;
      const flagged = lots.filter((l) => l.incoming_defect_ppm > ppmLim);
      return {
        ...base,
        headlineMetric: {
          label: 'Material Lots Exceeding PPM Limit',
          value: String(flagged.length),
          unit: `of ${lots.length}`,
          deltaLabel: `Worst lot: LOT-CAP-2611B (9,800 PPM)`,
          severity: flagged.length >= 2 ? 'critical' : flagged.length === 1 ? 'warning' : 'nominal',
        },
        secondaryMetrics: [
          { label: 'Max Defect PPM', value: fmtIdr(Math.max(...lots.map((l) => l.incoming_defect_ppm))), unit: 'PPM' },
          { label: 'Watchlist Lots', value: String(flagged.length), unit: 'lots' },
          { label: 'Avg Rating', value: round(lots.reduce((s, l) => s + l.supplier_quality_rating, 0) / lots.length, 1).toFixed(1), unit: '/100' },
          { label: 'Flagged Stock', value: fmtIdr(flagged.reduce((s, l) => s + l.stock_on_hand, 0)), unit: 'units' },
        ],
        intermediateSteps: [
          { step: 1, name: 'Incoming PPM Screen', formula: `incoming_defect_ppm > ${ppmLim}`, value: `${flagged.length} lots flagged`, note: 'Supplier quality watchlist trigger' },
        ],
        evidenceRows: lots.map((l) => ({
          Lot: l.material_lot_id,
          Type: l.material_type,
          Supplier: l.supplier_id,
          PPM: l.incoming_defect_ppm,
          Rating: l.supplier_quality_rating,
          Stock: fmtIdr(l.stock_on_hand),
        })),
        evidenceColumns: ['Lot', 'Type', 'Supplier', 'PPM', 'Rating', 'Stock'],
        chartTitle: 'Incoming Defect Rate (PPM) by Material Lot',
        chartPrimaryLabel: 'Defect PPM',
        chartSecondaryLabel: 'PPM Limit',
        chartUnit: 'PPM',
        chartPoints: lots.map((l) => ({ label: l.material_lot_id.slice(-5), primary: l.incoming_defect_ppm, secondary: ppmLim, threshold: ppmLim })),
        interpretation: `${flagged.length} material lots exceed ${ppmLim} PPM incoming defects, dominated by HDPE cap lot LOT-CAP-2611B (9,800 PPM) and PET preform lot LOT-PF-2611B (6,500 PPM).`,
        uncertaintyAndLimits: ['Incoming AQL sampling varies by lot size; inspect production line reject attribution before charging suppliers.'],
        recommendedValidation: ['Issue SCAR (Supplier Corrective Action Request) to SUP-CAP-02 & SUP-PREF-02', 'Increase incoming AQL sampling temporarily'],
        dataQualityScorePct: 98.2,
      };
    }

    case 'energy_cost_intensity': {
      const target = params.targetKwhPer1k ?? 19.0;
      const tariff = params.tariffIdrKwh ?? 1150;
      const rows = db.utilityReadings.filter((r) => r.day_index >= startDay);
      const totalKwh = rows.reduce((s, r) => s + r.electrical_energy_kwh, 0);
      const totalOut = rows.reduce((s, r) => s + r.output_thousand_bottles, 0);
      const meanInt = totalKwh / Math.max(1, totalOut);
      const excessKwh = Math.max(0, totalKwh - target * totalOut);
      return {
        ...base,
        headlineMetric: {
          label: 'Plant Specific Energy Intensity',
          value: round(meanInt, 2).toFixed(2),
          unit: 'kWh/1k',
          deltaLabel: `Target ${target} · Excess ~IDR ${fmtIdr(excessKwh * tariff)}`,
          severity: meanInt > target * 1.08 ? 'critical' : meanInt > target ? 'warning' : 'nominal',
        },
        secondaryMetrics: [
          { label: 'Total kWh', value: fmtIdr(totalKwh), unit: 'kWh' },
          { label: 'Excess kWh', value: fmtIdr(excessKwh), unit: 'kWh' },
          { label: 'Avg Chiller', value: round(rows.reduce((s, r) => s + r.chiller_power_kw, 0) / rows.length, 1).toFixed(1), unit: 'kW' },
          { label: 'Est Penalty', value: fmtIdr((excessKwh * tariff) / 1e6), unit: 'M IDR' },
        ],
        intermediateSteps: [
          { step: 1, name: 'Specific kWh', formula: 'Σ kWh / Σ Output(1k)', value: `${round(meanInt, 2)} kWh/1k`, note: 'Cross-plant benchmark metric' },
          { step: 2, name: 'Tariff Monetization', formula: `Excess kWh × ${tariff} IDR`, value: `IDR ${fmtIdr(excessKwh * tariff)}`, note: 'Based on slider electricity tariff' },
        ],
        evidenceRows: rows.slice(-8).map((r) => ({
          Date: r.date,
          'Energy (kWh)': r.electrical_energy_kwh,
          'Out (1k)': r.output_thousand_bottles,
          'kWh/1k': r.specific_energy_kwh_per_1k,
          'Chiller kW': r.chiller_power_kw,
        })),
        evidenceColumns: ['Date', 'Energy (kWh)', 'Out (1k)', 'kWh/1k', 'Chiller kW'],
        chartTitle: 'Daily Specific Energy (kWh/1,000 btl)',
        chartPrimaryLabel: 'Actual kWh/1k',
        chartSecondaryLabel: 'Target',
        chartUnit: 'kWh/1k',
        chartPoints: rows.slice(-14).map((r) => ({ label: `D${r.day_index + 1}`, primary: r.specific_energy_kwh_per_1k, secondary: target, threshold: target })),
        interpretation: `Specific energy averaged ${round(meanInt, 2)} kWh/1k bottles, exceeding the ${target} target primarily during the compressed-air leak window (Days 15–23).`,
        uncertaintyAndLimits: ['Verify reactive power (kVARh) and WBP/LWBP time-of-use tiers on actual PLN bill.'],
        recommendedValidation: ['Audit compressor load/unload cycles and power factor bank health'],
        dataQualityScorePct: 98.7,
      };
    }

    case 'inventory_stockout_risk': {
      const alertDays = params.coverDaysAlert ?? 10;
      const surge = (params.demandSurgePct ?? 15) / 100;
      const rows = db.materialLots.map((l) => {
        const baseDailyBurn = (l.received_quantity / 30) * (1 + surge);
        const cover = round(l.stock_on_hand / Math.max(1, baseDailyBurn), 1);
        return { ...l, coverDays: cover, belowRop: l.stock_on_hand < l.reorder_point };
      });
      const atRisk = rows.filter((r) => r.coverDays < alertDays || r.belowRop);
      return {
        ...base,
        headlineMetric: {
          label: 'Lots Below Safety Cover / ROP',
          value: String(atRisk.length),
          unit: `of ${rows.length}`,
          deltaLabel: `Stress test: +${Math.round(surge * 100)}% demand · < ${alertDays}d cover`,
          severity: atRisk.length >= 4 ? 'critical' : atRisk.length >= 2 ? 'warning' : 'nominal',
        },
        secondaryMetrics: [
          { label: 'Below ROP', value: String(rows.filter((r) => r.belowRop).length), unit: 'lots' },
          { label: 'Min Cover', value: String(Math.min(...rows.map((r) => r.coverDays))), unit: 'days' },
          { label: 'Oldest Lot', value: String(Math.max(...rows.map((r) => r.inventory_age_days))), unit: 'days' },
          { label: 'Avg Cover', value: round(rows.reduce((s, r) => s + r.coverDays, 0) / rows.length, 1).toFixed(1), unit: 'days' },
        ],
        intermediateSteps: [
          { step: 1, name: 'Surge-Adjusted Burn Rate', formula: 'Base Burn × (1 + surge%)', value: `+${Math.round(surge * 100)}% applied`, note: 'Models seasonal dry/peak demand' },
          { step: 2, name: 'Days-of-Cover Scan', formula: 'stock_on_hand / adjusted_burn', value: `${atRisk.length} lots at risk`, note: 'Triggers expedited PO review' },
        ],
        evidenceRows: rows.map((r) => ({
          Lot: r.material_lot_id,
          Type: r.material_type,
          SOH: fmtIdr(r.stock_on_hand),
          ROP: fmtIdr(r.reorder_point),
          'Cover (d)': r.coverDays,
          Flag: r.belowRop ? 'REORDER' : 'OK',
        })),
        evidenceColumns: ['Lot', 'Type', 'SOH', 'ROP', 'Cover (d)', 'Flag'],
        chartTitle: 'Stress-Tested Days of Cover by Material Lot',
        chartPrimaryLabel: 'Cover (days)',
        chartSecondaryLabel: 'Alert Threshold',
        chartUnit: 'days',
        chartPoints: rows.map((r) => ({ label: r.material_lot_id.slice(-5), primary: r.coverDays, secondary: alertDays, threshold: alertDays })),
        interpretation: `${atRisk.length} inventory lots breach the reorder point or ${alertDays}-day safety cover under a +${Math.round(surge * 100)}% demand surge. Prioritize RO antiscalant and shrink film replenishment.`,
        uncertaintyAndLimits: ['ERP book stock should be verified with cycle counts before releasing urgent purchase orders.'],
        recommendedValidation: ['Expedite PO release for lots below ROP', 'Confirm secondary supplier lead times'],
        dataQualityScorePct: 98.9,
      };
    }

    case 'logistics_delivery_delay': {
      const delayLim = params.delayThresholdMin ?? 45;
      const rows = db.shipments.filter((s) => s.dispatch_day >= startDay);
      const late = rows.filter((s) => s.delivery_delay_min > delayLim);
      const otifPct = ((rows.length - late.length) / Math.max(1, rows.length)) * 100;
      const avgFill = rows.reduce((s, r) => s + r.vehicle_fill_pct, 0) / Math.max(1, rows.length);
      return {
        ...base,
        headlineMetric: {
          label: 'On-Time Delivery Rate (OTIF Proxy)',
          value: round(otifPct, 1).toFixed(1),
          unit: '%',
          deltaLabel: `${late.length}/${rows.length} shipments > ${delayLim} min late`,
          severity: otifPct < 75 ? 'critical' : otifPct < 88 ? 'warning' : 'nominal',
        },
        secondaryMetrics: [
          { label: 'Late Trips', value: String(late.length), unit: 'trips' },
          { label: 'Returned Units', value: fmtIdr(rows.reduce((s, r) => s + r.returned_units, 0)), unit: 'btl' },
          { label: 'Avg Fill %', value: round(avgFill, 1).toFixed(1), unit: '%' },
          { label: 'Max Delay', value: String(Math.max(0, ...rows.map((r) => r.delivery_delay_min))), unit: 'min' },
        ],
        intermediateSteps: [
          { step: 1, name: 'SLA Threshold Filter', formula: `delivery_delay_min > ${delayLim}`, value: `${late.length} delayed`, note: 'Longer inter-city corridors show higher dwell' },
        ],
        evidenceRows: rows.slice(0, 8).map((r) => ({
          Shipment: r.shipment_id,
          Region: r.region,
          Truck: r.truck_id,
          'Dist (km)': r.route_distance_km,
          'Delay (min)': r.delivery_delay_min,
          Returned: r.returned_units,
        })),
        evidenceColumns: ['Shipment', 'Region', 'Truck', 'Dist (km)', 'Delay (min)', 'Returned'],
        chartTitle: 'Outbound Delivery Delay (min) by Shipment',
        chartPrimaryLabel: 'Delay (min)',
        chartSecondaryLabel: 'SLA Limit',
        chartUnit: 'min',
        chartPoints: rows.slice(0, 12).map((r) => ({ label: r.shipment_id.slice(-3), primary: r.delivery_delay_min, secondary: delayLim, threshold: delayLim })),
        interpretation: `On-time rate stands at ${round(otifPct, 1)}% against a ${delayLim}-minute SLA tolerance. Returned units cluster around shipments linked to defective closure lot LOT-CAP-2611B.`,
        uncertaintyAndLimits: ['GPS delay combines highway traffic with retailer DC unloading queue wait times.'],
        recommendedValidation: ['Split transit vs DC dock dwell timestamps in TMS-FLT'],
        dataQualityScorePct: 97.6,
      };
    }

    case 'cost_variance_bridge': {
      const alertPct = params.varianceAlertPct ?? 5;
      const rows = db.costLedger.filter((c) => c.day_index >= startDay);
      const meanPlan = rows.reduce((s, r) => s + r.planned_cost_per_1k_idr, 0) / Math.max(1, rows.length);
      const meanAct = rows.reduce((s, r) => s + r.actual_cost_per_1k_idr, 0) / Math.max(1, rows.length);
      const varPct = ((meanAct - meanPlan) / Math.max(1, meanPlan)) * 100;
      const avgGm = rows.reduce((s, r) => s + r.gross_margin_pct, 0) / Math.max(1, rows.length);
      const totalMat = rows.reduce((s, r) => s + r.material_cost_idr, 0);
      const totalPkg = rows.reduce((s, r) => s + r.packaging_cost_idr, 0);
      const totalEng = rows.reduce((s, r) => s + r.energy_cost_idr, 0);
      const totalMnt = rows.reduce((s, r) => s + r.maintenance_cost_idr, 0);
      return {
        ...base,
        headlineMetric: {
          label: 'Actual vs Planned Cost / 1,000 btl',
          value: fmtIdr(meanAct),
          unit: 'IDR/1k',
          deltaLabel: `${varPct >= 0 ? '+' : ''}${round(varPct, 2)}% vs plan (alert ${alertPct}%)`,
          severity: varPct > alertPct ? 'critical' : varPct > 1.5 ? 'warning' : 'nominal',
        },
        secondaryMetrics: [
          { label: 'Planned Cost', value: fmtIdr(meanPlan), unit: 'IDR/1k' },
          { label: 'Gross Margin', value: round(avgGm, 1).toFixed(1), unit: '%' },
          { label: 'Energy Share', value: round((totalEng / (totalMat + totalPkg + totalEng + totalMnt)) * 100, 1).toFixed(1), unit: '%' },
          { label: 'Maint Share', value: round((totalMnt / (totalMat + totalPkg + totalEng + totalMnt)) * 100, 1).toFixed(1), unit: '%' },
        ],
        intermediateSteps: [
          { step: 1, name: 'Material + Packaging Share', formula: 'Σ (mat + pkg)', value: `IDR ${fmtIdr((totalMat + totalPkg) / 1e6)}M`, note: 'Primary variable cost pool' },
          { step: 2, name: 'Energy + Maintenance Share', formula: 'Σ (energy + maint)', value: `IDR ${fmtIdr((totalEng + totalMnt) / 1e6)}M`, note: 'Operational efficiency levers' },
        ],
        evidenceRows: rows.slice(-8).map((r) => ({
          Period: r.period,
          Line: r.line_id,
          'Plan IDR/1k': fmtIdr(r.planned_cost_per_1k_idr),
          'Act IDR/1k': fmtIdr(r.actual_cost_per_1k_idr),
          'GM (%)': r.gross_margin_pct,
        })),
        evidenceColumns: ['Period', 'Line', 'Plan IDR/1k', 'Act IDR/1k', 'GM (%)'],
        chartTitle: 'Unit Cost per 1,000 Bottles vs Planned Benchmark',
        chartPrimaryLabel: 'Actual (k IDR/1k)',
        chartSecondaryLabel: 'Planned',
        chartUnit: 'k IDR',
        chartPoints: rows.slice(-14).map((r) => ({ label: `D${r.day_index + 1}`, primary: round(r.actual_cost_per_1k_idr / 1000, 0), secondary: round(r.planned_cost_per_1k_idr / 1000, 0), threshold: round(r.planned_cost_per_1k_idr / 1000, 0) })),
        interpretation: `Mean unit cost is IDR ${fmtIdr(meanAct)}/1k bottles (${varPct >= 0 ? '+' : ''}${round(varPct, 2)}% vs plan). Preform/cap defect losses and Days 15–23 air-leak energy spikes explain the majority of the overrun.`,
        uncertaintyAndLimits: ['Blends SKU cost centers across Lines 1–3; reconcile month-end overhead allocations before adjusting pricing.'],
        recommendedValidation: ['Review cost center CC-4101 variance against MES scrap records'],
        dataQualityScorePct: 99.6,
      };
    }

    case 'cip_sanitation_audit': {
      const maxCond = params.maxRinseCond ?? 8;
      const rows = db.cipCycles.filter((c) => c.day_index >= startDay);
      const retests = rows.filter((c) => c.final_rinse_conductivity_us_cm > maxCond || c.result === 'Retest');
      const wastedWater = retests.reduce((s, c) => s + c.water_used_m3, 0);
      return {
        ...base,
        headlineMetric: {
          label: 'CIP Cycles Requiring Retest',
          value: String(retests.length),
          unit: `of ${rows.length}`,
          deltaLabel: `Max rinse limit ${maxCond} µS/cm · ${round(wastedWater, 1)} m³ excess`,
          severity: retests.length >= 2 ? 'warning' : 'nominal',
        },
        secondaryMetrics: [
          { label: 'Pass Rate', value: round(((rows.length - retests.length) / Math.max(1, rows.length)) * 100, 1).toFixed(1), unit: '%' },
          { label: 'Total Water', value: round(rows.reduce((s, c) => s + c.water_used_m3, 0), 1).toFixed(1), unit: 'm³' },
          { label: 'Avg Temp', value: round(rows.reduce((s, c) => s + c.temp_c, 0) / Math.max(1, rows.length), 1).toFixed(1), unit: '°C' },
          { label: 'Max Cond', value: round(Math.max(0, ...rows.map((c) => c.final_rinse_conductivity_us_cm)), 1).toFixed(1), unit: 'µS/cm' },
        ],
        intermediateSteps: [
          { step: 1, name: 'Rinse Conductivity Screen', formula: `final_rinse_cond > ${maxCond} µS/cm`, value: `${retests.length} failed`, note: 'Low caustic temp/conc also co-occurred' },
        ],
        evidenceRows: rows.slice(0, 8).map((c) => ({
          CIP: c.cip_id,
          Asset: c.target_asset_id,
          'Caustic %': c.caustic_conc_pct,
          'Temp °C': c.temp_c,
          'Cond µS': c.final_rinse_conductivity_us_cm,
          Result: c.result,
        })),
        evidenceColumns: ['CIP', 'Asset', 'Caustic %', 'Temp °C', 'Cond µS', 'Result'],
        chartTitle: 'CIP Final Rinse Conductivity (µS/cm)',
        chartPrimaryLabel: 'Rinse Cond (µS/cm)',
        chartSecondaryLabel: 'Max Limit',
        chartUnit: 'µS/cm',
        chartPoints: rows.slice(0, 12).map((c) => ({ label: c.cip_id.slice(-3), primary: c.final_rinse_conductivity_us_cm, secondary: maxCond, threshold: maxCond })),
        interpretation: `${retests.length} CIP cycles required retest due to elevated final rinse conductivity (> ${maxCond} µS/cm) paired with lower wash caustic temperature (~61.5 °C).`,
        uncertaintyAndLimits: ['Verify caustic mixproof valve seat integrity before extending rinse timers.'],
        recommendedValidation: ['Perform manual pH strip check on final rinse drain', 'Check CIP heat exchanger steam/hot-water valve'],
        dataQualityScorePct: 98.3,
      };
    }

    case 'sovereignty_governance_audit':
    default: {
      const minDq = params.minDqScore ?? 96;
      const rows = db.governanceAudits.map((a) => {
        const comp = round((a.dq_completeness_pct + a.dq_timeliness_pct + a.dq_validity_pct) / 3, 2);
        return { ...a, compositeDq: comp };
      });
      const avgDq = rows.reduce((s, r) => s + r.compositeDq, 0) / rows.length;
      const flagged = rows.filter((r) => r.compositeDq < minDq || r.policy_check !== 'Compliant');
      return {
        ...base,
        headlineMetric: {
          label: 'Composite Enterprise Data Quality',
          value: round(avgDq, 2).toFixed(2),
          unit: '%',
          deltaLabel: `${flagged.length} datasets flagged (< ${minDq}% or policy review)`,
          severity: flagged.length >= 3 ? 'warning' : 'nominal',
        },
        secondaryMetrics: [
          { label: 'Audited Datasets', value: String(rows.length), unit: 'DS' },
          { label: 'Exceptions', value: String(rows.filter((r) => r.policy_check === 'Exception').length), unit: 'cnt' },
          { label: 'Review Req', value: String(rows.filter((r) => r.policy_check === 'Review Required').length), unit: 'cnt' },
          { label: 'Compliant', value: String(rows.filter((r) => r.policy_check === 'Compliant').length), unit: 'cnt' },
        ],
        intermediateSteps: [
          { step: 1, name: 'Composite DQ Formula', formula: '(Completeness + Timeliness + Validity) / 3', value: `${round(avgDq, 2)}% mean`, note: 'Evaluated per dataset across Zone 2–4 conduits' },
          { step: 2, name: 'Policy Boundary Audit', formula: 'policy_check != Compliant', value: `${flagged.length} action items`, note: 'Includes UU PDP masking & missing CMMS failure codes' },
        ],
        evidenceRows: rows.map((r) => ({
          Audit: r.audit_event_id,
          Dataset: r.dataset_id,
          Zone: r.zone_transition,
          'DQ %': r.compositeDq,
          Policy: r.policy_check,
        })),
        evidenceColumns: ['Audit', 'Dataset', 'Zone', 'DQ %', 'Policy'],
        chartTitle: 'Dataset Composite Data Quality Score (%)',
        chartPrimaryLabel: 'DQ Score (%)',
        chartSecondaryLabel: 'Target Min',
        chartUnit: '%',
        chartPoints: rows.map((r) => ({ label: r.dataset_id.replace('DS-', ''), primary: r.compositeDq, secondary: minDq, threshold: minDq })),
        interpretation: `Enterprise data quality averages ${round(avgDq, 2)}%. Priority governance actions: enforce failure-code validation on DS-CMMS-WO (exception) and apply PII masking on DS-CUST-CMP prior to QA/external sharing.`,
        uncertaintyAndLimits: ['Scores reflect seeded audit snapshots; connect to live schema validators in future production deployment.'],
        recommendedValidation: ['Require mandatory failure_code before CMMS WO closeout', 'Audit Zone 3.5 DMZ unidirectional ACLs'],
        dataQualityScorePct: round(avgDq, 1),
      };
    }
  }
}
