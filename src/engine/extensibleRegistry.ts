import type { CustomEntityInput, DomainClusterId, GraphNode } from '../types/graph';
import { enrichGraphNode } from './ontology';

function inferDomainForCustomNode(input: CustomEntityInput): DomainClusterId {
  if (input.territory === 'business') return 'oem_registry';
  if (input.territory === 'top_floor') return 'executive';
  if (input.nodeClass === 'plc' || input.nodeClass === 'sensor_tag') return 'it_ot_automation';
  if (input.nodeClass === 'dataset' || input.nodeClass === 'raw_record') return 'data_sovereignty';
  return 'filling_packaging';
}

/**
 * Converts a user-supplied CustomEntityInput into a full canonical ontology node
 * that automatically participates in recursive expansion, search, path trace,
 * integrity validation, temporal versioning, and provenance inspection.
 */
export function instantiateCustomEntity(input: CustomEntityInput, parentDepth: number): GraphNode {
  const cleanId =
    input.id?.trim() ||
    `EXT-${input.nodeClass.toUpperCase().slice(0, 4)}-${input.label
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 16)}-${Math.floor(100 + Math.random() * 899)}`;

  const base: GraphNode = {
    id: cleanId,
    label: input.label.trim(),
    shortLabel: input.label.trim().slice(0, 24),
    nodeClass: input.nodeClass,
    domain: inferDomainForCustomNode(input),
    territory: input.territory,
    parentId: input.parentId,
    depth: parentDepth + 1,
    provenance: 'configurable_reference',
    summary: input.summary.trim() || 'Dynamically registered canonical entity inheriting full ontology governance.',
    unit: input.unit?.trim() || undefined,
    aliases: input.aliases?.filter(Boolean) ?? [],
    isCustomEntity: true,
    temporalValidity: {
      validFrom: new Date().toISOString().slice(0, 10),
      version: 'v1.0-ext',
      changeNote: 'Created dynamically via Extensible Entity Registry.',
    },
    associatedEvidence: input.evidence ? [input.evidence.trim()] : ['Registered in local canonical workspace session.'],
    meta: {
      code: cleanId,
      sourceSystem: input.sourceSystem?.trim() || 'Extensible Entity Registry',
      classification: input.classification ?? 'Internal Operational',
      ownerDeptId: input.owner?.trim() || undefined,
      unit: input.unit?.trim() || undefined,
      verificationNote: 'User-registered canonical entity inheriting full graph intelligence capabilities.',
    },
  };

  return enrichGraphNode(base);
}
