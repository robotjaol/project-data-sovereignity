import type {
  ClearanceLevel,
  EdgeRelation,
  EntityContract,
  EpistemicClass,
  GraphEdge,
  GraphNode,
  SemanticRelationCategory,
  SovereigntyClass,
  TemporalValidity,
} from '../types/graph';

export const SEMANTIC_CATEGORY_META: Record<
  SemanticRelationCategory,
  { label: string; shortLabel: string; color: string; description: string }
> = {
  hierarchical_containment: {
    label: 'Hierarchical Containment',
    shortLabel: 'Contains',
    color: '#64748B',
    description: 'Structural parent-child composition inside the enterprise taxonomy.',
  },
  organizational_reporting: {
    label: 'Organizational Reporting',
    shortLabel: 'Reports To',
    color: '#0F172A',
    description: 'Formal line-management, escalation, or approval chain.',
  },
  responsibility: {
    label: 'Responsibility',
    shortLabel: 'Responsible',
    color: '#0369A1',
    description: 'Operational execution, maintenance, calibration, or stewardship duty.',
  },
  process_execution: {
    label: 'Process Execution',
    shortLabel: 'Executes',
    color: '#0284C7',
    description: 'Activity, tool, or batch execution of an industrial workflow.',
  },
  physical_connection: {
    label: 'Physical Connection',
    shortLabel: 'Physical Link',
    color: '#334155',
    description: 'Direct mechanical, piping, electrical, or instrumentation tie-in.',
  },
  material_flow: {
    label: 'Material Flow',
    shortLabel: 'Material Flow',
    color: '#0E7490',
    description: 'Physical transfer of water, preforms, caps, packs, pallets, or lots.',
  },
  utility_dependency: {
    label: 'Utility Dependency',
    shortLabel: 'Utility Feed',
    color: '#0284C7',
    description: 'Power, compressed air, cooling water, or HVAC energy supply.',
  },
  control_dependency: {
    label: 'Control Dependency',
    shortLabel: 'Control',
    color: '#1D4ED8',
    description: 'PLC, interlock, control loop, or SCADA actuation dependency.',
  },
  information_consumption: {
    label: 'Information Consumption',
    shortLabel: 'Consumes Info',
    color: '#4F46E5',
    description: 'Reads, monitors, references, or evaluates a signal, document, or dataset.',
  },
  data_production: {
    label: 'Data Production',
    shortLabel: 'Produces Data',
    color: '#0284C7',
    description: 'Generates telemetry, lab results, transactions, or raw records.',
  },
  ownership: {
    label: 'Ownership & Governance',
    shortLabel: 'Owns / Governs',
    color: '#B45309',
    description: 'Accountability, data residency policy, regulatory mandate, or decision authority.',
  },
  data_lineage: {
    label: 'Data Lineage',
    shortLabel: 'Lineage',
    color: '#0369A1',
    description: 'Derivation, transformation, reconciliation, or entity resolution trace.',
  },
  financial_allocation: {
    label: 'Financial Allocation',
    shortLabel: 'Cost Alloc',
    color: '#D97706',
    description: 'Cost center, tariff, claim, or CAPEX allocation across units.',
  },
  statistical_correlation: {
    label: 'Statistical Correlation',
    shortLabel: 'Correlates',
    color: '#7C3AED',
    description: 'Observed statistical association (never implies causation alone).',
  },
  inferred_association: {
    label: 'Inferred Association',
    shortLabel: 'Inferred',
    color: '#9333EA',
    description: 'Candidate or conflict relationship inferred from cross-system signals.',
  },
  validated_causality: {
    label: 'Validated Causality',
    shortLabel: 'Causal (Valid)',
    color: '#047857',
    description: 'Physically verified engineering cause-and-effect with supporting evidence.',
  },
};

export const EPISTEMIC_META: Record<
  EpistemicClass,
  { label: string; colorClass: string; strokeDash?: string }
> = {
  verified: { label: 'Verified', colorClass: 'text-[#047857]' },
  causal: { label: 'Validated Causal', colorClass: 'text-[#047857]' },
  statistical: { label: 'Statistical', colorClass: 'text-[#6D28D9]', strokeDash: '5 3' },
  inferred: { label: 'Inferred', colorClass: 'text-[#9333EA]', strokeDash: '3 3' },
  reference: { label: 'Reference', colorClass: 'text-[#475569]' },
};

