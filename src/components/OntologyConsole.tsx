import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bookmark,
  CheckCircle2,
  Clock,
  Layers,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { KnowledgeGraph } from '../data/graphBuilder';
import { generateAcceptanceReport } from '../engine/acceptanceReport';
import { buildEntityResolutionLedger } from '../engine/entityResolution';
import { runGraphIntegrityAudit } from '../engine/graphIntegrity';
import { TEMPORAL_SNAPSHOTS } from '../engine/temporalVersioning';
import type {
  CustomEntityInput,
  NodeClass,
  SavedExplorationSession,
  SovereigntyClass,
  TerritoryId,
} from '../types/graph';

interface OntologyConsoleProps {
  open: boolean;
  graph: KnowledgeGraph;
  activeSnapshotId: string;
  sessions: SavedExplorationSession[];
  customEntityCount: number;
  onChangeSnapshot: (id: string) => void;
  onSaveSession: (name: string) => void;
  onLoadSession: (s: SavedExplorationSession) => void;
  onDeleteSession: (id: string) => void;
  onResetWorkspace: () => void;
  onRegisterEntity: (input: CustomEntityInput) => void;
  onJumpToNode: (id: string) => void;
  onClose: () => void;
}

type ConsoleTab = 'integrity' | 'acceptance' | 'temporal' | 'resolution' | 'sessions' | 'register';

