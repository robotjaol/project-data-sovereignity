import React, { useMemo, useState } from 'react';
import { GitCompare, Layers, Play, RotateCcw, Search, X } from 'lucide-react';
import { INDUSTRIAL_SCENARIOS } from '../data/scenarios';
import { runScenarioCalculation } from '../engine/analyticsEngine';
import type { ScenarioRunResult } from '../types/graph';
import { DOMAIN_LABELS } from '../utils/nodeVisuals';

interface ScenarioWorkbenchProps {
  open: boolean;
  activeScenarioId: string | null;
  onSelectScenario: (id: string) => void;
  onIsolateScenarioSubgraph: (id: string) => void;
  onClose: () => void;
}

export const ScenarioWorkbench: React.FC<ScenarioWorkbenchProps> = ({
  open,
  activeScenarioId,
  onSelectScenario,
  onIsolateScenarioSubgraph,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [domainFilter, setDomainFilter] = useState<string>('all');
  const [paramsMap, setParamsMap] = useState<Record<string, Record<string, number>>>({});
  const [savedRunA, setSavedRunA] = useState<Record<string, ScenarioRunResult>>({});

  const selected = useMemo(
    () => INDUSTRIAL_SCENARIOS.find((s) => s.id === activeScenarioId) ?? INDUSTRIAL_SCENARIOS[0],
    [activeScenarioId]
  );

  const filteredList = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INDUSTRIAL_SCENARIOS.filter((s) => {
      if (domainFilter !== 'all' && s.domain !== domainFilter) return false;
      if (!q) return true;
      return (
        s.id.toLowerCase().includes(q) ||
        s.title.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.question.toLowerCase().includes(q)
      );
    });
  }, [query, domainFilter]);

  const currentParams = useMemo(() => {
    const defaults: Record<string, number> = {};
    for (const p of selected.parameters) defaults[p.key] = p.defaultValue;
    return { ...defaults, ...(paramsMap[selected.id] ?? {}) };
  }, [selected, paramsMap]);

  const activeRun = useMemo(
    () => runScenarioCalculation(selected, currentParams, savedRunA[selected.id] ? 'Run B' : 'Run A'),
    [selected, currentParams, savedRunA]
  );

  const baselineRun = savedRunA[selected.id] ?? null;

  if (!open) return null;

  const setParam = (key: string, value: number) => {
    setParamsMap((prev) => ({
      ...prev,
      [selected.id]: { ...currentParams, [key]: value },
    }));
  };

  const handlePinRunA = () => {
    setSavedRunA((prev) => ({ ...prev, [selected.id]: { ...activeRun, runLabel: 'Baseline Run A' } }));
  };

  const handleResetParams = () => {
    setParamsMap((prev) => {
      const next = { ...prev };
      delete next[selected.id];
      return next;
    });
  };

  const domains = [...new Set(INDUSTRIAL_SCENARIOS.map((s) => s.domain))];

  return (
    <div
      data-testid="scenario-workbench"
      className="fixed inset-x-0 bottom-0 top-12 z-40 flex flex-col md:flex-row border-t border-[#CBD5E1] bg-white shadow-xl"
      role="dialog"
      aria-label={`${INDUSTRIAL_SCENARIOS.length} Industrial Scenarios Workbench`}
    >
      {/* Left List of Industrial Scenarios */}
      <div className="flex h-[34%] md:h-full md:w-[320px] shrink-0 flex-col border-b md:border-b-0 md:border-r border-[#CBD5E1] bg-[#F8FAFC]">
        <div className="border-b border-[#E2E8F0] p-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xs font-semibold text-[#0B1B34]">{INDUSTRIAL_SCENARIOS.length} AMDK Scenarios</h2>
            <span className="font-mono text-[10px] text-[#64748B] tabular-nums">{filteredList.length}/{INDUSTRIAL_SCENARIOS.length}</span>
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#64748B]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter scenarios (RO, cap, air, OEE…)"
              aria-label="Filter scenarios"
              className="w-full border border-[#CBD5E1] bg-white py-1.5 pl-8 pr-2.5 text-xs text-[#0B1B34] focus:border-[#0284C7] focus:outline-none"
            />
          </div>
          <select
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
            aria-label="Filter scenario domain"
            className="mt-2 w-full border border-[#CBD5E1] bg-white px-2 py-1 text-[11px] text-[#334155] focus:border-[#0284C7] focus:outline-none"
          >
            <option value="all">All Domains</option>
            {domains.map((d) => (
              <option key={d} value={d}>{DOMAIN_LABELS[d]}</option>
            ))}
          </select>
        </div>
        <div className="atlas-scroll flex-1 overflow-y-auto divide-y divide-[#E2E8F0]">
          {filteredList.map((sc) => {
            const active = sc.id === selected.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => onSelectScenario(sc.id)}
                className={`block w-full px-3 py-2.5 text-left transition-colors cursor-pointer ${
                  active ? 'bg-white border-r-2 border-r-[#0284C7]' : 'hover:bg-white/70'
                }`}
              >
                <div className="text-[10px] font-mono text-[#0369A1]">
                  {sc.id} · {sc.category}
                </div>
                <div className={`mt-0.5 text-xs leading-snug ${active ? 'font-semibold text-[#0B1B34]' : 'text-[#334155]'}`}>
                  {sc.title}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Execution & Evidence Canvas */}
      <div className="atlas-scroll flex-1 overflow-y-auto bg-white">
        {/* Top Bar */}
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white/95 px-5 py-3 backdrop-blur-sm">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 text-[11px] font-mono text-[#64748B]">
              <span className="text-[#0369A1] font-semibold">{selected.id}</span>
              <span aria-hidden="true">·</span>
              <span>{selected.category}</span>
              <span aria-hidden="true">·</span>
              <span>Simulated Seed {activeRun.datasetVersion}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#0B1B34]" data-testid="run-fingerprint">{activeRun.fingerprint}</span>
            </div>
            <h1 className="mt-0.5 text-base sm:text-lg font-semibold text-[#0B1B34]">{selected.title}</h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onIsolateScenarioSubgraph(selected.id)}
              className="flex items-center gap-1.5 border border-[#0284C7] bg-[#F0F9FF] px-3 py-1.5 text-xs font-medium text-[#0369A1] hover:bg-[#E0F2FE] cursor-pointer whitespace-nowrap"
            >
              <Layers className="h-3.5 w-3.5" />
              Isolate on Graph
            </button>
            <button
              type="button"
              onClick={handlePinRunA}
              className="flex items-center gap-1.5 border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#0B1B34] hover:border-[#0284C7] cursor-pointer whitespace-nowrap"
            >
              <GitCompare className="h-3.5 w-3.5" />
              Pin Run A
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-[#64748B] hover:text-[#0B1B34] cursor-pointer"
              aria-label="Close scenario workbench"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-6 max-w-[1060px]">
          {/* Question & Context */}
          <div className="border-b border-[#E2E8F0] pb-4">
            <p className="text-sm font-medium text-[#0B1B34]">{selected.question}</p>
            <p className="mt-1.5 text-xs text-[#475569]">
              {selected.industrialContext} · Trigger: {selected.triggerEvent} · Owner: {selected.dataOwnership}
            </p>
          </div>

          {/* Headline Metric + Secondary Readouts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 border border-[#CBD5E1] bg-[#F8FAFC] p-4">
              <div className="text-[11px] font-mono text-[#64748B]">{activeRun.headlineMetric.label}</div>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="text-3xl font-mono font-semibold tabular-nums text-[#0B1B34]">
                  {activeRun.headlineMetric.value}
                </span>
                <span className="text-xs font-mono text-[#64748B]">{activeRun.headlineMetric.unit}</span>
              </div>
              <div className={`mt-2 text-xs font-medium ${
                activeRun.headlineMetric.severity === 'critical'
                  ? 'text-[#B91C1C]'
                  : activeRun.headlineMetric.severity === 'warning'
                  ? 'text-[#B45309]'
                  : 'text-[#0F766E]'
              }`}>
                {activeRun.headlineMetric.severity === 'critical' ? '▲ Critical · ' : activeRun.headlineMetric.severity === 'warning' ? '▲ Watch · ' : '● Nominal · '}
                {activeRun.headlineMetric.deltaLabel}
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {activeRun.secondaryMetrics.map((m) => (
                <div key={m.label} className="border border-[#E2E8F0] p-3">
                  <div className="text-[10px] text-[#64748B]">{m.label}</div>
                  <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#0B1B34]">{m.value}</div>
                  <div className="text-[10px] font-mono text-[#64748B]">{m.unit}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Parameter Controls + Run Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 border border-[#CBD5E1] p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold text-[#0B1B34]">
                  <Play className="h-3.5 w-3.5 text-[#0284C7]" />
                  Tunable Parameters
                </h3>
                <button
                  type="button"
                  onClick={handleResetParams}
                  className="flex items-center gap-1 text-[11px] text-[#64748B] hover:text-[#0B1B34] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              </div>
              <div className="space-y-3.5">
                {selected.parameters.map((p) => {
                  const val = currentParams[p.key] ?? p.defaultValue;
                  return (
                    <label key={p.key} className="block">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-[#334155] font-medium">{p.label}</span>
                        <span className="font-mono tabular-nums text-[#0369A1] font-semibold">
                          {val} {p.unit}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={p.min}
                        max={p.max}
                        step={p.step}
                        value={val}
                        onChange={(e) => setParam(p.key, parseFloat(e.target.value))}
                        className="w-full accent-[#0284C7] cursor-pointer"
                      />
                    </label>
                  );
                })}
              </div>

              {baselineRun && (
                <div className="mt-4 border-t border-[#E2E8F0] pt-3">
                  <div className="text-[10px] font-mono text-[#64748B] mb-1.5">Run A vs Run B Reproducibility Diff</div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono tabular-nums">
                    <div className="bg-[#F8FAFC] p-2 border border-[#E2E8F0]">
                      <div className="text-[10px] text-[#64748B]">Pinned Run A</div>
                      <div className="font-semibold text-[#0B1B34]">{baselineRun.headlineMetric.value} {baselineRun.headlineMetric.unit}</div>
                      <div className="text-[9px] text-[#64748B] truncate">{baselineRun.fingerprint}</div>
                    </div>
                    <div className="bg-[#F0F9FF] p-2 border border-[#BAE6FD]">
                      <div className="text-[10px] text-[#0369A1]">Current Run B</div>
                      <div className="font-semibold text-[#0B1B34]">{activeRun.headlineMetric.value} {activeRun.headlineMetric.unit}</div>
                      <div className="text-[9px] text-[#0369A1] truncate">{activeRun.fingerprint}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Precision SVG Chart */}
            <div className="lg:col-span-7 border border-[#CBD5E1] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h3 className="text-xs font-semibold text-[#0B1B34]">{activeRun.chartTitle}</h3>
                <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono text-[#64748B]">
                  <span className="text-[#0284C7]">— {activeRun.chartPrimaryLabel}</span>
                  {activeRun.chartSecondaryLabel && <span className="text-[#D97706]">-- {activeRun.chartSecondaryLabel}</span>}
                  {activeRun.chartPoints.some((p) => p.threshold !== undefined) && (
                    <span className="text-[#B91C1C]">··· Limit</span>
                  )}
                </div>
              </div>
              <MiniSvgChart result={activeRun} />
            </div>
          </div>

          {/* Epistemic Interpretation & Alternative Hypotheses */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="border border-[#CBD5E1] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-[#0B1B34]">Calculated Finding & Epistemic Note</h3>
                <span className="text-[10px] font-mono text-[#0369A1]">DQ {activeRun.dataQualityScorePct}%</span>
              </div>
              <p className="text-xs leading-relaxed text-[#334155]">{activeRun.interpretation}</p>
              <div className="border-t border-[#E2E8F0] pt-2 text-[11px] text-[#92400E]">
                <strong>Correlation ≠ Root Cause: </strong>
                {activeRun.uncertaintyAndLimits.join(' ')}
              </div>
            </div>

            <div className="border border-[#CBD5E1] p-4 space-y-2.5">
              <h3 className="text-xs font-semibold text-[#0B1B34]">Alternative Hypotheses & Validation Steps</h3>
              <ul className="space-y-1 text-[11px] text-[#475569]">
                {selected.alternativeHypotheses.map((h, i) => (
                  <li key={i} className="flex gap-1.5"><span className="text-[#D97706]">?</span><span>{h}</span></li>
                ))}
              </ul>
              <div className="border-t border-[#E2E8F0] pt-2">
                <div className="text-[10px] font-mono text-[#64748B] mb-1">Recommended Physical Validation</div>
                <ul className="space-y-1 text-[11px] text-[#0F766E]">
                  {activeRun.recommendedValidation.map((v, i) => (
                    <li key={i} className="flex gap-1.5"><span>✓</span><span>{v}</span></li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Intermediate Calculation Steps */}
          <div className="border border-[#CBD5E1] p-4">
            <h3 className="text-xs font-semibold text-[#0B1B34] mb-2">Intermediate Calculation Audit Trail</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11px] font-mono">
                <thead className="bg-[#F8FAFC] text-[#475569] border-b border-[#E2E8F0]">
                  <tr>
                    <th className="px-2.5 py-1.5">Step</th>
                    <th className="px-2.5 py-1.5">Formula / Logic</th>
                    <th className="px-2.5 py-1.5">Result</th>
                    <th className="px-2.5 py-1.5">Context</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {activeRun.intermediateSteps.map((s) => (
                    <tr key={s.step}>
                      <td className="px-2.5 py-2 text-[#0B1B34] font-semibold whitespace-nowrap">{s.step}. {s.name}</td>
                      <td className="px-2.5 py-2 text-[#475569]">{s.formula}</td>
                      <td className="px-2.5 py-2 text-[#0369A1] font-semibold whitespace-nowrap tabular-nums">{s.value}</td>
                      <td className="px-2.5 py-2 font-sans text-[#64748B]">{s.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Evidence Records Table */}
          <div className="border border-[#CBD5E1] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <h3 className="text-xs font-semibold text-[#0B1B34]">Supporting Seeded Records</h3>
              <span className="text-[10px] font-mono text-[#64748B]">Join: {selected.joinLogic}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11px] font-mono tabular-nums">
                <thead className="bg-[#F8FAFC] text-[#475569] border-b border-[#E2E8F0]">
                  <tr>
                    {activeRun.evidenceColumns.map((col) => (
                      <th key={col} className="px-2.5 py-1.5 whitespace-nowrap font-semibold">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {activeRun.evidenceRows.map((row, i) => (
                    <tr key={i} className="hover:bg-[#F8FAFC]">
                      {activeRun.evidenceColumns.map((col) => (
                        <td key={col} className="px-2.5 py-1.5 whitespace-nowrap text-[#0B1B34]">{String(row[col] ?? '')}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const MiniSvgChart: React.FC<{ result: ScenarioRunResult }> = ({ result }) => {
  const pts = result.chartPoints;
  const W = 540;
  const H = 190;
  const padL = 46;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const vals = pts.flatMap((p) => [p.primary, ...(p.secondary !== undefined ? [p.secondary] : []), ...(p.threshold !== undefined ? [p.threshold] : [])]);
  const minV = Math.min(...vals);
  const maxV = Math.max(...vals);
  const span = maxV - minV || 1;
  const yMin = minV - span * 0.1;
  const yMax = maxV + span * 0.1;

  const xPos = (i: number) => padL + (i / Math.max(1, pts.length - 1)) * (W - padL - padR);
  const yPos = (v: number) => padT + (1 - (v - yMin) / (yMax - yMin || 1)) * (H - padT - padB);

  const linePrimary = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xPos(i).toFixed(1)},${yPos(p.primary).toFixed(1)}`).join(' ');
  const hasSecondary = pts.some((p) => p.secondary !== undefined);
  const lineSecondary = hasSecondary
    ? pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xPos(i).toFixed(1)},${yPos(p.secondary ?? p.primary).toFixed(1)}`).join(' ')
    : '';

  const isBar = !hasSecondary && pts.length <= 7;
  const thresholdPts = pts.filter((p) => p.threshold !== undefined);
  const hasThreshold = thresholdPts.length > 0;
  const isConstantThreshold =
    hasThreshold && thresholdPts.every((p) => p.threshold === thresholdPts[0].threshold);
  const thresholdVal = hasThreshold ? thresholdPts[0].threshold! : 0;
  const thresholdPath =
    hasThreshold && !isConstantThreshold
      ? pts
          .map((p, i) =>
            p.threshold !== undefined ? `${i === 0 ? 'M' : 'L'}${xPos(i).toFixed(1)},${yPos(p.threshold).toFixed(1)}` : ''
          )
          .filter(Boolean)
          .join(' ')
      : '';

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-[190px] bg-[#F8FAFC] border border-[#E2E8F0]">
      {[0, 0.25, 0.5, 0.75, 1].map((t) => {
        const y = padT + t * (H - padT - padB);
        const val = yMax - t * (yMax - yMin);
        return (
          <g key={t}>
            <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#E2E8F0" strokeWidth={1} />
            <text x={padL - 6} y={y} textAnchor="end" dominantBaseline="central" fontSize={9} fontFamily="Plus Jakarta Sans, Inter, sans-serif" fill="#64748B">
              {val >= 100 ? Math.round(val) : val.toFixed(1)}
            </text>
          </g>
        );
      })}

      {hasThreshold && isConstantThreshold && (
        <g>
          <line
            x1={padL}
            y1={yPos(thresholdVal)}
            x2={W - padR}
            y2={yPos(thresholdVal)}
            stroke="#DC2626"
            strokeWidth={1.3}
            strokeDasharray="3 3"
          />
          <rect
            x={W - padR - 64}
            y={Math.max(2, yPos(thresholdVal) - 14)}
            width={62}
            height={12}
            rx={2}
            fill="#FEF2F2"
            stroke="#FCA5A5"
            strokeWidth={0.6}
          />
          <text
            x={W - padR - 33}
            y={Math.max(8, yPos(thresholdVal) - 8)}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={8}
            fontFamily="Plus Jakarta Sans, Inter, sans-serif"
            fill="#B91C1C"
          >
            {`Lim ${thresholdVal >= 100 ? Math.round(thresholdVal) : thresholdVal}`}
          </text>
        </g>
      )}
      {hasThreshold && !isConstantThreshold && thresholdPath && (
        <path d={thresholdPath} fill="none" stroke="#DC2626" strokeWidth={1.25} strokeDasharray="3 3" />
      )}

      {isBar ? (
        pts.map((p, i) => {
          const bw = Math.max(18, (W - padL - padR) / pts.length - 16);
          const x = padL + (i + 0.5) * ((W - padL - padR) / pts.length) - bw / 2;
          const y = yPos(p.primary);
          return (
            <g key={i}>
              <rect x={x} y={y} width={bw} height={Math.max(2, H - padB - y)} fill="#0284C7" />
              <text x={x + bw / 2} y={H - 12} textAnchor="middle" fontSize={9} fontFamily="Plus Jakarta Sans, Inter, sans-serif" fill="#475569">
                {p.label.slice(0, 8)}
              </text>
            </g>
          );
        })
      ) : (
        <>
          {lineSecondary && <path d={lineSecondary} fill="none" stroke="#D97706" strokeWidth={1.6} strokeDasharray="5 3" />}
          <path d={linePrimary} fill="none" stroke="#0284C7" strokeWidth={2.2} />
          {pts.map((p, i) => (
            <g key={i}>
              <circle cx={xPos(i)} cy={yPos(p.primary)} r={3} fill="#0284C7" stroke="#FFFFFF" strokeWidth={1} />
              {(pts.length <= 14 || i % 2 === 0) && (
                <text x={xPos(i)} y={H - 12} textAnchor="middle" fontSize={8.5} fontFamily="Plus Jakarta Sans, Inter, sans-serif" fill="#475569">
                  {p.label.slice(0, 7)}
                </text>
              )}
            </g>
          ))}
        </>
      )}
    </svg>
  );
};
