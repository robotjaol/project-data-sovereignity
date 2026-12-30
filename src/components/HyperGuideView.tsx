import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Compass,
  ExternalLink,
  GitBranch,
  Play,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { KnowledgeGraph } from '../data/graphBuilder';
import { INDUSTRIAL_SCENARIOS } from '../data/scenarios';
import { getScenarioRoleMeta } from '../data/expandedScenarios';
import { getMethodsForScenario } from '../engine/scenarioMethods';
import { useLanguage } from '../context/LanguageContext';
import {
  buildHyperGuideFlow,
  filterManagementQuestions,
  getScenarioCategories,
  HYPER_GUIDE_STAGES,
  type GuideBlockNode,
} from '../engine/hyperGuideEngine';

interface HyperGuideViewProps {
  open: boolean;
  graph: KnowledgeGraph;
  activeQuestionId: string;
  onSelectQuestion: (scenarioId: string) => void;
  onJumpToGraphNode: (nodeId: string) => void;
  onHighlightChainOnGraph: (nodeIds: string[], label: string) => void;
  onRunInWorkbench: (scenarioId: string) => void;
  onOpenSop?: (scenarioId: string) => void;
  onClose: () => void;
}

const COL_W = 204;
const COL_GAP = 42;
const CARD_H = 122;
const ROW_GAP = 46;
const PAD_X = 28;
const PAD_Y = 66;

function blockPos(b: GuideBlockNode) {
  return {
    x: PAD_X + b.stageIndex * (COL_W + COL_GAP),
    y: PAD_Y + b.rowIndex * (CARD_H + ROW_GAP),
  };
}

