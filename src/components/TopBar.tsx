import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  BookMarked,
  BookOpen,
  Briefcase,
  ChevronDown,
  ClipboardList,
  Compass,
  FileText,
  GitCompare,
  GitMerge,
  HelpCircle,
  History,
  Keyboard,
  Layers,
  Menu,
  Moon,
  PenTool,
  Play,
  Presentation,
  Route,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { EXECUTIVE_STORYBOARDS, type ExecutiveStoryboard } from '../engine/rippleSimulator';
import type { UserExperienceMode } from '../utils/storage';

interface TopBarProps {
  onOpenSearch: () => void;
  onOpenHyperGuide: () => void;
  onOpenDictionary: () => void;
  onOpenGlossary: () => void;
  onOpenScenarios: () => void;
  onOpenChartStudio: () => void;
  onOpenPathFinder: () => void;
  onOpenCompare: () => void;
  onOpenOntology: () => void;
  onOpenFusion: () => void;
  onOpenShortcuts: () => void;
  onOpenRipple: () => void;
  onOpenQuiz: () => void;
  onOpenBrief: () => void;
  onOpenPresentation: () => void;
  onOpenJobDesks: () => void;
  onOpenActionTracker: () => void;
  onOpenCustomProject: () => void;
  onOpenDrawio?: () => void;
  activeWorkspaceCode?: string;
  activeWorkspaceName?: string;
  onSelectStoryboard: (sb: ExecutiveStoryboard) => void;
  onStartTour: () => void;
  onResetRoot: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  uxMode: UserExperienceMode;
  onToggleUxMode: () => void;
  openActionCount?: number;
  activeScenarioCount: number;
  selectedVariableCount: number;
  activeSnapshotLabel?: string;
  isHistoricalSnapshot?: boolean;
  integrityErrorCount?: number;
  zenMode?: boolean;
  forcedMenu?: MenuGroup;
}

export type TopBarMenuGroup = 'explore' | 'knowledge' | 'synthesize' | 'mobile' | null;
type MenuGroup = TopBarMenuGroup;