export const OntologyConsole: React.FC<OntologyConsoleProps> = ({
  open,
  graph,
  activeSnapshotId,
  sessions,
  customEntityCount,
  onChangeSnapshot,
  onSaveSession,
  onLoadSession,
  onDeleteSession,
  onResetWorkspace,
  onRegisterEntity,
  onJumpToNode,
  onClose,
}) => {
  const { t } = useLanguage();
  const [tab, setTab] = useState<ConsoleTab>('integrity');
  const [sessionName, setSessionName] = useState('');
  const [formLabel, setFormLabel] = useState('');
  const [formClass, setFormClass] = useState<NodeClass>('machine');
  const [formTerritory, setFormTerritory] = useState<TerritoryId>('shop_floor');
  const [formParentId, setFormParentId] = useState('DOM-FIL');
  const [formSource, setFormSource] = useState('PLC / MES');
  const [formOwner, setFormOwner] = useState('Plant Operations');
  const [formSummary, setFormSummary] = useState('');
  const [formClassif, setFormClassif] = useState<SovereigntyClass>('Internal Operational');
  const [formMsg, setFormMsg] = useState<string | null>(null);

  const audit = useMemo(() => (open ? runGraphIntegrityAudit(graph) : null), [graph, open]);
  const acceptance = useMemo(() => (open ? generateAcceptanceReport(graph) : null), [graph, open]);
  const resolutionRows = useMemo(() => (open ? buildEntityResolutionLedger(graph) : []), [graph, open]);

  if (!open || !audit || !acceptance) return null;

  const parentCandidates = graph.nodes.filter(
    (n) =>
      n.territory === formTerritory &&
      ['territory', 'domain', 'department', 'subdepartment', 'production_line', 'machine', 'job_role'].includes(
        n.nodeClass
      )
  );

  const handleSubmitEntity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formLabel.trim()) return;
    onRegisterEntity({
      label: formLabel.trim(),
      nodeClass: formClass,
      territory: formTerritory,
      parentId: formParentId || (formTerritory === 'shop_floor' ? 'ZONE-SHOP-FLOOR' : formTerritory === 'top_floor' ? 'ZONE-TOP-FLOOR' : 'ZONE-BUSINESS'),
      summary: formSummary.trim() || 'Dynamically registered entity inheriting full ontology governance, provenance, and recursive expansion.',
      sourceSystem: formSource,
      owner: formOwner,
      classification: formClassif,
    });
    setFormMsg(`Registered “${formLabel.trim()}” into the live canonical graph.`);
    setFormLabel('');
    setFormSummary('');
  };

  return (
    <div
      data-testid="ontology-console"
      role="dialog"
      aria-label="Formal Ontology, Integrity Audit, Temporal Versioning, Entity Resolution & Extensible Registry"
      className="fixed inset-x-0 bottom-0 top-13 z-40 flex flex-col bg-white border-t border-[#CBD5E1] shadow-2xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-3">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-medium text-[#64748B]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#047857]" />
            <span>{t('oc.subtitle')} · {graph.nodes.length.toLocaleString()} {t('oc.entities')} · {graph.edges.length.toLocaleString()} {t('oc.edges')}</span>
          </div>
          <h1 className="text-base font-bold text-[#0F172A]">{t('oc.title')}</h1>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Ontology Console"
          className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-1.5 text-xs">
        {(
          [
            ['integrity', `${t('oc.tab.integrity')} (${audit.scorePct}%)`, ShieldCheck],
            ['acceptance', `${t('oc.tab.acceptance')} (${acceptance.totalEntities.toLocaleString()})`, BarChart3],
            ['temporal', t('oc.tab.temporal'), Clock],
            ['resolution', `${t('oc.tab.resolution')} (${resolutionRows.length})`, Layers],
            ['sessions', `${t('oc.tab.sessions')} (${sessions.length})`, Bookmark],
            ['register', `${t('oc.tab.register')} (+${customEntityCount})`, Plus],
          ] as [ConsoleTab, string, React.FC<{ className?: string }>][]
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold whitespace-nowrap cursor-pointer ${
              tab === id ? 'bg-white text-[#0F172A] shadow-xs border border-[#E2E8F0]' : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className="atlas-scroll flex-1 overflow-y-auto p-6 max-w-[1040px] w-full mx-auto space-y-5 text-xs">
        {tab === 'integrity' && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <div className="text-[11px] text-[#64748B]">{t('oc.score')}</div>
                <div className="mt-1 text-2xl font-bold text-[#047857] tabular-nums">{audit.scorePct}%</div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <div className="text-[11px] text-[#64748B]">{t('oc.passed')}</div>
                <div className="mt-1 text-2xl font-bold text-[#0F172A] tabular-nums">{audit.passedChecks}/{audit.totalChecks}</div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <div className="text-[11px] text-[#64748B]">{t('oc.errors')}</div>
                <div className="mt-1 text-2xl font-bold text-[#0F172A] tabular-nums">{audit.errors.length}</div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <div className="text-[11px] text-[#64748B]">{t('oc.warnings')}</div>
                <div className="mt-1 text-2xl font-bold text-[#D97706] tabular-nums">{audit.warnings.length + audit.infos.length}</div>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] divide-y divide-[#E2E8F0]">
              {(Object.entries(audit.summaryByType) as [string, number][]).map(([k, count]) => (
                <div key={k} className="flex items-center justify-between px-4 py-2.5">
                  <span className="font-semibold capitalize text-[#0F172A]">{k.replace(/_/g, ' ')}</span>
                  <span className={`inline-flex items-center gap-1 font-semibold tabular-nums ${count === 0 ? 'text-[#047857]' : 'text-[#D97706]'}`}>
                    {count === 0 ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
                    {count === 0 ? 'Pass (0)' : `${count} noted`}
                  </span>
                </div>
              ))}
            </div>

            {[...audit.errors, ...audit.warnings, ...audit.infos].slice(0, 18).length > 0 && (
              <div className="space-y-1.5">
                <div className="font-bold text-[#0F172A]">Audit Findings</div>
                {[...audit.errors, ...audit.warnings, ...audit.infos].slice(0, 18).map((f) => (
                  <div key={f.id} className="flex items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2">
                    <span className="text-[#334155]">
                      <strong className={f.severity === 'error' ? 'text-[#DC2626]' : f.severity === 'warning' ? 'text-[#D97706]' : 'text-[#0369A1]'}>
                        [{f.severity.toUpperCase()}]
                      </strong>{' '}
                      {f.message}
                    </span>
                    {f.nodeId && (
                      <button
                        type="button"
                        onClick={() => {
                          onJumpToNode(f.nodeId!);
                          onClose();
                        }}
                        className="rounded border border-[#CBD5E1] px-2 py-0.5 text-[10.5px] font-semibold text-[#0369A1] hover:border-[#0284C7] cursor-pointer shrink-0"
                      >
                        Inspect
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {tab === 'acceptance' && (
          <div data-testid="acceptance-panel" className="space-y-4">
            <p className="text-[#475569] leading-relaxed">{t('acc.header')}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <div className="text-[11px] text-[#64748B]">{t('acc.totalEntities')}</div>
                <div className="mt-1 text-2xl font-bold text-[#0F172A] tabular-nums">
                  {acceptance.totalEntities.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <div className="text-[11px] text-[#64748B]">{t('acc.entityTypes')}</div>
                <div className="mt-1 text-2xl font-bold text-[#0284C7] tabular-nums">
                  {acceptance.uniqueEntityTypes}
                </div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <div className="text-[11px] text-[#64748B]">{t('acc.totalEdges')}</div>
                <div className="mt-1 text-2xl font-bold text-[#0F172A] tabular-nums">
                  {acceptance.totalRelationships.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <div className="text-[11px] text-[#64748B]">{t('acc.buildTime')}</div>
                <div className="mt-1 text-2xl font-bold text-[#047857] tabular-nums">
                  {acceptance.buildTimeMs} ms
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              {[
                ['Documents', acceptance.totalDocuments],
                ['Processes', acceptance.totalProcesses],
                ['Reports', acceptance.totalReports],
                ['KPIs / Vars', acceptance.totalKpisAndVariables],
                ['Data Types', acceptance.uniqueDataTypes],
                ['Software', acceptance.totalSoftwarePlatforms],
                ['Sources', acceptance.totalSources],
              ].map(([lbl, val]) => (
                <div key={String(lbl)} className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2">
                  <div className="text-[10px] font-medium text-[#64748B]">{lbl}</div>
                  <div className="text-sm font-bold text-[#0F172A] tabular-nums">{Number(val).toLocaleString()}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-2.5">
                <div className="font-bold text-[#0F172A]">{t('acc.territorySplit')}</div>
                {(
                  [
                    ['SHOP FLOOR DIVISION', acceptance.territoryDistribution.shop_floor, '#0284C7'],
                    ['TOP FLOOR', acceptance.territoryDistribution.top_floor, '#0F172A'],
                    ['BUSINESS', acceptance.territoryDistribution.business, '#D97706'],
                  ] as [string, number, string][]
                ).map(([label, count, color]) => {
                  const pct = acceptance.totalEntities ? (count / acceptance.totalEntities) * 100 : 0;
                  return (
                    <div key={label} className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="font-semibold text-[#334155]">{label}</span>
                        <span className="font-bold text-[#0F172A] tabular-nums">{count.toLocaleString()} ({pct.toFixed(1)}%)</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-2.5">
                <div className="font-bold text-[#0F172A]">{t('acc.provenanceSplit')}</div>
                {(
                  [
                    [t('acc.verifiedRef'), acceptance.epistemicSummary.verifiedOrReference, '#047857'],
                    [t('acc.simCalc'), acceptance.epistemicSummary.simulatedOrCalculated, '#0284C7'],
                    [t('acc.propUnres'), acceptance.epistemicSummary.proposedOrUnresolved, '#D97706'],
                  ] as [string, number, string][]
                ).map(([label, count, color]) => {
                  const pct = acceptance.totalEntities ? (count / acceptance.totalEntities) * 100 : 0;
                  return (
                    <div key={label} className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="font-semibold text-[#334155]">{label}</span>
                        <span className="font-bold text-[#0F172A] tabular-nums">{count.toLocaleString()} ({pct.toFixed(1)}%)</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
              <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#E2E8F0] font-bold text-[#0F172A]">
                {t('acc.metricChecks')}
              </div>
              <div className="divide-y divide-[#E2E8F0]">
                {acceptance.metrics.map((m) => (
                  <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2">
                    <div>
                      <div className="font-semibold text-[#0F172A]">{m.label}</div>
                      <div className="text-[10.5px] text-[#64748B]">{m.formula}</div>
                    </div>
                    <div className="flex items-center gap-2 tabular-nums">
                      {m.numerator !== undefined && m.denominator !== undefined && (
                        <span className="text-[10.5px] text-[#64748B]">
                          ({m.numerator.toLocaleString()} / {m.denominator.toLocaleString()})
                        </span>
                      )}
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                          m.status === 'pass'
                            ? 'bg-[#ECFDF5] text-[#047857]'
                            : m.status === 'warn'
                            ? 'bg-[#FEF2F2] text-[#B91C1C]'
                            : 'bg-[#EFF6FF] text-[#1D4ED8]'
                        }`}
                      >
                        {typeof m.value === 'number' ? m.value.toLocaleString() : m.value}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFBEB] p-3.5 text-[11px] text-[#92400E] leading-relaxed">
              {t('acc.truthNote')}
            </div>
          </div>
        )}

        {tab === 'temporal' && (
          <div className="space-y-3">
            <p className="text-[#475569] leading-relaxed">
              Switch active temporal graph snapshot without overwriting historical configurations, org assignments, RO membrane replacements, or dataset schema revisions.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {TEMPORAL_SNAPSHOTS.map((snap) => {
                const isAct = snap.id === activeSnapshotId;
                return (
                  <button
                    key={snap.id}
                    type="button"
                    onClick={() => onChangeSnapshot(snap.id)}
                    className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
                      isAct
                        ? 'border-[#0284C7] bg-[#F0F9FF] ring-2 ring-[#0284C7]/20'
                        : 'border-[#E2E8F0] bg-white hover:border-[#0284C7]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#0F172A]">{snap.label}</span>
                      <span className="rounded bg-white border border-[#CBD5E1] px-1.5 py-0.5 text-[10px] font-semibold text-[#0369A1]">
                        {snap.versionTag}
                      </span>
                    </div>
                    <div className="mt-1 text-[10.5px] font-medium text-[#64748B]">As of {snap.asOfDate}</div>
                    <p className="mt-2 text-[11px] leading-relaxed text-[#334155]">{snap.description}</p>
                    <div className="mt-2.5 text-[10.5px] font-semibold text-[#0284C7]">
                      {Object.keys(snap.nodeOverrides).length} historical node revisions
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'resolution' && (
          <div className="space-y-3">
            <p className="text-[#475569]">
              Reconciles unit mismatches, duplicate identifiers, naming drift, manual tally errors, and OCR ambiguity across systems while keeping original raw source references intact.
            </p>
            <div className="space-y-2">
              {resolutionRows.map((r) => (
                <div key={r.id} className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-[#0F172A]">{r.canonicalName} <span className="text-[#64748B] font-normal">· {r.issueType}</span></div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                        r.status === 'Unresolved Conflict'
                          ? 'bg-[#FEF2F2] text-[#B91C1C]'
                          : r.status === 'Pending Validation'
                          ? 'bg-[#FFFBEB] text-[#92400E]'
                          : 'bg-[#ECFDF5] text-[#047857]'
                      }`}>
                        {r.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onJumpToNode(r.canonicalNodeId);
                          onClose();
                        }}
                        className="rounded border border-[#CBD5E1] px-2 py-0.5 text-[10.5px] font-semibold text-[#0369A1] hover:border-[#0284C7] cursor-pointer"
                      >
                        Jump to Node
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-[#475569]">
                    <div><strong className="text-[#0F172A]">Raw ({r.sourceSystem}):</strong> {r.rawIdentifier} = {r.rawExample}</div>
                    <div><strong className="text-[#0F172A]">Canonical:</strong> {r.normalizedValue}</div>
                  </div>
                  <div className="text-[10.5px] text-[#64748B]">Rule: {r.resolutionRule} · Preserved ref: {r.preservedSourceRef}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'sessions' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={sessionName}
                onChange={(e) => setSessionName(e.target.value)}
                placeholder="Name current graph state (e.g. RO-02 Audit Session)…"
                className="flex-1 min-w-[220px] rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs focus:border-[#0284C7] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  onSaveSession(sessionName.trim() || `Session ${sessions.length + 1}`);
                  setSessionName('');
                }}
                className="flex items-center gap-1.5 rounded-lg bg-[#0284C7] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0369A1] cursor-pointer"
              >
                <Bookmark className="h-3.5 w-3.5" /> Save Session
              </button>
              <button
                type="button"
                onClick={onResetWorkspace}
                className="flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#334155] hover:bg-[#F1F5F9] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Saved State
              </button>
            </div>

            {sessions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#CBD5E1] p-6 text-center text-[#64748B]">
                No saved sessions yet. Your live canvas positions, expanded branches, filters, snapshot, and zoom are auto-saved in local browser storage.
              </div>
            ) : (
              <div className="space-y-2">
                {sessions.map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3">
                    <div>
                      <div className="font-bold text-[#0F172A]">{s.name}</div>
                      <div className="text-[10.5px] text-[#64748B]">
                        {s.expandedIds.length} expanded · {s.layoutMode} layout · {s.temporalSnapshotId} · {new Date(s.savedAt).toLocaleString()}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onLoadSession(s);
                          onClose();
                        }}
                        className="rounded-lg border border-[#0284C7] bg-[#F0F9FF] px-3 py-1 text-[11px] font-semibold text-[#0369A1] hover:bg-[#E0F2FE] cursor-pointer"
                      >
                        Restore
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSession(s.id)}
                        aria-label={`Delete session ${s.name}`}
                        className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'register' && (
          <form onSubmit={handleSubmitEntity} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 space-y-3.5">
            <div>
              <h2 className="text-sm font-bold text-[#0F172A]">Register New Canonical Entity</h2>
              <p className="mt-0.5 text-[11px] text-[#64748B]">
                Any new department, job role, machine, software tool, dataset, or business entity automatically inherits recursive expansion, search, path trace, provenance, temporal versioning, and integrity checks.
              </p>
            </div>
            {formMsg && (
              <div className="rounded-lg border border-[#6EE7B7] bg-[#ECFDF5] px-3 py-2 text-[11px] font-semibold text-[#047857]">
                {formMsg}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="font-semibold text-[#0F172A]">Canonical Name</span>
                <input
                  required
                  value={formLabel}
                  onChange={(e) => setFormLabel(e.target.value)}
                  placeholder="e.g. Inline Ozone Analyzer OZ-03"
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 focus:border-[#0284C7] focus:outline-none"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-[#0F172A]">Entity Type</span>
                <select
                  value={formClass}
                  onChange={(e) => setFormClass(e.target.value as NodeClass)}
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5"
                >
                  <option value="machine">Machine / Equipment</option>
                  <option value="department">Department</option>
                  <option value="job_role">Job Role</option>
                  <option value="tool_software">Software Tool</option>
                  <option value="process">Process</option>
                  <option value="dataset">Dataset</option>
                  <option value="sensor_tag">Sensor Tag</option>
                  <option value="business_entity">Business Entity</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-[#0F172A]">Primary Territory</span>
                <select
                  value={formTerritory}
                  onChange={(e) => setFormTerritory(e.target.value as TerritoryId)}
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5"
                >
                  <option value="shop_floor">SHOP FLOOR DIVISION</option>
                  <option value="top_floor">TOP FLOOR</option>
                  <option value="business">BUSINESS</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-[#0F172A]">Parent Entity</span>
                <select
                  value={formParentId}
                  onChange={(e) => setFormParentId(e.target.value)}
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5"
                >
                  {parentCandidates.slice(0, 60).map((p) => (
                    <option key={p.id} value={p.id}>{p.label} ({p.id})</option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-[#0F172A]">Source System</span>
                <input value={formSource} onChange={(e) => setFormSource(e.target.value)} className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5" />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-[#0F172A]">Owner / Classification</span>
                <div className="flex gap-2">
                  <input value={formOwner} onChange={(e) => setFormOwner(e.target.value)} className="flex-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5" />
                  <select value={formClassif} onChange={(e) => setFormClassif(e.target.value as SovereigntyClass)} className="rounded-lg border border-[#CBD5E1] bg-white px-2 py-1.5">
                    <option value="Internal Operational">Internal</option>
                    <option value="Restricted OT / Critical">Restricted OT</option>
                    <option value="Confidential Commercial">Confidential</option>
                    <option value="Public">Public</option>
                  </select>
                </div>
              </label>
            </div>
            <label className="block space-y-1">
              <span className="font-semibold text-[#0F172A]">Operational Summary</span>
              <textarea
                rows={2}
                value={formSummary}
                onChange={(e) => setFormSummary(e.target.value)}
                placeholder="Describe technical role, ownership, and data connections..."
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5"
              />
            </label>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-lg bg-[#0284C7] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0369A1] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Register into Canonical Graph
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
