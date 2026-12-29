import type { GraphNode, TemporalSnapshot } from '../types/graph';

export const CURRENT_SNAPSHOT_ID = 'SNAP-2026';

export const TEMPORAL_SNAPSHOTS: TemporalSnapshot[] = [
  {
    id: 'SNAP-2024',
    label: '2024 Baseline',
    asOfDate: '2024-12-31',
    versionTag: 'v2024.4',
    description:
      'Historical plant baseline prior to RO-02 membrane replacement, Line-1 checkweigher upgrade, and automated OPC UA historian mirroring.',
    nodeOverrides: {
      'M-RO-02': {
        label: 'RO Train 02 (Legacy Gen-1 Membrane)',
        summary: 'Historical Gen-1 spiral-wound RO membrane configuration prior to 2025 high-recovery upgrade. Higher fouling slope observed.',
        owner: 'Water Treatment Supervisor (2024 Roster)',
        detailsPatch: { 'Membrane Element': 'Legacy Gen-1 BW30-400', 'Design Recovery': '68% (pre-retrofit)', 'Active Window': '2021-04 – 2025-02' },
        changeNote: 'Superseded in March 2025 by upgraded low-fouling RO element set.',
        status: 'superseded',
      },
      'M-FIL-01': {
        label: 'Rotary Filler 01 (Pre-Overhaul)',
        summary: 'Original volumetric valve manifold configuration before 2024-06 valve seat rebuild and checkweigher closed-loop pairing.',
        detailsPatch: { 'Valve Manifold': 'Pre-rebuild mechanical seals', 'Logging Mode': 'Paper Check Sheet only' },
        changeNote: 'Paper tally replaced by dual MES + paper verification in mid-2024.',
        status: 'historical',
      },
      'TOOL-MES-FIL': {
        label: 'Legacy Line Logger (Manual Entry)',
        summary: 'Early shift spreadsheet/HMI counter prior to automated PLC edge clock sync (NTP drift unresolved).',
        sourceSystem: 'Legacy HMI Export v1',
        changeNote: 'Upgraded to NTP-synchronized MES Fill Logger in 2025.',
        status: 'superseded',
      },
      'JOB-FIL-OP': {
        owner: 'Production Manager (Legacy Org)',
        detailsPatch: { 'Reporting Line': 'Reported directly to Shift Lead (pre-Line Coord split)' },
        changeNote: 'Organizational reporting realigned in 2025 under Line Coordinator.',
        status: 'historical',
      },
      'DS-RO-TEL': {
        summary: 'Schema v1.2 — raw ΔP logged in mixed kPa/bar units without automated canonical normalization.',
        detailsPatch: { 'Schema Version': 'v1.2 (Mixed Units)', 'Ingestion': 'Batch CSV hourly export' },
        changeNote: 'Upgraded to v2.0 canonical bar normalization in 2025.',
        status: 'superseded',
      },
    },
    addedInLaterVersionIds: ['TOOL-CHECKWEIGH', 'CONF-FIL-CLOCK', 'VAR-OEE-AVAIL'],
  },
  {
    id: 'SNAP-2025',
    label: '2025 Retrofit',
    asOfDate: '2025-11-30',
    versionTag: 'v2025.3',
    description:
      'Post-RO-02 membrane replacement and early DMZ OPC UA historian deployment; manual tally conflicts still active during transition.',
    nodeOverrides: {
      'M-RO-02': {
        label: 'RO Train 02 (Replaced Q1 2025)',
        summary: 'Freshly replaced RO membrane elements commissioned March 2025. Baseline ΔP reset to 0.9 bar with 76% recovery.',
        detailsPatch: { 'Membrane Element': 'Low-Fouling Upgrade Set', 'Commissioned': '2025-03-01', 'Active Window': '2025-03 – Present' },
        changeNote: 'Replaces Gen-1 configuration without deleting 2024 historical telemetry.',
        status: 'active',
      },
      'DS-RO-TEL': {
        summary: 'Schema v2.0 — introduced canonical `ro_membrane_differential_pressure_bar` mapping while keeping raw kPa alias.',
        detailsPatch: { 'Schema Version': 'v2.0 (Dual Raw+Canonical)', 'Ingestion': 'OPC UA 15s polling' },
        changeNote: 'Added lineage verification and unit conversion rule `kPa / 100`.',
        status: 'historical',
      },
      'CONF-FIL-CLOCK': {
        summary: 'Active drift investigation during NTP cutover between HMI local time and MES server UTC+7.',
        changeNote: 'Flagged as unresolved conflict across shifts A/B.',
        status: 'active',
      },
    },
  },
  {
    id: 'SNAP-2026',
    label: '2026 Current',
    asOfDate: '2026-12-28',
    versionTag: 'v2026.1',
    description:
      'Canonical enterprise ontology spanning FACTORY → SHOP FLOOR DIVISION, TOP FLOOR, and BUSINESS aligned to SIM-2026.1-SEED.',
    nodeOverrides: {},
  },
];