export const TopBar: React.FC<TopBarProps> = ({
  onOpenSearch,
  onOpenHyperGuide,
  onOpenDictionary,
  onOpenGlossary,
  onOpenScenarios,
  onOpenChartStudio,
  onOpenPathFinder,
  onOpenCompare,
  onOpenOntology,
  onOpenFusion,
  onOpenShortcuts,
  onOpenRipple,
  onOpenQuiz,
  onOpenBrief,
  onOpenPresentation,
  onOpenJobDesks,
  onOpenActionTracker,
  onOpenCustomProject,
  onOpenDrawio,
  activeWorkspaceCode,
  activeWorkspaceName,
  onSelectStoryboard,
  onStartTour,
  onResetRoot,
  darkMode,
  onToggleDarkMode,
  uxMode,
  onToggleUxMode,
  openActionCount = 0,
  activeScenarioCount,
  selectedVariableCount,
  activeSnapshotLabel,
  isHistoricalSnapshot,
  integrityErrorCount = 0,
  zenMode = false,
  forcedMenu = null,
}) => {
  const { lang, setLang } = useLanguage();
  const [openMenu, setOpenMenu] = useState<MenuGroup>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const mobileRef = useRef<HTMLDivElement>(null);
  const effectiveMenu: MenuGroup = forcedMenu ?? openMenu;

  useEffect(() => {
    if (!openMenu || forcedMenu) return;
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      const inDesktop = navRef.current?.contains(target);
      const inMobile = mobileRef.current?.contains(target);
      if (!inDesktop && !inMobile) setOpenMenu(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    window.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [openMenu, forcedMenu]);

  const launch = (fn: () => void) => {
    setOpenMenu(null);
    fn();
  };

  const MenuItem = ({
    icon,
    title,
    subtitle,
    onClick,
    accent,
    danger,
    testId,
  }: {
    icon: React.ReactNode;
    title: string;
    subtitle: string;
    onClick: () => void;
    accent?: boolean;
    danger?: boolean;
    testId?: string;
  }) => (
    <button
      type="button"
      data-testid={testId}
      onClick={() => launch(onClick)}
      className={`flex w-full items-start gap-3 rounded-xl px-3 py-2 text-left transition-all cursor-pointer ${
        accent
          ? 'bg-[#0071E3]/[0.08] hover:bg-[#0071E3]/[0.14]'
          : danger
          ? 'hover:bg-[#D70015]/[0.08]'
          : 'hover:bg-black/[0.045] dark:hover:bg-white/[0.08]'
      }`}
    >
      <div
        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
          accent
            ? 'bg-[#0071E3] text-white'
            : danger
            ? 'bg-[#D70015]/12 text-[#D70015] dark:text-[#FF6961]'
            : 'bg-black/[0.05] dark:bg-white/[0.1] text-[#1D1D1F] dark:text-[#F5F5F7]'
        }`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-[12.5px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] leading-tight">
          {title}
        </div>
        <div className="mt-0.5 text-[11px] text-[#6E6E73] dark:text-[#98989D] leading-snug">
          {subtitle}
        </div>
      </div>
    </button>
  );

  return (
    <header
      className={`fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between px-3 sm:px-6 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] no-print ${
        zenMode ? '-translate-y-full opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
      }`}
    >
      {/* Zone 1: Minimal Wordmark */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onResetRoot}
          aria-label="Return to FACTORY root graph"
          className="text-[15px] font-semibold tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7] hover:text-[#0071E3] transition-colors cursor-pointer whitespace-nowrap"
        >
          FACTORY
        </button>
        {activeWorkspaceCode && activeWorkspaceCode !== 'AMDK' && (
          <button
            type="button"
            data-testid="topbar-workspace-badge"
            onClick={onOpenCustomProject}
            title={activeWorkspaceName ? `${activeWorkspaceName} — click to switch workspace` : 'Switch workspace'}
            className="inline-flex items-center gap-1 rounded-full bg-[#0071E3]/15 px-2.5 py-0.5 text-[10.5px] font-bold text-[#0071E3] dark:text-[#60A5FA] hover:bg-[#0071E3]/25 cursor-pointer whitespace-nowrap"
          >
            <span>{activeWorkspaceCode}</span>
            <ChevronDown className="h-3 w-3 opacity-80" />
          </button>
        )}
        {isHistoricalSnapshot && activeSnapshotLabel && (
          <button
            type="button"
            onClick={onOpenOntology}
            className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#FF9F0A]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#9A5B00] dark:text-[#FFD60A] cursor-pointer whitespace-nowrap"
          >
            <History className="h-3 w-3" />
            <span>{activeSnapshotLabel}</span>
          </button>
        )}
      </div>

      {/* Zone 2: Desktop Frosted Segmented Hub */}
      <nav
        ref={navRef}
        aria-label="Workspace functions"
        className="hidden md:flex items-center gap-0.5 rounded-full apple-glass px-1.5 py-1 ring-1 ring-black/[0.08] dark:ring-white/[0.12] shadow-[0_8px_28px_rgba(0,0,0,0.06)]"
      >
        {/* Explore Hub */}
        <div className="relative">
          <button
            type="button"
            data-testid="menu-explore-trigger"
            aria-expanded={effectiveMenu === 'explore'}
            onClick={() => setOpenMenu((m) => (m === 'explore' ? null : 'explore'))}
            className={`flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-all cursor-pointer whitespace-nowrap ${
              effectiveMenu === 'explore'
                ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                : 'text-[#424245] dark:text-[#D1D1D6] hover:text-[#1D1D1F] dark:hover:text-white'
            }`}
          >
            <span>{lang === 'id' ? 'Jelajah' : 'Explore'}</span>
            <ChevronDown className={`h-3 w-3 opacity-60 transition-transform duration-200 ${effectiveMenu === 'explore' ? 'rotate-180' : ''}`} />
          </button>
          {effectiveMenu === 'explore' && (
            <div
              data-testid="menu-explore-dropdown"
              className="absolute left-0 mt-2.5 w-[310px] rounded-2xl apple-glass p-2 shadow-[0_20px_56px_rgba(0,0,0,0.2)] ring-1 ring-black/[0.08] dark:ring-white/[0.12] apple-sheet-in z-50 space-y-1"
            >
              <MenuItem
                testId="menu-explore-hyperguide"
                icon={<Route className="h-3.5 w-3.5" />}
                title={`${lang === 'id' ? 'Panduan' : 'Hyper Guide'} (${activeScenarioCount})`}
                subtitle={lang === 'id' ? 'Peta masalah operasional lintas divisi' : 'Cross-division problem flow blueprints'}
                onClick={onOpenHyperGuide}
                accent
              />
              <MenuItem
                testId="menu-explore-scenarios"
                icon={<Play className="h-3.5 w-3.5" />}
                title={lang === 'id' ? 'Simulasi Skenario' : 'Scenario Lab'}
                subtitle={lang === 'id' ? 'Uji parameter dan dampak biaya/OEE' : 'Stress-test operational & financial levers'}
                onClick={onOpenScenarios}
              />
              <MenuItem
                testId="menu-explore-tour"
                icon={<Compass className="h-3.5 w-3.5" />}
                title={lang === 'id' ? 'Tur Interaktif' : 'Guided Tour'}
                subtitle={lang === 'id' ? 'Langkah cepat memahami graph pabrik' : 'Walkthrough from raw PLC to EBITDA'}
                onClick={onStartTour}
              />
              <MenuItem
                testId="menu-explore-custom-project"
                icon={<Layers className="h-3.5 w-3.5" />}
                title={lang === 'id' ? 'Workspace & Template (10)' : 'Workspaces & Templates (10)'}
                subtitle={lang === 'id' ? 'Pabrik penuh SF·TF·BIZ (268–1.173 blok)' : 'Full SF·TF·BIZ factories (268–1,173 blocks)'}
                onClick={onOpenCustomProject}
              />
              {onOpenDrawio && (
                <MenuItem
                  testId="menu-explore-drawio"
                  icon={<PenTool className="h-3.5 w-3.5" />}
                  title={lang === 'id' ? 'Kanvas Kosong (Draw.io)' : 'Blank Canvas (Draw.io)'}
                  subtitle={lang === 'id' ? 'Editor layar penuh, panah, grid & ekspor' : 'Full-screen shapes, connectors & auto-layout'}
                  onClick={onOpenDrawio}
                />
              )}
              <div data-testid="menu-explore-storyboards" className="my-1.5 border-t border-black/[0.07] dark:border-white/[0.1] pt-2 px-2">
                <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6E6E73] dark:text-[#98989D]">
                  Executive Storyboards
                </div>
                <div className="grid grid-cols-1 gap-1">
                  {EXECUTIVE_STORYBOARDS.slice(0, 4).map((sb) => (
                    <button
                      key={sb.id}
                      type="button"
                      onClick={() => launch(() => onSelectStoryboard(sb))}
                      className="rounded-lg px-2 py-1.5 text-left hover:bg-black/[0.045] dark:hover:bg-white/[0.08] cursor-pointer transition-colors"
                    >
                      <div className="text-[11.5px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] truncate">{sb.title}</div>
                      <div className="text-[10px] text-[#6E6E73] dark:text-[#98989D] truncate">{sb.subtitle}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Knowledge Hub */}
        <div className="relative">
          <button
            type="button"
            data-testid="menu-knowledge-trigger"
            aria-expanded={effectiveMenu === 'knowledge'}
            onClick={() => setOpenMenu((m) => (m === 'knowledge' ? null : 'knowledge'))}
            className={`flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-all cursor-pointer whitespace-nowrap ${
              effectiveMenu === 'knowledge'
                ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                : 'text-[#424245] dark:text-[#D1D1D6] hover:text-[#1D1D1F] dark:hover:text-white'
            }`}
          >
            <span>{lang === 'id' ? 'Referensi' : 'Knowledge'}</span>
            <ChevronDown className={`h-3 w-3 opacity-60 transition-transform duration-200 ${effectiveMenu === 'knowledge' ? 'rotate-180' : ''}`} />
          </button>
          {effectiveMenu === 'knowledge' && (
            <div
              data-testid="menu-knowledge-dropdown"
              className="absolute left-0 mt-2.5 w-[286px] rounded-2xl apple-glass p-2 shadow-[0_20px_56px_rgba(0,0,0,0.2)] ring-1 ring-black/[0.08] dark:ring-white/[0.12] apple-sheet-in z-50"
            >
              <MenuItem
                testId="open-quiz-menu-item"
                icon={<Award className="h-3.5 w-3.5" />}
                title={lang === 'id' ? 'Kuis Manajer' : 'Manager Training Quiz'}
                subtitle={lang === 'id' ? 'Uji ketajaman root-cause & kedaulatan data' : 'Interactive scoring & mastery tracker'}
                onClick={onOpenQuiz}
                accent
              />
              <MenuItem
                testId="open-jobdesks-menu-item"
                icon={<Briefcase className="h-3.5 w-3.5" />}
                title={lang === 'id' ? 'Job Desk Industri Pabrik' : 'Factory Job Desks'}
                subtitle={lang === 'id' ? 'Tugas harian, KPI & eskalasi (Operator–CEO)' : 'Daily routines, KPIs & triggers (Operator–CEO)'}
                onClick={onOpenJobDesks}
              />
              <div data-testid="menu-knowledge-refs">
                <MenuItem
                  testId="menu-knowledge-glossary"
                  icon={<BookMarked className="h-3.5 w-3.5" />}
                  title={lang === 'id' ? 'Glosarium AMDK' : 'Glossary'}
                  subtitle={lang === 'id' ? 'Istilah teknis pabrik & bisnis' : 'Plain-language industrial terms'}
                  onClick={onOpenGlossary}
                />
                {uxMode === 'architect' && (
                  <>
                    <MenuItem
                      testId="menu-knowledge-dictionary"
                      icon={<BookOpen className="h-3.5 w-3.5" />}
                      title={lang === 'id' ? 'Kamus Variabel' : 'Data Dictionary'}
                      subtitle={lang === 'id' ? 'Definisi unit, tag PLC, dan sumber canonical' : 'Canonical signals, units & lineage'}
                      onClick={onOpenDictionary}
                    />
                    <MenuItem
                      testId="menu-knowledge-audit"
                      icon={<ShieldCheck className={`h-3.5 w-3.5 ${integrityErrorCount > 0 ? 'text-[#DC2626]' : ''}`} />}
                      title="Ontology Audit"
                      subtitle={lang === 'id' ? 'Cek integritas, versi temporal & laporan uji' : 'Integrity checks, snapshots & acceptance'}
                      onClick={onOpenOntology}
                    />
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Synthesize Hub */}
        <div className="relative">
          <button
            type="button"
            data-testid="menu-synthesize-trigger"
            aria-expanded={effectiveMenu === 'synthesize'}
            onClick={() => setOpenMenu((m) => (m === 'synthesize' ? null : 'synthesize'))}
            className={`flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-all cursor-pointer whitespace-nowrap ${
              effectiveMenu === 'synthesize'
                ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                : 'text-[#424245] dark:text-[#D1D1D6] hover:text-[#1D1D1F] dark:hover:text-white'
            }`}
          >
            <span>{lang === 'id' ? 'Sintesis' : 'Synthesize'}</span>
            <ChevronDown className={`h-3 w-3 opacity-60 transition-transform duration-200 ${effectiveMenu === 'synthesize' ? 'rotate-180' : ''}`} />
          </button>
          {effectiveMenu === 'synthesize' && (
            <div
              data-testid="menu-synthesize-dropdown"
              className="absolute left-0 mt-2.5 w-[304px] rounded-2xl apple-glass p-2 shadow-[0_20px_56px_rgba(0,0,0,0.2)] ring-1 ring-black/[0.08] dark:ring-white/[0.12] apple-sheet-in z-50"
            >
              <MenuItem
                testId="open-fusion-menu-item"
                icon={<Sparkles className="h-3.5 w-3.5" />}
                title="Sovereignty Fusion Engine"
                subtitle={lang === 'id' ? `Gabung ${activeScenarioCount} kasus, konflik & titik rawan` : `Fuse ${activeScenarioCount} cases, collisions & SPOFs`}
                onClick={onOpenFusion}
                accent
              />
              <MenuItem
                testId="open-ripple-menu-item"
                icon={<Activity className="h-3.5 w-3.5" />}
                title={lang === 'id' ? 'Simulator Dampak Ripple' : 'What-If Ripple Simulator'}
                subtitle={lang === 'id' ? 'Simulasi kegagalan sensor/mesin lintas zona' : 'Multi-hop fault & drift blast radius'}
                onClick={onOpenRipple}
                danger
              />
              <div data-testid="menu-synthesize-reports">
                <MenuItem
                  testId="open-actions-menu-item"
                  icon={<ClipboardList className="h-3.5 w-3.5" />}
                  title={`${lang === 'id' ? 'Action Tracker' : 'Action Tracker'}${openActionCount > 0 ? ` (${openActionCount})` : ''}`}
                  subtitle={lang === 'id' ? 'Daftar tindak lanjut, PIC, tenggat & status' : 'Owners, deadlines, status & CSV export'}
                  onClick={onOpenActionTracker}
                />
                <MenuItem
                  testId="open-brief-menu-item"
                  icon={<FileText className="h-3.5 w-3.5" />}
                  title={lang === 'id' ? 'Brief Eksekutif (PDF/MD)' : 'Executive Decision Brief'}
                  subtitle={lang === 'id' ? 'Laporan siap cetak untuk rapat direksi' : 'Printable boardroom report & JSON pack'}
                  onClick={onOpenBrief}
                />
                <MenuItem
                  testId="open-present-menu-item"
                  icon={<Presentation className="h-3.5 w-3.5" />}
                  title={lang === 'id' ? 'Custom Deck Presentasi' : 'Custom Presentation Builder'}
                  subtitle={lang === 'id' ? '5 template + editor slide kustom' : '5 templates, edit slides & export'}
                  onClick={onOpenPresentation}
                />
              </div>
              <div className="my-1 border-t border-black/[0.06] dark:border-white/[0.08]" />
              <div data-testid="menu-synthesize-analytics">
                <MenuItem
                  testId="menu-synthesize-charts"
                  icon={<BarChart3 className="h-3.5 w-3.5" />}
                  title={lang === 'id' ? `Grafik Variabel (${selectedVariableCount})` : `Variable Charts (${selectedVariableCount})`}
                  subtitle={lang === 'id' ? 'Korelasi deret waktu antar sensor' : 'Cross-sensor time-series correlations'}
                  onClick={onOpenChartStudio}
                />
                <MenuItem
                  testId="menu-synthesize-path"
                  icon={<GitMerge className="h-3.5 w-3.5" />}
                  title={lang === 'id' ? 'Lacak Jalur Semantik' : 'Trace Lineage Path'}
                  subtitle={lang === 'id' ? 'Rute terpendek antar zona & KPI' : 'Shortest bridge across factory zones'}
                  onClick={onOpenPathFinder}
                />
                <MenuItem
                  testId="menu-synthesize-compare"
                  icon={<GitCompare className="h-3.5 w-3.5" />}
                  title={lang === 'id' ? 'Bandingkan Entitas' : 'Compare Entities'}
                  subtitle={lang === 'id' ? 'Komparasi spesifikasi & risiko berdampingan' : 'Side-by-side node evidence diff'}
                  onClick={onOpenCompare}
                />
              </div>
            </div>
          )}
        </div>

        <span aria-hidden="true" className="mx-1 h-4 w-px bg-black/10 dark:bg-white/15" />

        {/* Spotlight Search Pill */}
        <button
          type="button"
          data-testid="topbar-search-btn"
          onClick={() => launch(onOpenSearch)}
          aria-label="Query graph with natural language or entity lookup"
          className="flex items-center gap-2 rounded-full px-3 py-1.5 text-[12.5px] text-[#6E6E73] dark:text-[#AEAEB2] hover:bg-black/[0.045] dark:hover:bg-white/[0.08] hover:text-[#1D1D1F] dark:hover:text-white transition-all cursor-pointer whitespace-nowrap"
        >
          <Search className="h-3.5 w-3.5" />
          <span>{lang === 'id' ? 'Cari' : 'Search'}</span>
          <span className="ml-0.5 text-[10.5px] opacity-60 tabular-nums">/ · ⌘K</span>
        </button>
      </nav>

      {/* Zone 3: Theme + Bilingual + Shortcuts + Fusion + Mobile Menu */}
      <div ref={mobileRef} className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Mobile Search Icon */}
        <button
          type="button"
          onClick={() => launch(onOpenSearch)}
          aria-label="Search graph"
          className="md:hidden flex h-8 w-8 items-center justify-center rounded-full apple-glass ring-1 ring-black/[0.08] dark:ring-white/[0.12] text-[#1D1D1F] dark:text-[#F5F5F7] cursor-pointer"
        >
          <Search className="h-3.5 w-3.5" />
        </button>

        {/* Utilities Cluster (Mode · Theme · EN/ID · Tour · Shortcuts) */}
        <div data-testid="topbar-utilities-group" className="flex items-center gap-1.5 sm:gap-2">
          {/* Simple vs Architect Mode Toggle */}
          <button
            type="button"
            data-testid="ux-mode-toggle-btn"
            onClick={onToggleUxMode}
            title={
              uxMode === 'simple'
                ? 'Simple Mode active — click for Architect Mode'
                : 'Architect Mode active — click for Simple Mode'
            }
            className={`hidden xl:inline-flex items-center rounded-full px-2.5 h-8 text-[10.5px] font-semibold ring-1 transition-all cursor-pointer whitespace-nowrap ${
              uxMode === 'architect'
                ? 'bg-[#7C3AED]/15 text-[#6D28D9] dark:text-[#C4B5FD] ring-[#7C3AED]/30'
                : 'apple-glass text-[#424245] dark:text-[#D1D1D6] ring-black/[0.08] dark:ring-white/[0.12]'
            }`}
          >
            {uxMode === 'simple' ? (lang === 'id' ? 'Simpel' : 'Simple') : 'Architect'}
          </button>

          {/* Dark / Light Mode Toggle */}
          <button
            type="button"
            data-testid="theme-toggle-btn"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={darkMode ? 'Light mode' : 'Dark mode'}
            className="flex h-8 w-8 items-center justify-center rounded-full apple-glass ring-1 ring-black/[0.08] dark:ring-white/[0.12] text-[#424245] dark:text-[#FFD60A] hover:ring-black/[0.18] transition-all cursor-pointer"
          >
            {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          {/* EN / ID Switch */}
          <div
            role="group"
            aria-label="Language switcher"
            data-testid="lang-switcher"
            className="hidden sm:flex items-center rounded-full bg-black/[0.05] dark:bg-white/[0.09] p-0.5"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-all cursor-pointer ${
                lang === 'en'
                  ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                  : 'text-[#6E6E73] dark:text-[#AEAEB2]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('id')}
              aria-pressed={lang === 'id'}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-all cursor-pointer ${
                lang === 'id'
                  ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                  : 'text-[#6E6E73] dark:text-[#AEAEB2]'
              }`}
            >
              ID
            </button>
          </div>

          {/* Direct Guide Tour Trigger */}
          <button
            type="button"
            data-testid="topbar-guide-btn"
            onClick={() => launch(onStartTour)}
            aria-label="Start interactive guided tour"
            title={lang === 'id' ? 'Panduan (G)' : 'Guide Tour (G)'}
            className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full apple-glass ring-1 ring-black/[0.08] dark:ring-white/[0.12] text-[#424245] dark:text-[#E5E5EA] hover:ring-black/[0.16] transition-all cursor-pointer"
          >
            <HelpCircle className="h-3.5 w-3.5" />
          </button>

          {/* Direct Shortcuts Trigger */}
          <button
            type="button"
            data-testid="topbar-shortcuts-btn"
            onClick={() => launch(onOpenShortcuts)}
            aria-label="Open keyboard shortcuts"
            title="Shortcuts (?)"
            className="hidden lg:flex h-8 w-8 items-center justify-center rounded-full apple-glass ring-1 ring-black/[0.08] dark:ring-white/[0.12] text-[#424245] dark:text-[#E5E5EA] hover:ring-black/[0.16] transition-all cursor-pointer"
          >
            <Keyboard className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Direct Presentation Deck Button */}
        <button
          type="button"
          data-testid="topbar-present-btn"
          onClick={() => launch(onOpenPresentation)}
          aria-label="Open Boardroom Presentation"
          title="Present Mode"
          className="hidden lg:flex h-8 w-8 items-center justify-center rounded-full apple-glass ring-1 ring-black/[0.08] dark:ring-white/[0.12] text-[#424245] dark:text-[#E5E5EA] hover:ring-black/[0.16] transition-all cursor-pointer"
        >
          <Presentation className="h-3.5 w-3.5" />
        </button>

        {/* Primary CTA */}
        <button
          type="button"
          data-testid="topbar-fusion-btn"
          onClick={() => launch(onOpenFusion)}
          className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#0071E3] px-3.5 py-1.5 text-[12px] font-medium text-white shadow-[0_2px_10px_rgba(0,113,227,0.28)] hover:bg-[#0077ED] transition-all cursor-pointer whitespace-nowrap"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Fusion</span>
        </button>

        {/* Mobile Menu Trigger */}
        <div className="relative md:hidden">
          <button
            type="button"
            data-testid="mobile-menu-trigger"
            onClick={() => setOpenMenu((m) => (m === 'mobile' ? null : 'mobile'))}
            aria-label="Open menu"
            className="flex h-8 w-8 items-center justify-center rounded-full apple-glass ring-1 ring-black/[0.08] dark:ring-white/[0.12] text-[#1D1D1F] dark:text-[#F5F5F7] cursor-pointer"
          >
            {effectiveMenu === 'mobile' ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
          {effectiveMenu === 'mobile' && (
            <div data-testid="mobile-menu-dropdown" className="absolute right-0 mt-2.5 w-[272px] max-h-[75vh] overflow-y-auto rounded-2xl apple-glass p-2 shadow-[0_24px_64px_rgba(0,0,0,0.28)] ring-1 ring-black/[0.08] dark:ring-white/[0.12] apple-sheet-in z-50 space-y-1">
              <MenuItem icon={<Sparkles className="h-3.5 w-3.5" />} title="Fusion Engine" subtitle="Cascades, collisions & SPOFs" onClick={onOpenFusion} accent />
              <MenuItem icon={<Activity className="h-3.5 w-3.5" />} title="Ripple Simulator" subtitle="Multi-hop failure waves" onClick={onOpenRipple} danger />
              <MenuItem icon={<Presentation className="h-3.5 w-3.5" />} title="Custom Deck" subtitle="Templates & slide editor" onClick={onOpenPresentation} />
              <MenuItem icon={<Briefcase className="h-3.5 w-3.5" />} title="Factory Job Desks" subtitle="Operator to CEO duties" onClick={onOpenJobDesks} />
              <MenuItem icon={<ClipboardList className="h-3.5 w-3.5" />} title={`Action Tracker${openActionCount ? ` (${openActionCount})` : ''}`} subtitle="Owners, due dates & status" onClick={onOpenActionTracker} />
              <MenuItem icon={<Layers className="h-3.5 w-3.5" />} title="Workspaces & Templates" subtitle="10 full SF·TF·BIZ industry factories" onClick={onOpenCustomProject} />
              {onOpenDrawio && (
                <MenuItem icon={<PenTool className="h-3.5 w-3.5" />} title="Blank Canvas (Draw.io)" subtitle="Full-screen diagram editor" onClick={onOpenDrawio} />
              )}
              <MenuItem icon={<FileText className="h-3.5 w-3.5" />} title="Executive Brief" subtitle="Printable PDF / MD / JSON" onClick={onOpenBrief} />
              <MenuItem icon={<Award className="h-3.5 w-3.5" />} title="Training Quiz" subtitle="Test your sovereignty fluency" onClick={onOpenQuiz} />
              <MenuItem icon={<Compass className="h-3.5 w-3.5" />} title={lang === 'id' ? 'Panduan Interaktif' : 'Guided Tour'} subtitle={lang === 'id' ? 'Spotlight langkah demi langkah' : 'Frameless spotlight walkthrough'} onClick={onStartTour} />
              <MenuItem icon={<Route className="h-3.5 w-3.5" />} title={`Hyper Guide (${activeScenarioCount})`} subtitle="Cross-division flows" onClick={onOpenHyperGuide} />
              <MenuItem icon={<Play className="h-3.5 w-3.5" />} title="Scenario Lab" subtitle="Deterministic calculations" onClick={onOpenScenarios} />
              <div className="flex items-center justify-between px-3 py-2 border-t border-black/[0.07] dark:border-white/[0.1]">
                <span className="text-[11px] font-medium text-[#6E6E73] dark:text-[#98989D]">View Mode</span>
                <button
                  type="button"
                  onClick={onToggleUxMode}
                  className="rounded-full bg-black/[0.06] dark:bg-white/[0.1] px-2.5 py-0.5 text-[11px] font-semibold"
                >
                  {uxMode === 'simple' ? 'Simple' : 'Architect'}
                </button>
              </div>
              <div className="flex items-center justify-between px-3 py-2 border-t border-black/[0.07] dark:border-white/[0.1]">
                <span className="text-[11px] font-medium text-[#6E6E73] dark:text-[#98989D]">Language</span>
                <div className="flex rounded-full bg-black/[0.06] dark:bg-white/[0.1] p-0.5">
                  <button type="button" onClick={() => setLang('en')} className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${lang === 'en' ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white' : 'text-[#6E6E73]'}`}>EN</button>
                  <button type="button" onClick={() => setLang('id')} className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${lang === 'id' ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white' : 'text-[#6E6E73]'}`}>ID</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
