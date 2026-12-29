import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CornerDownLeft, GitMerge, Search, X } from 'lucide-react';
import type { KnowledgeGraph } from '../data/graphBuilder';
import { runNaturalGraphQuery } from '../engine/queryEngine';
import type { ClearanceLevel, NodeClass } from '../types/graph';
import { NODE_VISUALS } from '../utils/nodeVisuals';

interface CommandPaletteProps {
  open: boolean;
  graph: KnowledgeGraph;
  clearanceLevel: ClearanceLevel;
  onSelectNode: (id: string) => void;
  onHighlightPath: (path: { nodeIds: string[]; edgeIds: string[] }, label: string) => void;
  onOpenScenario: (scenarioId: string) => void;
  onClose: () => void;
}

const QUICK_FILTERS: { label: string; value: NodeClass | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Jobs', value: 'job_role' },
  { label: 'Machines', value: 'machine' },
  { label: 'Variables', value: 'variable' },
  { label: 'Conflicts', value: 'data_conflict' },
  { label: 'Raw Records', value: 'raw_record' },
  { label: 'Datasets', value: 'dataset' },
  { label: 'OEMs', value: 'oem' },
  { label: 'Scenarios', value: 'scenario' },
];

const EXAMPLE_QUERIES = [
  'path from torque to recall',
  'conflicts',
  'messy records',
  'who owns RO-02',
  'upstream of RISK-RECALL',
  'variables for RO',
];

