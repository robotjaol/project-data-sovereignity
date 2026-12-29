import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  GitBranch,
  Info,
  Plus,
  Sparkles,
  TrendingUp,
  X,
  XCircle,
} from 'lucide-react';
import type { KnowledgeGraph } from '../data/graphBuilder';
import { EPISTEMIC_META } from '../engine/ontology';
import { discoverCompatibleVariables, validateVariableCombination } from '../engine/relationshipDiscovery';
import {
  buildHistogramBins,
  extractVariableSeries,
  pearsonCorrelation,
  type VariableSeriesData,
} from '../engine/variableAnalytics';
import { TERRITORY_META } from '../utils/nodeVisuals';

interface AnalyticsStudioProps {
  open: boolean;
  graph: KnowledgeGraph;
  selectedVariableIds: string[];
  graphVersion?: string;
  onToggleVariable: (id: string) => void;
  onJumpToNode: (id: string) => void;
  onClose: () => void;
}

type ChartType = 'timeseries' | 'scatter' | 'spc' | 'histogram' | 'matrix' | 'pareto';

const SERIES_COLORS = ['#0284C7', '#D97706', '#0F172A', '#0F766E'];

export const AnalyticsStudio: React.FC<AnalyticsStudioProps> = ({
  open,
  graph,
  selectedVariableIds,
  graphVersion = 'v2026.1',
  onToggleVariable,
  onJumpToNode,
  onClose,
}) => {
  const [chartType, setChartType] = useState<ChartType>('timeseries');
  const [showChecks, setShowChecks] = useState(false);

  const allVariables = useMemo(
    () => graph.nodes.filter((n) => Boolean(n.variableSeriesKey)),
    [graph.nodes]
  );

  const selectedSeries: VariableSeriesData[] = useMemo(() => {
    return selectedVariableIds
      .map((id) => graph.nodeMap.get(id))
      .filter((n): n is NonNullable<typeof n> => Boolean(n))
      .map(extractVariableSeries)
      .filter((s): s is VariableSeriesData => s !== null);
  }, [selectedVariableIds, graph.nodeMap]);

  const validation = useMemo(
    () => validateVariableCombination(graph, selectedSeries, graphVersion),
    [graph, selectedSeries, graphVersion]
  );

  const recommendations = useMemo(() => {
    const anchor = selectedVariableIds[0];
    if (!anchor) return [];
    return discoverCompatibleVariables(graph, anchor, 6).filter(
      (c) => !selectedVariableIds.includes(c.node.id)
    );
  }, [graph, selectedVariableIds]);

  if (!open) return null;

  const epi = EPISTEMIC_META[validation.epistemicTag];

  return (
    <div
      data-testid="analytics-studio"
      role="dialog"
      aria-label="Graph-Native Multi-Variable Chart Studio"
      className="fixed inset-x-0 bottom-0 top-13 z-40 flex flex-col md:flex-row border-t border-[#CBD5E1] bg-white shadow-2xl"
    >
      {/* Variable Selector Rail */}
      <div className="flex h-[34%] md:h-full md:w-[300px] shrink-0 flex-col border-b md:border-b-0 md:border-r border-[#E2E8F0] bg-[#F8FAFC]">
        <div className="border-b border-[#E2E8F0] px-4 py-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-[#0F172A] tracking-tight">Graph Variables</h2>
            <span className="text-[11px] font-medium text-[#64748B] tabular-nums">{selectedVariableIds.length}/4 active</span>
          </div>
          <p className="mt-1 text-[11px] leading-snug text-[#64748B]">
            Shift-click any variable dot on the graph or pick below to combine & validate.
          </p>
        </div>
        <div className="atlas-scroll flex-1 overflow-y-auto divide-y divide-[#E2E8F0]/80">
          {allVariables.map((v) => {
            const active = selectedVariableIds.includes(v.id);
            const tAccent = v.territory ? TERRITORY_META[v.territory].accent : '#0284C7';
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => onToggleVariable(v.id)}
                className={`flex w-full items-start justify-between gap-2 px-4 py-2.5 text-left transition-colors cursor-pointer ${
                  active ? 'bg-[#F0F9FF] border-r-2 border-r-[#0284C7]' : 'hover:bg-white'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[10px] font-medium" style={{ color: tAccent }}>
                    <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ backgroundColor: tAccent }} />
                    <span>{v.territory ? TERRITORY_META[v.territory].short : 'Factory'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#64748B]">{v.variableTimeScope === 'cycle_sample' ? 'Cycle' : v.variableTimeScope === 'order_run' ? 'Order' : '30d Daily'}</span>
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-[#0F172A] truncate">{v.shortLabel ?? v.label}</div>
                  <div className="text-[11px] text-[#64748B]">{v.unit ?? v.meta.unit}</div>
                </div>
                <span className={`mt-1 shrink-0 ${active ? 'text-[#0284C7]' : 'text-[#CBD5E1]'}`}>
                  {active ? <CheckCircle2 className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Chart Canvas */}
      <div className="atlas-scroll flex-1 overflow-y-auto bg-white">
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white px-6 py-3">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-medium text-[#64748B]">
              <BarChart3 className="h-3.5 w-3.5 text-[#0284C7]" />
              <span>Graph-Native Analytics Studio · {graphVersion} · SIM-2026.1-SEED</span>
            </div>
            <h1 className="mt-0.5 text-base font-bold text-[#0F172A]">Contextual Multi-Variable Charts</h1>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 overflow-x-auto">
              {(
                [
                  ['timeseries', 'Time-Series'],
                  ['scatter', 'Scatter'],
                  ['spc', 'SPC ±3σ'],
                  ['histogram', 'Histogram'],
                  ['matrix', 'Corr Matrix'],
                  ['pareto', 'Pareto'],
                ] as [ChartType, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setChartType(id)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    chartType === id ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Chart Studio"
              className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4 max-w-[1040px]">
          {/* Pre-Combination Validation Banner + Toggleable 7-Point Checklist */}
          <div
            className={`rounded-xl border px-4 py-3 text-xs ${
              validation.overallStatus === 'pass'
                ? 'border-[#BAE6FD] bg-[#F0F9FF] text-[#0C4A6E]'
                : validation.overallStatus === 'warn'
                ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]'
                : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-start gap-2 min-w-0">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <div className="leading-relaxed">
                  <strong className="font-semibold">Pre-Join Validation (DQ {validation.dqScorePct}%):</strong>{' '}
                  {validation.summary}
                  {validation.pearsonR !== null && (
                    <span className="ml-2 font-semibold tabular-nums">
                      Pearson r = {validation.pearsonR.toFixed(3)} · R² = {(validation.pearsonR * validation.pearsonR).toFixed(3)}
                    </span>
                  )}
                  <span className={`ml-2 font-semibold ${epi.colorClass}`}>[{epi.label}]</span>
                </div>
              </div>
              {validation.checks.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowChecks((v) => !v)}
                  className="text-[11px] font-semibold underline cursor-pointer shrink-0"
                >
                  {showChecks ? 'Hide 7 Checks' : 'View 7 Checks'}
                </button>
              )}
            </div>

            {showChecks && (
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 border-t border-black/10 pt-3">
                {validation.checks.map((c) => (
                  <div key={c.check} className="flex items-start gap-2 text-[11px] bg-white/80 rounded-lg px-2.5 py-1.5 border border-black/5">
                    {c.status === 'pass' ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#047857] mt-0.5" />
                    ) : c.status === 'warn' ? (
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#D97706] mt-0.5" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 shrink-0 text-[#DC2626] mt-0.5" />
                    )}
                    <div>
                      <div className="font-semibold text-[#0F172A]">{c.check}</div>
                      <div className="text-[#475569]">{c.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Relationship Discovery Recommendations */}
          {recommendations.length > 0 && (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0F172A] mb-2">
                <Sparkles className="h-3.5 w-3.5 text-[#0284C7]" />
                <span>Discovered Compatible Variables (shared window, process, owner & correlation)</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {recommendations.map((rec) => (
                  <button
                    key={rec.node.id}
                    type="button"
                    onClick={() => onToggleVariable(rec.node.id)}
                    className="flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-[11px] hover:border-[#0284C7] cursor-pointer"
                    title={rec.sharedReasons.join(' · ')}
                  >
                    <span className="font-semibold text-[#0F172A]">{rec.node.shortLabel ?? rec.node.label}</span>
                    {rec.correlationPreview !== undefined && (
                      <span className="text-[#0369A1] tabular-nums">r={rec.correlationPreview.toFixed(2)}</span>
                    )}
                    <span className="text-[#64748B] text-[10px]">({EPISTEMIC_META[rec.epistemicClass].label})</span>
                    <Plus className="h-3 w-3 text-[#0284C7]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Active Variable Lineage Chips (jump back to graph!) */}
          <div className="flex flex-wrap gap-2">
            {selectedSeries.map((s, idx) => (
              <button
                key={s.nodeId}
                type="button"
                onClick={() => {
                  onJumpToNode(s.nodeId);
                  onClose();
                }}
                className="flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-[11px] font-medium text-[#0F172A] hover:border-[#0284C7] cursor-pointer"
                title="Jump back to source node on graph"
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: SERIES_COLORS[idx % SERIES_COLORS.length] }} />
                <span>{s.label}</span>
                <span className="text-[#64748B] tabular-nums">({s.unit}) · Mean {s.mean >= 100 ? Math.round(s.mean) : s.mean.toFixed(2)}</span>
              </button>
            ))}
          </div>

          {/* Chart Rendering Surface */}
          <div className="rounded-xl border border-[#CBD5E1] bg-white p-5">
            {selectedSeries.length === 0 ? (
              <div className="flex h-[280px] items-center justify-center text-sm text-[#64748B]">
                Pick one or more variable nodes from the left list to render contextual charts.
              </div>
            ) : chartType === 'timeseries' ? (
              <MultiSeriesLineChart series={selectedSeries} />
            ) : chartType === 'scatter' ? (
              <ScatterChart series={selectedSeries} compatible={validation.compatible} />
            ) : chartType === 'spc' ? (
              <SpcChart s={selectedSeries[0]} />
            ) : chartType === 'histogram' ? (
              <HistogramChart s={selectedSeries[0]} />
            ) : chartType === 'matrix' ? (
              <CorrelationMatrix series={selectedSeries} compatible={validation.compatible} />
            ) : (
              <ParetoChart s={selectedSeries[0]} />
            )}
          </div>

          {/* Bidirectional Analytical Traceability Card */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2.5 text-[11px] text-[#475569]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-semibold text-[#0F172A]">
                <GitBranch className="h-3.5 w-3.5 text-[#0284C7]" />
                <span>Bidirectional Traceability & Epistemic Rationale</span>
              </div>
              <span className="text-[10px] font-semibold text-[#64748B]">
                Graph {validation.traceability.graphVersion} · Data {validation.traceability.datasetVersion}
              </span>
            </div>
            <p className="leading-relaxed">
              <strong className={epi.colorClass}>{epi.label}:</strong> {validation.epistemicRationale}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
              <div>
                <div className="font-semibold text-[#0F172A] mb-1">Calculation & Transformations</div>
                <div>{validation.traceability.calculationMethod}</div>
                <div className="mt-1 text-[#64748B]">{validation.traceability.transformations[0]}</div>
              </div>
              <div>
                <div className="font-semibold text-[#0F172A] mb-1">Raw Source Lineage (click to jump)</div>
                <div className="flex flex-wrap gap-1.5">
                  {[...validation.traceability.contributingNodeIds, ...validation.traceability.rawRecordIds].map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        onJumpToNode(id);
                        onClose();
                      }}
                      className="rounded border border-[#CBD5E1] bg-white px-2 py-0.5 text-[10.5px] font-semibold text-[#0369A1] hover:border-[#0284C7] cursor-pointer"
                    >
                      {id}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[10.5px] text-[#64748B]">
            <TrendingUp className="h-3.5 w-3.5 text-[#D97706] shrink-0" />
            <span>
              Simulated seed data (SIM-2026.1-SEED) is used for analytical demonstration only — never live plant telemetry.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const MultiSeriesLineChart: React.FC<{ series: VariableSeriesData[] }> = ({ series }) => {
  const W = 760, H = 280, padL = 52, padR = 20, padT = 20, padB = 34;
  const maxLen = Math.max(...series.map((s) => s.points.length));
  const normalize = series.length > 1 && new Set(series.map((s) => s.unit)).size > 1;
  const xPos = (i: number) => padL + (i / Math.max(1, maxLen - 1)) * (W - padL - padR);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold text-[#0F172A]">
          {normalize ? 'Normalized Multi-Series Trend (0–100% Scale)' : `Trend Comparison (${series[0].unit})`}
        </span>
        <span className="text-[11px] text-[#64748B]">{maxLen} simulated points</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-[280px] rounded-lg bg-[#FAFBFC] border border-[#E2E8F0]">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padT + t * (H - padT - padB);
          return <line key={t} x1={padL} y1={y} x2={W - padR} y2={y} stroke="#E2E8F0" strokeWidth={1} />;
        })}
        {series.map((s, si) => {
          const vals = s.points.map((p) => p.value);
          const gMin = normalize ? s.min : Math.min(...series.map((x) => x.min));
          const gMax = normalize ? s.max : Math.max(...series.map((x) => x.max));
          const span = gMax - gMin || 1;
          const yPos = (v: number) => padT + (1 - (v - gMin) / span) * (H - padT - padB);
          const d = s.points.map((p, i) => `${i === 0 ? 'M' : 'L'}${xPos(i).toFixed(1)},${yPos(p.value).toFixed(1)}`).join(' ');
          return (
            <g key={s.nodeId}>
              <path d={d} fill="none" stroke={SERIES_COLORS[si % SERIES_COLORS.length]} strokeWidth={2.2} strokeLinejoin="round" />
              {vals.map((v, i) => (
                <circle key={i} cx={xPos(i)} cy={yPos(v)} r={2.4} fill={SERIES_COLORS[si % SERIES_COLORS.length]} stroke="#FFFFFF" strokeWidth={0.8} />
              ))}
            </g>
          );
        })}
        {series[0].points.map((p, i) =>
          i % Math.ceil(maxLen / 10) === 0 || i === maxLen - 1 ? (
            <text key={i} x={xPos(i)} y={H - 12} textAnchor="middle" fontSize={10} fill="#64748B">
              {p.xLabel}
            </text>
          ) : null
        )}
      </svg>
    </div>
  );
};

const ScatterChart: React.FC<{ series: VariableSeriesData[]; compatible: boolean }> = ({ series, compatible }) => {
  if (series.length < 2) {
    return <div className="flex h-[260px] items-center justify-center text-sm text-[#64748B]">Select at least 2 variable nodes to draw a Scatter Correlation plot.</div>;
  }
  if (!compatible) {
    return <div className="flex h-[260px] items-center justify-center text-sm text-[#92400E]">Incompatible time windows — choose two Daily 30d or two Cycle Sample variables.</div>;
  }
  const [sx, sy] = series;
  const W = 760, H = 280, padL = 56, padR = 24, padT = 22, padB = 38;
  const n = Math.min(sx.points.length, sy.points.length);
  const spanX = sx.max - sx.min || 1;
  const spanY = sy.max - sy.min || 1;
  const xPos = (v: number) => padL + ((v - sx.min) / spanX) * (W - padL - padR);
  const yPos = (v: number) => padT + (1 - (v - sy.min) / spanY) * (H - padT - padB);
  const r = pearsonCorrelation(sx.points.map((p) => p.value), sy.points.map((p) => p.value));

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="font-semibold text-[#0F172A]">{sx.label} vs {sy.label}</span>
        <span className="font-semibold text-[#0369A1] tabular-nums">r = {r.toFixed(3)} · R² = {(r * r).toFixed(3)}</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-[280px] rounded-lg bg-[#FAFBFC] border border-[#E2E8F0]">
        {[0, 0.5, 1].map((t) => (
          <line key={t} x1={padL} y1={padT + t * (H - padT - padB)} x2={W - padR} y2={padT + t * (H - padT - padB)} stroke="#E2E8F0" />
        ))}
        {Array.from({ length: n }).map((_, i) => (
          <circle
            key={i}
            cx={xPos(sx.points[i].value)}
            cy={yPos(sy.points[i].value)}
            r={5}
            fill="rgba(2, 132, 199, 0.72)"
            stroke="#FFFFFF"
            strokeWidth={1.2}
          />
        ))}
        <text x={(padL + W - padR) / 2} y={H - 10} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="#475569">
          {sx.label} ({sx.unit})
        </text>
        <text x={18} y={H / 2} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="#475569" transform={`rotate(-90 18 ${H / 2})`}>
          {sy.label} ({sy.unit})
        </text>
      </svg>
    </div>
  );
};

const SpcChart: React.FC<{ s: VariableSeriesData }> = ({ s }) => {
  const W = 760, H = 280, padL = 54, padR = 64, padT = 20, padB = 34;
  const ucl = s.mean + 3 * s.stdDev;
  const lcl = s.mean - 3 * s.stdDev;
  const lo = Math.min(lcl, s.min);
  const hi = Math.max(ucl, s.max);
  const span = hi - lo || 1;
  const xPos = (i: number) => padL + (i / Math.max(1, s.points.length - 1)) * (W - padL - padR);
  const yPos = (v: number) => padT + (1 - (v - lo) / span) * (H - padT - padB);
  const path = s.points.map((p, i) => `${i === 0 ? 'M' : 'L'}${xPos(i).toFixed(1)},${yPos(p.value).toFixed(1)}`).join(' ');
  const ooc = s.points.filter((p) => p.value > ucl || p.value < lcl).length;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="font-semibold text-[#0F172A]">SPC Control Chart — {s.label} ({s.unit})</span>
        <span className={`font-semibold tabular-nums ${ooc > 0 ? 'text-[#DC2626]' : 'text-[#0F766E]'}`}>
          {ooc} points outside ±3σ
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-[280px] rounded-lg bg-[#FAFBFC] border border-[#E2E8F0]">
        <line x1={padL} y1={yPos(ucl)} x2={W - padR} y2={yPos(ucl)} stroke="#DC2626" strokeDasharray="4 3" />
        <line x1={padL} y1={yPos(s.mean)} x2={W - padR} y2={yPos(s.mean)} stroke="#0F766E" strokeWidth={1.2} />
        <line x1={padL} y1={yPos(lcl)} x2={W - padR} y2={yPos(lcl)} stroke="#DC2626" strokeDasharray="4 3" />
        <text x={W - padR + 6} y={yPos(ucl)} dominantBaseline="central" fontSize={9.5} fill="#DC2626" fontWeight={600}>UCL</text>
        <text x={W - padR + 6} y={yPos(s.mean)} dominantBaseline="central" fontSize={9.5} fill="#0F766E" fontWeight={600}>Mean</text>
        <text x={W - padR + 6} y={yPos(lcl)} dominantBaseline="central" fontSize={9.5} fill="#DC2626" fontWeight={600}>LCL</text>
        <path d={path} fill="none" stroke="#0284C7" strokeWidth={2.2} />
        {s.points.map((p, i) => {
          const isOut = p.value > ucl || p.value < lcl;
          return <circle key={i} cx={xPos(i)} cy={yPos(p.value)} r={isOut ? 4.5 : 2.8} fill={isOut ? '#DC2626' : '#0284C7'} stroke="#FFFFFF" strokeWidth={1} />;
        })}
      </svg>
    </div>
  );
};

const HistogramChart: React.FC<{ s: VariableSeriesData }> = ({ s }) => {
  const bins = buildHistogramBins(s.points.map((p) => p.value), 8);
  const maxC = Math.max(1, ...bins.map((b) => b.count));
  const W = 760, H = 260, padL = 40, padR = 20, padT = 20, padB = 38;
  const bw = (W - padL - padR) / bins.length - 10;

  return (
    <div>
      <div className="mb-2 text-xs font-semibold text-[#0F172A]">Distribution Histogram — {s.label} ({s.unit})</div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-[260px] rounded-lg bg-[#FAFBFC] border border-[#E2E8F0]">
        {bins.map((b, i) => {
          const h = (b.count / maxC) * (H - padT - padB);
          const x = padL + i * ((W - padL - padR) / bins.length) + 5;
          const y = H - padB - h;
          return (
            <g key={i}>
              <rect x={x} y={y} width={bw} height={Math.max(2, h)} rx={3} fill="#0284C7" opacity={0.85} />
              <text x={x + bw / 2} y={y - 6} textAnchor="middle" fontSize={10} fontWeight={600} fill="#0F172A">{b.count}</text>
              <text x={x + bw / 2} y={H - 14} textAnchor="middle" fontSize={9} fill="#64748B">{b.label}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const CorrelationMatrix: React.FC<{ series: VariableSeriesData[]; compatible: boolean }> = ({ series, compatible }) => {
  if (series.length < 2 || !compatible) {
    return <div className="flex h-[220px] items-center justify-center text-sm text-[#64748B]">Select 2–4 variables sharing the same time scope to compute the correlation matrix.</div>;
  }
  return (
    <div className="overflow-x-auto">
      <div className="mb-3 text-xs font-semibold text-[#0F172A]">Pairwise Pearson Correlation Matrix (r)</div>
      <table className="w-full border-collapse text-xs">
        <thead>
          <tr>
            <th className="p-2 text-left text-[#64748B] font-medium">Variable</th>
            {series.map((s) => (
              <th key={s.nodeId} className="p-2 text-center font-semibold text-[#0F172A]">{s.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {series.map((row) => (
            <tr key={row.nodeId}>
              <td className="p-2 font-semibold text-[#0F172A] whitespace-nowrap">{row.label}</td>
              {series.map((col) => {
                const r = pearsonCorrelation(row.points.map((p) => p.value), col.points.map((p) => p.value));
                const bg =
                  r >= 0.7 ? 'rgba(2, 132, 199, 0.22)' : r <= -0.7 ? 'rgba(217, 119, 6, 0.22)' : 'rgba(241, 245, 249, 0.9)';
                return (
                  <td key={col.nodeId} className="border border-white p-3 text-center font-semibold tabular-nums text-[#0F172A]" style={{ backgroundColor: bg }}>
                    {r.toFixed(2)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const ParetoChart: React.FC<{ s: VariableSeriesData }> = ({ s }) => {
  const sorted = [...s.points].sort((a, b) => b.value - a.value).slice(0, 10);
  const maxV = Math.max(1, ...sorted.map((x) => Math.abs(x.value)));
  const W = 760, H = 260, padL = 44, padR = 20, padT = 20, padB = 36;
  const bw = (W - padL - padR) / sorted.length - 10;

  return (
    <div>
      <div className="mb-2 text-xs font-semibold text-[#0F172A]">Top 10 Peak Records (Pareto Ranked) — {s.label} ({s.unit})</div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-[260px] rounded-lg bg-[#FAFBFC] border border-[#E2E8F0]">
        {sorted.map((p, i) => {
          const h = (Math.abs(p.value) / maxV) * (H - padT - padB);
          const x = padL + i * ((W - padL - padR) / sorted.length) + 5;
          const y = H - padB - h;
          return (
            <g key={i}>
              <rect x={x} y={y} width={bw} height={Math.max(2, h)} rx={3} fill={i < 3 ? '#D97706' : '#0284C7'} />
              <text x={x + bw / 2} y={y - 6} textAnchor="middle" fontSize={9.5} fontWeight={600} fill="#0F172A">
                {p.value >= 100 ? Math.round(p.value) : p.value.toFixed(1)}
              </text>
              <text x={x + bw / 2} y={H - 12} textAnchor="middle" fontSize={9.5} fill="#64748B">{p.xLabel}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
