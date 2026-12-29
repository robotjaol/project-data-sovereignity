import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Eye,
  EyeOff,
  Home,
  Info,
  Maximize2,
  Minus,
  Plus,
  SlidersHorizontal,
  Waypoints,
  X,
} from 'lucide-react';
import type { GraphNode, TerritoryId } from '../types/graph';
import type { LayoutMode } from './GraphCanvas';
import type { HeatmapMode } from '../engine/heatmapMetrics';
import { useLanguage } from '../context/LanguageContext';

interface ToolbarControlsProps {
  breadcrumbs: GraphNode[];
  layoutMode: LayoutMode;
  activeTerritory: TerritoryId | 'all';
  focusMode: boolean;
  showCrossEdges: boolean;
  showDataFlowOverlay: boolean;
  showLegend: boolean;
  zenMode: boolean;
  filterOpen: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  hasActiveIsolation: boolean;
  isolationLabel: string | null;
  onSelectBreadcrumb: (id: string) => void;
  onChangeLayout: (mode: LayoutMode) => void;
  onChangeTerritory: (t: TerritoryId | 'all') => void;
  onToggleFocus: () => void;
  onToggleCrossEdges: () => void;
  onToggleDataFlowOverlay: () => void;
  onToggleLegend: () => void;
  onToggleZen: () => void;
  onToggleFilter: () => void;
  onBack: () => void;
  onForward: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitView: () => void;
  onResetRoot: () => void;
  onClearIsolation: () => void;
  canCollapseOneLevel: boolean;
  onExpandOneLevel: () => void;
  onCollapseOneLevel: () => void;
  heatmapMode?: HeatmapMode;
  onChangeHeatmapMode?: (mode: HeatmapMode) => void;
  forcedViewSheet?: boolean;
}

