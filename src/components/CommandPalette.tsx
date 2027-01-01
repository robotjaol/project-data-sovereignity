import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, CornerDownLeft, GitMerge, Search, X } from 'lucide-react';
import {
  ALL_FACTORY_DIVISIONS,
  DIVISION_ZONE_MAP,
  RESPONSIBILITY_ORDER,
  type FactoryDivision,
  type ResponsibilityLevel,
} from '../data/factoryJobDesks';
import { getScenarioRoleMeta } from '../data/expandedScenarios';
import { INDUSTRIAL_SCENARIOS } from '../data/scenarios';
import type { KnowledgeGraph } from '../data/graphBuilder';
import { runNaturalGraphQuery } from '../engine/queryEngine';
import type { ClearanceLevel, IndustrialScenario, NodeClass } from '../types/graph';
import { NODE_VISUALS } from '../utils/nodeVisuals';

interface CommandPaletteProps {
  open: boolean;
  graph: KnowledgeGraph;
  scenarios?: IndustrialScenario[];
  workspaceLabel?: string;
  clearanceLevel: ClearanceLevel;
  onSelectNode: (id: string) => void;
  onHighlightPath: (path: { nodeIds: string[]; edgeIds: string[] }, label: string) => void;
  onOpenScenario: (scenarioId: string) => void;
  onClose: () => void;
}

type PrimaryScope = 'all' | 'scenario' | 'job_role' | 'machine' | 'data';
type DataSubFilter = 'all' | 'variable' | 'data_conflict' | 'dataset' | 'raw_record' | 'oem';
type ZoneFilter = 'all' | 'shop_floor' | 'top_floor' | 'business';

const PRIMARY_SCOPES: { id: PrimaryScope; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'scenario', label: 'Scenarios' },
  { id: 'job_role', label: 'Jobs' },
  { id: 'machine', label: 'Assets' },
  { id: 'data', label: 'Data' },
];

const DATA_SUB_FILTERS: { id: DataSubFilter; label: string }[] = [
  { id: 'all', label: 'All Data' },
  { id: 'variable', label: 'Variables' },
  { id: 'data_conflict', label: 'Conflicts' },
  { id: 'dataset', label: 'Datasets' },
  { id: 'raw_record', label: 'Raw Records' },
  { id: 'oem', label: 'OEMs' },
];

const ZONE_OPTIONS: { id: ZoneFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'shop_floor', label: 'Shop Floor' },
  { id: 'top_floor', label: 'Top Floor' },
  { id: 'business', label: 'Business' },
];

const ZONE_LABEL: Record<'shop_floor' | 'top_floor' | 'business', string> = {
  shop_floor: 'Shop Floor',
  top_floor: 'Top Floor',
  business: 'Business',
};

const SUGGESTED_QUERIES = [
  { query: 'path from torque to recall', note: 'Cross-zone root cause trace' },
  { query: 'conflicts', note: 'Data mismatches & blind spots' },
  { query: 'who owns RO-02', note: 'Asset accountability & stewards' },
  { query: 'variables for RO', note: 'Sensors, tags & units' },
];

