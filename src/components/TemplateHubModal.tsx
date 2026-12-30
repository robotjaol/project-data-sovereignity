import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Factory,
  Layers,
  PenTool,
  Search,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { INDUSTRY_WORKSPACE_CATALOG } from '../engine/industryWorkspaceEngine';

interface TemplateHubModalProps {
  open: boolean;
  activeWorkspaceId: string;
  onSelectWorkspace: (industryId: string) => void;
  onOpenDrawio: () => void;
  onOpenLegacyDesigner?: () => void;
  onClose: () => void;
}

export const TemplateHubModal: React.FC<TemplateHubModalProps> = ({
  open,
  activeWorkspaceId,
  onSelectWorkspace,
  onOpenDrawio,
  onOpenLegacyDesigner,
  onClose,
}) => {
  const { lang } = useLanguage();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return INDUSTRY_WORKSPACE_CATALOG;
    return INDUSTRY_WORKSPACE_CATALOG.filter(
      (bp) =>
        bp.name.toLowerCase().includes(q) ||
        bp.nameId.toLowerCase().includes(q) ||
        bp.companyName.toLowerCase().includes(q) ||
        bp.shortCode.toLowerCase().includes(q) ||
        bp.tagline.toLowerCase().includes(q) ||
        bp.divisions.some((d) => d.name.toLowerCase().includes(q))
    );
  }, [query]);

  if (!open) return null;

  return (
    <div
      data-testid="template-hub-modal"
      role="dialog"
      aria-label="Full-Site Industry Workspaces and Blank Draw.io Canvas"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-2 sm:p-5"
    >
      <div className="flex h-full max-h-[92vh] w-full max-w-[1220px] flex-col overflow-hidden rounded-2xl bg-[#F8FAFC] dark:bg-[#111216] ring-1 ring-black/[0.1] dark:ring-white/[0.12] shadow-[0_32px_90px_rgba(0,0,0,0.35)]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#17181E] px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#0071E3]">
              <Layers className="h-3.5 w-3.5" />
              <span>
                {lang === 'id' ? 'Galeri Workspace & Kanvas Kosong' : 'Full-Site Workspaces & Blank Canvas'}
              </span>
            </div>
            <h1 className="mt-0.5 text-lg sm:text-xl font-semibold tracking-[-0.02em] text-[#0F172A] dark:text-[#F5F5F7]">
              {lang === 'id'
                ? 'Pilih Template Pabrik Penuh (SF · TF · Business) atau Mulai Kosong'
                : 'Launch a Full Factory Workspace (SF · TF · Business) or Start Blank'}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {onOpenLegacyDesigner && (
              <button
                type="button"
                data-testid="hub-open-csv-sim-btn"
                onClick={onOpenLegacyDesigner}
                className="inline-flex items-center gap-1.5 rounded-lg border border-black/[0.12] dark:border-white/[0.15] bg-white dark:bg-[#22242C] px-3 py-1.5 text-[12px] font-medium text-[#334155] dark:text-[#E2E8F0] hover:border-[#0071E3] cursor-pointer whitespace-nowrap"
              >
                <Wrench className="h-3.5 w-3.5" />
                <span>{lang === 'id' ? 'Impor CSV / Simulasi' : 'CSV / Fault Sim'}</span>
              </button>
            )}
            <button
              type="button"
              data-testid="template-hub-close-btn"
              onClick={onClose}
              aria-label="Close workspace hub"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-black/[0.06] dark:hover:bg-white/[0.1] hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="atlas-scroll flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Top Featured Row: Blank Draw.io Canvas */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <button
              type="button"
              data-testid="hub-open-drawio-btn"
              onClick={onOpenDrawio}
              className="group lg:col-span-7 flex flex-col justify-between rounded-2xl border-2 border-[#0071E3]/40 bg-gradient-to-br from-[#0B192E] via-[#0F2744] to-[#0E3A5F] p-5 text-left text-white shadow-md hover:border-[#38BDF8] hover:shadow-xl transition-all cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
                  <PenTool className="h-5 w-5 text-[#7DD3FC]" />
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#38BDF8]/20 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#BAE6FD]">
                  <Sparkles className="h-3 w-3" />
                  {lang === 'id' ? 'Editor Kanvas Penuh' : 'Full Canvas Editor'}
                </span>
              </div>
              <div className="mt-4">
                <h2 className="text-lg font-semibold tracking-[-0.015em]">
                  {lang === 'id' ? 'Mulai dari Kosong — Editor Kanvas Draw.io' : 'Start from Blank — Draw.io Canvas Editor'}
                </h2>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[#CBD5E1]">
                  {lang === 'id'
                    ? 'Layar penuh bebas tanpa kartu: seret blok (Top Responsible, Ground, Logic, Data), tarik panah antar port, snap-to-grid, auto-layout 4-Tier/Branch/Spider, undo/redo, serta ekspor PNG/SVG/JSON.'
                    : 'True full-viewport diagram editor: drag-and-drop shapes, port-to-port connectors, snap-to-grid, resize handles, inline editing, 4-Tier/Branch/Spider auto-layout, undo/redo, and PNG/SVG/JSON export.'}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3 text-[12px] font-semibold text-[#7DD3FC]">
                <span>{lang === 'id' ? 'Buka Kanvas Kosong' : 'Open Blank Canvas Editor'}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </button>

            <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#181A22] p-5">
              <div>
                <div className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#64748B] dark:text-[#94A3B8]">
                  {lang === 'id' ? 'Arsitektur Setiap Template' : 'What Every Template Includes'}
                </div>
                <h3 className="mt-1 text-base font-semibold text-[#0F172A] dark:text-[#F5F5F7]">
                  {lang === 'id'
                    ? '100% Fungsi Website Penuh untuk Tiap Industri'
                    : 'Complete Live Website per Industry'}
                </h3>
                <ul className="mt-3 space-y-2 text-[12px] text-[#475569] dark:text-[#CBD5E1]">
                  <li className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0071E3]" />
                    <span>
                      <strong>SF · TF · Business</strong> — 3-zone graph hierarchy with cross-zone lineage &amp; live Data Flow arcs.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7C3AED]" />
                    <span>
                      <strong>268–1,173 Blocks</strong> — Divisions, sub-units, assets, signals, systems, datasets, KPIs &amp; job roles.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#16A34A]" />
                    <span>
                      <strong>104–347 Scenarios</strong> — Executable in Scenario Lab with 4-tier isolated diagrams &amp; sliders.
                    </span>
                  </li>
                </ul>
              </div>
              <div className="relative mt-4">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="text"
                  data-testid="hub-search-input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={lang === 'id' ? 'Cari industri (Pharma, Auto, Oil, Hospital...)' : 'Search industries (Pharma, Auto, Oil, Hospital...)'}
                  className="w-full rounded-xl border border-black/[0.12] dark:border-white/[0.14] bg-[#F8FAFC] dark:bg-[#111216] py-2 pl-9 pr-3 text-[12.5px] text-[#0F172A] dark:text-[#F5F5F7] focus:border-[#0071E3] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* 10 Industry Workspaces Grid */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Factory className="h-4 w-4 text-[#0071E3]" />
                <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#F5F5F7]">
                  {lang === 'id'
                    ? `10 Workspace Industri Penuh (${filtered.length})`
                    : `10 Full Industry Workspaces (${filtered.length})`}
                </h2>
              </div>
              <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                {lang === 'id' ? 'Klik untuk langsung mengganti seluruh pabrik' : 'Click any card to switch the entire workspace'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {filtered.map((bp) => {
                const isActive = bp.id === activeWorkspaceId;
                return (
                  <button
                    key={bp.id}
                    type="button"
                    data-testid={`hub-workspace-card-${bp.id}`}
                    onClick={() => onSelectWorkspace(bp.id)}
                    className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                      isActive
                        ? 'border-[#0071E3] bg-[#0071E3]/[0.05] dark:bg-[#0071E3]/[0.12] ring-1 ring-[#0071E3]/40'
                        : 'border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#181A22] hover:border-[#0071E3]/60 hover:shadow-md'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="inline-flex h-8 w-11 shrink-0 items-center justify-center rounded-lg text-[10.5px] font-bold text-white tracking-wide"
                            style={{ backgroundColor: bp.accent }}
                          >
                            {bp.shortCode}
                          </span>
                          <div className="min-w-0">
                            <div className="text-[13.5px] font-semibold text-[#0F172A] dark:text-[#F5F5F7] truncate">
                              {lang === 'id' ? bp.nameId : bp.name}
                            </div>
                            <div className="text-[10.5px] font-medium text-[#64748B] dark:text-[#94A3B8] truncate">
                              {bp.companyName}
                            </div>
                          </div>
                        </div>
                        {isActive && (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#0071E3] px-2 py-0.5 text-[10px] font-semibold text-white">
                            <Check className="h-3 w-3" />
                            {lang === 'id' ? 'Aktif' : 'Active'}
                          </span>
                        )}
                      </div>

                      <p className="mt-2.5 text-[11.5px] leading-relaxed text-[#475569] dark:text-[#CBD5E1] line-clamp-2">
                        {bp.tagline}
                      </p>

                      {/* SF / TF / BIZ zone summary */}
                      <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-semibold text-[#475569] dark:text-[#CBD5E1]">
                        {bp.isCanonicalAmdk ? (
                          <>
                            <span className="rounded bg-black/[0.045] dark:bg-white/[0.08] px-1.5 py-0.5">
                              SF · 373 entities
                            </span>
                            <span className="rounded bg-black/[0.045] dark:bg-white/[0.08] px-1.5 py-0.5">
                              TF · 588 entities
                            </span>
                            <span className="rounded bg-black/[0.045] dark:bg-white/[0.08] px-1.5 py-0.5">
                              BIZ · 209 entities
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="rounded bg-black/[0.045] dark:bg-white/[0.08] px-1.5 py-0.5">
                              SF · {bp.divisions.filter((d) => d.territory === 'shop_floor').length} div
                            </span>
                            <span className="rounded bg-black/[0.045] dark:bg-white/[0.08] px-1.5 py-0.5">
                              TF · {bp.divisions.filter((d) => d.territory === 'top_floor').length} div
                            </span>
                            <span className="rounded bg-black/[0.045] dark:bg-white/[0.08] px-1.5 py-0.5">
                              BIZ · {bp.divisions.filter((d) => d.territory === 'business').length} div
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="mt-3.5 flex items-center justify-between border-t border-black/[0.06] dark:border-white/[0.08] pt-2.5 text-[11px]">
                      <span className="font-mono font-semibold text-[#0F172A] dark:text-[#E2E8F0] tabular-nums">
                        {bp.blockCountLabel} · {bp.scenarioCountLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#0071E3] group-hover:translate-x-0.5 transition-transform">
                        {isActive ? (lang === 'id' ? 'Buka' : 'Current') : (lang === 'id' ? 'Muat Pabrik' : 'Launch')}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