export function getTemporalSnapshot(snapshotId: string): TemporalSnapshot {
  return TEMPORAL_SNAPSHOTS.find((s) => s.id === snapshotId) ?? TEMPORAL_SNAPSHOTS[TEMPORAL_SNAPSHOTS.length - 1];
}

export interface TemporalNodeView {
  node: GraphNode;
  existsAtSnapshot: boolean;
  historicalStatus: 'active' | 'historical' | 'superseded' | 'retired' | 'not_yet_created';
  changeNote?: string;
}

/** Projects a canonical node onto a selected historical snapshot without overwriting canonical history */
export function projectNodeAtSnapshot(node: GraphNode, snapshotId: string): TemporalNodeView {
  const snap = getTemporalSnapshot(snapshotId);
  if (snap.addedInLaterVersionIds?.includes(node.id)) {
    return {
      node,
      existsAtSnapshot: false,
      historicalStatus: 'not_yet_created',
      changeNote: `Introduced after ${snap.label} (${snap.asOfDate}).`,
    };
  }
  const ov = snap.nodeOverrides[node.id];
  if (!ov) {
    return {
      node,
      existsAtSnapshot: true,
      historicalStatus: 'active',
      changeNote: node.temporalValidity?.changeNote,
    };
  }
  return {
    node: {
      ...node,
      label: ov.label ?? node.label,
      summary: ov.summary ?? node.summary,
      parentId: ov.parentId ?? node.parentId,
      ownership: ov.owner && node.ownership ? { ...node.ownership, owner: ov.owner } : node.ownership,
      meta: {
        ...node.meta,
        sourceSystem: ov.sourceSystem ?? node.meta.sourceSystem,
        details: {
          ...(node.meta.details ?? {}),
          ...(ov.detailsPatch ?? {}),
        },
      },
      temporalValidity: {
        ...(node.temporalValidity ?? { validFrom: '2024-01-01', version: snap.versionTag }),
        version: snap.versionTag,
        validTo: ov.status === 'superseded' ? snap.asOfDate : undefined,
        changeNote: ov.changeNote,
      },
    },
    existsAtSnapshot: true,
    historicalStatus: ov.status,
    changeNote: ov.changeNote,
  };
}

export function getVersionTimelineForNode(nodeId: string): {
  snapshotId: string;
  label: string;
  asOfDate: string;
  status: string;
  changeNote: string;
}[] {
  const rows: { snapshotId: string; label: string; asOfDate: string; status: string; changeNote: string }[] = [];
  for (const snap of TEMPORAL_SNAPSHOTS) {
    if (snap.addedInLaterVersionIds?.includes(nodeId)) {
      rows.push({
        snapshotId: snap.id,
        label: snap.label,
        asOfDate: snap.asOfDate,
        status: 'Not yet present',
        changeNote: `Entity did not exist at ${snap.asOfDate}.`,
      });
      continue;
    }
    const ov = snap.nodeOverrides[nodeId];
    rows.push({
      snapshotId: snap.id,
      label: snap.label,
      asOfDate: snap.asOfDate,
      status: ov ? ov.status : 'active',
      changeNote: ov?.changeNote ?? 'Matches canonical baseline configuration.',
    });
  }
  return rows;
}
