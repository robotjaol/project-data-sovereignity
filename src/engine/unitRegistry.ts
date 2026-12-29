export type UnitDimension =
  | 'flow'
  | 'pressure'
  | 'ratio'
  | 'conductivity'
  | 'temperature'
  | 'torque'
  | 'speed'
  | 'rate'
  | 'power'
  | 'energy'
  | 'current'
  | 'voltage'
  | 'frequency'
  | 'vibration'
  | 'length'
  | 'volume'
  | 'time'
  | 'concentration'
  | 'intensity'
  | 'ph'
  | 'turbidity'
  | 'currency'
  | 'count'
  | 'water_ratio'
  | 'energy_ratio'
  | 'air_ratio'
  | 'packaging_ratio'
  | 'dimensionless';

interface UnitDef {
  symbol: string;
  dimension: UnitDimension;
  toBaseFactor: number; // multiply by this to reach base unit
  toBaseOffset?: number; // add after factor (e.g. Celsius -> Kelvin)
  baseUnit: string;
}

export const UNIT_REGISTRY: Record<string, UnitDef> = {
  'm³/h': { symbol: 'm³/h', dimension: 'flow', toBaseFactor: 1, baseUnit: 'm³/h' },
  'L/min': { symbol: 'L/min', dimension: 'flow', toBaseFactor: 0.06, baseUnit: 'm³/h' },
  'L/h': { symbol: 'L/h', dimension: 'flow', toBaseFactor: 0.001, baseUnit: 'm³/h' },
  'Nm³/h': { symbol: 'Nm³/h', dimension: 'flow', toBaseFactor: 1, baseUnit: 'Nm³/h' },
  'bar': { symbol: 'bar', dimension: 'pressure', toBaseFactor: 1, baseUnit: 'bar' },
  'kPa': { symbol: 'kPa', dimension: 'pressure', toBaseFactor: 0.01, baseUnit: 'bar' },
  'MPa': { symbol: 'MPa', dimension: 'pressure', toBaseFactor: 10, baseUnit: 'bar' },
  'psi': { symbol: 'psi', dimension: 'pressure', toBaseFactor: 0.0689476, baseUnit: 'bar' },
  '%': { symbol: '%', dimension: 'ratio', toBaseFactor: 1, baseUnit: '%' },
  'ppm': { symbol: 'ppm', dimension: 'concentration', toBaseFactor: 1, baseUnit: 'ppm' },
  'mg/L': { symbol: 'mg/L', dimension: 'concentration', toBaseFactor: 1, baseUnit: 'mg/L' },
  'µS/cm': { symbol: 'µS/cm', dimension: 'conductivity', toBaseFactor: 1, baseUnit: 'µS/cm' },
  '°C': { symbol: '°C', dimension: 'temperature', toBaseFactor: 1, toBaseOffset: 0, baseUnit: '°C' },
  '°C PDP': { symbol: '°C PDP', dimension: 'temperature', toBaseFactor: 1, baseUnit: '°C' },
  'N·m': { symbol: 'N·m', dimension: 'torque', toBaseFactor: 1, baseUnit: 'N·m' },
  'rpm': { symbol: 'rpm', dimension: 'speed', toBaseFactor: 1, baseUnit: 'rpm' },
  'm/s': { symbol: 'm/s', dimension: 'speed', toBaseFactor: 1, baseUnit: 'm/s' },
  'bpm': { symbol: 'bpm', dimension: 'rate', toBaseFactor: 1, baseUnit: 'bpm' },
  'kW': { symbol: 'kW', dimension: 'power', toBaseFactor: 1, baseUnit: 'kW' },
  'kWh': { symbol: 'kWh', dimension: 'energy', toBaseFactor: 1, baseUnit: 'kWh' },
  'A': { symbol: 'A', dimension: 'current', toBaseFactor: 1, baseUnit: 'A' },
  'V': { symbol: 'V', dimension: 'voltage', toBaseFactor: 1, baseUnit: 'V' },
  'Hz': { symbol: 'Hz', dimension: 'frequency', toBaseFactor: 1, baseUnit: 'Hz' },
  'mm/s RMS': { symbol: 'mm/s RMS', dimension: 'vibration', toBaseFactor: 1, baseUnit: 'mm/s RMS' },
  'mm/s': { symbol: 'mm/s', dimension: 'vibration', toBaseFactor: 1, baseUnit: 'mm/s' },
  'mm': { symbol: 'mm', dimension: 'length', toBaseFactor: 1, baseUnit: 'mm' },
  'mL': { symbol: 'mL', dimension: 'volume', toBaseFactor: 1, baseUnit: 'mL' },
  'm³': { symbol: 'm³', dimension: 'volume', toBaseFactor: 1000000, baseUnit: 'mL' },
  's': { symbol: 's', dimension: 'time', toBaseFactor: 1, baseUnit: 's' },
  'min': { symbol: 'min', dimension: 'time', toBaseFactor: 60, baseUnit: 's' },
  'h': { symbol: 'h', dimension: 'time', toBaseFactor: 3600, baseUnit: 's' },
  'days': { symbol: 'days', dimension: 'time', toBaseFactor: 86400, baseUnit: 's' },
  'mW/cm²': { symbol: 'mW/cm²', dimension: 'intensity', toBaseFactor: 1, baseUnit: 'mW/cm²' },
  'pH': { symbol: 'pH', dimension: 'ph', toBaseFactor: 1, baseUnit: 'pH' },
  'NTU': { symbol: 'NTU', dimension: 'turbidity', toBaseFactor: 1, baseUnit: 'NTU' },
  'IDR': { symbol: 'IDR', dimension: 'currency', toBaseFactor: 1, baseUnit: 'IDR' },
  'IDR/1k': { symbol: 'IDR/1k', dimension: 'currency', toBaseFactor: 1, baseUnit: 'IDR/1k' },
  'IDR/btl': { symbol: 'IDR/btl', dimension: 'currency', toBaseFactor: 1, baseUnit: 'IDR/btl' },
  'L/L': { symbol: 'L/L', dimension: 'water_ratio', toBaseFactor: 1, baseUnit: 'L/L' },
  'L/btl': { symbol: 'L/btl', dimension: 'water_ratio', toBaseFactor: 1, baseUnit: 'L/btl' },
  'kWh/1k': { symbol: 'kWh/1k', dimension: 'energy_ratio', toBaseFactor: 1, baseUnit: 'kWh/1k' },
  'kWh/btl': { symbol: 'kWh/btl', dimension: 'energy_ratio', toBaseFactor: 1, baseUnit: 'kWh/btl' },
  'Nm³/1k': { symbol: 'Nm³/1k', dimension: 'air_ratio', toBaseFactor: 1, baseUnit: 'Nm³/1k' },
  'g/btl': { symbol: 'g/btl', dimension: 'packaging_ratio', toBaseFactor: 1, baseUnit: 'g/btl' },
  'h/1k': { symbol: 'h/1k', dimension: 'dimensionless', toBaseFactor: 1, baseUnit: 'h/1k' },
  'units': { symbol: 'units', dimension: 'count', toBaseFactor: 1, baseUnit: 'units' },
  'cartons': { symbol: 'cartons', dimension: 'count', toBaseFactor: 1, baseUnit: 'cartons' },
  'WOs': { symbol: 'WOs', dimension: 'count', toBaseFactor: 1, baseUnit: 'WOs' },
  'count': { symbol: 'count', dimension: 'count', toBaseFactor: 1, baseUnit: 'count' },
  'PF': { symbol: 'PF', dimension: 'dimensionless', toBaseFactor: 1, baseUnit: 'PF' },
  'BOOL': { symbol: 'BOOL', dimension: 'dimensionless', toBaseFactor: 1, baseUnit: 'BOOL' },
  'ID': { symbol: 'ID', dimension: 'dimensionless', toBaseFactor: 1, baseUnit: 'ID' },
};