/** Maps every canonical EdgeRelation to its formal semantic category */
export function classifyEdgeRelation(
  relation: EdgeRelation,
  sourceNode?: GraphNode,
  targetNode?: GraphNode
): SemanticRelationCategory {
  switch (relation) {
    case 'contains':
      return 'hierarchical_containment';
    case 'reports_to':
    case 'escalates_to':
    case 'approves':
      return 'organizational_reporting';
    case 'operates':
    case 'maintains':
    case 'calibrates':
    case 'stewards':
    case 'validates':
      return 'responsibility';
    case 'executes':
    case 'uses_tool':
    case 'processes':
      return 'process_execution';
    case 'physically_connected_to':
    case 'manufactured_by':
      return 'physical_connection';
    case 'material_flow_to':
    case 'transfers':
    case 'stores':
      return 'material_flow';
    case 'utility_feed_to':
      return 'utility_dependency';
    case 'supplies':
      if (
        sourceNode?.domain === 'utilities_energy' ||
        sourceNode?.id.startsWith('M-CMP') ||
        sourceNode?.id.startsWith('PROC-COOL')
      ) {
        return 'utility_dependency';
      }
      return 'material_flow';
    case 'controls':
    case 'depends_on':
    case 'triggers':
      return 'control_dependency';
    case 'monitors':
    case 'references':
    case 'samples':
    case 'supports_decision':
    case 'evidences':
      return 'information_consumption';
    case 'records':
    case 'measures':
    case 'produces':
      if (
        sourceNode?.nodeClass === 'sensor_tag' ||
        sourceNode?.nodeClass === 'instrument' ||
        sourceNode?.nodeClass === 'tool_software' ||
        sourceNode?.nodeClass === 'raw_record' ||
        targetNode?.nodeClass === 'dataset' ||
        targetNode?.nodeClass === 'raw_record'
      ) {
        return 'data_production';
      }
      return 'material_flow';
    case 'consumes':
      if (targetNode?.nodeClass === 'dataset' || sourceNode?.nodeClass === 'variable') {
        return 'information_consumption';
      }
      return 'material_flow';
    case 'owns':
    case 'governs':
      return 'ownership';
    case 'derived_from':
    case 'reconciles_to':
    case 'transforms':
    case 'same_entity_as':
    case 'supersedes':
    case 'contributes_to':
      return 'data_lineage';
    case 'allocates_cost_to':
      return 'financial_allocation';
    case 'correlates_with':
      return 'statistical_correlation';
    case 'conflicts_with':
    case 'inferred_link':
    case 'affects':
    case 'catalog_reference':
    case 'compatible_with':
    case 'replaces':
      return 'inferred_association';
    case 'documented_by':
    case 'reported_in':
    case 'discussed_in':
    case 'backed_by_source':
      return 'information_consumption';
    case 'governed_by':
    case 'mitigates':
      return 'ownership';
    case 'assigned_to':
    case 'contracted_with':
    case 'supported_by':
      return 'responsibility';
    case 'funded_by':
      return 'financial_allocation';
    case 'sourced_from':
    case 'sold_to':
      return 'material_flow';
    case 'uses_protocol':
    case 'runs_firmware':
      return 'control_dependency';
    case 'triggers_capa':
      return 'process_execution';
    case 'causes_validated':
      return 'validated_causality';
  }
}

export function inferEpistemicClass(
  category: SemanticRelationCategory,
  relation: EdgeRelation,
  explicitRationale?: string
): EpistemicClass {
  if (category === 'validated_causality' || relation === 'causes_validated') return 'causal';
  if (category === 'statistical_correlation' || relation === 'correlates_with') return 'statistical';
  if (category === 'inferred_association' || relation === 'conflicts_with' || relation === 'inferred_link') return 'inferred';
  if (
    relation === 'manufactured_by' ||
    relation === 'catalog_reference' ||
    relation === 'backed_by_source' ||
    relation === 'compatible_with' ||
    relation === 'references' ||
    explicitRationale?.toLowerCase().includes('reference')
  ) {
    return 'reference';
  }
  return 'verified';
}

