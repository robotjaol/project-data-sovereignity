import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  BookOpen,
  ExternalLink,
  Search,
  X,
} from 'lucide-react';
import type { KnowledgeGraph } from '../data/graphBuilder';
import {
  INDUSTRIAL_VARIABLE_REGISTRY,
  VARIABLE_CATEGORIES,
  type InformationStatus,
  type IndustrialDataType,
  type VariableCategory,
} from '../data/industrialVariables';
import { checkUnitCompatibility, convertEngineeringValue, UNIT_REGISTRY } from '../engine/unitRegistry';
import { TERRITORY_META } from '../utils/nodeVisuals';

interface VariableDictionaryProps {
  open: boolean;
  graph: KnowledgeGraph;
  selectedVariableIds: string[];
  onToggleChartVariable: (id: string) => void;
  onJumpToNode: (id: string) => void;
  onOpenChartStudio: () => void;
  onClose: () => void;
}

const STATUS_BADGE: Record<InformationStatus, string> = {
  VERIFIED: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  REPORTED: 'bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD]',
  CALCULATED: 'bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE]',
  SIMULATED: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
  ASSUMED: 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1]',
  INFERRED: 'bg-[#FAF5FF] text-[#6B21A8] border-[#E9D5FF]',
  STALE: 'bg-[#FFF7ED] text-[#9A3412] border-[#FDBA74]',
  MISSING: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
  UNRESOLVED: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FCA5A5]',
};