const TERRITORY_ACCENT: Record<string, string> = {
  shop_floor: 'bg-[#0071E3]/12 text-[#0071E3] dark:bg-[#0A84FF]/18 dark:text-[#64D2FF]',
  top_floor: 'bg-black/[0.06] text-[#1D1D1F] dark:bg-white/[0.12] dark:text-[#F5F5F7]',
  business: 'bg-[#D97706]/12 text-[#B45309] dark:bg-[#FF9F0A]/18 dark:text-[#FFD60A]',
};

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  graph,
  clearanceLevel,
  onSelectNode,
  onHighlightPath,
  onOpenScenario,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [cls, setCls] = useState<NodeClass | 'all'>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const result = useMemo(
    () => runNaturalGraphQuery(graph, query, { classFilter: cls, clearance: clearanceLevel, limit: 30 }),
    [graph, query, cls, clearanceLevel]
  );

  useEffect(() => {
    if (open) {
      setActiveIndex(0);
      const t = window.setTimeout(() => inputRef.current?.focus(), 30);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, cls]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(`[data-result-index="${activeIndex}"]`);
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  if (!open) return null;

  const activateHit = (index: number) => {
    const hit = result.hits[index];
    if (!hit) return;
    if (hit.node.meta.scenarioId) {
      onOpenScenario(hit.node.meta.scenarioId);
    } else {
      onSelectNode(hit.node.id);
    }
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (result.hits.length ? (prev + 1) % result.hits.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (result.hits.length ? (prev - 1 + result.hits.length) % result.hits.length : 0));
    } else if (e.key === 'Enter' && result.hits.length > 0) {
      e.preventDefault();
      activateHit(activeIndex);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  const showIntentRow = Boolean(query.trim() || result.suggestedPath);

  return (
    <div
      data-testid="command-palette-backdrop"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/[0.28] dark:bg-black/[0.58] px-3 sm:px-6 pt-12 sm:pt-[10vh] backdrop-blur-[6px] apple-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Graph Search"
      onClick={onClose}
    >
      <div
        data-testid="command-palette"
        className="flex w-full max-w-[680px] flex-col overflow-hidden rounded-[22px] apple-glass ring-1 ring-black/[0.08] dark:ring-white/[0.13] shadow-[0_32px_80px_rgba(0,0,0,0.26)] dark:shadow-[0_36px_96px_rgba(0,0,0,0.68)] apple-sheet-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Spotlight search field */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-black/[0.06] dark:border-white/[0.08]">
          <Search
            className="h-[18px] w-[18px] shrink-0 text-[#86868B] dark:text-[#8E8E93]"
            strokeWidth={1.9}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            data-testid="command-palette-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search entities, variables, owners, or ask a path..."
            aria-label="Search factory graph"
            className="flex-1 bg-transparent text-[16px] sm:text-[17px] font-normal tracking-[-0.01em] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder:text-[#86868B] dark:placeholder:text-[#6E6E73] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-black/[0.07] dark:bg-white/[0.12] text-[#424245] dark:text-[#E5E5EA] hover:bg-black/[0.12] dark:hover:bg-white/[0.18] transition-colors cursor-pointer"
            >
              <X className="h-3 w-3" strokeWidth={2.4} />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-black/[0.045] dark:bg-white/[0.08] px-1.5 py-0.5 text-[10.5px] font-medium text-[#6E6E73] dark:text-[#AEAEB2] hover:bg-black/[0.09] dark:hover:bg-white/[0.14] transition-colors cursor-pointer"
          >
            Esc
          </button>
        </div>

        {/* Clean segmented category bar — zero visible scrollbar */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar px-4 py-2.5 border-b border-black/[0.05] dark:border-white/[0.07]">
          {QUICK_FILTERS.map((f) => {
            const active = cls === f.value;
            return (
              <button
                key={f.value}
                type="button"
                data-testid={`search-filter-${f.value}`}
                onClick={() => setCls(f.value)}
                className={`rounded-lg px-2.5 py-1 text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1D1D1F] text-white dark:bg-[#F5F5F7] dark:text-[#111113]'
                    : 'text-[#6E6E73] dark:text-[#98989D] hover:bg-black/[0.045] dark:hover:bg-white/[0.08] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Quiet suggested queries — wrapped gracefully with zero scrollbar & zero pill borders */}
        {!query.trim() && (
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 px-4 py-2.5 border-b border-black/[0.05] dark:border-white/[0.07] bg-black/[0.015] dark:bg-white/[0.02]">
            <span className="mr-1 text-[11px] font-medium text-[#86868B] dark:text-[#8E8E93]">
              Try
            </span>
            {EXAMPLE_QUERIES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => {
                  setQuery(ex);
                  inputRef.current?.focus();
                }}
                className="rounded-md bg-black/[0.04] dark:bg-white/[0.07] px-2 py-0.5 text-[11.5px] font-medium text-[#424245] dark:text-[#D1D1D6] hover:bg-black/[0.08] dark:hover:bg-white/[0.13] hover:text-[#1D1D1F] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                {ex}
              </button>
            ))}
          </div>
        )}

        {/* Contextual query interpretation & path trace action (shown only when actively querying) */}
        {showIntentRow && (
          <div className="flex items-center justify-between gap-3 px-5 py-2 border-b border-black/[0.05] dark:border-white/[0.07] bg-black/[0.015] dark:bg-white/[0.025] text-[11.5px]">
            <span className="min-w-0 truncate text-[#6E6E73] dark:text-[#98989D]">
              <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] capitalize">
                {result.intent.replace(/_/g, ' ')}
              </span>
              <span className="mx-1.5 opacity-40">·</span>
              {result.interpretation}
            </span>
            {result.suggestedPath && (
              <button
                type="button"
                onClick={() => {
                  const sp = result.suggestedPath!;
                  onHighlightPath(
                    { nodeIds: sp.nodeIds, edgeIds: sp.edgeIds },
                    `Path: ${sp.fromId} → ${sp.toId}`
                  );
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0071E3] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#0077ED] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <GitMerge className="h-3 w-3" />
                <span>Trace Path</span>
              </button>
            )}
          </div>
        )}

        {/* Soft nested result rows — no harsh full-width divider lines */}
        <div
          ref={listRef}
          className="atlas-scroll max-h-[min(396px,50vh)] overflow-y-auto p-2 space-y-0.5"
        >
          {result.hits.length === 0 ? (
            <div className="px-4 py-12 text-center">
              <p className="text-[13.5px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                No matches found
              </p>
              <p className="mt-1 text-[12px] text-[#6E6E73] dark:text-[#8E8E93]">
                Try a machine tag, owner name, or clear the active category filter.
              </p>
            </div>
          ) : (
            result.hits.map(({ node, matchedBy }, idx) => {
              const vis = NODE_VISUALS[node.nodeClass];
              const isActive = idx === activeIndex;
              const badgeTone =
                node.territory && TERRITORY_ACCENT[node.territory]
                  ? TERRITORY_ACCENT[node.territory]
                  : 'bg-black/[0.06] text-[#424245] dark:bg-white/[0.1] dark:text-[#D1D1D6]';
              const initial = (vis.categoryLabel || 'E').slice(0, 2).toUpperCase();

              return (
                <button
                  key={node.id}
                  type="button"
                  data-result-index={idx}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => activateHit(idx)}
                  className={`flex w-full items-center gap-3 rounded-[13px] px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#0071E3] text-white dark:bg-[#0A84FF]'
                      : 'text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.04] dark:hover:bg-white/[0.07]'
                  }`}
                >
                  {/* Quiet monogram slot matching Apple Spotlight app icons */}
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] text-[10px] font-semibold tracking-[0.03em] tabular-nums transition-colors ${
                      isActive ? 'bg-white/20 text-white' : badgeTone
                    }`}
                  >
                    {initial}
                  </div>

                  {/* Primary text stack */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-[13.5px] font-semibold tracking-[-0.01em] leading-snug">
                        {node.label}
                      </span>
                      <span
                        className={`shrink-0 text-[11px] font-medium tabular-nums ${
                          isActive ? 'text-white/80' : 'text-[#86868B] dark:text-[#8E8E93]'
                        }`}
                      >
                        {node.id}
                      </span>
                    </div>

                    <div
                      className={`mt-0.5 flex items-center gap-1.5 truncate text-[11.5px] leading-tight ${
                        isActive ? 'text-white/80' : 'text-[#6E6E73] dark:text-[#98989D]'
                      }`}
                    >
                      <span>{vis.categoryLabel}</span>
                      {matchedBy && matchedBy !== 'browse' && (
                        <>
                          <span aria-hidden="true" className="opacity-50">·</span>
                          <span className={isActive ? 'text-white font-medium' : 'text-[#0071E3] dark:text-[#64D2FF] font-medium'}>
                            matched {matchedBy}
                          </span>
                        </>
                      )}
                      {node.aliases && node.aliases.length > 0 && (
                        <>
                          <span aria-hidden="true" className="opacity-50">·</span>
                          <span className="truncate">{node.aliases.slice(0, 2).join(', ')}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Return affordance revealed only on active selection */}
                  <div
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-opacity ${
                      isActive ? 'bg-white/18 text-white opacity-100' : 'opacity-0'
                    }`}
                    aria-hidden="true"
                  >
                    <CornerDownLeft className="h-3.5 w-3.5" strokeWidth={2.2} />
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Quiet Spotlight keyboard footer */}
        <div className="flex items-center justify-between gap-4 border-t border-black/[0.05] dark:border-white/[0.07] bg-black/[0.015] dark:bg-white/[0.02] px-5 py-2.5 text-[11px] text-[#6E6E73] dark:text-[#8E8E93]">
          <div className="flex items-center gap-3 overflow-hidden whitespace-nowrap">
            <span>
              <kbd className="mr-1 rounded bg-black/[0.055] dark:bg-white/[0.1] px-1 py-0.5 text-[10px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                ↑↓
              </kbd>
              Navigate
            </span>
            <span>
              <kbd className="mr-1 rounded bg-black/[0.055] dark:bg-white/[0.1] px-1 py-0.5 text-[10px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                ↵
              </kbd>
              Open
            </span>
            <span className="hidden sm:inline">
              <kbd className="mr-1 rounded bg-black/[0.055] dark:bg-white/[0.1] px-1 py-0.5 text-[10px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                /
              </kbd>
              Quick Search
            </span>
          </div>
          <span className="shrink-0 tabular-nums font-medium">
            {result.hits.length} {result.hits.length === 1 ? 'result' : 'results'}
          </span>
        </div>
      </div>
    </div>
  );
};
