import type { KnowledgeGraph } from '../data/graphBuilder';

export interface EntityResolutionRecord {
  id: string;
  canonicalNodeId: string;
  canonicalName: string;
  issueType: string;
  sourceSystem: string;
  rawIdentifier: string;
  rawExample: string;
  normalizedValue: string;
  resolutionRule: string;
  status: 'Unresolved Conflict' | 'Reconciled with Audit' | 'Pending Validation';
  preservedSourceRef: string;
}

/**
 * Extracts all messy-data, duplicate-alias, and cross-system entity resolution records
 * while preserving original raw source references and unresolved conflicts.
 */
export function buildEntityResolutionLedger(graph: KnowledgeGraph): EntityResolutionRecord[] {
  const records: EntityResolutionRecord[] = [];

  for (const n of graph.nodes) {
    if (n.messyProfile) {
      records.push({
        id: `RES-${n.id}`,
        canonicalNodeId: n.id,
        canonicalName: n.label,
        issueType: n.messyProfile.issueType,
        sourceSystem: n.meta.sourceSystem ?? n.sourceProvenance?.sourceSystem ?? 'External / Manual',
        rawIdentifier: n.messyProfile.originalFieldName,
        rawExample: n.messyProfile.exampleRawValue,
        normalizedValue: n.messyProfile.normalizedValue,
        resolutionRule: n.messyProfile.resolutionRule,
        status: n.messyProfile.status,
        preservedSourceRef: `${n.id} (${n.sourceProvenance?.sourceRecordId ?? n.id})`,
      });
    }
  }

  // Detect duplicate normalized labels/aliases across distinct canonical nodes
  const seenLabels = new Map<string, string[]>();
  for (const n of graph.nodes) {
    const key = n.label.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!key) continue;
    const list = seenLabels.get(key) ?? [];
    list.push(n.id);
    seenLabels.set(key, list);
  }
  for (const [normKey, ids] of seenLabels.entries()) {
    if (ids.length > 1) {
      const primary = graph.nodeMap.get(ids[0])!;
      records.push({
        id: `RES-DUP-${normKey}`,
        canonicalNodeId: primary.id,
        canonicalName: primary.label,
        issueType: 'Duplicate Identifier',
        sourceSystem: 'Multi-Source Ontology Scan',
        rawIdentifier: ids.join(' / '),
        rawExample: ids.join(' vs '),
        normalizedValue: primary.id,
        resolutionRule: 'Retain primary canonical ID; map alternate IDs as aliases without deleting source records.',
        status: 'Pending Validation',
        preservedSourceRef: ids.join(', '),
      });
    }
  }

  return records.sort((a, b) => {
    const rank = (s: EntityResolutionRecord['status']) =>
      s === 'Unresolved Conflict' ? 0 : s === 'Pending Validation' ? 1 : 2;
    return rank(a.status) - rank(b.status);
  });
}