export const ToolbarControls: React.FC<ToolbarControlsProps> = ({
  breadcrumbs,
  layoutMode,
  activeTerritory,
  focusMode,
  showCrossEdges,
  showDataFlowOverlay,
  showLegend,
  zenMode,
  filterOpen,
  canGoBack,
  canGoForward,
  hasActiveIsolation,
  isolationLabel,
  onSelectBreadcrumb,
  onChangeLayout,
  onChangeTerritory,
  onToggleFocus,
  onToggleCrossEdges,
  onToggleDataFlowOverlay,
  onToggleLegend,
  onToggleZen,
  onToggleFilter,
  onBack,
  onForward,
  onZoomIn,
  onZoomOut,
  onFitView,
  onResetRoot,
  onClearIsolation,
  canCollapseOneLevel,
  onExpandOneLevel,
  onCollapseOneLevel,
  heatmapMode = 'off',
  onChangeHeatmapMode,
  forcedViewSheet = false,
}) => {
  const { t, lang } = useLanguage();
  const [viewSheetOpen, setViewSheetOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const isViewSheetVisible = forcedViewSheet || viewSheetOpen;

  useEffect(() => {
    if (!viewSheetOpen || forcedViewSheet) return;
    const onDocClick = (e: MouseEvent) => {
      if (sheetRef.current && !sheetRef.current.contains(e.target as Node)) {
        setViewSheetOpen(false);
      }
    };
    window.addEventListener('mousedown', onDocClick);
    return () => window.removeEventListener('mousedown', onDocClick);
  }, [viewSheetOpen, forcedViewSheet]);

  const layoutLabel =
    layoutMode === 'radial' ? t('tb.radial') : layoutMode === 'branch' ? t('tb.branch') : t('tb.force');

  return (
    <>
      {/* Zen Mode Minimal Floating Restore Pill */}
      {zenMode && (
        <button
          type="button"
          data-testid="exit-zen-btn"
          onClick={onToggleZen}
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 rounded-full bg-[#1D1D1F]/90 px-4 py-2 text-[12px] font-medium text-white shadow-[0_12px_32px_rgba(0,0,0,0.22)] hover:bg-[#1D1D1F] cursor-pointer apple-sheet-in"
          style={{ backdropFilter: 'blur(16px)' }}
        >
          <Eye className="h-3.5 w-3.5" />
          <span>{t('tb.exitZen')}</span>
        </button>
      )}

      {/* Top-Left Whisper-Quiet Breadcrumb + Legend Toggle */}
      <div
        data-testid="breadcrumb-legend-bar"
        className={`fixed top-16 left-5 z-20 flex flex-wrap items-center gap-2 max-w-[calc(100vw-40px)] sm:max-w-[65vw] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          zenMode ? '-translate-y-4 opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
        }`}
      >
        <div className="flex items-center gap-1 rounded-full apple-glass px-3 py-1.5 ring-1 ring-black/[0.07] dark:ring-white/[0.12] shadow-[0_4px_16px_rgba(0,0,0,0.04)] text-[11.5px]">
          <button
            type="button"
            onClick={onResetRoot}
            aria-label="Reset to FACTORY root"
            className="text-[#6E6E73] dark:text-[#AEAEB2] hover:text-[#1D1D1F] dark:hover:text-white transition-colors cursor-pointer"
          >
            <Home className="h-3.5 w-3.5" />
          </button>
          {breadcrumbs.map((b, i) => (
            <React.Fragment key={b.id}>
              <span aria-hidden="true" className="text-black/20 dark:text-white/20">/</span>
              <button
                type="button"
                onClick={() => onSelectBreadcrumb(b.id)}
                className={`cursor-pointer truncate max-w-[110px] sm:max-w-[140px] transition-colors ${
                  i === breadcrumbs.length - 1
                    ? 'font-semibold text-[#1D1D1F] dark:text-white'
                    : 'font-normal text-[#6E6E73] dark:text-[#AEAEB2] hover:text-[#1D1D1F] dark:hover:text-white'
                }`}
              >
                {b.shortLabel ?? b.label}
              </button>
            </React.Fragment>
          ))}
        </div>

        <button
          type="button"
          data-testid="legend-toggle-btn"
          onClick={onToggleLegend}
          aria-pressed={showLegend}
          className={`hidden sm:flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-medium cursor-pointer transition-all ${
            showLegend
              ? 'bg-[#1D1D1F] dark:bg-[#0071E3] text-white shadow-sm'
              : 'apple-glass ring-1 ring-black/[0.07] dark:ring-white/[0.12] text-[#424245] dark:text-[#E5E5EA] hover:text-[#1D1D1F] dark:hover:text-white'
          }`}
        >
          <Info className="h-3.5 w-3.5" />
          <span>{t('tb.legend')}</span>
        </button>

        {hasActiveIsolation && (
          <button
            type="button"
            onClick={onClearIsolation}
            className="flex items-center gap-1.5 rounded-full bg-[#0071E3] px-3 py-1.5 text-[11.5px] font-medium text-white shadow-sm hover:bg-[#0077ED] cursor-pointer transition-colors"
          >
            <span className="truncate max-w-[200px]">{isolationLabel ?? t('tb.filteredView')}</span>
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Bottom-Center Apple Freeform Glass Action Dock (Ultra-Clean Grouped Controls) */}
      <div
        ref={sheetRef}
        className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          zenMode ? 'translate-y-8 opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
        }`}
      >
        {/* Island 1: Unified View Options Orb (replaces 8+ scattered toolbar buttons!) */}
        <div className="relative">
          <div className="flex items-center gap-0.5 rounded-full apple-glass p-1 ring-1 ring-black/[0.08] dark:ring-white/[0.12] shadow-[0_12px_36px_rgba(0,0,0,0.09)]">
            <button
              type="button"
              data-testid="view-sheet-trigger"
              aria-expanded={isViewSheetVisible}
              onClick={() => setViewSheetOpen((v) => !v)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                isViewSheetVisible ? 'bg-[#1D1D1F] dark:bg-[#0071E3] text-white' : 'text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.05] dark:hover:bg-white/[0.1]'
              }`}
            >
              <span>{layoutLabel}</span>
              <span className="hidden sm:inline text-[10.5px] opacity-60">
                · {activeTerritory === 'all' ? t('tb.all3') : activeTerritory === 'shop_floor' ? 'SF' : activeTerritory === 'top_floor' ? 'TF' : 'BIZ'}
              </span>
              <ChevronDown className={`h-3 w-3 opacity-60 transition-transform duration-200 ${isViewSheetVisible ? 'rotate-180' : ''}`} />
            </button>

            <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-black/10 dark:bg-white/15" />

            {/* Tactile 1-Tap Depth Stepper */}
            <div data-testid="depth-stepper-group" className="flex items-center gap-0.5">
              <button
                type="button"
                data-testid="depth-collapse-btn"
                onClick={onCollapseOneLevel}
                disabled={!canCollapseOneLevel}
                aria-label="Collapse one level shallower"
                className="rounded-full px-2 sm:px-2.5 py-1.5 text-[11.5px] font-medium text-[#424245] dark:text-[#D1D1D6] hover:bg-black/[0.05] dark:hover:bg-white/[0.1] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap transition-colors"
              >
                <span className="sm:hidden">−1</span>
                <span className="hidden sm:inline">{t('tb.collapse1')}</span>
              </button>
              <button
                type="button"
                data-testid="depth-expand-btn"
                onClick={onExpandOneLevel}
                aria-label="Expand one level deeper"
                className="rounded-full bg-black/[0.06] dark:bg-white/[0.14] px-2 sm:px-2.5 py-1.5 text-[11.5px] font-semibold text-[#1D1D1F] dark:text-white hover:bg-black/[0.1] dark:hover:bg-white/[0.2] cursor-pointer whitespace-nowrap transition-colors"
              >
                <span className="sm:hidden">+1</span>
                <span className="hidden sm:inline">{t('tb.expand1')}</span>
              </button>
            </div>

            <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-black/10 dark:bg-white/15" />

            {/* Direct Data Flow Overlay Toggle (D) */}
            <button
              type="button"
              data-testid="dataflow-toggle-btn"
              onClick={onToggleDataFlowOverlay}
              aria-pressed={showDataFlowOverlay}
              aria-label="Toggle Cross-Zone Data Flow overlay"
              className={`flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1.5 text-[11.5px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                showDataFlowOverlay
                  ? 'bg-[#0071E3] text-white shadow-xs'
                  : 'text-[#424245] dark:text-[#D1D1D6] hover:bg-black/[0.05] dark:hover:bg-white/[0.1]'
              }`}
            >
              <Waypoints className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('tb.dataFlow')}</span>
            </button>

            {/* Direct Filter & Quick-Search Toggle */}
            <button
              type="button"
              data-testid="layers-toggle-btn"
              onClick={onToggleFilter}
              aria-label="Toggle layer filters"
              className={`flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1.5 text-[11.5px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                filterOpen
                  ? 'bg-[#1D1D1F] dark:bg-[#0071E3] text-white'
                  : 'text-[#424245] dark:text-[#D1D1D6] hover:bg-black/[0.05] dark:hover:bg-white/[0.1]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('tb.layers')}</span>
            </button>
          </div>

          {/* Popover Sheet: Layout · Territory · Heatmap · Visual Lenses */}
          {isViewSheetVisible && (
            <div
              data-testid="view-sheet-popover"
              className="absolute bottom-full left-0 mb-3 w-[320px] max-w-[calc(100vw-24px)] rounded-2xl apple-glass p-4 shadow-[0_24px_64px_rgba(0,0,0,0.22)] ring-1 ring-black/[0.08] dark:ring-white/[0.12] apple-sheet-in z-50 space-y-4"
            >
              <div>
                <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#6E6E73] dark:text-[#98989D]">
                  {lang === 'id' ? 'Tata Letak' : 'Layout'}
                </div>
                <div className="grid grid-cols-3 gap-1 rounded-xl bg-black/[0.05] dark:bg-white/[0.08] p-1">
                  {(
                    [
                      ['radial', t('tb.radial')],
                      ['branch', t('tb.branch')],
                      ['force', t('tb.force')],
                    ] as [LayoutMode, string][]
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onChangeLayout(mode)}
                      className={`rounded-lg py-1.5 text-[12px] font-medium transition-all cursor-pointer ${
                        layoutMode === mode
                          ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                          : 'text-[#6E6E73] dark:text-[#AEAEB2] hover:text-[#1D1D1F] dark:hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#6E6E73] dark:text-[#98989D]">
                  {lang === 'id' ? 'Zona Pabrik' : 'Territory Lens'}
                </div>
                <div className="grid grid-cols-4 gap-1 rounded-xl bg-black/[0.05] dark:bg-white/[0.08] p-1">
                  {(
                    [
                      ['all', t('tb.all3')],
                      ['shop_floor', 'SF'],
                      ['top_floor', 'TF'],
                      ['business', 'BIZ'],
                    ] as [TerritoryId | 'all', string][]
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onChangeTerritory(id)}
                      className={`rounded-lg py-1.5 text-[11.5px] font-medium transition-all cursor-pointer ${
                        activeTerritory === id
                          ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                          : 'text-[#6E6E73] dark:text-[#AEAEB2] hover:text-[#1D1D1F] dark:hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {onChangeHeatmapMode && (
                <div>
                  <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#6E6E73] dark:text-[#98989D]">
                    {lang === 'id' ? 'Mode Heatmap' : 'Heatmap Overlay'}
                  </div>
                  <div className="grid grid-cols-4 gap-1 rounded-xl bg-black/[0.05] dark:bg-white/[0.08] p-1">
                    {(
                      [
                        ['off', 'Off'],
                        ['alerts', 'Alerts'],
                        ['latency', 'Latency'],
                        ['spof', 'SPOF'],
                      ] as [HeatmapMode, string][]
                    ).map(([m, label]) => (
                      <button
                        key={m}
                        type="button"
                        data-testid={`heatmap-mode-${m}`}
                        onClick={() => onChangeHeatmapMode(m)}
                        className={`rounded-lg py-1.5 text-[11px] font-medium transition-all cursor-pointer ${
                          heatmapMode === m
                            ? m === 'off'
                              ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white shadow-sm'
                              : 'bg-[#D70015] text-white shadow-sm'
                            : 'text-[#6E6E73] dark:text-[#AEAEB2] hover:text-[#1D1D1F] dark:hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#6E6E73] dark:text-[#98989D]">
                  {lang === 'id' ? 'Mode Visual' : 'Canvas Overlays'}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={onToggleFocus}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-[12px] font-medium transition-all cursor-pointer ring-1 ${
                      focusMode
                        ? 'bg-[#FF9F0A]/15 text-[#9A5B00] dark:text-[#FFD60A] ring-[#FF9F0A]/30'
                        : 'bg-white/60 dark:bg-white/[0.06] text-[#424245] dark:text-[#E5E5EA] ring-black/[0.06] dark:ring-white/[0.08] hover:bg-white dark:hover:bg-white/[0.12]'
                    }`}
                  >
                    <Crosshair className="h-3.5 w-3.5" />
                    <span>{t('tb.focus')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onToggleCrossEdges}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-[12px] font-medium transition-all cursor-pointer ring-1 ${
                      showCrossEdges
                        ? 'bg-[#1D1D1F] dark:bg-[#0071E3] text-white ring-transparent'
                        : 'bg-white/60 dark:bg-white/[0.06] text-[#424245] dark:text-[#E5E5EA] ring-black/[0.06] dark:ring-white/[0.08] hover:bg-white dark:hover:bg-white/[0.12]'
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>{t('tb.links')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onToggleLegend}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-[12px] font-medium transition-all cursor-pointer ring-1 ${
                      showLegend
                        ? 'bg-[#1D1D1F] dark:bg-[#0071E3] text-white ring-transparent'
                        : 'bg-white/60 dark:bg-white/[0.06] text-[#424245] dark:text-[#E5E5EA] ring-black/[0.06] dark:ring-white/[0.08] hover:bg-white dark:hover:bg-white/[0.12]'
                    }`}
                  >
                    <Info className="h-3.5 w-3.5" />
                    <span>{t('tb.legend')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setViewSheetOpen(false);
                      onToggleZen();
                    }}
                    className="flex items-center gap-2 rounded-xl bg-white/60 dark:bg-white/[0.06] px-3 py-2 text-[12px] font-medium text-[#424245] dark:text-[#E5E5EA] ring-1 ring-black/[0.06] dark:ring-white/[0.08] hover:bg-white dark:hover:bg-white/[0.12] transition-all cursor-pointer"
                  >
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>{t('tb.zen')}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Island 2: Compact Navigation & Zoom Capsule */}
        <div
          data-testid="nav-zoom-capsule"
          className="hidden sm:flex items-center gap-0.5 rounded-full apple-glass p-1 ring-1 ring-black/[0.08] dark:ring-white/[0.12] shadow-[0_12px_36px_rgba(0,0,0,0.09)]"
        >
          <button
            type="button"
            onClick={onBack}
            disabled={!canGoBack}
            aria-label="Navigate back in history"
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#424245] dark:text-[#D1D1D6] hover:bg-black/[0.05] dark:hover:bg-white/[0.1] hover:text-[#1D1D1F] dark:hover:text-white disabled:opacity-25 cursor-pointer transition-colors"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onForward}
            disabled={!canGoForward}
            aria-label="Navigate forward in history"
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#424245] dark:text-[#D1D1D6] hover:bg-black/[0.05] dark:hover:bg-white/[0.1] hover:text-[#1D1D1F] dark:hover:text-white disabled:opacity-25 cursor-pointer transition-colors"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <span aria-hidden="true" className="mx-0.5 h-3.5 w-px bg-black/10 dark:bg-white/15" />
          <button
            type="button"
            onClick={onZoomOut}
            aria-label="Zoom out"
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#424245] dark:text-[#D1D1D6] hover:bg-black/[0.05] dark:hover:bg-white/[0.1] hover:text-[#1D1D1F] dark:hover:text-white cursor-pointer transition-colors"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onFitView}
            aria-label="Fit graph to view"
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#424245] dark:text-[#D1D1D6] hover:bg-black/[0.05] dark:hover:bg-white/[0.1] hover:text-[#1D1D1F] dark:hover:text-white cursor-pointer transition-colors"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onZoomIn}
            aria-label="Zoom in"
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#424245] dark:text-[#D1D1D6] hover:bg-black/[0.05] dark:hover:bg-white/[0.1] hover:text-[#1D1D1F] dark:hover:text-white cursor-pointer transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </>
  );
};
