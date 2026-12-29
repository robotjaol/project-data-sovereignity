import React, { useMemo, useState } from 'react';
import { Activity, FileText, Play, RotateCcw, Search, X } from 'lucide-react';
import type { KnowledgeGraph } from '../data/graphBuilder';
import {
  FAULT_TYPE_META,
  type FaultType,
  type RippleSimulationResult,
} from '../engine/rippleSimulator';

interface RippleSimulatorPanelProps {
  open: boolean;
  graph: KnowledgeGraph;
  originNodeId: string;
  faultType: FaultType;
  severity: number;
  maxHops: number;
  result: RippleSimulationResult | null;
  onChangeOrigin: (id: string) => void;
  onChangeFault: (fault: FaultType) => void;
  onChangeSeverity: (severity: number) => void;
  onChangeHops: (hops: number) => void;
  onRun: () => void;
  onClear: () => void;
  onFocusNode: (id: string) => void;
  onOpenBrief: () => void;
  onClose: () => void;
}

export const RippleSimulatorPanel: React.FC<RippleSimulatorPanelProps> = ({
  open,
  graph,
  originNodeId,
  faultType,
  severity,
  maxHops,
  result,
  onChangeOrigin,
  onChangeFault,
  onChangeSeverity,
  onChangeHops,
  onRun,
  onClear,
  onFocusNode,
  onOpenBrief,
  onClose,
}) => {
  const [query, setQuery] = useState('');

  const candidateNodes = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = graph.nodes.filter(
      (n) =>
        n.id !== 'ROOT-FACTORY' &&
        n.nodeClass !== 'territory' &&
        n.nodeClass !== 'domain' &&
        (!q || n.label.toLowerCase().includes(q) || n.id.toLowerCase().includes(q))
    );
    return list.slice(0, 40);
  }, [graph.nodes, query]);

  if (!open) return null;

  return (
    <aside
      data-testid="ripple-simulator-panel"
      aria-label="What-If Ripple Simulator"
      className="fixed left-3 right-3 sm:right-auto sm:left-4 top-16 bottom-20 sm:bottom-auto sm:max-h-[calc(100vh-148px)] sm:w-[344px] z-30 flex flex-col rounded-2xl apple-glass ring-1 ring-black/[0.08] dark:ring-white/[0.12] shadow-[0_24px_64px_rgba(0,0,0,0.18)] apple-sheet-in overflow-hidden no-print"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-black/[0.07] dark:border-white/[0.1] px-4 py-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#D70015]/12 text-[#D70015] dark:text-[#FF6961]">
            <Activity className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-[13px] font-semibold tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7] truncate">
              Ripple Simulator
            </h2>
            <p className="text-[10.5px] text-[#6E6E73] dark:text-[#98989D] truncate">
              Multi-hop failure &amp; drift blast radius
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Ripple Simulator"
          className="rounded-full p-1.5 text-[#6E6E73] hover:bg-black/[0.06] dark:hover:bg-white/[0.1] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="atlas-scroll flex-1 overflow-y-auto px-4 py-3 space-y-3.5 text-[12px]">
        {/* Origin picker */}
        <div className="space-y-1.5">
          <label className="block text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#6E6E73] dark:text-[#98989D]">
            Origin Entity
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[#6E6E73]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search machine, sensor, policy..."
              className="w-full rounded-xl bg-black/[0.045] dark:bg-white/[0.08] py-1.5 pl-8 pr-2.5 text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder:text-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/40"
            />
          </div>
          <select
            aria-label="Select simulation origin node"
            value={originNodeId}
            onChange={(e) => onChangeOrigin(e.target.value)}
            className="w-full rounded-xl border border-black/[0.09] dark:border-white/[0.12] bg-white dark:bg-[#1C1C1E] px-2.5 py-1.5 text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/40"
          >
            {!candidateNodes.some((n) => n.id === originNodeId) && graph.nodeMap.get(originNodeId) && (
              <option value={originNodeId}>
                {graph.nodeMap.get(originNodeId)?.shortLabel ?? originNodeId} ({originNodeId})
              </option>
            )}
            {candidateNodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.shortLabel ?? n.label} ({n.id})
              </option>
            ))}
          </select>
        </div>

        {/* Fault Type */}
        <div className="space-y-1.5">
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#6E6E73] dark:text-[#98989D]">
            Fault Scenario
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {(Object.keys(FAULT_TYPE_META) as FaultType[]).map((key) => {
              const active = faultType === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onChangeFault(key)}
                  className={`rounded-xl px-2.5 py-1.5 text-[11.5px] font-medium text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-[#1D1D1F] text-white dark:bg-[#0071E3] shadow-sm'
                      : 'bg-black/[0.045] text-[#424245] hover:bg-black/[0.08] dark:bg-white/[0.08] dark:text-[#E5E5EA] dark:hover:bg-white/[0.14]'
                  }`}
                >
                  {FAULT_TYPE_META[key].label}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] leading-relaxed text-[#6E6E73] dark:text-[#98989D]">
            {FAULT_TYPE_META[faultType].description}
          </p>
        </div>

        {/* Severity & Hops */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="flex justify-between text-[11px] font-medium text-[#424245] dark:text-[#D1D1D6]">
              <span>Severity</span>
              <span className="tabular-nums font-semibold">{Math.round(severity * 100)}%</span>
            </div>
            <input
              type="range"
              min={20}
              max={100}
              step={5}
              value={Math.round(severity * 100)}
              onChange={(e) => onChangeSeverity(Number(e.target.value) / 100)}
              className="mt-1.5 w-full accent-[#D70015]"
            />
          </div>
          <div>
            <div className="flex justify-between text-[11px] font-medium text-[#424245] dark:text-[#D1D1D6]">
              <span>Wave Hops</span>
              <span className="tabular-nums font-semibold">{maxHops}</span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={maxHops}
              onChange={(e) => onChangeHops(Number(e.target.value))}
              className="mt-1.5 w-full accent-[#0071E3]"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-0.5">
          <button
            type="button"
            data-testid="ripple-run-btn"
            onClick={onRun}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#D70015] px-3 py-2 text-[12px] font-semibold text-white hover:bg-[#B80012] transition-colors cursor-pointer shadow-sm"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Run Ripple</span>
          </button>
          {result && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Clear simulation"
              className="inline-flex items-center justify-center rounded-full bg-black/[0.06] dark:bg-white/[0.1] p-2 text-[#424245] dark:text-[#F5F5F7] hover:bg-black/[0.12] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Live Result Summary */}
        {result && (
          <div className="space-y-3 border-t border-black/[0.07] dark:border-white/[0.1] pt-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-[#D70015]/[0.08] dark:bg-[#FF453A]/[0.16] p-2.5">
                <div className="text-[10px] font-semibold uppercase tracking-[0.05em] text-[#D70015] dark:text-[#FF6961]">
                  Exposure
                </div>
                <div className="mt-0.5 text-lg font-bold tabular-nums text-[#1D1D1F] dark:text-white">
                  {result.estimatedExposureIndex}
                  <span className="text-[11px] font-medium text-[#6E6E73] dark:text-[#AEAEB2]">/100</span>
                </div>
              </div>
              <div className="rounded-xl bg-black/[0.04] dark:bg-white/[0.07] p-2.5">
                <div className="text-[10px] font-semibold uppercase tracking-[0.05em] text-[#6E6E73] dark:text-[#98989D]">
                  Impacted
                </div>
                <div className="mt-0.5 text-lg font-bold tabular-nums text-[#1D1D1F] dark:text-white">
                  {result.totalImpacted}
                  <span className="text-[11px] font-medium text-[#6E6E73] dark:text-[#AEAEB2]"> nodes</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#424245] dark:text-[#D1D1D6] tabular-nums">
              <span>SF: <b>{result.zoneBreakdown.shop_floor}</b></span>
              <span>TF: <b>{result.zoneBreakdown.top_floor}</b></span>
              <span>BIZ: <b>{result.zoneBreakdown.business}</b></span>
              <span>Cases: <b>{result.linkedScenarios.length}</b></span>
            </div>

            <div className="space-y-1">
              <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#6E6E73] dark:text-[#98989D]">
                Top Impacted Nodes
              </div>
              {result.impactedNodes.slice(0, 6).map((n) => (
                <button
                  key={n.nodeId}
                  type="button"
                  onClick={() => onFocusNode(n.nodeId)}
                  className="flex w-full items-center justify-between rounded-lg bg-black/[0.03] dark:bg-white/[0.06] px-2.5 py-1.5 text-left hover:bg-black/[0.07] dark:hover:bg-white/[0.12] transition-colors cursor-pointer"
                >
                  <span className="truncate text-[11.5px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                    <span className="mr-1.5 text-[10px] text-[#6E6E73] dark:text-[#98989D] tabular-nums">H{n.hop}</span>
                    {n.label}
                  </span>
                  <span
                    className={`ml-2 shrink-0 text-[11px] font-semibold tabular-nums ${
                      n.impactScore >= 70
                        ? 'text-[#D70015] dark:text-[#FF6961]'
                        : n.impactScore >= 45
                        ? 'text-[#C77700] dark:text-[#FFD60A]'
                        : 'text-[#16794B] dark:text-[#30D158]'
                    }`}
                  >
                    {n.impactScore}
                  </span>
                </button>
              ))}
            </div>

            <button
              type="button"
              data-testid="ripple-export-brief-btn"
              onClick={onOpenBrief}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0071E3] px-3 py-2 text-[12px] font-medium text-white hover:bg-[#0077ED] transition-colors cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Generate Executive Brief</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
