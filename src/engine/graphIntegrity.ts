import type { KnowledgeGraph } from '../data/graphBuilder';
import { ROOT_ID } from '../data/graphBuilder';
import { ALL_SEMANTIC_CATEGORIES } from './ontology';

export type IntegritySeverity = 'error' | 'warning' | 'info';

export interface IntegrityFinding {
  id: string;
  checkType:
    | 'missing_reference'
    | 'orphan_entity'
    | 'invalid_edge_type'
    | 'duplicate_canonical_id'
    | 'broken_lineage'
    | 'temporal_contradiction'
    | 'unauthorized_connection'
    | 'hierarchy_inconsistency'
    | 'territory_mismatch'
    | 'oem_semantic_mismatch';
  severity: IntegritySeverity;
  message: string;
  nodeId?: string;
  edgeId?: string;
}

export interface IntegrityAuditReport {
  checkedAt: string;
  totalNodes: number;
  totalEdges: number;
  scorePct: number;
  passedChecks: number;
  totalChecks: number;
  errors: IntegrityFinding[];
  warnings: IntegrityFinding[];
  infos: IntegrityFinding[];
  summaryByType: Record<IntegrityFinding['checkType'], number>;
}

const VALID_CATEGORIES = new Set(ALL_SEMANTIC_CATEGORIES);

