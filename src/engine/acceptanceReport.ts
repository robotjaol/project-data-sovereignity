import type { KnowledgeGraph } from '../data/graphBuilder';
import { runGraphIntegrityAudit } from './graphIntegrity';
import type { ProvenanceStatus, TerritoryId } from '../types/graph';

export interface AcceptanceMetric {
  id: string;
  label: string;
  value: string | number;
  numerator?: number;
  denominator?: number;
  formula: string;
  status: 'pass' | 'info' | 'warn';
}

export interface AcceptanceReport {
  generatedAt: string;
  buildTimeMs: number;
  totalEntities: number;
  uniqueEntityTypes: number;
  totalRelationships: number;
  uniqueRelationTypes: number;
  totalDocuments: number;
  uniqueDocumentTypes: number;
  totalProcesses: number;
  totalReports: number;
  totalKpisAndVariables: number;
  uniqueDataTypes: number;
  totalSoftwarePlatforms: number;
  totalOems: number;
  totalMachineModels: number;
  totalSources: number;
  orphanCount: number;
  territoryMismatches: number;
  oemPhysicalConnectionViolations: number;
  integrityErrors: number;
  integrityWarnings: number;
  integrityScorePct: number;
  attributeCompletenessPct: number;
  crossDomainEdgePct: number;
  provenanceBreakdown: Record<ProvenanceStatus, number>;
  territoryDistribution: Record<TerritoryId, number>;
  topEntityClasses: { nodeClass: string; count: number }[];
  metrics: AcceptanceMetric[];
  epistemicSummary: {
    verifiedOrReference: number;
    simulatedOrCalculated: number;
    proposedOrUnresolved: number;
  };
}

const DOCUMENT_CLASSES = new Set([
  'document',
  'sop',
  'work_instruction',
  'datasheet',
  'manual',
  'pid_diagram',
  'electrical_drawing',
  'calibration_cert',
  'coa_cert',
  'audit_report',
  'policy',
  'contract',
  'contract_clause',
  'invoice',
  'credit_note',
  'purchase_order',
  'sales_order',
  'goods_receipt',
  'job_description',
  'training_module',
  'risk_assessment',
  'change_request',
  'capa_record',
  'meeting_minutes',
  'decision_record',
  'management_report',
  'financial_statement_template',
  'budget_line',
  'dataset',
]);

const PROCESS_CLASSES = new Set([
  'process',
  'process_stage',
  'cip_cycle',
  'recipe_step',
  'business_process',
  'p2p_stage',
  'o2c_stage',
  'control_loop',
]);

const REPORT_CLASSES = new Set([
  'report',
  'management_report',
  'audit_report',
  'financial_statement_template',
  'kpi_report',
]);

const VARIABLE_CLASSES = new Set([
  'variable',
  'kpi',
  'plc_tag',
  'io_signal',
  'canonical_field',
  'parameter',
  'commercial_variable',
]);

const DATA_TYPE_FALLBACK = new Set<string>();