function cleanScenarioTitle(title: string): string {
  return title.replace(/^\[[^\]]+\]\s*/, '').trim();
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  graph,
  scenarios,
  workspaceLabel = 'AMDK',
  clearanceLevel,
  onSelectNode,
  onHighlightPath,
  onOpenScenario,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<PrimaryScope>('all');
  const [dataSub, setDataSub] = useState<DataSubFilter>('all');
  const [zoneFilter, setZoneFilter] = useState<ZoneFilter>('all');
  const [divisionFilter, setDivisionFilter] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const scenarioPool = useMemo(() => scenarios ?? INDUSTRIAL_SCENARIOS, [scenarios]);

  // Enrich every scenario once with zone / division / level
  const enrichedScenarios = useMemo(() => {
    return scenarioPool.map((sc) => {
      const rm = getScenarioRoleMeta(sc);
      const parts = sc.category.split(' · ');
      const isCustomIndustry = workspaceLabel !== 'AMDK' && parts.length > 1;
      const divisionName = isCustomIndustry ? parts[0] : rm.division;
      const rawLevel = isCustomIndustry ? parts[parts.length - 1] : rm.responsibilityLevel;
      const deptNode = graph.nodeMap.get(sc.responsibleDeptId);
      const zone: 'shop_floor' | 'top_floor' | 'business' = isCustomIndustry
        ? deptNode?.territory === 'shop_floor' || deptNode?.territory === 'top_floor' || deptNode?.territory === 'business'
          ? deptNode.territory
          : rm.zone
        : rm.zone;
      return {
        scenario: sc,
        title: cleanScenarioTitle(sc.title),
        division: divisionName,
        level: rawLevel,
        zone,
      };
    });
  }, [scenarioPool, graph, workspaceLabel]);

  // Divisions available under the selected zone, with live scenario counts
  const availableDivisions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of enrichedScenarios) {
      if (zoneFilter !== 'all' && item.zone !== zoneFilter) continue;
      counts.set(item.division, (counts.get(item.division) ?? 0) + 1);
    }
    const baseOrder =
      workspaceLabel === 'AMDK'
        ? ALL_FACTORY_DIVISIONS.filter(
            (d) => zoneFilter === 'all' || DIVISION_ZONE_MAP[d as FactoryDivision] === zoneFilter
          )
        : [...counts.keys()];
    return baseOrder
      .filter((d) => (counts.get(d) ?? 0) > 0)
      .map((name) => ({ name, count: counts.get(name) ?? 0 }));
  }, [enrichedScenarios, zoneFilter, workspaceLabel]);

  const filteredScenarios = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enrichedScenarios.filter((item) => {
      if (zoneFilter !== 'all' && item.zone !== zoneFilter) return false;
      if (divisionFilter !== 'all' && item.division !== divisionFilter) return false;
      if (levelFilter !== 'all' && item.level !== levelFilter) return false;
      if (!q) return true;
      return (
        item.scenario.id.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.division.toLowerCase().includes(q) ||
        item.level.toLowerCase().includes(q) ||
        item.scenario.question.toLowerCase().includes(q)
      );
    });
  }, [enrichedScenarios, zoneFilter, divisionFilter, levelFilter, query]);

  // Reset division filter if switching zone hides it
  useEffect(() => {
    if (divisionFilter !== 'all' && !availableDivisions.some((d) => d.name === divisionFilter)) {
      setDivisionFilter('all');
    }
  }, [availableDivisions, divisionFilter]);

  // Map primary scope + data sub-filter to graph query classFilter
  const effectiveClassFilter: NodeClass | 'all' = useMemo(() => {
    if (scope === 'all') return 'all';
    if (scope === 'job_role') return 'job_role';
    if (scope === 'machine') return 'machine';
    if (scope === 'scenario') return 'scenario';
    return dataSub === 'all' ? 'all' : dataSub;
  }, [scope, dataSub]);

  const graphResult = useMemo(() => {
    const raw = runNaturalGraphQuery(graph, query, {
      classFilter: effectiveClassFilter,
      clearance: clearanceLevel,
      limit: scope === 'data' && dataSub === 'all' ? 60 : 30,
    });
    if (scope === 'data' && dataSub === 'all') {
      const dataClasses = new Set<NodeClass>(['variable', 'data_conflict', 'dataset', 'raw_record', 'oem']);
      return {
        ...raw,
        hits: raw.hits.filter((h) => dataClasses.has(h.node.nodeClass)).slice(0, 30),
      };
    }
    return raw;
  }, [graph, query, effectiveClassFilter, clearanceLevel, scope, dataSub]);

  const isScenarioMode = scope === 'scenario';
  const listCount = isScenarioMode ? Math.min(filteredScenarios.length, 60) : graphResult.hits.length;

  useEffect(() => {
    if (open) {
      setActiveIndex(0);
      const t = window.setTimeout(() => inputRef.current?.focus(), 30);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, scope, dataSub, zoneFilter, divisionFilter, levelFilter]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(`[data-result-index="${activeIndex}"]`);
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  if (!open) return null;

  const activateAt = (index: number) => {
    if (isScenarioMode) {
      const item = filteredScenarios[index];
      if (!item) return;
      onOpenScenario(item.scenario.id);
      onClose();
      return;
    }
    const hit = graphResult.hits[index];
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
      setActiveIndex((prev) => (listCount ? (prev + 1) % listCount : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (listCount ? (prev - 1 + listCount) % listCount : 0));
    } else if (e.key === 'Enter' && listCount > 0) {
      e.preventDefault();
      activateAt(activeIndex);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  const showEmptySuggestions = !isScenarioMode && scope === 'all' && !query.trim();
  const showIntentRow = !isScenarioMode && Boolean(query.trim() || graphResult.suggestedPath);
  const displayedScenarios = filteredScenarios.slice(0, 60);

  return (
    <div
      data-testid="command-palette-backdrop"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/[0.24] dark:bg-black/[0.58] px-3 sm:px-6 pt-12 sm:pt-[10vh] backdrop-blur-[8px] apple-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Graph Search"
      onClick={onClose}
    >
      <div
        data-testid="command-palette"
        className="flex w-full max-w-[680px] flex-col overflow-hidden rounded-[22px] bg-white/[0.94] dark:bg-[#1C1C1E]/[0.94] backdrop-blur-2xl ring-1 ring-black/[0.08] dark:ring-white/[0.12] shadow-[0_32px_90px_rgba(0,0,0,0.22)] dark:shadow-[0_36px_96px_rgba(0,0,0,0.68)] apple-sheet-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Spotlight Search Bar */}
        <div className="flex items-center gap-3 px-5 py-4">
          <Search
            className="h-[18px] w-[18px] shrink-0 text-[#86868B] dark:text-[#8E8E93]"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            data-testid="command-palette-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isScenarioMode
                ? `Search ${filteredScenarios.length} ${workspaceLabel} cases by division, role, or topic…`
                : 'Search entities, jobs, variables, or ask a question…'
            }
            aria-label="Search factory graph"
            className="flex-1 bg-transparent text-[16.5px] font-normal tracking-[-0.012em] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder:text-[#8E8E93] dark:placeholder:text-[#6E6E73] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-black/[0.06] dark:bg-white/[0.12] text-[#6E6E73] dark:text-[#E5E5EA] hover:bg-black/[0.1] dark:hover:bg-white/[0.18] transition-colors cursor-pointer"
            >
              <X className="h-3 w-3" strokeWidth={2.2} />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="hidden sm:inline-flex items-center justify-center px-1.5 py-0.5 text-[11px] font-medium text-[#86868B] dark:text-[#8E8E93] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] transition-colors cursor-pointer"
          >
            Esc
          </button>
        </div>

        {/* Serene 5-tab underline scope bar — zero solid black pills, zero wrapping */}
        <div
          role="tablist"
          aria-label="Search scopes"
          className="flex items-center gap-6 px-5 border-b border-black/[0.06] dark:border-white/[0.08]"
        >
          {PRIMARY_SCOPES.map((tab) => {
            const active = scope === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`search-filter-${tab.id}`}
                onClick={() => setScope(tab.id)}
                className={`relative pb-2.5 pt-0.5 text-[13px] whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'font-semibold text-[#1D1D1F] dark:text-white'
                    : 'font-normal text-[#86868B] dark:text-[#8E8E93] hover:text-[#1D1D1F] dark:hover:text-[#E5E5EA]'
                }`}
              >
                {tab.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-[-1px] h-[2px] rounded-full bg-[#0071E3] dark:bg-[#0A84FF]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Progressive disclosure: calm Data sub-filter shown only on Data tab */}
        {scope === 'data' && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar px-5 py-2 border-b border-black/[0.05] dark:border-white/[0.06] bg-black/[0.015] dark:bg-white/[0.02]">
            {DATA_SUB_FILTERS.map((sub) => {
              const active = dataSub === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  data-testid={`search-data-sub-${sub.id}`}
                  onClick={() => setDataSub(sub.id)}
                  className={`rounded-md px-2.5 py-1 text-[11.5px] whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-[#2C2C2E] font-semibold text-[#1D1D1F] dark:text-white shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                      : 'font-medium text-[#6E6E73] dark:text-[#98989D] hover:text-[#1D1D1F] dark:hover:text-white'
                  }`}
                >
                  {sub.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Progressive disclosure: calm Scenario browser controls (SF / TF / Business × Division × Role Level) */}
        {isScenarioMode && (
          <div className="flex flex-wrap items-center gap-2 px-5 py-2.5 border-b border-black/[0.05] dark:border-white/[0.06] bg-black/[0.015] dark:bg-white/[0.02]">
            <div
              role="group"
              aria-label="Zone filter"
              className="inline-flex h-[30px] items-center rounded-lg bg-black/[0.05] dark:bg-white/[0.08] p-0.5 shrink-0"
            >
              {ZONE_OPTIONS.map((z) => {
                const active = zoneFilter === z.id;
                return (
                  <button
                    key={z.id}
                    type="button"
                    data-testid={`search-scenario-zone-${z.id}`}
                    onClick={() => setZoneFilter(z.id)}
                    className={`h-full rounded-md px-2.5 text-[11.5px] whitespace-nowrap transition-all cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-[#2C2C2E] font-semibold text-[#1D1D1F] dark:text-white shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                        : 'font-medium text-[#6E6E73] dark:text-[#98989D] hover:text-[#1D1D1F] dark:hover:text-white'
                    }`}
                  >
                    {z.label}
                  </button>
                );
              })}
            </div>

            <select
              aria-label="Filter scenario by division"
              data-testid="search-scenario-division"
              value={divisionFilter}
              onChange={(e) => setDivisionFilter(e.target.value)}
              className="h-[30px] flex-1 min-w-[160px] rounded-lg border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#2C2C2E] px-2.5 text-[12px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] focus:border-[#0071E3] focus:outline-none cursor-pointer"
            >
              <option value="all">All Divisions ({availableDivisions.length})</option>
              {availableDivisions.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name} ({d.count})
                </option>
              ))}
            </select>

            <select
              aria-label="Filter scenario by role level"
              data-testid="search-scenario-level"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="h-[30px] min-w-[140px] rounded-lg border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#2C2C2E] px-2.5 text-[12px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] focus:border-[#0071E3] focus:outline-none cursor-pointer"
            >
              <option value="all">All Levels</option>
              {RESPONSIBILITY_ORDER.map((lvl: ResponsibilityLevel) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Contextual query intent row (only when user actively types a query) */}
        {showIntentRow && (
          <div className="flex items-center justify-between gap-3 px-5 py-2 border-b border-black/[0.05] dark:border-white/[0.06] bg-black/[0.015] dark:bg-white/[0.02] text-[11.5px]">
            <span className="min-w-0 truncate text-[#6E6E73] dark:text-[#98989D]">
              <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] capitalize">
                {graphResult.intent.replace(/_/g, ' ')}
              </span>
              <span className="mx-1.5 opacity-40">·</span>
              {graphResult.interpretation}
            </span>
            {graphResult.suggestedPath && (
              <button
                type="button"
                onClick={() => {
                  const sp = graphResult.suggestedPath!;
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

        {/* Main Scrollable Content Area */}
        <div
          ref={listRef}
          className="atlas-scroll max-h-[min(420px,54vh)] overflow-y-auto px-3 py-2"
        >
          {showEmptySuggestions ? (
            <div className="space-y-4 px-2 py-2">
              <div>
                <div className="px-2 pb-1.5 text-[11px] font-medium text-[#86868B] dark:text-[#8E8E93]">
                  Suggested
                </div>
                <div className="space-y-0.5">
                  {SUGGESTED_QUERIES.map((sq) => (
                    <button
                      key={sq.query}
                      type="button"
                      onClick={() => {
                        setQuery(sq.query);
                        inputRef.current?.focus();
                      }}
                      className="group flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.07] transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] truncate">
                          {sq.query}
                        </div>
                        <div className="text-[11.5px] text-[#86868B] dark:text-[#8E8E93] truncate">
                          {sq.note}
                        </div>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#86868B] opacity-40 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-black/[0.05] dark:border-white/[0.06] pt-3">
                <div className="flex items-center justify-between px-2 pb-1.5">
                  <span className="text-[11px] font-medium text-[#86868B] dark:text-[#8E8E93]">
                    Browse by zone
                  </span>
                  <button
                    type="button"
                    onClick={() => setScope('scenario')}
                    className="text-[11px] font-medium text-[#0071E3] dark:text-[#64D2FF] hover:underline cursor-pointer"
                  >
                    All {enrichedScenarios.length} scenarios
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2 px-1">
                  {(['shop_floor', 'top_floor', 'business'] as const).map((z) => {
                    const count = enrichedScenarios.filter((s) => s.zone === z).length;
                    return (
                      <button
                        key={z}
                        type="button"
                        onClick={() => {
                          setZoneFilter(z);
                          setScope('scenario');
                        }}
                        className="rounded-xl px-3 py-2.5 text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.07] transition-colors cursor-pointer"
                      >
                        <div className="text-[13px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                          {ZONE_LABEL[z]}
                        </div>
                        <div className="text-[11.5px] text-[#86868B] dark:text-[#8E8E93] tabular-nums">
                          {count} cases
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : isScenarioMode ? (
            displayedScenarios.length === 0 ? (
              <div className="px-4 py-12 text-center">
                <p className="text-[13.5px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                  No scenarios match these filters
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setZoneFilter('all');
                    setDivisionFilter('all');
                    setLevelFilter('all');
                    setQuery('');
                  }}
                  className="mt-2 text-[12px] font-medium text-[#0071E3] dark:text-[#64D2FF] hover:underline cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="space-y-0.5">
                {displayedScenarios.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={item.scenario.id}
                      type="button"
                      data-result-index={idx}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => activateAt(idx)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#0071E3] text-white dark:bg-[#0A84FF]'
                          : 'text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.035] dark:hover:bg-white/[0.06]'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-[13.5px] font-medium tracking-[-0.01em] truncate">
                          {item.title}
                        </div>
                        <div
                          className={`mt-0.5 flex items-center gap-1.5 text-[11.5px] truncate ${
                            isActive ? 'text-white/80' : 'text-[#86868B] dark:text-[#98989D]'
                          }`}
                        >
                          <span className="font-mono tabular-nums">{item.scenario.id}</span>
                          <span aria-hidden="true">·</span>
                          <span>{ZONE_LABEL[item.zone]}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{item.division}</span>
                          <span aria-hidden="true">·</span>
                          <span className={isActive ? 'text-white font-medium' : 'text-[#1D1D1F]/70 dark:text-[#E5E5EA]/75 font-medium'}>
                            {item.level}
                          </span>
                        </div>
                      </div>
                      <CornerDownLeft
                        className={`h-3.5 w-3.5 shrink-0 transition-opacity ${
                          isActive ? 'opacity-90' : 'opacity-0'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            )
          ) : graphResult.hits.length === 0 ? (
            <div className="px-4 py-12 text-center">
              <p className="text-[13.5px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                No matches found
              </p>
              <p className="mt-1 text-[12px] text-[#86868B] dark:text-[#8E8E93]">
                Try a machine tag, role name, or switch tabs above.
              </p>
            </div>
          ) : (
            <div className="space-y-0.5">
              {graphResult.hits.map(({ node, matchedBy }, idx) => {
                const vis = NODE_VISUALS[node.nodeClass];
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={node.id}
                    type="button"
                    data-result-index={idx}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => activateAt(idx)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#0071E3] text-white dark:bg-[#0A84FF]'
                        : 'text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.035] dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="truncate text-[13.5px] font-medium tracking-[-0.01em]">
                          {node.label}
                        </span>
                        <span
                          className={`shrink-0 font-mono text-[11px] tabular-nums ${
                            isActive ? 'text-white/75' : 'text-[#8E8E93]'
                          }`}
                        >
                          {node.id}
                        </span>
                      </div>
                      <div
                        className={`mt-0.5 flex items-center gap-1.5 truncate text-[11.5px] ${
                          isActive ? 'text-white/80' : 'text-[#86868B] dark:text-[#98989D]'
                        }`}
                      >
                        <span>{vis.categoryLabel}</span>
                        {node.territory && node.territory !== 'root' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{ZONE_LABEL[node.territory]}</span>
                          </>
                        )}
                        {matchedBy && matchedBy !== 'browse' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className={isActive ? 'text-white' : 'text-[#0071E3] dark:text-[#64D2FF]'}>
                              {matchedBy}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    <CornerDownLeft
                      className={`h-3.5 w-3.5 shrink-0 transition-opacity ${
                        isActive ? 'opacity-90' : 'opacity-0'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Minimal Footer */}
        <div className="flex items-center justify-between gap-4 border-t border-black/[0.05] dark:border-white/[0.07] px-5 py-2.5 text-[11px] text-[#86868B] dark:text-[#8E8E93]">
          <div className="flex items-center gap-3 whitespace-nowrap">
            <span>↑↓ Navigate</span>
            <span>↵ Open</span>
            <span className="hidden sm:inline">Esc Close</span>
          </div>
          <span className="shrink-0 tabular-nums font-medium">
            {isScenarioMode
              ? `${filteredScenarios.length} ${filteredScenarios.length === 1 ? 'case' : 'cases'}${
                  divisionFilter !== 'all' ? ` · ${divisionFilter}` : ''
                }`
              : showEmptySuggestions
              ? `${graph.nodes.length.toLocaleString()} entities`
              : `${graphResult.hits.length} ${graphResult.hits.length === 1 ? 'result' : 'results'}`}
          </span>
        </div>
      </div>
    </div>
  );
};