export interface UnitCompatibilityResult {
  compatible: boolean;
  requiresConversion: boolean;
  dimensionA: UnitDimension | 'unknown';
  dimensionB: UnitDimension | 'unknown';
  note: string;
}

export function checkUnitCompatibility(unitA: string, unitB: string): UnitCompatibilityResult {
  if (unitA === unitB) {
    const def = UNIT_REGISTRY[unitA];
    return {
      compatible: true,
      requiresConversion: false,
      dimensionA: def?.dimension ?? 'unknown',
      dimensionB: def?.dimension ?? 'unknown',
      note: `Exact unit match (${unitA}).`,
    };
  }
  const a = UNIT_REGISTRY[unitA];
  const b = UNIT_REGISTRY[unitB];
  if (!a || !b) {
    return {
      compatible: false,
      requiresConversion: false,
      dimensionA: a?.dimension ?? 'unknown',
      dimensionB: b?.dimension ?? 'unknown',
      note: `Unregistered unit pairing (${unitA} vs ${unitB}) — explicit engineering definition required.`,
    };
  }
  if (a.dimension !== b.dimension) {
    return {
      compatible: false,
      requiresConversion: false,
      dimensionA: a.dimension,
      dimensionB: b.dimension,
      note: `Incompatible dimensions (${a.dimension} [${unitA}] vs ${b.dimension} [${unitB}]). Do not combine directly without dimensional model.`,
    };
  }
  return {
    compatible: true,
    requiresConversion: true,
    dimensionA: a.dimension,
    dimensionB: b.dimension,
    note: `Same dimension (${a.dimension}). Explicit conversion required: ${unitA} → ${unitB} (preserve original source unit).`,
  };
}

/** Explicit non-silent unit conversion preserving original value and rule */
export function convertEngineeringValue(
  value: number,
  fromUnit: string,
  toUnit: string
): { convertedValue: number; originalValue: number; fromUnit: string; toUnit: string; rule: string } | null {
  const compat = checkUnitCompatibility(fromUnit, toUnit);
  if (!compat.compatible) return null;
  if (fromUnit === toUnit) {
    return { convertedValue: value, originalValue: value, fromUnit, toUnit, rule: 'identity (×1)' };
  }
  const a = UNIT_REGISTRY[fromUnit];
  const b = UNIT_REGISTRY[toUnit];
  if (!a || !b) return null;
  const baseVal = value * a.toBaseFactor + (a.toBaseOffset ?? 0);
  const out = (baseVal - (b.toBaseOffset ?? 0)) / b.toBaseFactor;
  const factor = a.toBaseFactor / b.toBaseFactor;
  return {
    convertedValue: Number(out.toFixed(6)),
    originalValue: value,
    fromUnit,
    toUnit,
    rule: `value_base = ${value} × ${factor.toPrecision(4)} (${fromUnit} → ${toUnit})`,
  };
}