/** Computes a live, zero-hardcoding acceptance report directly from the active KnowledgeGraph */
export function generateAcceptanceReport(graph: KnowledgeGraph): AcceptanceReport {
  const integrity = runGraphIntegrityAudit(graph);

  const uniqueClasses = new Set<string>();
  const uniqueDocTypes = new Set<string>();
  const uniqueDataTypes = new Set<string>(DATA_TYPE_FALLBACK);
  const uniqueRelTypes = new Set<string>();
  const classCounts = new Map<string, number>();

  const provenanceBreakdown: Record<ProvenanceStatus, number> = {
    verified_reference: 0,
    configurable_reference: 0,
    simulated: 0,
    calculated: 0,
    inferred: 0,
    user_provided: 0,
    proposed: 0,
    unresolved: 0,
    hypothesized: 0,
    validated: 0,
  };

  const territoryDistribution: Record<TerritoryId, number> = {
    root: 0,
    shop_floor: 0,
    top_floor: 0,
    business: 0,
  };

  let totalDocuments = 0;
  let totalProcesses = 0;
  let totalReports = 0;
  let totalKpisAndVariables = 0;
  let totalSoftwarePlatforms = 0;
  let totalOems = 0;
  let totalMachineModels = 0;
  let totalSources = 0;
  let completeAttributeNodes = 0;

  for (const n of graph.nodes) {
    uniqueClasses.add(n.nodeClass);
    classCounts.set(n.nodeClass, (classCounts.get(n.nodeClass) ?? 0) + 1);
    if (n.provenance) provenanceBreakdown[n.provenance] = (provenanceBreakdown[n.provenance] ?? 0) + 1;
    if (n.territory) territoryDistribution[n.territory] = (territoryDistribution[n.territory] ?? 0) + 1;

    if (DOCUMENT_CLASSES.has(n.nodeClass)) {
      totalDocuments++;
      uniqueDocTypes.add(n.nodeClass);
    }
    if (PROCESS_CLASSES.has(n.nodeClass)) totalProcesses++;
    if (REPORT_CLASSES.has(n.nodeClass)) totalReports++;
    if (VARIABLE_CLASSES.has(n.nodeClass)) totalKpisAndVariables++;
    if (n.nodeClass === 'software_platform' || n.nodeClass === 'tool_software') totalSoftwarePlatforms++;
    if (n.nodeClass === 'oem') totalOems++;
    if (n.nodeClass === 'machine_model') totalMachineModels++;
    if (n.nodeClass === 'source_reference') totalSources++;

    const dt =
      n.meta?.details?.['Data Type'] ??
      n.meta?.details?.['IEC Type'] ??
      n.meta?.details?.['dataType'];
    if (typeof dt === 'string' && dt.trim()) {
      uniqueDataTypes.add(dt.trim().toUpperCase());
    }

    const hasCanonical = Boolean(n.id && n.label && n.summary && n.nodeClass && n.provenance && n.territory);
    if (hasCanonical) completeAttributeNodes++;
  }

  let crossDomainEdges = 0;
  let oemPhysicalConnectionViolations = 0;
  for (const e of graph.edges) {
    uniqueRelTypes.add(e.relation);
    if (e.isCrossDomain) crossDomainEdges++;
    const tgt = graph.nodeMap.get(e.target);
    const src = graph.nodeMap.get(e.source);
    const touchesOem = src?.nodeClass === 'oem' || tgt?.nodeClass === 'oem';
    if (touchesOem && e.semanticCategory === 'physical_connection') {
      oemPhysicalConnectionViolations++;
    }
  }

  const totalEntities = graph.nodes.length;
  const totalRelationships = graph.edges.length;
  const attributeCompletenessPct = totalEntities
    ? Math.round((completeAttributeNodes / totalEntities) * 1000) / 10
    : 0;
  const crossDomainEdgePct = totalRelationships
    ? Math.round((crossDomainEdges / totalRelationships) * 1000) / 10
    : 0;

  const territoryMismatches = integrity.summaryByType.territory_mismatch ?? 0;
  const orphanCount = integrity.summaryByType.orphan_entity ?? 0;

  const topEntityClasses = [...classCounts.entries()]
    .map(([nodeClass, count]) => ({ nodeClass, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  const verifiedOrReference =
    provenanceBreakdown.verified_reference + provenanceBreakdown.configurable_reference;
  const simulatedOrCalculated =
    provenanceBreakdown.simulated + provenanceBreakdown.calculated + provenanceBreakdown.inferred;
  const proposedOrUnresolved =
    provenanceBreakdown.proposed + provenanceBreakdown.unresolved + provenanceBreakdown.user_provided;

  const metrics: AcceptanceMetric[] = [
    {
      id: 'total_entities',
      label: 'Canonical Entities (Deduplicated)',
      value: totalEntities,
      numerator: totalEntities,
      denominator: 500,
      formula: 'count(distinct canonical graph.nodes)',
      status: totalEntities >= 500 ? 'pass' : 'warn',
    },
    {
      id: 'unique_entity_types',
      label: 'Unique Entity Types',
      value: uniqueClasses.size,
      formula: 'count(distinct node.nodeClass)',
      status: uniqueClasses.size >= 40 ? 'pass' : 'info',
    },
    {
      id: 'total_relationships',
      label: 'Total Relationships',
      value: totalRelationships,
      formula: 'count(graph.edges)',
      status: totalRelationships > totalEntities ? 'pass' : 'info',
    },
    {
      id: 'unique_relations',
      label: 'Unique Relation Types',
      value: uniqueRelTypes.size,
      formula: 'count(distinct edge.relation)',
      status: uniqueRelTypes.size >= 20 ? 'pass' : 'info',
    },
    {
      id: 'cross_domain_edges',
      label: 'Cross-Domain Edge Share',
      value: `${crossDomainEdgePct}%`,
      numerator: crossDomainEdges,
      denominator: totalRelationships,
      formula: 'crossDomainEdges / totalRelationships',
      status: crossDomainEdgePct >= 15 ? 'pass' : 'info',
    },
    {
      id: 'attribute_completeness',
      label: 'Core Schema Completeness',
      value: `${attributeCompletenessPct}%`,
      numerator: completeAttributeNodes,
      denominator: totalEntities,
      formula: 'nodesWith(id,label,summary,class,provenance,territory) / totalEntities',
      status: attributeCompletenessPct === 100 ? 'pass' : 'warn',
    },
    {
      id: 'territory_mismatches',
      label: 'Territory Mismatches (Target 0)',
      value: territoryMismatches,
      numerator: territoryMismatches,
      denominator: totalEntities,
      formula: 'count(node.territory ≠ parent.territory && depth > 1)',
      status: territoryMismatches === 0 ? 'pass' : 'warn',
    },
    {
      id: 'oem_physical_violations',
      label: 'OEM Mis-Typed Physical Edges (Target 0)',
      value: oemPhysicalConnectionViolations,
      numerator: oemPhysicalConnectionViolations,
      denominator: totalRelationships,
      formula: 'count(edge touching OEM with category=physical_connection)',
      status: oemPhysicalConnectionViolations === 0 ? 'pass' : 'warn',
    },
    {
      id: 'orphans',
      label: 'Orphan Entities (Target 0)',
      value: orphanCount,
      numerator: orphanCount,
      denominator: totalEntities,
      formula: 'count(nodes unreachable or missing parent)',
      status: orphanCount === 0 ? 'pass' : 'warn',
    },
    {
      id: 'build_time',
      label: 'Graph Build Latency',
      value: `${Math.round(graph.buildTimeMs)} ms`,
      formula: 'performance.now() delta during buildKnowledgeGraph()',
      status: graph.buildTimeMs < 1500 ? 'pass' : 'info',
    },
  ];

  return {
    generatedAt: new Date().toISOString(),
    buildTimeMs: Math.round(graph.buildTimeMs),
    totalEntities,
    uniqueEntityTypes: uniqueClasses.size,
    totalRelationships,
    uniqueRelationTypes: uniqueRelTypes.size,
    totalDocuments,
    uniqueDocumentTypes: uniqueDocTypes.size,
    totalProcesses,
    totalReports,
    totalKpisAndVariables,
    uniqueDataTypes: uniqueDataTypes.size,
    totalSoftwarePlatforms,
    totalOems,
    totalMachineModels,
    totalSources,
    orphanCount,
    territoryMismatches,
    oemPhysicalConnectionViolations,
    integrityErrors: integrity.errors.length,
    integrityWarnings: integrity.warnings.length,
    integrityScorePct: integrity.scorePct,
    attributeCompletenessPct,
    crossDomainEdgePct,
    provenanceBreakdown,
    territoryDistribution,
    topEntityClasses,
    metrics,
    epistemicSummary: {
      verifiedOrReference,
      simulatedOrCalculated,
      proposedOrUnresolved,
    },
  };
}
