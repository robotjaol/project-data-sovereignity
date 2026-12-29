import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { ALL_SEMANTIC_CATEGORIES, SEMANTIC_CATEGORY_META } from '../engine/ontology';
import { searchNodes, type KnowledgeGraph } from '../data/graphBuilder';
import type { ClearanceLevel, DomainClusterId, NodeClass, SemanticRelationCategory } from '../types/graph';
import { DOMAIN_LABELS, LAYER_FILTER_GROUPS } from '../utils/nodeVisuals';
import { useLanguage } from '../context/LanguageContext';

interface FilterPanelProps {
  open: boolean;
  graph?: KnowledgeGraph;
  hiddenClasses: Set<NodeClass>;
  hiddenRelationCategories: Set<SemanticRelationCategory>;
  activeDomainFilter: DomainClusterId | 'all';
  clearanceLevel: ClearanceLevel;
  visibleCount: number;
  totalCount: number;
  onToggleClassGroup: (classes: NodeClass[]) => void;
  onToggleRelationCategory: (cat: SemanticRelationCategory) => void;
  onShowAllRelationCategories: () => void;
  onSelectDomainFilter: (domain: DomainClusterId | 'all') => void;
  onChangeClearance: (c: ClearanceLevel) => void;
  onShowAllClasses: () => void;
  onJumpToNode?: (nodeId: string) => void;
  onClose: () => void;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  open,
  graph,
  hiddenClasses,
  hiddenRelationCategories,
  activeDomainFilter,
  clearanceLevel,
  visibleCount,
  totalCount,
  onToggleClassGroup,
  onToggleRelationCategory,
  onShowAllRelationCategories,
  onSelectDomainFilter,
  onChangeClearance,
  onShowAllClasses,
  onJumpToNode,
  onClose,
}) => {
  const { lang } = useLanguage();
  const [quickQuery, setQuickQuery] = useState('');

  const quickMatches = useMemo(() => {
    if (!graph || !quickQuery.trim()) return [];
    return searchNodes(graph, quickQuery, 12);
  }, [graph, quickQuery]);

  if (!open) return null;

  return (
    <aside
      data-testid="filter-panel"
      aria-label="Graph layer, relationship category, and access clearance filters"
      className="fixed left-4 top-28 bottom-20 z-30 flex w-[288px] flex-col rounded-xl border border-[#18181B]/15 bg-white shadow-xl card-reveal"
    >
      <div className="flex items-center justify-between border-b border-[#E4E4E7] px-4 py-3">
        <div>
          <h2 className="text-xs font-bold tracking-tight text-[#09090B]">
            {lang === 'id' ? 'Lapisan, Relasi & Filter Cepat' : 'Layers, Relations & Filter'}
          </h2>
          <div className="text-[11px] text-[#71717A] tabular-nums">{visibleCount} / {totalCount} entities</div>
        </div>
        <button type="button" onClick={onClose} aria-label="Close filters" className="rounded-lg p-1 text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#09090B] cursor-pointer">
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Instant Quick-Filter Input by Keyword or ID */}
      {graph && (
        <div className="border-b border-[#E4E4E7] px-3 py-2.5 bg-[#FAFAFA]">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#71717A]" />
            <input
              type="text"
              data-testid="filter-quick-search"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder={lang === 'id' ? 'Cari keyword atau ID (mis. RO, BV-PPV)...' : 'Filter by keyword or ID (e.g. RO, BV-PPV)...'}
              className="w-full rounded-lg border border-[#D4D4D8] bg-white pl-8 pr-7 py-1.5 text-[11.5px] text-[#09090B] placeholder:text-[#A1A1AA] focus:border-[#18181B] focus:outline-none"
            />
            {quickQuery && (
              <button
                type="button"
                onClick={() => setQuickQuery('')}
                aria-label="Clear quick filter"
                className="absolute right-2 rounded p-0.5 text-[#71717A] hover:text-[#09090B] cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
          {quickQuery.trim() && (
            <div className="mt-2 max-h-44 overflow-y-auto space-y-1">
              {quickMatches.length === 0 ? (
                <div className="px-2 py-1.5 text-[11px] text-[#71717A]">
                  {lang === 'id' ? 'Tidak ada entitas cocok.' : 'No matching entities.'}
                </div>
              ) : (
                quickMatches.map((node) => (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => onJumpToNode?.(node.id)}
                    className="flex w-full items-center justify-between gap-2 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-left hover:border-[#18181B] hover:bg-[#F4F4F5] transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-[11px] font-semibold text-[#09090B]">{node.shortLabel ?? node.label}</div>
                      <div className="truncate text-[9.5px] text-[#71717A] tabular-nums">{node.id}</div>
                    </div>
                    <span className="shrink-0 text-[9.5px] font-semibold uppercase tracking-wide text-[#52525B]">
                      {node.territory === 'shop_floor' ? 'SF' : node.territory === 'top_floor' ? 'TF' : node.territory === 'business' ? 'BIZ' : 'CORE'}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      )}

      <div className="atlas-scroll flex-1 overflow-y-auto px-4 py-3 space-y-4 text-xs">
        {/* Access Clearance (Permission-Aware Expansion) */}
        <div>
          <div className="mb-1.5 font-semibold text-[#0F172A]">Access Clearance Policy</div>
          <select
            aria-label="Access clearance level"
            value={clearanceLevel}
            onChange={(e) => onChangeClearance(e.target.value as ClearanceLevel)}
            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
          >
            <option value="all">All Classifications (Admin View)</option>
            <option value="confidential">Confidential & Operational (No PDP)</option>
            <option value="operational">Operational & OT (No Commercial/PDP)</option>
            <option value="restricted_ot">Restricted OT Engineering</option>
            <option value="public_internal">Public & Internal Only</option>
          </select>
        </div>

        {/* Entity Layers */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="font-semibold text-[#0F172A]">Entity Layers</span>
            <button type="button" onClick={onShowAllClasses} className="text-[11px] font-medium text-[#0284C7] hover:underline cursor-pointer">
              Show all
            </button>
          </div>
          <div className="space-y-1">
            {LAYER_FILTER_GROUPS.map((grp) => {
              const hidden = grp.classes.every((c) => hiddenClasses.has(c));
              return (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => onToggleClassGroup(grp.classes)}
                  className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-medium transition-colors cursor-pointer ${
                    hidden
                      ? 'border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8]'
                      : 'border-[#BAE6FD] bg-[#F0F9FF]/60 text-[#0F172A]'
                  }`}
                >
                  <span>{grp.label}</span>
                  <span className="text-[10px] font-semibold">{hidden ? 'Off' : 'On'}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 16 Semantic Relationship Categories */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="font-semibold text-[#0F172A]">Semantic Relations (16)</span>
            <button type="button" onClick={onShowAllRelationCategories} className="text-[11px] font-medium text-[#0284C7] hover:underline cursor-pointer">
              Show all
            </button>
          </div>
          <div className="space-y-1">
            {ALL_SEMANTIC_CATEGORIES.map((cat) => {
              const meta = SEMANTIC_CATEGORY_META[cat];
              const hidden = hiddenRelationCategories.has(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onToggleRelationCategory(cat)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2 py-1 text-left text-[10.5px] font-medium cursor-pointer ${
                    hidden
                      ? 'border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8]'
                      : 'border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#0284C7]'
                  }`}
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: hidden ? '#CBD5E1' : meta.color }} />
                    <span className="truncate">{meta.shortLabel}</span>
                  </span>
                  <span className="text-[9.5px] font-semibold">{hidden ? 'Off' : 'On'}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="mb-2 font-semibold text-[#0F172A]">Focus Division</div>
          <select
            value={activeDomainFilter}
            onChange={(e) => onSelectDomainFilter(e.target.value as DomainClusterId | 'all')}
            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
          >
            <option value="all">All Divisions</option>
            {(Object.keys(DOMAIN_LABELS) as DomainClusterId[])
              .filter((k) => k !== 'root')
              .map((k) => (
                <option key={k} value={k}>
                  {DOMAIN_LABELS[k]}
                </option>
              ))}
          </select>
        </div>

        <div className="border-t border-[#E2E8F0] pt-3 space-y-1 text-[10.5px] text-[#64748B]">
          <div className="font-semibold text-[#0F172A]">Edge Epistemic Key</div>
          <div>— Solid: Verified / Physical / Causal</div>
          <div>┄ Purple Dash: Statistical Correlation</div>
          <div>┈ Magenta Dot: Inferred Association</div>
          <div>┄ Red Dash: Unresolved Data Conflict</div>
        </div>
      </div>
    </aside>
  );
};
