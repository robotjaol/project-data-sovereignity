import React, { useState } from 'react';
import { ChevronDown, ChevronUp, GitBranch, X, ArrowRight } from 'lucide-react';
import {
  DATA_FLOW_STREAMS,
  DATA_FLOW_STREAM_ORDER,
  type DataFlowFilter,
  type DataFlowSummary,
} from '../engine/dataFlowEngine';

interface DataFlowPanelProps {
  summary: DataFlowSummary;
  streamFilter: DataFlowFilter;
  onChangeStreamFilter: (next: DataFlowFilter) => void;
  onFocusNode: (nodeId: string) => void;
  onSelectChain: (nodeIds: string[]) => void;
  onClose: () => void;
  isIsolatedScenario: boolean;
  activeScenarioTitle?: string;
  lang: 'en' | 'id';
}

export const DataFlowPanel: React.FC<DataFlowPanelProps> = ({
  summary,
  streamFilter,
  onChangeStreamFilter,
  onFocusNode,
  onSelectChain,
  onClose,
  isIsolatedScenario,
  activeScenarioTitle,
  lang,
}) => {
  const [collapsed, setCollapsed] = useState(false);

  const allTotal =
    summary.streamTotals.telemetry +
    summary.streamTotals.transform +
    summary.streamTotals.evidence +
    summary.streamTotals.impact;

  return (
    <aside
      data-testid="data-flow-hud"
      aria-label={lang === 'id' ? 'Panel Alur Data Multi-Variabel' : 'Multi-Variable Data Flow Panel'}
      className="fixed bottom-[84px] left-4 sm:left-5 z-30 w-[min(340px,calc(100vw-32px))] rounded-2xl apple-glass ring-1 ring-black/[0.08] dark:ring-white/[0.14] shadow-[0_14px_40px_rgba(0,0,0,0.12)] text-[#1D1D1F] dark:text-white apple-sheet-in overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-black/[0.06] dark:border-white/[0.08]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-2 w-2 rounded-full bg-[#0071E3] animate-pulse shrink-0" />
          <div className="min-w-0">
            <div className="text-[11.5px] font-semibold leading-tight truncate">
              {lang === 'id' ? 'Alur Data Live' : 'Live Data Flow'}
            </div>
            <div className="text-[10px] text-[#6E6E73] dark:text-[#AEAEB2] tabular-nums truncate">
              {summary.totalFlowLinks} {lang === 'id' ? 'aliran' : 'flows'} · {summary.connectedNodeCount}{' '}
              {lang === 'id' ? 'blok' : 'blocks'}
              {isIsolatedScenario ? (lang === 'id' ? ' · Skenario' : ' · Scenario') : ''}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Expand Data Flow panel' : 'Collapse Data Flow panel'}
            className="rounded-lg p-1 text-[#6E6E73] dark:text-[#AEAEB2] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] cursor-pointer"
          >
            {collapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Turn off Data Flow overlay"
            className="rounded-lg p-1 text-[#6E6E73] dark:text-[#AEAEB2] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="p-3 space-y-2.5 max-h-[52vh] overflow-y-auto atlas-scroll">
          {/* Plain-language guidance */}
          <p className="text-[10.5px] leading-relaxed text-[#424245] dark:text-[#D1D1D6]">
            {isIsolatedScenario
              ? lang === 'id'
                ? `Menampilkan arah sinyal, logika, bukti, dan dampak langsung di dalam ${activeScenarioTitle ?? 'skenario aktif'}.`
                : `Tracing live signal, logic, proof, and impact links inside ${activeScenarioTitle ?? 'the active scenario'}.`
              : lang === 'id'
              ? 'Semua blok yang terlihat menampilkan aliran data asli lintas variabel, divisi, dan sistem (termasuk rangkuman blok tertutup).'
              : 'Every visible block shows real data moving across variables, divisions, and systems (rolling up collapsed branches).'}
          </p>

          {/* 4-Stream Filter Buttons */}
          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              data-testid="df-stream-all"
              onClick={() => onChangeStreamFilter('all')}
              className={`rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors cursor-pointer tabular-nums ${
                streamFilter === 'all'
                  ? 'bg-[#1D1D1F] dark:bg-white text-white dark:text-[#1D1D1F]'
                  : 'bg-black/[0.05] dark:bg-white/[0.08] text-[#424245] dark:text-[#D1D1D6] hover:bg-black/[0.1]'
              }`}
            >
              {lang === 'id' ? 'Semua' : 'All'} {allTotal}
            </button>
            {DATA_FLOW_STREAM_ORDER.map((sid) => {
              const meta = DATA_FLOW_STREAMS[sid];
              const count = summary.streamTotals[sid];
              const active = streamFilter === sid;
              return (
                <button
                  key={sid}
                  type="button"
                  data-testid={`df-stream-${sid}`}
                  onClick={() => onChangeStreamFilter(active ? 'all' : sid)}
                  title={lang === 'id' ? meta.descId : meta.descEn}
                  className={`flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold transition-all cursor-pointer tabular-nums ${
                    active
                      ? 'text-white shadow-sm'
                      : 'bg-black/[0.04] dark:bg-white/[0.06] text-[#1D1D1F] dark:text-[#E5E5EA] hover:bg-black/[0.09]'
                  }`}
                  style={active ? { backgroundColor: meta.color } : undefined}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: active ? '#FFFFFF' : meta.color }}
                  />
                  <span>{lang === 'id' ? meta.labelId.split(' ')[0] : meta.labelEn.split(' ')[0]}</span>
                  <span className="opacity-75">{count}</span>
                </button>
              );
            })}
          </div>

          {/* Stream Legend Micro-Key */}
          <div className="grid grid-cols-2 gap-x-2 gap-y-1 pt-0.5 text-[9.5px] text-[#6E6E73] dark:text-[#AEAEB2]">
            {DATA_FLOW_STREAM_ORDER.map((sid) => {
              const m = DATA_FLOW_STREAMS[sid];
              return (
                <div key={sid} className="flex items-center gap-1.5 min-w-0">
                  <span className="font-mono font-bold text-[8.5px] px-1 py-0.5 rounded shrink-0" style={{ color: m.color, backgroundColor: m.softBg }}>
                    {m.code}
                  </span>
                  <span className="truncate">{lang === 'id' ? m.labelId : m.labelEn}</span>
                </div>
              );
            })}
          </div>

          {/* Multi-Variable Flow Chains */}
          {summary.chains.length > 0 && (
            <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
              <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[#6E6E73] dark:text-[#AEAEB2] mb-1.5">
                <GitBranch className="h-3 w-3" />
                <span>{lang === 'id' ? 'Rantai Multi-Variabel' : 'Multi-Variable Chains'}</span>
              </div>
              <div className="space-y-1">
                {summary.chains.slice(0, 4).map((chain) => (
                  <button
                    key={chain.id}
                    type="button"
                    onClick={() => {
                      onSelectChain(chain.steps.map((s) => s.nodeId));
                      const last = chain.steps[chain.steps.length - 1];
                      if (last) onFocusNode(last.nodeId);
                    }}
                    className="w-full text-left rounded-xl px-2.5 py-1.5 bg-black/[0.03] dark:bg-white/[0.05] hover:bg-[#0071E3]/10 dark:hover:bg-[#0071E3]/20 transition-colors cursor-pointer"
                  >
                    <div className="flex flex-wrap items-center gap-1 text-[10px] font-medium text-[#1D1D1F] dark:text-white leading-snug">
                      {chain.steps.map((step, idx) => (
                        <React.Fragment key={`${chain.id}-${step.nodeId}-${idx}`}>
                          {idx > 0 && (
                            <ArrowRight
                              className="h-2.5 w-2.5 shrink-0"
                              style={{
                                color: step.streamFromPrev
                                  ? DATA_FLOW_STREAMS[step.streamFromPrev].color
                                  : '#6E6E73',
                              }}
                            />
                          )}
                          <span className="truncate max-w-[115px]">{step.label}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {summary.arcs.length === 0 && (
            <div className="rounded-xl bg-black/[0.03] dark:bg-white/[0.05] px-2.5 py-2 text-[10.5px] text-[#6E6E73] dark:text-[#AEAEB2]">
              {lang === 'id'
                ? 'Tidak ada aliran pada filter ini. Klik "Semua" untuk melihat seluruh hubungan antar blok.'
                : 'No flows match this stream filter. Choose "All" to view every cross-block link.'}
            </div>
          )}
        </div>
      )}
    </aside>
  );
};