export function defaultTransformationLogic(relation: EdgeRelation, edge: Partial<GraphEdge>): string | undefined {
  if (edge.transformationLogic) return edge.transformationLogic;
  switch (relation) {
    case 'reconciles_to':
      return 'Unit normalization, canonical key mapping & duplicate deduplication with source audit retention.';
    case 'derived_from':
      return 'Deterministic aggregation/formula projection referencing upstream dataset version.';
    case 'contributes_to':
      return 'KPI numerator/denominator roll-up weighted by production volume or time window.';
    case 'allocates_cost_to':
      return 'Cost-center absorption by metered kWh/Nm³/downtime hours per 1,000 bottles.';
    case 'correlates_with':
      return 'Pearson correlation (r) over time-aligned SIM-2026.1-SEED observations; non-causal.';
    case 'conflicts_with':
      return 'Automated discrepancy check flags delta exceeding configured reconciliation tolerance.';
    case 'records':
      return 'Time-series / event ingestion with UTC+7 timestamp normalization & DQ completeness check.';
    default:
      return undefined;
  }
}

export function enrichGraphEdge(
  edge: GraphEdge,
  sourceNode?: GraphNode,
  targetNode?: GraphNode
): GraphEdge {
  const semanticCategory = edge.semanticCategory ?? classifyEdgeRelation(edge.relation, sourceNode, targetNode);
  const epistemicClass = edge.epistemicClass ?? inferEpistemicClass(semanticCategory, edge.relation, edge.rationale);
  const direction: 'directed' | 'bidirectional' =
    edge.direction ?? (edge.relation === 'correlates_with' || edge.relation === 'same_entity_as' || edge.relation === 'conflicts_with' ? 'bidirectional' : 'directed');

  const validFrom = edge.validFrom ?? (edge.temporalValidity ? edge.temporalValidity.split('–')[0]?.trim() || '2024-01-01' : '2024-01-01');
  const validTo = edge.validTo;

  const evidence =
    edge.evidence ??
    (edge.isPrimaryHierarchy
      ? 'Canonical enterprise ontology blueprint (PT AQUAVERA NUSANTARA v2026.1).'
      : sourceNode?.meta.sourceSystem
      ? `Source schema mapping: ${sourceNode.meta.sourceSystem}`
      : 'SIM-2026.1-SEED deterministic model reference.');

  const rationale =
    edge.rationale ??
    edge.semanticDetail ??
    SEMANTIC_CATEGORY_META[semanticCategory].description;

  return {
    ...edge,
    semanticCategory,
    direction,
    epistemicClass,
    validFrom,
    validTo,
    evidence,
    rationale,
    transformationLogic: defaultTransformationLogic(edge.relation, edge),
    temporalValidity: edge.temporalValidity ?? (validTo ? `${validFrom} – ${validTo}` : `${validFrom} – Present`),
  };
}

export function defaultClassificationForNode(node: GraphNode): SovereigntyClass {
  if (node.meta.classification) return node.meta.classification;
  if (node.meta.sovereignty?.classification) return node.meta.sovereignty.classification;
  if (node.domain === 'it_ot_automation' || node.nodeClass === 'plc' || node.nodeClass === 'control_loop') {
    return 'Restricted OT / Critical';
  }
  if (node.domain === 'commercial_finance' || node.nodeClass === 'contract' || node.nodeClass === 'transaction') {
    return 'Confidential Commercial';
  }
  if (node.nodeClass === 'regulation' || node.nodeClass === 'standard' || node.nodeClass === 'oem' || node.nodeClass === 'source_reference' || node.nodeClass === 'machine_model') {
    return 'Public';
  }
  if (node.domain === 'hr_ehs' && node.nodeClass === 'role') {
    return 'Personal Data (PDP)';
  }
  return 'Internal Operational';
}

export function buildEntityAliases(node: GraphNode): string[] {
  const aliases = new Set<string>(node.aliases ?? []);
  if (node.meta.code && node.meta.code !== node.id) aliases.add(node.meta.code);
  if (node.shortLabel && node.shortLabel !== node.label) aliases.add(node.shortLabel);
  if (node.messyProfile?.originalFieldName) aliases.add(node.messyProfile.originalFieldName);
  if (node.messyProfile?.canonicalFieldName) aliases.add(node.messyProfile.canonicalFieldName);
  if (node.meta.modelFamily) aliases.add(node.meta.modelFamily);
  if (node.meta.manufacturer) aliases.add(`${node.meta.manufacturer} ${node.meta.modelFamily ?? ''}`.trim());
  return [...aliases].filter(Boolean);
}

