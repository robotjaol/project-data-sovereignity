import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  FileText,
  GitMerge,
  Layers,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import type { KnowledgeGraph } from '../data/graphBuilder';
import { INDUSTRIAL_SCENARIOS } from '../data/scenarios';
import {
  combineScenariosForSovereignty,
  runSovereigntyFusion,
  type SovereigntyFusionReport,
} from '../engine/sovereigntyFusion';
import { useLanguage } from '../context/LanguageContext';
import type { ActionStatus, RemediationAction } from '../utils/storage';

interface SovereigntyFusionModalProps {
  open: boolean;
  graph: KnowledgeGraph;
  remediationActions?: Record<string, RemediationAction>;
  onUpdateRemediation?: (key: string, next: RemediationAction) => void;
  onExportBrief?: (report: SovereigntyFusionReport) => void;
  onIsolateCombinedGraph: (nodeIds: string[], label: string) => void;
  onInspectNode: (nodeId: string) => void;
  onOpenScenario: (scenarioId: string) => void;
  onClose: () => void;
}

type FusionTab = 'cascades' | 'collisions' | 'spof' | 'combiner';

export const SovereigntyFusionModal: React.FC<SovereigntyFusionModalProps> = ({
  open,
  graph,
  remediationActions = {},
  onUpdateRemediation,
  onExportBrief,
  onIsolateCombinedGraph,
  onInspectNode,
  onOpenScenario,
  onClose,
}) => {
  const { lang } = useLanguage();
  const [tab, setTab] = useState<FusionTab>('cascades');
  const [selectedIds, setSelectedIds] = useState<string[]>(['SC-001', 'SC-101', 'SC-115']);
  const [combinerFilter, setCombinerFilter] = useState('');

  const report = useMemo(() => (open ? runSovereigntyFusion(graph) : null), [open, graph]);
  const combined = useMemo(
    () => (open ? combineScenariosForSovereignty(graph, selectedIds) : null),
    [open, graph, selectedIds]
  );

  const filteredScenarios = useMemo(() => {
    const q = combinerFilter.trim().toLowerCase();
    if (!q) return INDUSTRIAL_SCENARIOS.slice(0, 60);
    return INDUSTRIAL_SCENARIOS.filter(
      (s) =>
        s.id.toLowerCase().includes(q) ||
        s.title.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.domain.toLowerCase().includes(q)
    ).slice(0, 40);
  }, [combinerFilter]);

  if (!open || !report || !combined) return null;

  const togglePick = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      if (prev.length >= 5) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  return (
    <div
      data-testid="fusion-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/28 p-3 sm:p-6 apple-fade-in"
      style={{ backdropFilter: 'blur(12px)' }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Ontology Sovereignty Fusion Engine"
        className="flex h-[min(860px,92vh)] w-full max-w-[1060px] flex-col overflow-hidden rounded-2xl bg-white/94 dark:bg-[#1C1C1E]/95 shadow-[0_28px_80px_rgba(0,0,0,0.28)] ring-1 ring-black/8 dark:ring-white/12 apple-sheet-in"
        style={{ backdropFilter: 'blur(28px) saturate(180%)' }}
      >
        {/* Minimalist Apple Studio Header */}
        <div className="flex items-start justify-between gap-4 border-b border-black/6 dark:border-white/10 px-6 py-5">
          <div>
            <div className="text-[11px] font-semibold tracking-[0.06em] uppercase text-[#6E6E73] dark:text-[#98989D]">
              {lang === 'id' ? 'Sintesis Lintas Divisi' : 'Cross-Division Synthesis'}
            </div>
            <h2 className="mt-0.5 text-[22px] font-semibold tracking-[-0.025em] text-[#1D1D1F] dark:text-[#F5F5F7]">
              Ontology Sovereignty Fusion
            </h2>
            <p className="mt-1 text-[13px] text-[#6E6E73] dark:text-[#AEAEB2]">
              {lang === 'id'
                ? 'Menggabungkan bukti dari seluruh skenario industri untuk menemukan tabrakan data, titik rawan tunggal, dan tuas inovasi.'
                : 'Fuses evidence across every factory investigation to expose truth collisions, single points of failure, and leverage points.'}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onExportBrief && (
              <button
                type="button"
                data-testid="fusion-export-brief-btn"
                onClick={() => onExportBrief(report)}
                className="inline-flex items-center gap-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.1] px-3.5 py-1.5 text-[12px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.12] dark:hover:bg-white/[0.18] transition-colors cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Executive Brief</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Fusion Engine"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/5 dark:bg-white/10 text-[#6E6E73] dark:text-[#AEAEB2] hover:bg-black/10 hover:text-[#1D1D1F] dark:hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Crisp Unboxed Metric Strip (Zero Pill Sandwiches) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border-b border-black/6 bg-[#F5F5F7]/65 px-6 py-3.5 gap-4">
          <div>
            <div className="text-[11px] font-medium text-[#6E6E73]">Cases Fused</div>
            <div className="mt-0.5 text-[20px] font-semibold tracking-tight text-[#1D1D1F] tabular-nums">
              {report.totalScenarios}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-[#6E6E73]">Systemic Cascades</div>
            <div className="mt-0.5 text-[20px] font-semibold tracking-tight text-[#1D1D1F] tabular-nums">
              {report.totalClusters}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-[#6E6E73]">Truth Collisions</div>
            <div className="mt-0.5 text-[20px] font-semibold tracking-tight text-[#B91C1C] tabular-nums">
              {report.totalCollisions}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-[#6E6E73]">Canonical Graph</div>
            <div className="mt-0.5 text-[20px] font-semibold tracking-tight text-[#1D1D1F] tabular-nums">
              {report.totalEntities.toLocaleString()}
              <span className="ml-1.5 text-[11px] font-normal text-[#6E6E73]">
                / {report.totalEdges.toLocaleString()} edges
              </span>
            </div>
          </div>
        </div>

        {/* Apple Segmented Control Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/6 px-6 py-3">
          <div className="inline-flex items-center rounded-lg bg-black/[0.05] p-0.5">
            {(
              [
                ['cascades', 'Systemic Cascades'],
                ['collisions', 'Truth Collisions'],
                ['spof', 'SPOF Blind-Spots'],
                ['combiner', 'Multi-Case Combiner'],
              ] as [FusionTab, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                data-testid={`fusion-tab-${k}`}
                onClick={() => setTab(k)}
                className={`rounded-md px-3 py-1.5 text-[12px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                  tab === k
                    ? 'bg-white text-[#1D1D1F] shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === 'combiner' && (
            <button
              type="button"
              data-testid="fusion-isolate-btn"
              onClick={() => {
                onIsolateCombinedGraph(
                  combined.isolatedNodeIds,
                  `Fused: ${combined.selectedScenarioIds.join(' + ')}`
                );
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0071E3] px-4 py-1.5 text-[12px] font-medium text-white hover:bg-[#0077ED] transition-colors cursor-pointer whitespace-nowrap"
            >
              <GitMerge className="h-3.5 w-3.5" />
              <span>Isolate Fused Graph</span>
            </button>
          )}
        </div>

        {/* Main Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 atlas-scroll">
          {tab === 'cascades' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {report.systemicClusters.map((cl) => (
                <div
                  key={cl.id}
                  className="flex flex-col justify-between rounded-xl bg-[#FAFAFC] p-5 ring-1 ring-black/[0.06] hover:ring-black/[0.14] transition-all"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-3 text-[11px] font-medium text-[#6E6E73]">
                      <span className="tabular-nums">{cl.id} · {cl.scenarios.length} cases · {cl.crossDivisionCount} depts</span>
                      <span className="tabular-nums text-[#0071E3]">Jaccard {cl.avgJaccard}</span>
                    </div>
                    <h3 className="mt-1.5 text-[15px] font-semibold tracking-tight text-[#1D1D1F]">
                      {cl.title}
                    </h3>
                    <p className="mt-2 text-[12.5px] leading-relaxed text-[#424245]">
                      {cl.leverageSummary}
                    </p>
                    <div className="mt-3 pt-3 border-t border-black/6 text-[11.5px] text-[#6E6E73] space-y-1">
                      <div>
                        <span className="font-medium text-[#1D1D1F]">Shared Datasets:</span>{' '}
                        {cl.sharedDatasets.join(' · ')}
                      </div>
                      <div>
                        <span className="font-medium text-[#1D1D1F]">Assets:</span>{' '}
                        {cl.sharedEquipment.join(' · ')}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-black/6">
                    <div className="text-[11px] text-[#6E6E73] truncate tabular-nums">
                      {cl.scenarioIds.slice(0, 4).join(', ')}
                      {cl.scenarioIds.length > 4 ? ` +${cl.scenarioIds.length - 4}` : ''}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedIds(cl.scenarioIds.slice(0, 4));
                        setTab('combiner');
                      }}
                      className="inline-flex items-center gap-1 text-[12px] font-medium text-[#0071E3] hover:underline cursor-pointer shrink-0"
                    >
                      <span>Fuse cluster</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'collisions' && (
            <div className="divide-y divide-black/6 rounded-xl bg-[#FAFAFC] ring-1 ring-black/[0.06]">
              {report.truthCollisions.map((tc) => (
                <div key={tc.id} className="p-5 hover:bg-white/80 transition-colors">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[11px] font-medium text-[#6E6E73]">
                      <ShieldAlert className={`h-3.5 w-3.5 ${tc.severity === 'critical' ? 'text-[#B91C1C]' : 'text-[#D97706]'}`} />
                      <span className="tabular-nums">{tc.id}</span>
                      <span>·</span>
                      <span className={tc.severity === 'critical' ? 'text-[#B91C1C] font-semibold' : 'text-[#92400E] font-semibold'}>
                        {tc.severity.toUpperCase()}
                      </span>
                      <span>·</span>
                      <span>{tc.leftSystem} ↔ {tc.rightSystem}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onInspectNode(tc.sourceNodeId);
                        onClose();
                      }}
                      className="text-[11.5px] font-medium text-[#0071E3] hover:underline cursor-pointer"
                    >
                      Inspect source
                    </button>
                  </div>
                  <h3 className="mt-1.5 text-[15px] font-semibold text-[#1D1D1F]">{tc.title}</h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#424245]">
                    {tc.evidenceSummary}
                  </p>
                  <div className="mt-2.5 text-[12px] text-[#1D1D1F]">
                    <span className="font-semibold text-[#0071E3]">Sovereignty Fix: </span>
                    {tc.remediationPlaybook}
                  </div>
                  {tc.linkedScenarioIds.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-[#6E6E73] dark:text-[#98989D]">
                      <span>Exposed cases:</span>
                      {tc.linkedScenarioIds.map((sid) => (
                        <button
                          key={sid}
                          type="button"
                          onClick={() => {
                            onOpenScenario(sid);
                            onClose();
                          }}
                          className="font-medium text-[#1D1D1F] dark:text-[#F5F5F7] underline decoration-black/20 dark:decoration-white/25 hover:decoration-[#0071E3] hover:text-[#0071E3] tabular-nums cursor-pointer"
                        >
                          {sid}
                        </button>
                      ))}
                    </div>
                  )}
                  {onUpdateRemediation && (() => {
                    const act = remediationActions[tc.id] ?? { status: 'open' as ActionStatus, owner: '', dueDate: '', note: '', updatedAt: '' };
                    return (
                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-black/[0.06] dark:border-white/[0.08] pt-3">
                        <select
                          aria-label={`Action status for ${tc.id}`}
                          value={act.status}
                          onChange={(e) =>
                            onUpdateRemediation(tc.id, {
                              ...act,
                              status: e.target.value as ActionStatus,
                              updatedAt: new Date().toISOString(),
                            })
                          }
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold focus:outline-none cursor-pointer ${
                            act.status === 'mitigated'
                              ? 'bg-[#16794B]/15 text-[#16794B] dark:text-[#30D158]'
                              : act.status === 'assigned'
                              ? 'bg-[#C77700]/15 text-[#9A5B00] dark:text-[#FFD60A]'
                              : 'bg-[#D70015]/12 text-[#B91C1C] dark:text-[#FF6961]'
                          }`}
                        >
                          <option value="open">Open</option>
                          <option value="assigned">Assigned</option>
                          <option value="mitigated">Mitigated</option>
                        </select>
                        <input
                          type="text"
                          value={act.owner}
                          placeholder="Assign owner..."
                          onChange={(e) =>
                            onUpdateRemediation(tc.id, {
                              ...act,
                              owner: e.target.value,
                              status: act.status === 'open' && e.target.value.trim() ? 'assigned' : act.status,
                              updatedAt: new Date().toISOString(),
                            })
                          }
                          className="w-36 rounded-full bg-black/[0.04] dark:bg-white/[0.08] px-3 py-1 text-[11px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder:text-[#8E8E93] focus:outline-none focus:ring-1 focus:ring-[#0071E3]"
                        />
                        <input
                          type="date"
                          value={act.dueDate}
                          aria-label={`Due date for ${tc.id}`}
                          onChange={(e) =>
                            onUpdateRemediation(tc.id, {
                              ...act,
                              dueDate: e.target.value,
                              updatedAt: new Date().toISOString(),
                            })
                          }
                          className="rounded-full bg-black/[0.04] dark:bg-white/[0.08] px-2.5 py-1 text-[11px] text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-1 focus:ring-[#0071E3]"
                        />
                      </div>
                    );
                  })()}
                </div>
              ))}
            </div>
          )}

          {tab === 'spof' && (
            <div className="overflow-x-auto rounded-xl bg-[#FAFAFC] ring-1 ring-black/[0.06]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-black/8 text-[11px] font-semibold text-[#6E6E73]">
                    <th className="py-3 px-4">Entity</th>
                    <th className="py-3 px-3 text-right">Criticality</th>
                    <th className="py-3 px-3 text-right">Links</th>
                    <th className="py-3 px-3 text-right">Cases</th>
                    <th className="py-3 px-3 text-right">Cross-Zone</th>
                    <th className="py-3 px-4">Recommended Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/6 text-[12px]">
                  {report.spofBlindSpots.map((row) => (
                    <tr key={row.nodeId} className="hover:bg-white transition-colors">
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => {
                            onInspectNode(row.nodeId);
                            onClose();
                          }}
                          className="text-left group cursor-pointer"
                        >
                          <div className="font-semibold text-[#1D1D1F] group-hover:text-[#0071E3]">
                            {row.label}
                          </div>
                          <div className="text-[10.5px] text-[#6E6E73] tabular-nums">
                            {row.nodeId} · {row.provenance}
                          </div>
                        </button>
                      </td>
                      <td className="py-3 px-3 text-right font-semibold tabular-nums">
                        <span className={row.criticalityIndex >= 65 ? 'text-[#B91C1C]' : 'text-[#1D1D1F]'}>
                          {row.criticalityIndex}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right text-[#424245] tabular-nums">{row.blastDegree}</td>
                      <td className="py-3 px-3 text-right text-[#424245] tabular-nums">{row.scenarioExposure}</td>
                      <td className="py-3 px-3 text-right text-[#424245] tabular-nums">{row.crossZoneBridges}</td>
                      <td className="py-3 px-4 text-[#424245] max-w-[300px]">{row.recommendedFix}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'combiner' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left Picker */}
              <div className="lg:col-span-5 flex flex-col gap-3">
                <input
                  type="text"
                  value={combinerFilter}
                  onChange={(e) => setCombinerFilter(e.target.value)}
                  placeholder="Search 120+ cases to fuse (e.g. Shift, Ozone, Margin)..."
                  className="w-full rounded-xl bg-black/[0.04] px-3.5 py-2.5 text-[12.5px] text-[#1D1D1F] placeholder:text-[#86868B] ring-1 ring-black/6 focus:bg-white focus:ring-[#0071E3] focus:outline-none transition-all"
                />
                <div className="text-[11px] font-medium text-[#6E6E73] tabular-nums">
                  Selected {selectedIds.length} / 5: {selectedIds.join(' · ')}
                </div>
                <div className="max-h-[430px] overflow-y-auto space-y-1.5 pr-1 atlas-scroll">
                  {filteredScenarios.map((s) => {
                    const active = selectedIds.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => togglePick(s.id)}
                        className={`flex w-full items-start justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left transition-all cursor-pointer ring-1 ${
                          active
                            ? 'bg-[#0071E3]/[0.07] ring-[#0071E3]/40'
                            : 'bg-[#FAFAFC] ring-black/[0.05] hover:bg-white'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[10.5px] font-medium text-[#6E6E73] tabular-nums">
                            {s.id} · {s.category}
                          </div>
                          <div className="mt-0.5 text-[12px] font-medium text-[#1D1D1F] leading-snug">
                            {s.title}
                          </div>
                        </div>
                        <span
                          className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                            active ? 'bg-[#0071E3] text-white' : 'ring-1 ring-black/15'
                          }`}
                        >
                          {active && <Check className="h-2.5 w-2.5" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Live Synthesis Brief */}
              <div className="lg:col-span-7 flex flex-col gap-4">
                <div className="rounded-xl bg-[#1D1D1F] p-5 text-white">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#A1A1AA]">
                    <Sparkles className="h-3.5 w-3.5 text-[#30D158]" />
                    <span>Deterministic Cross-Division Verdict</span>
                  </div>
                  <p className="mt-2 text-[14px] leading-relaxed font-normal text-white/95">
                    {combined.executiveVerdict}
                  </p>
                  <div className="mt-4 pt-3 border-t border-white/10 grid grid-cols-3 gap-3 text-[11.5px]">
                    <div>
                      <div className="text-[#A1A1AA]">Ripple Cases</div>
                      <div className="text-[18px] font-semibold tabular-nums text-white">
                        {combined.hardenedScenarioIds.length}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#A1A1AA]">Coverage Uplift</div>
                      <div className="text-[18px] font-semibold tabular-nums text-[#30D158]">
                        {combined.sovereigntyUpliftPct}%
                      </div>
                    </div>
                    <div>
                      <div className="text-[#A1A1AA]">Systems Bridged</div>
                      <div className="text-[18px] font-semibold tabular-nums text-white">
                        {combined.involvedSystems.length}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Shortest Cross-Zone Bridge Chain */}
                <div className="rounded-xl bg-[#FAFAFC] p-4 ring-1 ring-black/[0.06]">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#6E6E73]">
                    <Layers className="h-3.5 w-3.5" />
                    <span>Cross-Zone Causal Bridge Path</span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[12px] font-medium text-[#1D1D1F]">
                    {combined.bridgePathLabels.map((lbl, idx) => (
                      <React.Fragment key={`${lbl}-${idx}`}>
                        {idx > 0 && <ArrowRight className="h-3 w-3 text-[#86868B] shrink-0" />}
                        <span className="truncate max-w-[160px]">{lbl}</span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                {/* Counter-Hypotheses & Unified Proof Gates */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-[#FAFAFC] p-4 ring-1 ring-black/[0.06]">
                    <div className="text-[11px] font-semibold text-[#6E6E73]">
                      Merged Counter-Hypotheses
                    </div>
                    <ul className="mt-2 space-y-1.5 text-[12px] text-[#424245]">
                      {combined.mergedHypotheses.map((h, i) => (
                        <li key={i} className="leading-snug">
                          {i + 1}. {h}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-[#FAFAFC] p-4 ring-1 ring-black/[0.06]">
                    <div className="text-[11px] font-semibold text-[#6E6E73]">
                      Unified Proof Gates
                    </div>
                    <ul className="mt-2 space-y-1.5 text-[12px] text-[#424245]">
                      {combined.unifiedProofGates.map((g, i) => (
                        <li key={i} className="leading-snug">
                          {i + 1}. {g}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
