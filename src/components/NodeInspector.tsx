import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  ChevronRight,
  Clock,
  GitBranch,
  Maximize2,
  Play,
  Plus,
  StickyNote,
  X,
} from 'lucide-react';
import type { KnowledgeGraph } from '../data/graphBuilder';
import { evaluateNodeExpansion } from '../engine/expansionEngine';
import { EPISTEMIC_META, SEMANTIC_CATEGORY_META } from '../engine/ontology';
import { getVersionTimelineForNode, projectNodeAtSnapshot } from '../engine/temporalVersioning';
import type { ClearanceLevel, SemanticRelationCategory } from '../types/graph';
import { NODE_VISUALS, PROVENANCE_LABELS, TERRITORY_META } from '../utils/nodeVisuals';
import type { NodeAnnotation, UserExperienceMode } from '../utils/storage';
import { MachineIcon } from './MachineIcon';

interface NodeInspectorProps {
  graph: KnowledgeGraph;
  nodeId: string | null;
  expandedIds: Set<string>;
  selectedVariableIds: string[];
  snapshotId: string;
  clearanceLevel: ClearanceLevel;
  hiddenRelationCategories: Set<SemanticRelationCategory>;
  nodeNote?: NodeAnnotation;
  uxMode?: UserExperienceMode;
  onSaveNote?: (nodeId: string, note: NodeAnnotation | null) => void;
  onSimulateNode?: (nodeId: string) => void;
  onClose: () => void;
  onSelectNode: (id: string) => void;
  onToggleExpand: (id: string) => void;
  onOpenScenario: (scenarioId: string) => void;
  onAddToCompare: (id: string) => void;
  onToggleChartVariable: (id: string) => void;
  onTraceFromNode: (id: string) => void;
  onIsolateSubgraph: (id: string) => void;
}

type InspectorTab = 'overview' | 'data' | 'links' | 'sovereignty';
type LinkDirectionFilter = 'both' | 'out' | 'in';