export function defaultTemporalValidity(node: GraphNode): TemporalValidity {
  if (node.temporalValidity) return node.temporalValidity;
  return {
    validFrom: node.id === 'M-RO-02' ? '2025-03-01' : node.id === 'M-FIL-01' ? '2024-06-15' : '2024-01-01',
    version: node.isCustomEntity ? 'v1.0-custom' : 'v2026.1',
    changeNote: node.isCustomEntity
      ? 'Added dynamically through the Extensible Entity Registry.'
      : 'Canonical baseline aligned to SIM-2026.1-SEED ontology.',
  };
}

export function enrichGraphNode(node: GraphNode): GraphNode {
  const classification = defaultClassificationForNode(node);
  const aliases = buildEntityAliases(node);
  const temporalValidity = defaultTemporalValidity(node);
  const owner =
    node.ownership?.owner ??
    node.meta.sovereignty?.owner ??
    node.meta.ownerDeptId ??
    (node.territory === 'business'
      ? 'Commercial & Supply Chain'
      : node.territory === 'top_floor'
      ? 'Executive & Finance'
      : 'Plant Operations');
  const steward =
    node.ownership?.steward ??
    node.meta.sovereignty?.custodian ??
    node.meta.stewardDeptId ??
    'Data Sovereignty Engineering';

  const sourceSystem =
    node.sourceProvenance?.sourceSystem ??
    node.meta.sourceSystem ??
    (node.provenance === 'simulated' ? 'SIM-2026.1-SEED' : 'Canonical Ontology Blueprint');

  const associatedEvidence = new Set<string>(node.associatedEvidence ?? []);
  if (node.meta.verificationNote) associatedEvidence.add(node.meta.verificationNote);
  if (node.meta.scenarioId) associatedEvidence.add(`Executable scenario ${node.meta.scenarioId}`);
  if (node.messyProfile) associatedEvidence.add(`Reconciliation rule: ${node.messyProfile.resolutionRule}`);
  if (associatedEvidence.size === 0) {
    associatedEvidence.add(`Provenance class: ${node.provenance} (${sourceSystem})`);
  }

  return {
    ...node,
    aliases,
    temporalValidity,
    ownership: { owner, steward, departmentId: node.meta.ownerDeptId },
    sourceProvenance: {
      sourceSystem,
      sourceRecordId: node.meta.code ?? node.id,
      status: node.provenance,
      note: node.meta.verificationNote,
      lastVerified: '2026-12-01',
    },
    associatedEvidence: [...associatedEvidence],
    meta: {
      ...node.meta,
      classification,
      sourceSystem: node.meta.sourceSystem ?? sourceSystem,
    },
  };
}

/** Converts a GraphNode into its complete formal EntityContract */
export function toEntityContract(
  node: GraphNode,
  childrenMap: Map<string, string[]>
): EntityContract {
  const enriched = enrichGraphNode(node);
  return {
    id: enriched.id,
    entityType: enriched.nodeClass,
    canonicalName: enriched.label,
    aliases: enriched.aliases ?? [],
    parentRefs: enriched.parentId ? [enriched.parentId] : [],
    childRefs: [...(childrenMap.get(enriched.id) ?? [])],
    attributes: {
      ...(enriched.meta.details ?? {}),
      ...(enriched.unit ? { unit: enriched.unit } : {}),
      ...(enriched.variableSeriesKey ? { variableSeriesKey: enriched.variableSeriesKey } : {}),
      ...(enriched.territory ? { territory: enriched.territory } : {}),
    },
    metadata: enriched.meta,
    sourceProvenance: enriched.sourceProvenance!,
    ownership: enriched.ownership!,
    accessClassification: defaultClassificationForNode(enriched),
    temporalValidity: enriched.temporalValidity!,
    associatedEvidence: enriched.associatedEvidence ?? [],
  };
}

/** Checks if a given classification is visible under the active user clearance level */
export function isClearancePermitted(
  classification: SovereigntyClass | undefined,
  clearance: ClearanceLevel
): boolean {
  if (clearance === 'all') return true;
  const c = classification ?? 'Internal Operational';
  if (clearance === 'public_internal') {
    return c === 'Public' || c === 'Internal Operational';
  }
  if (clearance === 'operational') {
    return c === 'Public' || c === 'Internal Operational' || c === 'Restricted OT / Critical';
  }
  if (clearance === 'confidential') {
    return c !== 'Personal Data (PDP)';
  }
  // restricted_ot
  return c !== 'Confidential Commercial' && c !== 'Personal Data (PDP)';
}

export const ALL_SEMANTIC_CATEGORIES: SemanticRelationCategory[] = Object.keys(
  SEMANTIC_CATEGORY_META
) as SemanticRelationCategory[];