/** Runs 10 automated graph integrity checks against the canonical knowledge graph */
export function runGraphIntegrityAudit(graph: KnowledgeGraph): IntegrityAuditReport {
  const findings: IntegrityFinding[] = [];
  const seenIds = new Set<string>();

  // 1) Duplicate canonical IDs
  for (const n of graph.nodes) {
    if (seenIds.has(n.id)) {
      findings.push({
        id: `DUP-${n.id}`,
        checkType: 'duplicate_canonical_id',
        severity: 'error',
        message: `Duplicate canonical entity identifier detected: ${n.id}.`,
        nodeId: n.id,
      });
    }
    seenIds.add(n.id);
  }

  // 2) Missing references, 3) Invalid edge types, 4) Temporal contradictions, 5) Unauthorized connections, 6) OEM semantics
  for (const e of graph.edges) {
    const src = graph.nodeMap.get(e.source);
    const tgt = graph.nodeMap.get(e.target);
    if (!src || !tgt) {
      findings.push({
        id: `REF-${e.id}`,
        checkType: 'missing_reference',
        severity: 'error',
        message: `Edge ${e.id} references missing endpoint (${e.source} → ${e.target}).`,
        edgeId: e.id,
      });
      continue;
    }

    if (e.source === e.target) {
      findings.push({
        id: `SELF-${e.id}`,
        checkType: 'hierarchy_inconsistency',
        severity: 'error',
        message: `Self-loop detected on entity ${e.source}.`,
        nodeId: e.source,
        edgeId: e.id,
      });
    }

    if (!e.semanticCategory || !VALID_CATEGORIES.has(e.semanticCategory)) {
      findings.push({
        id: `ECAT-${e.id}`,
        checkType: 'invalid_edge_type',
        severity: 'error',
        message: `Edge ${e.id} (${e.relation}) lacks a valid semantic relationship category.`,
        edgeId: e.id,
      });
    }

    if (e.validFrom && e.validTo && e.validFrom > e.validTo) {
      findings.push({
        id: `TEMP-E-${e.id}`,
        checkType: 'temporal_contradiction',
        severity: 'error',
        message: `Edge ${e.id} has validFrom (${e.validFrom}) after validTo (${e.validTo}).`,
        edgeId: e.id,
      });
    }

    // Flag unverified OEM reference links mistakenly typed as physical_connection
    if (
      (src.nodeClass === 'oem' || tgt.nodeClass === 'oem') &&
      e.semanticCategory === 'physical_connection'
    ) {
      findings.push({
        id: `OEM-${e.id}`,
        checkType: 'oem_semantic_mismatch',
        severity: 'error',
        message: `OEM reference link ${src.id} → ${tgt.id} must use catalog_reference (inferred_association), not physical_connection.`,
        edgeId: e.id,
      });
    }

    // Flag Restricted OT -> Public direct data flows that bypass governance policy/DMZ
    if (
      src.meta.classification === 'Restricted OT / Critical' &&
      tgt.meta.classification === 'Public' &&
      e.semanticCategory === 'data_production'
    ) {
      findings.push({
        id: `AUTH-${e.id}`,
        checkType: 'unauthorized_connection',
        severity: 'warning',
        message: `Direct Restricted OT → Public flow (${src.id} → ${tgt.id}) requires DMZ/policy mediation check.`,
        nodeId: src.id,
        edgeId: e.id,
      });
    }
  }

  // 7) Orphan entities, 8) Parent-child cycles, 9) Territory mismatches, 10) Temporal contradictions on nodes
  const reachable = new Set<string>();
  const stack = [ROOT_ID];
  while (stack.length > 0) {
    const cur = stack.pop()!;
    if (reachable.has(cur)) continue;
    reachable.add(cur);
    const kids = graph.childrenMap.get(cur) ?? [];
    for (const k of kids) stack.push(k);
  }

  for (const n of graph.nodes) {
    if (n.id !== ROOT_ID) {
      const parent = n.parentId ? graph.nodeMap.get(n.parentId) : undefined;
      if (!n.parentId || !parent) {
        findings.push({
          id: `ORPH-${n.id}`,
          checkType: 'orphan_entity',
          severity: 'warning',
          message: `Entity ${n.id} (${n.label}) has missing or invalid parent reference (${n.parentId ?? 'none'}).`,
          nodeId: n.id,
        });
      } else {
        if (!reachable.has(n.id)) {
          findings.push({
            id: `CYC-${n.id}`,
            checkType: 'hierarchy_inconsistency',
            severity: 'error',
            message: `Entity ${n.id} is unreachable from FACTORY root (cycle or detached branch).`,
            nodeId: n.id,
          });
        }
        if (parent.territory !== 'root' && n.territory !== parent.territory) {
          findings.push({
            id: `TER-${n.id}`,
            checkType: 'territory_mismatch',
            severity: 'error',
            message: `Entity ${n.id} has territory '${n.territory}' but parent ${parent.id} is in '${parent.territory}'.`,
            nodeId: n.id,
          });
        }
      }
    }

    if (n.temporalValidity?.validFrom && n.temporalValidity?.validTo) {
      if (n.temporalValidity.validFrom > n.temporalValidity.validTo) {
        findings.push({
          id: `TEMP-N-${n.id}`,
          checkType: 'temporal_contradiction',
          severity: 'error',
          message: `Entity ${n.id} has validFrom (${n.temporalValidity.validFrom}) after validTo (${n.temporalValidity.validTo}).`,
          nodeId: n.id,
        });
      }
    }

    // Broken lineage check for raw records / variables lacking any semantic edge
    if (n.nodeClass === 'variable' || n.nodeClass === 'raw_record' || n.nodeClass === 'canonical_field') {
      const degree = graph.adjacencyMap.get(n.id)?.length ?? 0;
      if (degree <= 1 && !n.isCustomEntity) {
        findings.push({
          id: `LIN-${n.id}`,
          checkType: 'broken_lineage',
          severity: 'info',
          message: `${n.label} only has hierarchical containment — consider linking upstream/downstream lineage.`,
          nodeId: n.id,
        });
      }
    }
  }

  const summaryByType: IntegrityAuditReport['summaryByType'] = {
    missing_reference: 0,
    orphan_entity: 0,
    invalid_edge_type: 0,
    duplicate_canonical_id: 0,
    broken_lineage: 0,
    temporal_contradiction: 0,
    unauthorized_connection: 0,
    hierarchy_inconsistency: 0,
    territory_mismatch: 0,
    oem_semantic_mismatch: 0,
  };
  for (const f of findings) summaryByType[f.checkType]++;

  const errors = findings.filter((f) => f.severity === 'error');
  const warnings = findings.filter((f) => f.severity === 'warning');
  const infos = findings.filter((f) => f.severity === 'info');
  const passedChecks = Object.values(summaryByType).filter((count) => count === 0).length;
  const totalChecks = 10;
  // Normalize info penalty so large 10,000+ node graphs don't collapse score for harmless optional lineage hints
  const infoPenalty = Math.min(10, Math.round((infos.length / Math.max(1, graph.nodes.length)) * 100));
  const scorePct = Math.max(0, Math.round(100 - errors.length * 10 - warnings.length * 2 - infoPenalty));

  return {
    checkedAt: new Date().toISOString(),
    totalNodes: graph.nodes.length,
    totalEdges: graph.edges.length,
    scorePct,
    passedChecks,
    totalChecks,
    errors,
    warnings,
    infos,
    summaryByType,
  };
}