export const NodeInspector: React.FC<NodeInspectorProps> = ({
  graph,
  nodeId,
  expandedIds,
  selectedVariableIds,
  snapshotId,
  clearanceLevel,
  hiddenRelationCategories,
  nodeNote,
  uxMode = 'simple',
  onSaveNote,
  onSimulateNode,
  onClose,
  onSelectNode,
  onToggleExpand,
  onOpenScenario,
  onAddToCompare,
  onToggleChartVariable,
  onTraceFromNode,
  onIsolateSubgraph,
}) => {
  const [tab, setTab] = useState<InspectorTab>('overview');
  const [dirFilter, setDirFilter] = useState<LinkDirectionFilter>('both');

  const rawNode = nodeId ? graph.nodeMap.get(nodeId) : null;
  const temporalView = useMemo(
    () => (rawNode ? projectNodeAtSnapshot(rawNode, snapshotId) : null),
    [rawNode, snapshotId]
  );
  const expansion = useMemo(
    () =>
      nodeId
        ? evaluateNodeExpansion(graph, nodeId, {
            clearance: clearanceLevel,
            snapshotId,
            hiddenCategories: hiddenRelationCategories,
          })
        : null,
    [graph, nodeId, clearanceLevel, snapshotId, hiddenRelationCategories]
  );
  const timeline = useMemo(
    () => (nodeId ? getVersionTimelineForNode(nodeId) : []),
    [nodeId]
  );

  const linkedScenarios = useMemo(() => {
    if (!expansion) return [];
    const ids = new Set<string>();
    for (const nb of expansion.lateralRelations) {
      if (nb.neighbor.nodeClass === 'scenario') ids.add(nb.neighbor.id);
    }
    return [...ids].slice(0, 10);
  }, [expansion]);

  if (!rawNode || !temporalView || !expansion) return null;

  const node = temporalView.node;
  const vis = NODE_VISUALS[node.nodeClass];
  const prov = PROVENANCE_LABELS[node.provenance];
  const tMeta = node.territory ? TERRITORY_META[node.territory] : null;
  const isExpanded = expandedIds.has(node.id);
  const isVarInStudio = selectedVariableIds.includes(node.id);

  const filteredLateral = expansion.lateralRelations.filter((r) =>
    dirFilter === 'both' ? true : r.dir === dirFilter
  );

  return (
    <aside
      data-testid="node-inspector"
      aria-label={`Contextual detail card for ${node.label}`}
      className="fixed right-4 top-16 bottom-20 z-30 flex w-[calc(100vw-32px)] sm:w-[400px] flex-col rounded-2xl apple-glass shadow-[0_24px_64px_rgba(0,0,0,0.2)] ring-1 ring-black/[0.08] dark:ring-white/[0.12] dark:text-[#F5F5F7] apple-sheet-in overflow-hidden no-print"
    >
      {/* Compact Header */}
      <div className="border-b border-[#E2E8F0] dark:border-white/[0.1] px-4 py-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2.5 min-w-0">
            {node.machineIllustration && (
              <div className="shrink-0 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1.5">
                <MachineIcon type={node.machineIllustration} size={32} />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-1.5 text-[11px] font-medium text-[#64748B]">
                {tMeta && tMeta.label !== 'FACTORY' && (
                  <>
                    <span style={{ color: tMeta.accent }} className="font-semibold">{tMeta.short}</span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                <span>{vis.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span className={prov.colorClass}>{prov.label}</span>
              </div>
              <h2 className="mt-0.5 text-[15px] font-bold leading-snug text-[#0F172A]">{node.label}</h2>
              {temporalView.historicalStatus !== 'active' && (
                <div className="mt-1 inline-flex items-center gap-1 rounded bg-[#FFFBEB] px-1.5 py-0.5 text-[10px] font-semibold text-[#92400E] border border-[#FCD34D]">
                  <Clock className="h-2.5 w-2.5" />
                  Historical ({temporalView.historicalStatus})
                </div>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Dismiss detail card"
            className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Contextual Actions */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {node.variableSeriesKey && (
            <button
              type="button"
              onClick={() => onToggleChartVariable(node.id)}
              className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                isVarInStudio
                  ? 'border-[#F59E0B] bg-[#FFFBEB] text-[#92400E]'
                  : 'border-[#0284C7] bg-[#F0F9FF] text-[#0369A1] hover:bg-[#E0F2FE]'
              }`}
            >
              <BarChart3 className="h-3 w-3" />
              {isVarInStudio ? 'In Chart Studio' : 'Add to Chart Studio'}
            </button>
          )}
          {node.meta.scenarioId && (
            <button
              type="button"
              onClick={() => onOpenScenario(node.meta.scenarioId!)}
              className="flex items-center gap-1 rounded-lg border border-[#0284C7] bg-[#0284C7] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#0369A1] cursor-pointer"
            >
              <Play className="h-3 w-3" /> Run Scenario
            </button>
          )}
          {expansion.directChildren.length > 0 && (
            <button
              type="button"
              onClick={() => onToggleExpand(node.id)}
              className="flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-[11px] font-medium text-[#0F172A] hover:border-[#0284C7] cursor-pointer"
            >
              <ChevronRight className={`h-3 w-3 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
              {isExpanded ? 'Collapse' : `Expand (${expansion.directChildren.length})`}
            </button>
          )}
          <button
            type="button"
            onClick={() => onIsolateSubgraph(node.id)}
            className="flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-[11px] font-medium text-[#0F172A] hover:border-[#0284C7] cursor-pointer"
          >
            <Maximize2 className="h-3 w-3" /> Isolate
          </button>
          <button
            type="button"
            onClick={() => onTraceFromNode(node.id)}
            className="flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-[11px] font-medium text-[#0F172A] hover:border-[#0284C7] cursor-pointer"
          >
            <GitBranch className="h-3 w-3" /> Trace Path
          </button>
          <button
            type="button"
            onClick={() => onAddToCompare(node.id)}
            className="flex items-center gap-1 rounded-lg border border-[#CBD5E1] dark:border-white/[0.14] bg-white dark:bg-white/[0.07] px-2.5 py-1 text-[11px] font-medium text-[#0F172A] dark:text-[#F5F5F7] hover:border-[#0284C7] cursor-pointer"
          >
            <Plus className="h-3 w-3" /> Compare
          </button>
          {onSimulateNode && node.id !== 'ROOT-FACTORY' && (
            <button
              type="button"
              onClick={() => onSimulateNode(node.id)}
              className="flex items-center gap-1 rounded-lg border border-[#D70015]/30 bg-[#D70015]/[0.08] px-2.5 py-1 text-[11px] font-semibold text-[#D70015] dark:text-[#FF6961] hover:bg-[#D70015]/15 cursor-pointer"
            >
              <Activity className="h-3 w-3" /> Simulate
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#E2E8F0] px-4 text-xs">
        {(
          [
            ['overview', 'Contract'],
            ['data', node.messyProfile ? 'Reconciliation' : 'Attributes'],
            ['links', `Links (${expansion.directChildren.length + expansion.lateralRelations.length})`],
            ['sovereignty', 'Version & Gov'],
          ] as [InspectorTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`mr-3 border-b-2 py-2 font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === id ? 'border-[#0284C7] text-[#0F172A]' : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Scrollable Body */}
      <div className="atlas-scroll flex-1 overflow-y-auto px-4 py-3.5 space-y-3.5 text-xs">
        {tab === 'overview' && (
          <>
            <p className="leading-relaxed text-[#334155] dark:text-[#D1D1D6]">{node.summary}</p>

            {/* Editable Local Notes / Annotations */}
            {onSaveNote && (
              <div className="rounded-xl border border-black/[0.08] dark:border-white/[0.1] bg-black/[0.025] dark:bg-white/[0.04] p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#6E6E73] dark:text-[#98989D]">
                    <StickyNote className="h-3.5 w-3.5 text-[#0071E3]" />
                    Manager Note
                  </span>
                  {nodeNote?.text && (
                    <button
                      type="button"
                      onClick={() => onSaveNote(node.id, null)}
                      className="text-[10.5px] text-[#6E6E73] hover:text-[#D70015] cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <textarea
                  rows={2}
                  aria-label="Node annotation note"
                  value={nodeNote?.text ?? ''}
                  placeholder="Add an observation, audit follow-up, or field caveat..."
                  onChange={(e) =>
                    onSaveNote(node.id, {
                      text: e.target.value,
                      tag: nodeNote?.tag ?? 'insight',
                      updatedAt: new Date().toISOString(),
                    })
                  }
                  className="w-full resize-none rounded-lg border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#1C1C1E] px-2.5 py-1.5 text-[11.5px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder:text-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/40"
                />
              </div>
            )}

            {node.messyProfile && (
              <div className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] p-3 space-y-1.5">
                <div className="flex items-center gap-1.5 font-semibold text-[#92400E]">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>{node.messyProfile.issueType} · {node.messyProfile.status}</span>
                </div>
                <div className="text-[11px] text-[#78350F]">
                  <div><span className="font-semibold">Raw:</span> {node.messyProfile.originalFieldName} = {node.messyProfile.exampleRawValue}</div>
                  <div className="mt-0.5"><span className="font-semibold">Canonical:</span> {node.messyProfile.canonicalFieldName} → {node.messyProfile.normalizedValue}</div>
                  <div className="mt-1 text-[#92400E]/90">Rule: {node.messyProfile.resolutionRule}</div>
                </div>
              </div>
            )}

            {/* Formal Entity Contract Grid */}
            <div className="divide-y divide-[#F1F5F9] rounded-xl border border-[#E2E8F0] px-3">
              {(uxMode === 'architect'
                ? [
                    ['Canonical ID', node.id],
                    ['Access Class', node.meta.classification ?? 'Internal Operational'],
                    ['Owner', node.ownership?.owner ?? 'Plant Operations'],
                    ['Steward', node.ownership?.steward ?? 'Data Engineering'],
                    ['Source System', node.sourceProvenance?.sourceSystem ?? node.meta.sourceSystem ?? 'Ontology Blueprint'],
                    ['Valid Window', `${node.temporalValidity?.validFrom ?? '2024-01-01'} – ${node.temporalValidity?.validTo ?? 'Present'} (${node.temporalValidity?.version ?? 'v2026.1'})`],
                  ]
                : [
                    ['Owner', node.ownership?.owner ?? 'Plant Operations'],
                    ['Support Team', node.ownership?.steward ?? 'Data Engineering'],
                    ['Source System', node.sourceProvenance?.sourceSystem ?? node.meta.sourceSystem ?? 'Ontology Blueprint'],
                  ]
              ).map(([k, v]) => (
                <div key={k} className="py-1.5 flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-[#64748B] shrink-0">{k}</span>
                  <span className="font-semibold text-[#0F172A] text-right truncate">{v}</span>
                </div>
              ))}
            </div>

            {node.aliases && node.aliases.length > 0 && (
              <div>
                <div className="mb-1 text-[11px] font-semibold text-[#0F172A]">Known Aliases / Source Keys</div>
                <div className="flex flex-wrap gap-1">
                  {node.aliases.map((a) => (
                    <span key={a} className="rounded bg-[#F1F5F9] px-2 py-0.5 text-[10.5px] font-medium text-[#334155]">
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {node.associatedEvidence && node.associatedEvidence.length > 0 && (
              <div>
                <div className="mb-1 text-[11px] font-semibold text-[#0F172A]">Associated Evidence</div>
                <ul className="space-y-1 text-[11px] text-[#475569]">
                  {node.associatedEvidence.map((ev, i) => (
                    <li key={i} className="flex gap-1.5">
                      <span className="text-[#0284C7]">•</span>
                      <span>{ev}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] px-2.5 py-2 text-[10.5px] text-[#64748B]">
              <strong className="text-[#334155]">Expansion Policy:</strong> {expansion.reason}
            </div>

            {linkedScenarios.length > 0 && (
              <div>
                <div className="mb-1.5 font-semibold text-[#0F172A]">Linked Investigation Scenarios</div>
                <div className="space-y-1">
                  {linkedScenarios.map((sid) => {
                    const sn = graph.nodeMap.get(sid);
                    return (
                      <button
                        key={sid}
                        type="button"
                        onClick={() => onOpenScenario(sid)}
                        className="flex w-full items-center justify-between rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-left text-[11px] font-medium text-[#0369A1] hover:bg-[#F0F9FF] cursor-pointer"
                      >
                        <span className="truncate">{sn?.label ?? sid}</span>
                        <Play className="h-3 w-3 shrink-0 ml-1" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}

        {tab === 'data' && (
          <div className="space-y-3">
            {node.meta.formulaText && (
              <div className="rounded-lg border border-[#BAE6FD] bg-[#F0F9FF] p-2.5 text-[11px] text-[#0C4A6E]">
                <div className="font-semibold mb-0.5">Formula / Logic</div>
                {node.meta.formulaText}
              </div>
            )}
            {node.meta.details && Object.keys(node.meta.details).length > 0 ? (
              <div className="divide-y divide-[#F1F5F9]">
                {Object.entries(node.meta.details).map(([k, v]) => (
                  <div key={k} className="py-2 flex flex-col gap-0.5">
                    <span className="text-[11px] text-[#64748B]">{k}</span>
                    <span className="font-semibold text-[#0F172A]">{Array.isArray(v) ? v.join(', ') : String(v)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[#64748B]">No additional field-level attributes recorded on this entity.</p>
            )}
            {node.meta.schemaFields && node.meta.schemaFields.length > 0 && (
              <div>
                <div className="mb-1.5 font-semibold text-[#0F172A]">Schema Fields ({node.meta.schemaFields.length})</div>
                <div className="space-y-1.5">
                  {node.meta.schemaFields.slice(0, 12).map((f) => (
                    <div key={f.name} className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-[11px]">
                      <div className="flex justify-between font-semibold text-[#0F172A]">
                        <span>{f.name}</span>
                        <span className="text-[#0369A1]">{f.dataType}</span>
                      </div>
                      <div className="text-[#64748B] mt-0.5">{f.definition}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'links' && (
          <div className="space-y-3">
            {/* Direct Hierarchical Children */}
            {expansion.directChildren.length > 0 && (
              <div>
                <div className="mb-1.5 text-[11px] font-bold text-[#0F172A]">
                  Direct Children ({expansion.directChildren.length})
                </div>
                <div className="space-y-1">
                  {expansion.directChildren.slice(0, 16).map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => onSelectNode(ch.id)}
                      className="flex w-full items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-left hover:border-[#0284C7] cursor-pointer"
                    >
                      <span className="truncate font-medium text-[#0F172A]">{ch.label}</span>
                      <span className="text-[10px] text-[#64748B] shrink-0">{NODE_VISUALS[ch.nodeClass].categoryLabel}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Lateral Cross-Domain Relations with Reverse Traversal Toggle */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#0F172A]">
                  Lateral Relations ({filteredLateral.length})
                </span>
                <div className="flex rounded-md bg-[#F1F5F9] p-0.5 text-[10px]">
                  {(
                    [
                      ['both', 'All'],
                      ['in', 'Upstream'],
                      ['out', 'Downstream'],
                    ] as [LinkDirectionFilter, string][]
                  ).map(([id, lbl]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setDirFilter(id)}
                      className={`rounded px-1.5 py-0.5 font-semibold cursor-pointer ${
                        dirFilter === id ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#64748B]'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                {filteredLateral.length === 0 ? (
                  <p className="text-[11px] text-[#64748B]">No lateral links match this direction / clearance filter.</p>
                ) : (
                  filteredLateral.slice(0, 30).map((nb) => {
                    const cat = nb.edge.semanticCategory ? SEMANTIC_CATEGORY_META[nb.edge.semanticCategory] : null;
                    const epi = nb.edge.epistemicClass ? EPISTEMIC_META[nb.edge.epistemicClass] : null;
                    return (
                      <button
                        key={`${nb.edge.id}-${nb.dir}`}
                        type="button"
                        onClick={() => onSelectNode(nb.neighbor.id)}
                        className="flex w-full items-start justify-between gap-2 rounded-lg border border-[#E2E8F0] px-2.5 py-2 text-left hover:border-[#0284C7] hover:bg-[#F8FAFC] cursor-pointer"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                            <span className="flex items-center gap-0.5" style={{ color: cat?.color ?? '#0369A1' }}>
                              {nb.dir === 'out' ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownLeft className="h-3 w-3" />}
                              {nb.edge.relation.replace(/_/g, ' ')}
                            </span>
                            {cat && <span className="text-[#64748B] font-normal">· {cat.shortLabel}</span>}
                            {epi && <span className={`${epi.colorClass} font-semibold`}>· {epi.label}</span>}
                          </div>
                          <div className="truncate font-semibold text-[#0F172A]">{nb.neighbor.label}</div>
                          {nb.edge.rationale && (
                            <div className="line-clamp-2 text-[10px] text-[#64748B]">{nb.edge.rationale}</div>
                          )}
                          {nb.edge.transformationLogic && (
                            <div className="line-clamp-1 text-[9.5px] text-[#0369A1]">
                              Logic: {nb.edge.transformationLogic}
                            </div>
                          )}
                        </div>
                        <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'sovereignty' && (
          <div className="space-y-4">
            {/* Temporal Version Timeline */}
            <div>
              <div className="mb-1.5 text-[11px] font-bold text-[#0F172A]">Temporal Version History</div>
              <div className="space-y-1.5">
                {timeline.map((row) => (
                  <div
                    key={row.snapshotId}
                    className={`rounded-lg border p-2 text-[11px] ${
                      row.snapshotId === snapshotId
                        ? 'border-[#0284C7] bg-[#F0F9FF]'
                        : 'border-[#E2E8F0] bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between font-semibold text-[#0F172A]">
                      <span>{row.label}</span>
                      <span className="text-[10px] capitalize text-[#0369A1]">{row.status}</span>
                    </div>
                    <div className="text-[10px] text-[#64748B] mt-0.5">{row.asOfDate} · {row.changeNote}</div>
                  </div>
                ))}
              </div>
            </div>

            {node.meta.sovereignty ? (
              <div className="divide-y divide-[#F1F5F9]">
                {[
                  ['Data Owner', node.meta.sovereignty.owner],
                  ['Custodian / Steward', node.meta.sovereignty.custodian],
                  ['Classification', node.meta.sovereignty.classification],
                  ['Storage Location', node.meta.sovereignty.storageLocation],
                  ['Residency', node.meta.sovereignty.residency],
                  ['Retention', node.meta.sovereignty.retention],
                  ['Legal Jurisdiction', node.meta.sovereignty.legalJurisdiction],
                ].map(([k, v]) => (
                  <div key={k} className="py-1.5 flex flex-col gap-0.5">
                    <span className="text-[10.5px] text-[#64748B]">{k}</span>
                    <span className="font-semibold text-[#0F172A]">{v}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[#64748B] leading-relaxed">
                Inherits governance controls from parent territory ({tMeta?.label ?? 'FACTORY'}) and policies POL-OT-DATA / POL-PDP-CUST.
              </p>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