export const HyperGuideView: React.FC<HyperGuideViewProps> = ({
  open,
  graph,
  activeQuestionId,
  onSelectQuestion,
  onJumpToGraphNode,
  onHighlightChainOnGraph,
  onRunInWorkbench,
  onOpenSop,
  onClose,
}) => {
  const { lang } = useLanguage();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [guideTab, setGuideTab] = useState<'brief' | 'steps' | 'methods' | 'data' | 'decision'>('brief');
  const [tourStepIdx, setTourStepIdx] = useState(0);
  const [zoom, setZoom] = useState(0.7);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [deckOpen, setDeckOpen] = useState(true);

  const categories = useMemo(() => getScenarioCategories(), []);
  const filteredQuestions = useMemo(() => filterManagementQuestions(search, category), [search, category]);

  const flow = useMemo(
    () => buildHyperGuideFlow(graph, activeQuestionId),
    [graph, activeQuestionId]
  );
  const roleMeta = useMemo(() => getScenarioRoleMeta(flow.scenario), [flow.scenario]);
  const scenarioMethods = useMemo(() => getMethodsForScenario(flow.scenario), [flow.scenario]);

  const activeIndex = useMemo(
    () => Math.max(0, filteredQuestions.findIndex((q) => q.id === activeQuestionId)),
    [filteredQuestions, activeQuestionId]
  );

  // Determine highlighted block (either explicitly clicked or active guided tour step)
  const effectiveSelectedId =
    selectedBlockId && flow.blocks.some((b) => b.id === selectedBlockId)
      ? selectedBlockId
      : flow.blocks[Math.min(tourStepIdx, flow.blocks.length - 1)]?.id ?? flow.blocks[0]?.id;

  const activeBlock = flow.blocks.find((b) => b.id === effectiveSelectedId) ?? flow.blocks[0];

  if (!open) return null;

  const canvasW = PAD_X * 2 + HYPER_GUIDE_STAGES.length * COL_W + (HYPER_GUIDE_STAGES.length - 1) * COL_GAP;
  const maxRow = Math.max(...flow.blocks.map((b) => b.rowIndex), 1);
  const canvasH = PAD_Y * 2 + (maxRow + 1) * CARD_H + maxRow * ROW_GAP + 40;

  const handleSelectQ = (id: string) => {
    onSelectQuestion(id);
    setSelectedBlockId(null);
    setTourStepIdx(0);
    setGuideTab('brief');
  };

  const handleStep = (delta: number) => {
    const next = Math.max(0, Math.min(flow.blocks.length - 1, tourStepIdx + delta));
    setTourStepIdx(next);
    setSelectedBlockId(flow.blocks[next]?.id ?? null);
  };

  const totalScenarios = INDUSTRIAL_SCENARIOS.length;

  return (
    <div
      data-testid="hyper-guide-view"
      role="dialog"
      aria-label={`Hyper Guide Tour — ${totalScenarios} Management Questions Block Network`}
      className="fixed inset-0 top-13 z-40 flex bg-[#F4F6F9] text-[#0F172A]"
    >
      {/* Left Rail: Management Questions Catalog */}
      {sidebarOpen && (
        <aside className="hidden md:flex w-[240px] shrink-0 flex-col border-r border-[#D8E0E8] bg-[#E9EDF2]">
          <div className="border-b border-[#D8E0E8] p-3 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                <Compass className="h-3.5 w-3.5 text-[#0284C7]" />
                <span>{totalScenarios} Management Questions</span>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Collapse questions sidebar"
                className="rounded p-0.5 text-[#64748B] hover:bg-white/70 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-[#64748B]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search planning, OEE, cost, RO…"
                aria-label={`Filter ${totalScenarios} management questions`}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white pl-8 pr-2.5 py-1.5 text-[11.5px] focus:border-[#0284C7] focus:outline-none"
              />
            </div>
            <select
              aria-label="Filter by management category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2 py-1 text-[11px] font-medium focus:border-[#0284C7] focus:outline-none"
            >
              <option value="all">All Categories ({totalScenarios})</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="atlas-scroll flex-1 overflow-y-auto p-2 space-y-1">
            {filteredQuestions.map((q) => {
              const isAct = q.id === activeQuestionId;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => handleSelectQ(q.id)}
                  className={`w-full rounded-lg border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                    isAct
                      ? 'border-[#3B82F6] bg-[#DBEAFE]/80 text-[#0F172A] shadow-xs'
                      : 'border-transparent bg-white/75 text-[#334155] hover:bg-white hover:border-[#CBD5E1]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-bold">
                    <span className={isAct ? 'text-[#1D4ED8]' : 'text-[#0284C7]'}>{q.id}</span>
                    <span className="text-[#64748B] font-medium truncate ml-1">{q.category}</span>
                  </div>
                  <div className="mt-0.5 line-clamp-2 text-[11.5px] font-semibold leading-snug text-[#0F172A]">
                    {q.title}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      )}

      {/* Main Block Network Diagram Workspace (Visual Style inspired by Precedence Diagram) */}
      <div className="relative flex flex-1 flex-col min-w-0">
        {/* Top Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8E0E8] bg-white px-4 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="hidden md:flex items-center gap-1 rounded-lg border border-[#CBD5E1] px-2 py-1 text-[11px] font-semibold text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
              >
                <ChevronRight className="h-3.5 w-3.5" /> Questions
              </button>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#64748B]">
                <span className="font-bold text-[#0F172A]">Hyper Guide Flow</span>
                {roleMeta && (
                  <>
                    <span>·</span>
                    <span className="font-semibold text-[#7C3AED]">{roleMeta.responsibilityLevel}</span>
                  </>
                )}
                <span>·</span>
                <span className="tabular-nums">{flow.blocks.length} nodes · {flow.edges.length} links · {flow.criticalBlockIds.length} critical path</span>
              </div>
              <div className="truncate text-xs sm:text-[13px] font-bold text-[#0F172A]">
                {flow.scenario.id}: {flow.scenario.question}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onOpenSop && (
              <button
                type="button"
                onClick={() => onOpenSop(flow.scenario.id)}
                className="flex items-center gap-1 rounded-lg border border-[#16A34A] bg-[#F0FDF4] px-2.5 py-1.5 text-[11px] font-semibold text-[#15803D] hover:bg-[#DCFCE7] cursor-pointer"
              >
                <ClipboardList className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">SOP / Brief</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onHighlightChainOnGraph(flow.linkedGraphNodeIds, `Guide: ${flow.scenario.id} Impact Chain`);
                onClose();
              }}
              className="flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
            >
              <GitBranch className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Highlight in Graph</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onRunInWorkbench(flow.scenario.id);
                onClose();
              }}
              className="flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#0F172A] hover:border-[#0284C7] cursor-pointer"
            >
              <Play className="h-3 w-3 text-[#0284C7]" />
              <span className="hidden sm:inline">Simulate</span>
            </button>
            <div className="hidden sm:flex items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-1 py-0.5 text-[11px]">
              <button type="button" onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.1).toFixed(2)))} className="px-1.5 text-[#475569] hover:text-[#0F172A] cursor-pointer">−</button>
              <span className="px-1 font-semibold tabular-nums text-[#0F172A]">{Math.round(zoom * 100)}%</span>
              <button type="button" onClick={() => setZoom((z) => Math.min(1.2, +(z + 0.1).toFixed(2)))} className="px-1.5 text-[#475569] hover:text-[#0F172A] cursor-pointer">+</button>
            </div>
            {!deckOpen && (
              <button
                type="button"
                onClick={() => setDeckOpen(true)}
                className="flex items-center gap-1 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-1.5 text-[11px] font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE] cursor-pointer"
              >
                <Sparkles className="h-3 w-3" />
                <span>Guide Deck</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Hyper Guide Tour"
              className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Diagram Scroll Area + Docked Guided Deck Panel (never overlaps blocks on desktop) */}
        <div className="relative flex flex-1 flex-col lg:flex-row min-h-0 overflow-hidden">
          <div className="relative flex-1 overflow-auto bg-[#F0F4F8] graph-dot-grid">
            <div
              style={{
                width: canvasW * zoom,
                height: canvasH * zoom,
                position: 'relative',
              }}
            >
            <div
              style={{
                width: canvasW,
                height: canvasH,
                transform: `scale(${zoom})`,
                transformOrigin: '0 0',
                position: 'relative',
              }}
            >
              {/* Stage Column Headers */}
              {HYPER_GUIDE_STAGES.map((stage, i) => (
                <div
                  key={stage}
                  style={{ left: PAD_X + i * (COL_W + COL_GAP), top: 24, width: COL_W }}
                  className="absolute flex items-center justify-between border-b border-[#CBD5E1] pb-1.5 text-[10.5px] font-bold tracking-[0.06em] uppercase text-[#475569]"
                >
                  <span>0{i + 1} · {stage}</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
                </div>
              ))}

              {/* Curved Cubic Bézier Connector Layer */}
              <svg width={canvasW} height={canvasH} className="pointer-events-none absolute inset-0" aria-hidden="true">
                <defs>
                  <marker id="hg-arrow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#60A5FA" />
                  </marker>
                  <marker id="hg-arrow-crit" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#C2410C" />
                  </marker>
                </defs>
                {flow.edges.map((e, edgeIdx) => {
                  const s = flow.blocks.find((b) => b.id === e.sourceId);
                  const t = flow.blocks.find((b) => b.id === e.targetId);
                  if (!s || !t) return null;
                  const sp = blockPos(s);
                  const tp = blockPos(t);
                  const x1 = sp.x + COL_W;
                  const y1 = sp.y + CARD_H / 2 + ((edgeIdx % 3) - 1) * 8;
                  const x2 = tp.x;
                  const y2 = tp.y + CARD_H / 2 + ((edgeIdx % 3) - 1) * 8;
                  const sameGapEdges = flow.edges.filter((other) => {
                    const os = flow.blocks.find((b) => b.id === other.sourceId);
                    const ot = flow.blocks.find((b) => b.id === other.targetId);
                    return os?.stageIndex === s.stageIndex && ot?.stageIndex === t.stageIndex;
                  });
                  const laneIdx = sameGapEdges.findIndex((o) => o.id === e.id);
                  const laneCount = Math.max(1, sameGapEdges.length);
                  const elbowX = x1 + 10 + ((laneIdx + 0.5) / laneCount) * Math.max(16, COL_GAP - 20);
                  const r = Math.min(8, Math.abs(y2 - y1) / 2);
                  const dyDir = y2 >= y1 ? 1 : -1;
                  const pathD =
                    Math.abs(y2 - y1) < 2
                      ? `M${x1},${y1} L${x2},${y2}`
                      : `M${x1},${y1} L${elbowX - r},${y1} Q${elbowX},${y1} ${elbowX},${y1 + dyDir * r} L${elbowX},${y2 - dyDir * r} Q${elbowX},${y2} ${elbowX + r},${y2} L${x2},${y2}`;
                  const mx = elbowX;
                  const my = (y1 + y2) / 2;
                  const stroke = e.isCritical ? '#C2410C' : '#60A5FA';
                  return (
                    <g key={e.id}>
                      <path
                        d={pathD}
                        fill="none"
                        stroke={stroke}
                        strokeWidth={e.isCritical ? 2.1 : 1.45}
                        markerEnd={e.isCritical ? 'url(#hg-arrow-crit)' : 'url(#hg-arrow-blue)'}
                      />
                      <g transform={`translate(${mx},${my})`}>
                        <rect
                          x={-24}
                          y={-9}
                          width={48}
                          height={18}
                          rx={4}
                          fill={e.isCritical ? '#FFF7ED' : '#EFF6FF'}
                          stroke={e.isCritical ? '#FDBA74' : '#93C5FD'}
                          strokeWidth={1}
                        />
                        <text
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize={8.5}
                          fontWeight={700}
                          fill={e.isCritical ? '#9A3412' : '#1E40AF'}
                        >
                          {e.relationTag}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </svg>

              {/* Precedence-Style Multi-Compartment Block Cards */}
              {flow.blocks.map((b, idx) => {
                const pos = blockPos(b);
                const isSelected = activeBlock?.id === b.id;
                const borderCol = b.isCritical ? (isSelected ? '#9A3412' : '#C2410C') : isSelected ? '#1D4ED8' : '#60A5FA';
                const headerBg = b.isCritical ? '#FDE8E8' : '#DBEAFE';
                const codeCol = b.isCritical ? '#B91C1C' : '#1D4ED8';
                return (
                  <div
                    key={b.id}
                    style={{
                      left: pos.x,
                      top: pos.y,
                      width: COL_W,
                      height: CARD_H,
                      borderColor: borderCol,
                      boxShadow: isSelected
                        ? b.isCritical
                          ? '0 0 0 3px rgba(194,65,12,0.18), 0 8px 20px rgba(15,23,42,0.09)'
                          : '0 0 0 3px rgba(37,99,235,0.18), 0 8px 20px rgba(15,23,42,0.09)'
                        : '0 2px 6px rgba(15,23,42,0.05)',
                    }}
                    className="absolute flex flex-col overflow-hidden rounded-lg border-[1.6px] bg-white transition-shadow"
                  >
                    {/* Header Strip */}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedBlockId(b.id);
                        setTourStepIdx(idx);
                      }}
                      style={{ backgroundColor: headerBg }}
                      className="flex items-center justify-between border-b border-black/10 px-2.5 py-1 text-left cursor-pointer"
                    >
                      <span className="text-[10.5px] font-bold tracking-tight" style={{ color: codeCol }}>
                        {b.code}
                      </span>
                      <span className="text-[9.5px] font-semibold text-[#334155]">
                        {b.badgeText}
                      </span>
                    </button>

                    {/* Body Title */}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedBlockId(b.id);
                        setTourStepIdx(idx);
                      }}
                      className="flex-1 px-2.5 py-1.5 text-left cursor-pointer hover:bg-[#FAFCFF]"
                    >
                      <div className="line-clamp-2 text-[11.5px] font-bold leading-snug text-[#0F172A]">
                        {b.title}
                      </div>
                    </button>

                    {/* Bottom 3-Part Technical Metadata Strip */}
                    <div className="grid grid-cols-3 border-t border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 text-[9.5px]">
                      <div className="min-w-0">
                        <div className="text-[#64748B] truncate">{b.metaBottomLeftLabel}: <strong className="text-[#0F172A]">{b.metaBottomLeftValue}</strong></div>
                        <div className="text-[#64748B] truncate">{b.metaTopLeftLabel}: {b.metaTopLeftValue}</div>
                      </div>
                      <div className="text-center flex flex-col justify-center">
                        <span className="font-bold text-[10px]" style={{ color: codeCol }}>
                          {b.metaBottomCenterValue}
                        </span>
                      </div>
                      <div className="text-right min-w-0">
                        {b.graphNodeId ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onJumpToGraphNode(b.graphNodeId!);
                              onClose();
                            }}
                            className="inline-flex items-center gap-0.5 font-bold text-[#0284C7] hover:underline cursor-pointer"
                            title={`Jump to ${b.graphNodeId} on main FACTORY graph`}
                          >
                            <span>Graph</span>
                            <ExternalLink className="h-2.5 w-2.5" />
                          </button>
                        ) : (
                          <span className="text-[#64748B]">{b.metaBottomRightValue}</span>
                        )}
                        <div className="text-[#64748B] truncate">{b.metaBottomRightLabel}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            </div>
          </div>

          {/* Right-Side Docked Guided Deck Panel */}
          {activeBlock && deckOpen && (
            <aside className="flex w-full lg:w-[324px] shrink-0 max-h-[42vh] lg:max-h-none flex-col border-t lg:border-t-0 lg:border-l border-[#CBD5E1] bg-white overflow-hidden">
              {/* Deck Header */}
              <div className="flex items-start justify-between gap-2 px-3.5 pt-3 pb-2">
                <div className="flex items-start gap-2 min-w-0">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2563EB]">
                    <Sparkles className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-medium text-[#64748B] tabular-nums">
                      Step {tourStepIdx + 1} of {flow.blocks.length} · Q {activeIndex + 1}/{filteredQuestions.length || totalScenarios}
                    </div>
                    <h3 className="text-[13px] font-bold leading-snug text-[#0F172A] truncate">
                      {activeBlock.code} · {activeBlock.stageLabel}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDeckOpen(false)}
                  aria-label="Collapse guide deck"
                  className="rounded p-1 text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer shrink-0"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              {activeBlock.graphNodeId && (
                <div className="px-3.5 pb-2">
                  <button
                    type="button"
                    onClick={() => {
                      onJumpToGraphNode(activeBlock.graphNodeId!);
                      onClose();
                    }}
                    className="flex w-full items-center justify-center gap-1 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-1 text-[10.5px] font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE] cursor-pointer"
                  >
                    <span>Open {activeBlock.graphNodeId} in Graph</span>
                    <ExternalLink className="h-3 w-3" />
                  </button>
                </div>
              )}

              {/* Tabs */}
              <div className="mx-3 flex rounded-lg bg-[#F1F5F9] p-0.5 text-[10.5px] font-semibold">
                {(
                  [
                    ['brief', 'Brief'],
                    ['steps', 'Steps'],
                    ['methods', 'Logic'],
                    ['data', 'Data'],
                    ['decision', 'Act'],
                  ] as [typeof guideTab, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setGuideTab(id)}
                    className={`flex-1 rounded-md py-1 cursor-pointer transition-colors ${
                      guideTab === id ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Scrollable Body */}
              <div className="atlas-scroll flex-1 overflow-y-auto px-4 py-3 text-[11.5px] leading-relaxed text-[#334155] space-y-2.5">
                {guideTab === 'brief' && (
                  <>
                    <div className="font-bold text-[#0F172A]">{activeBlock.title}</div>
                    <p className="whitespace-pre-line">{activeBlock.brutalDetail}</p>
                    <div className="rounded-lg border border-[#BAE6FD] bg-[#F0F9FF] px-3 py-2 text-[11px] text-[#0C4A6E]">
                      <strong>Evidence:</strong> {activeBlock.evidenceNote}
                    </div>
                  </>
                )}

                {guideTab === 'steps' && (
                  <div className="space-y-2">
                    {flow.runResult.intermediateSteps.map((st) => (
                      <div key={st.step} className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
                        <div className="flex items-center justify-between font-semibold text-[#0F172A]">
                          <span>{st.step}. {st.name}</span>
                          <span className="text-[#1D4ED8] tabular-nums">{st.value}</span>
                        </div>
                        <div className="mt-0.5 text-[10.5px] text-[#64748B]">{st.formula}</div>
                        <div className="mt-0.5 text-[10.5px] text-[#475569]">{st.note}</div>
                      </div>
                    ))}
                  </div>
                )}

                {guideTab === 'methods' && (
                  <div className="space-y-2">
                    {scenarioMethods.slice(0, 3).map((m) => (
                      <div key={m.id} className="rounded-lg border border-[#DDD6FE] bg-[#FAF8FF] p-2.5 space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-[#4C1D95]">{lang === 'id' ? m.nameId : m.name}</span>
                          <span className="text-[9px] font-semibold uppercase text-[#7C3AED]">{m.category}</span>
                        </div>
                        <div className="text-[10.5px] text-[#334155]">{lang === 'id' ? m.whyConnectedId : m.whyConnected}</div>
                        <div className="rounded bg-white px-2 py-1 font-mono text-[9.5px] text-[#5B21B6]">{m.formula}</div>
                      </div>
                    ))}
                  </div>
                )}

                {guideTab === 'data' && (
                  <div className="space-y-2">
                    <div><strong className="text-[#0F172A]">Datasets:</strong> {flow.scenario.datasetIds.join(', ')}</div>
                    <div><strong className="text-[#0F172A]">Required Fields:</strong> {flow.scenario.requiredFields.join(', ')}</div>
                    <div><strong className="text-[#0F172A]">Join Logic:</strong> {flow.scenario.joinLogic}</div>
                    <div><strong className="text-[#0F172A]">DQ Gates:</strong> {flow.scenario.dqChecks.join('; ')}</div>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {flow.linkedGraphNodeIds.map((id) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            onJumpToGraphNode(id);
                            onClose();
                          }}
                          className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2 py-0.5 text-[10px] font-semibold text-[#0369A1] hover:border-[#0284C7] cursor-pointer"
                        >
                          {id}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {guideTab === 'decision' && (
                  <div className="space-y-2">
                    <div className="rounded-lg border border-[#FCD34D] bg-[#FFFBEB] p-2.5 text-[#92400E]">
                      <strong>Headline:</strong> {flow.runResult.headlineMetric.label} ={' '}
                      <span className="font-bold tabular-nums">{flow.runResult.headlineMetric.value} {flow.runResult.headlineMetric.unit}</span> ({flow.runResult.headlineMetric.deltaLabel})
                    </div>
                    <div><strong className="text-[#0F172A]">Authority:</strong> {flow.scenario.decisionAuthority}</div>
                    <div><strong className="text-[#0F172A]">Recommended Validation:</strong> {flow.runResult.recommendedValidation.join(' · ')}</div>
                  </div>
                )}

                {/* Compact Step Number Strip */}
                <div className="flex flex-wrap gap-1 pt-1">
                  {flow.blocks.map((b, i) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        setTourStepIdx(i);
                        setSelectedBlockId(b.id);
                      }}
                      className={`h-6 w-6 rounded text-[10.5px] font-bold cursor-pointer ${
                        i === tourStepIdx
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              </div>

              {/* Deck Footer */}
              <div className="flex items-center justify-between border-t border-[#E2E8F0] px-4 py-2.5 bg-[#FAFBFC]">
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs font-medium text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                >
                  Close guide
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleStep(-1)}
                    disabled={tourStepIdx === 0}
                    className="flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-xs font-semibold text-[#334155] disabled:opacity-40 hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    <ArrowLeft className="h-3 w-3" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (tourStepIdx < flow.blocks.length - 1) handleStep(1);
                      else {
                        const nextQ = filteredQuestions[(activeIndex + 1) % filteredQuestions.length];
                        if (nextQ) handleSelectQ(nextQ.id);
                      }
                    }}
                    className="flex items-center gap-1 rounded-lg bg-[#2563EB] px-3 py-1 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
                  >
                    <span>{tourStepIdx < flow.blocks.length - 1 ? 'Next' : 'Next Q'}</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </aside>
          )}
        </div>

        {/* Slim Bottom Legend Bar matching reference screenshot */}
        <footer className="flex items-center justify-between border-t border-[#D8E0E8] bg-[#E9EDF2] px-4 py-1.5 text-[10.5px] text-[#475569]">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-[#C2410C]" />
              <strong className="text-[#9A3412]">Critical Impact Chain</strong>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-[#3B82F6]" />
              <span>Supporting Cross-Domain Flow</span>
            </span>
          </div>
          <span className="hidden sm:inline">
            Click any block to inspect brutally detailed evidence or jump directly to the main FACTORY graph
          </span>
        </footer>
      </div>
    </div>
  );
};