export const VariableDictionary: React.FC<VariableDictionaryProps> = ({
  open,
  graph,
  selectedVariableIds,
  onToggleChartVariable,
  onJumpToNode,
  onOpenChartStudio,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<VariableCategory | 'all'>('all');
  const [dataType, setDataType] = useState<IndustrialDataType | 'all'>('all');
  const [status, setStatus] = useState<InformationStatus | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string>(INDUSTRIAL_VARIABLE_REGISTRY[0]?.id ?? '');

  const pickDefaultTargetUnit = (sourceUnit: string): string => {
    const def = UNIT_REGISTRY[sourceUnit];
    if (!def) return sourceUnit;
    const alt = Object.values(UNIT_REGISTRY).find((u) => u.dimension === def.dimension && u.symbol !== sourceUnit);
    return alt ? alt.symbol : sourceUnit;
  };

  // Interactive unit conversion preview state
  const [convValue, setConvValue] = useState('120');
  const [convTargetUnit, setConvTargetUnit] = useState(() =>
    pickDefaultTargetUnit(INDUSTRIAL_VARIABLE_REGISTRY[0]?.unit ?? 'm³/h')
  );

  const handleSelectVariable = (id: string, unit: string) => {
    setSelectedId(id);
    setConvTargetUnit(pickDefaultTargetUnit(unit));
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INDUSTRIAL_VARIABLE_REGISTRY.filter((v) => {
      if (category !== 'all' && v.category !== category) return false;
      if (dataType !== 'all' && v.dataType !== dataType) return false;
      if (status !== 'all' && v.infoStatus !== status) return false;
      if (!q) return true;
      return (
        v.id.toLowerCase().includes(q) ||
        v.canonicalName.toLowerCase().includes(q) ||
        v.originalSourceTag.toLowerCase().includes(q) ||
        v.engineeringDescription.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        v.unit.toLowerCase().includes(q) ||
        v.ownerDept.toLowerCase().includes(q)
      );
    });
  }, [query, category, dataType, status]);

  const active = useMemo(
    () =>
      filtered.find((v) => v.id === selectedId) ??
      INDUSTRIAL_VARIABLE_REGISTRY.find((v) => v.id === selectedId) ??
      filtered[0] ??
      null,
    [filtered, selectedId]
  );

  if (!open) return null;

  const adj = active ? graph.adjacencyMap.get(active.id) ?? [] : [];
  const upstream = adj.filter((x) => x.dir === 'in');
  const downstream = adj.filter((x) => x.dir === 'out');

  const compatCheck = active ? checkUnitCompatibility(active.unit, convTargetUnit) : null;
  const converted =
    active && Number.isFinite(Number(convValue))
      ? convertEngineeringValue(Number(convValue), active.unit, convTargetUnit)
      : null;

  return (
    <div
      data-testid="variable-dictionary"
      role="dialog"
      aria-label="Industrial Data Dictionary & Variable Intelligence Explorer"
      className="fixed inset-x-0 bottom-0 top-13 z-40 flex flex-col bg-white border-t border-[#CBD5E1] shadow-2xl"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-3">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-medium text-[#64748B]">
            <BookOpen className="h-3.5 w-3.5 text-[#0284C7]" />
            <span>First-Class Industrial Variable Registry · {INDUSTRIAL_VARIABLE_REGISTRY.length} Variables · 16 Categories</span>
          </div>
          <h1 className="text-base font-bold text-[#0F172A]">Data Dictionary & Unit Intelligence</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onOpenChartStudio();
              onClose();
            }}
            className="flex items-center gap-1.5 rounded-lg border border-[#0284C7] bg-[#F0F9FF] px-3 py-1.5 text-xs font-semibold text-[#0369A1] hover:bg-[#E0F2FE] cursor-pointer"
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Chart Studio ({selectedVariableIds.length})
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Data Dictionary"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col md:flex-row min-h-0">
        {/* Left List */}
        <div className="flex h-[42%] md:h-full md:w-[400px] shrink-0 flex-col border-b md:border-b-0 md:border-r border-[#E2E8F0] bg-[#F8FAFC]">
          <div className="p-3 space-y-2 border-b border-[#E2E8F0]">
            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-[#64748B]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search RO, torque, OEE, kWh, unit, tag…"
                aria-label="Search industrial variable registry"
                className="w-full rounded-lg border border-[#CBD5E1] bg-white pl-8 pr-3 py-1.5 text-xs focus:border-[#0284C7] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as VariableCategory | 'all')}
                aria-label="Filter variable category"
                className="rounded-lg border border-[#CBD5E1] bg-white px-2 py-1"
              >
                <option value="all">All Categories</option>
                {VARIABLE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select
                value={dataType}
                onChange={(e) => setDataType(e.target.value as IndustrialDataType | 'all')}
                aria-label="Filter industrial data type"
                className="rounded-lg border border-[#CBD5E1] bg-white px-2 py-1"
              >
                <option value="all">All Types</option>
                {['BOOL', 'INT', 'DINT', 'UINT', 'REAL', 'LREAL', 'STRING', 'ENUM'].map((dt) => (
                  <option key={dt} value={dt}>{dt}</option>
                ))}
              </select>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as InformationStatus | 'all')}
                aria-label="Filter information status"
                className="rounded-lg border border-[#CBD5E1] bg-white px-2 py-1"
              >
                <option value="all">All Status</option>
                {Object.keys(STATUS_BADGE).map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="atlas-scroll flex-1 overflow-y-auto divide-y divide-[#E2E8F0]">
            {filtered.map((v) => {
              const isAct = active?.id === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => handleSelectVariable(v.id, v.unit)}
                  className={`flex w-full items-start justify-between gap-2 px-3.5 py-2.5 text-left cursor-pointer ${
                    isAct ? 'bg-[#F0F9FF] border-r-2 border-r-[#0284C7]' : 'hover:bg-white'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[10px]">
                      <span className="font-bold text-[#0369A1]">{v.id}</span>
                      <span className="text-[#94A3B8]">·</span>
                      <span className="text-[#64748B]">{v.category}</span>
                    </div>
                    <div className="mt-0.5 text-xs font-semibold text-[#0F172A] truncate">{v.canonicalName}</div>
                    <div className="text-[10.5px] text-[#64748B] tabular-nums">
                      {v.dataType} · {v.unit} · {v.ownerDept}
                    </div>
                  </div>
                  <span className={`shrink-0 rounded border px-1.5 py-0.5 text-[9px] font-bold ${STATUS_BADGE[v.infoStatus]}`}>
                    {v.infoStatus}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Detail Spec */}
        <div className="atlas-scroll flex-1 overflow-y-auto p-6 space-y-5 text-xs max-w-[920px]">
          {active ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-bold" style={{ color: TERRITORY_META[active.territory].accent }}>
                      {TERRITORY_META[active.territory].label}
                    </span>
                    <span className="text-[#CBD5E1]">·</span>
                    <span className="font-semibold text-[#475569]">{active.category}</span>
                    <span className={`rounded border px-1.5 py-0.5 text-[9.5px] font-bold ${STATUS_BADGE[active.infoStatus]}`}>
                      {active.infoStatus}
                    </span>
                  </div>
                  <h2 className="mt-1 text-xl font-bold text-[#0F172A]">{active.canonicalName}</h2>
                  <div className="mt-1 text-[11px] text-[#64748B]">
                    Tag (Simulated): <strong className="text-[#0F172A]">{active.originalSourceTag}</strong> · Canonical ID: <strong className="text-[#0F172A]">{active.id}</strong>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onJumpToNode(active.id);
                      onClose();
                    }}
                    className="flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 font-semibold text-[#0F172A] hover:border-[#0284C7] cursor-pointer"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-[#0284C7]" /> Open on Graph
                  </button>
                  {active.seriesKey && (
                    <button
                      type="button"
                      onClick={() => onToggleChartVariable(active.id)}
                      className="flex items-center gap-1 rounded-lg bg-[#0284C7] px-3 py-1.5 font-semibold text-white hover:bg-[#0369A1] cursor-pointer"
                    >
                      <BarChart3 className="h-3.5 w-3.5" />
                      {selectedVariableIds.includes(active.id) ? 'Added to Chart' : 'Add to Chart'}
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <div className="font-bold text-[#0F172A] mb-1">Engineering Definition</div>
                  <p className="text-[#334155] leading-relaxed">{active.engineeringDescription}</p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <div className="font-bold text-[#0F172A] mb-1">Business Significance</div>
                  <p className="text-[#334155] leading-relaxed">{active.businessDescription}</p>
                </div>
              </div>

              {/* Specification Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {[
                  ['Data Type', active.dataType],
                  ['Unit', active.unit],
                  ['Normal Range', active.normalMin !== undefined ? `${active.normalMin} – ${active.normalMax} ${active.unit}` : 'Discrete / Key'],
                  ['Alarm / Threshold', active.alarmThreshold ?? 'None defined'],
                  ['Sampling / Scan', active.samplingFrequency],
                  ['Aggregation', active.aggregationMethod],
                  ['Source System', active.sourceSystem],
                  ['Protocol', active.protocol],
                  ['Owner Dept', active.ownerDept],
                  ['Missing Ratio', `${active.missingRatioPct}%`],
                  ['Freshness', active.staleStatus],
                  ['Calibration', active.calibrationRef ?? 'N/A (Non-instrument)'],
                ].map(([k, val]) => (
                  <div key={k} className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2">
                    <div className="text-[10px] text-[#64748B]">{k}</div>
                    <div className="font-semibold text-[#0F172A] mt-0.5 tabular-nums">{val}</div>
                  </div>
                ))}
              </div>

              {active.formula && (
                <div className="rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] px-4 py-2.5 text-[#0C4A6E]">
                  <strong>Calculation Formula:</strong> {active.formula}
                </div>
              )}

              {/* Explicit Unit Compatibility & Conversion Check */}
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-[#0F172A]">
                  <ArrowLeftRight className="h-3.5 w-3.5 text-[#0284C7]" />
                  <span>Dimensional Compatibility & Explicit Unit Conversion</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    value={convValue}
                    onChange={(e) => setConvValue(e.target.value)}
                    aria-label="Value to convert"
                    className="w-24 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 tabular-nums"
                  />
                  <span className="font-semibold text-[#0F172A]">{active.unit} →</span>
                  <select
                    value={convTargetUnit}
                    onChange={(e) => setConvTargetUnit(e.target.value)}
                    aria-label="Target engineering unit"
                    className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1"
                  >
                    {[...new Set([active.unit, convTargetUnit, 'L/min', 'L/h', 'm³/h', 'bar', 'kPa', 'MPa', 'psi', 'mL', 'm³', 's', 'min', 'h', '%', 'kW', '°C'])].map((u) => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                  {converted && (
                    <span className="rounded-lg bg-white border border-[#BAE6FD] px-3 py-1 font-bold text-[#0369A1] tabular-nums">
                      = {converted.convertedValue} {converted.toUnit}
                    </span>
                  )}
                </div>
                {compatCheck && (
                  <div className={`text-[11px] ${compatCheck.compatible ? 'text-[#047857]' : 'text-[#B91C1C]'}`}>
                    {converted ? `${converted.rule} · Original source unit (${active.unit}) preserved.` : compatCheck.note}
                  </div>
                )}
              </div>

              {/* Forward & Reverse Lineage */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#E2E8F0] p-3.5 space-y-2">
                  <div className="font-bold text-[#0F172A]">Reverse Lineage (Upstream Sources · {upstream.length})</div>
                  {upstream.length === 0 ? (
                    <p className="text-[#64748B]">Root / parent link only.</p>
                  ) : (
                    upstream.map((u) => {
                      const n = graph.nodeMap.get(u.neighborId);
                      if (!n) return null;
                      return (
                        <button
                          key={u.edge.id}
                          type="button"
                          onClick={() => {
                            onJumpToNode(n.id);
                            onClose();
                          }}
                          className="flex w-full items-center justify-between rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-left hover:border-[#0284C7] cursor-pointer"
                        >
                          <span className="truncate font-semibold text-[#0F172A]">{n.label}</span>
                          <span className="text-[10px] text-[#0369A1]">{u.edge.relation.replace(/_/g, ' ')}</span>
                        </button>
                      );
                    })
                  )}
                </div>
                <div className="rounded-xl border border-[#E2E8F0] p-3.5 space-y-2">
                  <div className="font-bold text-[#0F172A]">Forward Lineage (Downstream Consumers · {downstream.length})</div>
                  {downstream.length === 0 ? (
                    <p className="text-[#64748B]">Terminal variable leaf — inspect linked KPIs in graph.</p>
                  ) : (
                    downstream.map((d) => {
                      const n = graph.nodeMap.get(d.neighborId);
                      if (!n) return null;
                      return (
                        <button
                          key={d.edge.id}
                          type="button"
                          onClick={() => {
                            onJumpToNode(n.id);
                            onClose();
                          }}
                          className="flex w-full items-center justify-between rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-left hover:border-[#0284C7] cursor-pointer"
                        >
                          <span className="truncate font-semibold text-[#0F172A]">{n.label}</span>
                          <span className="text-[10px] text-[#0369A1]">{d.edge.relation.replace(/_/g, ' ')}</span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="text-[11px] text-[#64748B] border-t border-[#E2E8F0] pt-3">
                <strong>Honesty Notice:</strong> {active.plcAddressNote}
              </div>
            </>
          ) : (
            <div className="text-center text-[#64748B] py-12">No variable matches your filters.</div>
          )}
        </div>
      </div>
    </div>
  );
};
