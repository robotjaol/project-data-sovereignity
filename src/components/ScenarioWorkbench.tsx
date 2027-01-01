import React, { useMemo, useState } from 'react';
import { Activity, ArrowRight, BookOpen, Calculator, ClipboardList, Compass, GitCompare, Layers, Play, RotateCcw, Search, X } from 'lucide-react';
import { INDUSTRIAL_SCENARIOS } from '../data/scenarios';
import { ALL_FACTORY_DIVISIONS, DIVISION_ZONE_MAP, RESPONSIBILITY_ORDER } from '../data/factoryJobDesks';
import { getScenarioRoleMeta } from '../data/expandedScenarios';
import { getMethodsForScenario } from '../engine/scenarioMethods';
import { runScenarioCalculation } from '../engine/analyticsEngine';
import { useLanguage } from '../context/LanguageContext';
import type { IndustrialScenario, ScenarioRunResult } from '../types/graph';
import { DOMAIN_LABELS } from '../utils/nodeVisuals';

interface ScenarioWorkbenchProps {
  open: boolean;
  activeScenarioId: string | null;
  scenarios?: IndustrialScenario[];
  workspaceLabel?: string;
  onSelectScenario: (id: string) => void;
  onIsolateScenarioSubgraph: (id: string) => void;
  onIsolateWithDataFlow?: (id: string) => void;
  onOpenSop?: (scenarioId: string) => void;
  onClose: () => void;
}

const SIM_TOUR_STEPS = [
  {
    titleEn: '1. Pick a Real Factory Problem',
    titleId: '1. Pilih Masalah Nyata Pabrik',
    bodyEn: 'Filter the left catalog by Division (Production, Water, QA, Maintenance, Finance) or Level (Operator → CEO). Each card is a real decision problem from the plant.',
    bodyId: 'Filter daftar di kiri berdasarkan Divisi atau Level (Operator → CEO). Setiap kartu adalah masalah nyata di pabrik.',
  },
  {
    titleEn: '2. Read the Live Headline Number',
    titleId: '2. Baca Angka Utama & Peringatan',
    bodyEn: 'The big number shows current severity (Nominal / Watch / Critical) plus the deterministic fingerprint ID so every replay gives the exact same audit result.',
    bodyId: 'Angka besar menunjukkan tingkat keparahan (Nominal / Watch / Critical) beserta kode sidik jari hitung ulang agar audit transparan.',
  },
  {
    titleEn: '3. Move the Sliders ("What-If")',
    titleId: '3. Geser Slider Simulasi ("Bagaimana Jika")',
    bodyEn: 'Test changes like alarm limits, recovery %, or downtime targets. First click "Pin Run A" to lock your baseline, then move sliders to compare Run B side by side.',
    bodyId: 'Uji perubahan batas alarm, recovery %, atau target downtime. Klik "Pin Run A" dulu untuk kunci baseline, lalu geser slider untuk membandingkan Run B.',
  },
  {
    titleEn: '4. See the 4-Tier Diagram on Canvas',
    titleId: '4. Lihat Diagram 4-Tingkat di Kanvas',
    bodyEn: 'Click "Isolate on Graph" to switch automatically into a zero-overlap diagram ordered from Top Responsible → Ground Responsible → Systems/Logic → Data.',
    bodyId: 'Klik "Isolate on Graph" untuk masuk ke diagram tanpa tumpang tindih: Responsible Atas → Bawah → Sistem/Logic → Data.',
  },
  {
    titleEn: '5. Understand Why Data Connects (Algorithms)',
    titleId: '5. Pahami Kenapa Data Terhubung (Algoritma)',
    bodyEn: 'Scroll down to "Algorithms & Why Data Connects" to see plain-language formulas, worked examples, and common traps for every connected dataset.',
    bodyId: 'Gulir ke bagian "Algoritma & Koneksi Data" untuk melihat rumus, contoh hitungan nyata, dan jebakan umum tiap data.',
  },
  {
    titleEn: '6. Walk Away With Actionable Proof',
    titleId: '6. Ambil Output Siap Pakai (SOP / Brief)',
    bodyEn: 'Press "SOP / Handover" to print a zero-knowledge 1-page SOP card, copy a WhatsApp Shift Handover, download a Management Brief, or create an Action Tracker task.',
    bodyId: 'Klik "SOP / Handover" untuk mencetak SOP 1 halaman, salin Serah Terima WhatsApp, unduh Brief Manajemen, atau kirim ke Action Tracker.',
  },
];

export const ScenarioWorkbench: React.FC<ScenarioWorkbenchProps> = ({
  open,
  activeScenarioId,
  scenarios,
  workspaceLabel = 'AMDK',
  onSelectScenario,
  onIsolateScenarioSubgraph,
  onIsolateWithDataFlow,
  onOpenSop,
  onClose,
}) => {
  const { lang } = useLanguage();
  const scenarioList = useMemo(() => scenarios ?? INDUSTRIAL_SCENARIOS, [scenarios]);
  const [query, setQuery] = useState('');
  const [domainFilter, setDomainFilter] = useState<string>('all');
  const [zoneFilter, setZoneFilter] = useState<'all' | 'shop_floor' | 'top_floor' | 'business'>('all');
  const [divisionFilter, setDivisionFilter] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [paramsMap, setParamsMap] = useState<Record<string, Record<string, number>>>({});
  const [savedRunA, setSavedRunA] = useState<Record<string, ScenarioRunResult>>({});
  const [simGuideStep, setSimGuideStep] = useState<number | null>(null);

  const selected = useMemo(
    () => scenarioList.find((s) => s.id === activeScenarioId) ?? scenarioList[0],
    [scenarioList, activeScenarioId]
  );

  const selectedRole = useMemo(() => getScenarioRoleMeta(selected), [selected]);
  const selectedMethods = useMemo(() => getMethodsForScenario(selected), [selected]);

  const filteredList = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scenarioList.filter((s) => {
      if (domainFilter !== 'all' && s.domain !== domainFilter) return false;
      if (zoneFilter !== 'all' || divisionFilter !== 'all' || levelFilter !== 'all') {
        const rm = getScenarioRoleMeta(s);
        if (zoneFilter !== 'all' && rm?.zone !== zoneFilter) return false;
        if (divisionFilter !== 'all' && rm?.division !== divisionFilter) return false;
        if (levelFilter !== 'all' && rm?.responsibilityLevel !== levelFilter) return false;
      }
      if (!q) return true;
      return (
        s.id.toLowerCase().includes(q) ||
        s.title.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.question.toLowerCase().includes(q)
      );
    });
  }, [scenarioList, query, domainFilter, zoneFilter, divisionFilter, levelFilter]);

  const currentParams = useMemo(() => {
    const defaults: Record<string, number> = {};
    for (const p of selected.parameters) defaults[p.key] = p.defaultValue;
    return { ...defaults, ...(paramsMap[selected.id] ?? {}) };
  }, [selected, paramsMap]);

  const activeRun = useMemo(
    () => runScenarioCalculation(selected, currentParams, savedRunA[selected.id] ? 'Run B' : 'Run A'),
    [selected, currentParams, savedRunA]
  );

  const baselineRun = savedRunA[selected.id] ?? null;

  if (!open) return null;

  const setParam = (key: string, value: number) => {
    setParamsMap((prev) => ({
      ...prev,
      [selected.id]: { ...currentParams, [key]: value },
    }));
  };

  const handlePinRunA = () => {
    setSavedRunA((prev) => ({ ...prev, [selected.id]: { ...activeRun, runLabel: 'Baseline Run A' } }));
  };

  const handleResetParams = () => {
    setParamsMap((prev) => {
      const next = { ...prev };
      delete next[selected.id];
      return next;
    });
  };

  const domains = [...new Set(scenarioList.map((s) => s.domain))];

  return (
    <div
      data-testid="scenario-workbench"
      className="fixed inset-x-0 bottom-0 top-12 z-40 flex flex-col md:flex-row border-t border-[#CBD5E1] bg-white shadow-xl"
      role="dialog"
      aria-label={`${scenarioList.length} ${workspaceLabel} Scenarios Workbench`}
    >
      {/* Left List of Industrial Scenarios */}
      <div className="flex h-[34%] md:h-full md:w-[320px] shrink-0 flex-col border-b md:border-b-0 md:border-r border-[#CBD5E1] bg-[#F8FAFC]">
        <div className="border-b border-[#E2E8F0] p-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xs font-semibold text-[#0B1B34]">{scenarioList.length} {workspaceLabel} Scenarios</h2>
            <span className="font-mono text-[10px] text-[#64748B] tabular-nums">{filteredList.length}/{scenarioList.length}</span>
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#64748B]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter scenarios (RO, cap, air, OEE…)"
              aria-label="Filter scenarios"
              className="w-full border border-[#CBD5E1] bg-white py-1.5 pl-8 pr-2.5 text-xs text-[#0B1B34] focus:border-[#0284C7] focus:outline-none"
            />
          </div>
          <select
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
            aria-label="Filter scenario domain"
            className="mt-2 w-full border border-[#CBD5E1] bg-white px-2 py-1 text-[11px] text-[#334155] focus:border-[#0284C7] focus:outline-none"
          >
            <option value="all">All Domains</option>
            {domains.map((d) => (
              <option key={d} value={d}>{DOMAIN_LABELS[d]}</option>
            ))}
          </select>
          <div
            role="group"
            aria-label="Zone filter"
            className="mt-2 grid grid-cols-4 gap-0.5 rounded-lg bg-[#E2E8F0]/70 p-0.5"
          >
            {([
              { id: 'all', label: 'All' },
              { id: 'shop_floor', label: 'SF' },
              { id: 'top_floor', label: 'TF' },
              { id: 'business', label: 'BIZ' },
            ] as const).map((z) => (
              <button
                key={z.id}
                type="button"
                data-testid={`wb-zone-${z.id}`}
                onClick={() => {
                  setZoneFilter(z.id);
                  setDivisionFilter('all');
                }}
                className={`rounded-md py-1 text-[10.5px] font-semibold transition-all cursor-pointer ${
                  zoneFilter === z.id
                    ? 'bg-white text-[#0B1B34] shadow-xs'
                    : 'text-[#64748B] hover:text-[#0B1B34]'
                }`}
              >
                {z.label}
              </button>
            ))}
          </div>
          <div className="mt-1.5 grid grid-cols-2 gap-1.5">
            <select
              value={divisionFilter}
              onChange={(e) => setDivisionFilter(e.target.value)}
              aria-label="Filter scenario division"
              className="w-full border border-[#CBD5E1] bg-white px-1.5 py-1 text-[10.5px] text-[#334155] focus:border-[#0284C7] focus:outline-none"
            >
              <option value="all">All Divisions</option>
              {ALL_FACTORY_DIVISIONS.filter(
                (div) => zoneFilter === 'all' || DIVISION_ZONE_MAP[div] === zoneFilter
              ).map((div) => (
                <option key={div} value={div}>{div}</option>
              ))}
            </select>
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              aria-label="Filter responsibility level"
              className="w-full border border-[#CBD5E1] bg-white px-1.5 py-1 text-[10.5px] text-[#334155] focus:border-[#0284C7] focus:outline-none"
            >
              <option value="all">All Levels</option>
              {RESPONSIBILITY_ORDER.map((lvl) => (
                <option key={lvl} value={lvl}>{lvl}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="atlas-scroll flex-1 overflow-y-auto divide-y divide-[#E2E8F0]">
          {filteredList.map((sc) => {
            const active = sc.id === selected.id;
            const rm = getScenarioRoleMeta(sc);
            const catParts = sc.category.split(' · ');
            const displayLevel = catParts.length > 1 ? catParts[catParts.length - 1] : rm?.responsibilityLevel;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => onSelectScenario(sc.id)}
                className={`block w-full px-3 py-2.5 text-left transition-colors cursor-pointer ${
                  active ? 'bg-white border-r-2 border-r-[#0284C7]' : 'hover:bg-white/70'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[10px] font-mono text-[#0369A1]">
                  <span className="truncate">{sc.id} · {catParts[0]}</span>
                  {displayLevel && <span className="shrink-0 text-[9px] font-sans font-semibold text-[#7C3AED]">{displayLevel}</span>}
                </div>
                <div className={`mt-0.5 text-xs leading-snug ${active ? 'font-semibold text-[#0B1B34]' : 'text-[#334155]'}`}>
                  {sc.title.replace(/^\[[^\]]+\]\s*/, '')}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Execution & Evidence Canvas */}
      <div className="atlas-scroll flex-1 overflow-y-auto bg-white">
        {/* Top Bar */}
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white/95 px-5 py-3 backdrop-blur-sm">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 text-[11px] font-mono text-[#64748B]">
              <span className="text-[#0369A1] font-semibold">{selected.id}</span>
              <span aria-hidden="true">·</span>
              <span>{selected.category}</span>
              <span aria-hidden="true">·</span>
              <span>Simulated Seed {activeRun.datasetVersion}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#0B1B34]" data-testid="run-fingerprint">{activeRun.fingerprint}</span>
            </div>
            <h1 className="mt-0.5 text-base sm:text-lg font-semibold text-[#0B1B34]">{selected.title}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              data-testid="sim-tour-btn"
              onClick={() => setSimGuideStep(simGuideStep === null ? 0 : null)}
              className="flex items-center gap-1 border border-[#7C3AED] bg-[#F5F3FF] px-2.5 py-1.5 text-xs font-semibold text-[#6D28D9] hover:bg-[#EDE9FE] cursor-pointer whitespace-nowrap"
            >
              <Compass className="h-3.5 w-3.5" />
              {lang === 'id' ? 'Panduan Simulator' : 'Sim Guide'}
            </button>
            {onOpenSop && (
              <button
                type="button"
                data-testid="scenario-sop-btn"
                onClick={() => onOpenSop(selected.id)}
                className="flex items-center gap-1 border border-[#16A34A] bg-[#F0FDF4] px-2.5 py-1.5 text-xs font-semibold text-[#15803D] hover:bg-[#DCFCE7] cursor-pointer whitespace-nowrap"
              >
                <ClipboardList className="h-3.5 w-3.5" />
                {lang === 'id' ? 'SOP / Brief' : 'SOP / Brief'}
              </button>
            )}
            <button
              type="button"
              onClick={() => onIsolateScenarioSubgraph(selected.id)}
              className="flex items-center gap-1.5 border border-[#0284C7] bg-[#F0F9FF] px-3 py-1.5 text-xs font-medium text-[#0369A1] hover:bg-[#E0F2FE] cursor-pointer whitespace-nowrap"
            >
              <Layers className="h-3.5 w-3.5" />
              {lang === 'id' ? 'Diagram 4-Tingkat' : 'Isolate 4-Tier'}
            </button>
            {onIsolateWithDataFlow && (
              <button
                type="button"
                data-testid="scenario-trace-flow-btn"
                onClick={() => onIsolateWithDataFlow(selected.id)}
                className="flex items-center gap-1.5 border border-[#0071E3] bg-[#0071E3] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0062C4] cursor-pointer whitespace-nowrap"
              >
                <Activity className="h-3.5 w-3.5" />
                {lang === 'id' ? 'Alur Data' : 'Data Flow'}
              </button>
            )}
            <button
              type="button"
              onClick={handlePinRunA}
              className="flex items-center gap-1.5 border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#0B1B34] hover:border-[#0284C7] cursor-pointer whitespace-nowrap"
            >
              <GitCompare className="h-3.5 w-3.5" />
              Pin Run A
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-[#64748B] hover:text-[#0B1B34] cursor-pointer"
              aria-label="Close scenario workbench"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Inline 6-Step Brutal Simulator Guided Walkthrough */}
        {simGuideStep !== null && (
          <div
            data-testid="simulator-guide-banner"
            className="mx-5 mt-4 rounded-xl border-2 border-[#7C3AED] bg-[#F5F3FF] p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#6D28D9]">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>
                    {lang === 'id' ? 'Tur Brutal Simulator' : 'Zero-Knowledge Simulator Guide'} · {simGuideStep + 1} / {SIM_TOUR_STEPS.length}
                  </span>
                </div>
                <div className="text-sm font-bold text-[#1E1B4B]">
                  {lang === 'id' ? SIM_TOUR_STEPS[simGuideStep].titleId : SIM_TOUR_STEPS[simGuideStep].titleEn}
                </div>
                <p className="text-xs text-[#312E81] leading-relaxed max-w-2xl">
                  {lang === 'id' ? SIM_TOUR_STEPS[simGuideStep].bodyId : SIM_TOUR_STEPS[simGuideStep].bodyEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSimGuideStep(null)}
                className="rounded p-1 text-[#6D28D9] hover:bg-[#EDE9FE] cursor-pointer"
                aria-label="Close simulator guide"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1">
                {SIM_TOUR_STEPS.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSimGuideStep(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === simGuideStep ? 'w-7 bg-[#6D28D9]' : 'w-2 bg-[#C4B5FD]'
                    }`}
                    aria-label={`Guide step ${idx + 1}`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={simGuideStep === 0}
                  onClick={() => setSimGuideStep((s) => Math.max(0, (s ?? 0) - 1))}
                  className="rounded border border-[#C4B5FD] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#5B21B6] disabled:opacity-40 cursor-pointer"
                >
                  {lang === 'id' ? 'Sebelumnya' : 'Back'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSimGuideStep((s) => (s !== null && s < SIM_TOUR_STEPS.length - 1 ? s + 1 : null))
                  }
                  className="rounded bg-[#6D28D9] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
                >
                  {simGuideStep < SIM_TOUR_STEPS.length - 1
                    ? lang === 'id'
                      ? 'Lanjut →'
                      : 'Next →'
                    : lang === 'id'
                    ? 'Selesai'
                    : 'Got It'}
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="p-5 space-y-6 max-w-[1060px]">
          {/* Question & Context */}
          <div className="border-b border-[#E2E8F0] pb-4">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              {(() => {
                const parts = selected.category.split(' · ');
                const label =
                  parts.length > 1
                    ? `${parts[0]} · ${parts[parts.length - 1]}`
                    : selectedRole
                    ? `${selectedRole.division} · ${selectedRole.responsibilityLevel}`
                    : selected.category;
                return (
                  <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#6D28D9]">
                    {label}
                  </span>
                );
              })()}
            </div>
            <p className="text-sm font-medium text-[#0B1B34]">{selected.question}</p>
            <p className="mt-1.5 text-xs text-[#475569]">
              {selected.industrialContext} · Trigger: {selected.triggerEvent} · Owner: {selected.dataOwnership}
            </p>

            {/* 4-Stage Multi-Variable Data Flow Pipeline */}
            <div
              data-testid="scenario-data-flow-strip"
              className="mt-3 grid grid-cols-1 md:grid-cols-4 gap-2"
            >
              <div className="rounded-lg border border-[#0071E3]/25 bg-[#0071E3]/[0.05] px-2.5 py-2">
                <div className="flex items-center justify-between text-[9.5px] font-bold uppercase tracking-wider text-[#0071E3]">
                  <span>01 · {lang === 'id' ? 'Sinyal & Data' : 'Signals & Data'}</span>
                  <ArrowRight className="h-3 w-3 hidden md:block" />
                </div>
                <div className="mt-1 text-[10.5px] font-medium text-[#0B1B34] leading-snug">
                  {selected.datasetIds.slice(0, 3).join(', ')}
                </div>
              </div>
              <div className="rounded-lg border border-[#7C3AED]/25 bg-[#7C3AED]/[0.05] px-2.5 py-2">
                <div className="flex items-center justify-between text-[9.5px] font-bold uppercase tracking-wider text-[#7C3AED]">
                  <span>02 · {lang === 'id' ? 'Logika & Rumus' : 'Logic & Methods'}</span>
                  <ArrowRight className="h-3 w-3 hidden md:block" />
                </div>
                <div className="mt-1 text-[10.5px] font-medium text-[#0B1B34] leading-snug">
                  {selectedMethods.slice(0, 2).map((m) => (lang === 'id' ? m.nameId : m.name)).join(' · ')}
                </div>
              </div>
              <div className="rounded-lg border border-[#D97706]/25 bg-[#D97706]/[0.05] px-2.5 py-2">
                <div className="flex items-center justify-between text-[9.5px] font-bold uppercase tracking-wider text-[#B45309]">
                  <span>03 · {lang === 'id' ? 'Bukti & Pemilik' : 'Proof & Owners'}</span>
                  <ArrowRight className="h-3 w-3 hidden md:block" />
                </div>
                <div className="mt-1 text-[10.5px] font-medium text-[#0B1B34] leading-snug">
                  {selected.dataOwnership}
                  {selected.contributingDeptIds.length > 0 ? ` +${selected.contributingDeptIds.length} div` : ''}
                </div>
              </div>
              <div className="rounded-lg border border-[#16A34A]/25 bg-[#16A34A]/[0.05] px-2.5 py-2">
                <div className="flex items-center justify-between text-[9.5px] font-bold uppercase tracking-wider text-[#15803D]">
                  <span>04 · {lang === 'id' ? 'Dampak & Keputusan' : 'Impact & Decision'}</span>
                </div>
                <div className="mt-1 text-[10.5px] font-medium text-[#0B1B34] leading-snug tabular-nums">
                  {activeRun.headlineMetric.label}: {activeRun.headlineMetric.value} {activeRun.headlineMetric.unit}
                </div>
              </div>
            </div>
          </div>

          {/* Headline Metric + Secondary Readouts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 border border-[#CBD5E1] bg-[#F8FAFC] p-4">
              <div className="text-[11px] font-mono text-[#64748B]">{activeRun.headlineMetric.label}</div>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="text-3xl font-mono font-semibold tabular-nums text-[#0B1B34]">
                  {activeRun.headlineMetric.value}
                </span>
                <span className="text-xs font-mono text-[#64748B]">{activeRun.headlineMetric.unit}</span>
              </div>
              <div className={`mt-2 text-xs font-medium ${
                activeRun.headlineMetric.severity === 'critical'
                  ? 'text-[#B91C1C]'
                  : activeRun.headlineMetric.severity === 'warning'
                  ? 'text-[#B45309]'
                  : 'text-[#0F766E]'
              }`}>
                {activeRun.headlineMetric.severity === 'critical' ? '▲ Critical · ' : activeRun.headlineMetric.severity === 'warning' ? '▲ Watch · ' : '● Nominal · '}
                {activeRun.headlineMetric.deltaLabel}
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {activeRun.secondaryMetrics.map((m) => (
                <div key={m.label} className="border border-[#E2E8F0] p-3">
                  <div className="text-[10px] text-[#64748B]">{m.label}</div>
                  <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#0B1B34]">{m.value}</div>
                  <div className="text-[10px] font-mono text-[#64748B]">{m.unit}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Parameter Controls + Run Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 border border-[#CBD5E1] p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold text-[#0B1B34]">
                  <Play className="h-3.5 w-3.5 text-[#0284C7]" />
                  Tunable Parameters
                </h3>
                <button
                  type="button"
                  onClick={handleResetParams}
                  className="flex items-center gap-1 text-[11px] text-[#64748B] hover:text-[#0B1B34] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              </div>
              <div className="space-y-3.5">
                {selected.parameters.map((p) => {
                  const val = currentParams[p.key] ?? p.defaultValue;
                  return (
                    <label key={p.key} className="block">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-[#334155] font-medium">{p.label}</span>
                        <span className="font-mono tabular-nums text-[#0369A1] font-semibold">
                          {val} {p.unit}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={p.min}
                        max={p.max}
                        step={p.step}
                        value={val}
                        onChange={(e) => setParam(p.key, parseFloat(e.target.value))}
                        className="w-full accent-[#0284C7] cursor-pointer"
                      />
                    </label>
                  );
                })}
              </div>

              {baselineRun && (
                <div className="mt-4 border-t border-[#E2E8F0] pt-3">
                  <div className="text-[10px] font-mono text-[#64748B] mb-1.5">Run A vs Run B Reproducibility Diff</div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono tabular-nums">
                    <div className="bg-[#F8FAFC] p-2 border border-[#E2E8F0]">
                      <div className="text-[10px] text-[#64748B]">Pinned Run A</div>
                      <div className="font-semibold text-[#0B1B34]">{baselineRun.headlineMetric.value} {baselineRun.headlineMetric.unit}</div>
                      <div className="text-[9px] text-[#64748B] truncate">{baselineRun.fingerprint}</div>
                    </div>
                    <div className="bg-[#F0F9FF] p-2 border border-[#BAE6FD]">
                      <div className="text-[10px] text-[#0369A1]">Current Run B</div>
                      <div className="font-semibold text-[#0B1B34]">{activeRun.headlineMetric.value} {activeRun.headlineMetric.unit}</div>
                      <div className="text-[9px] text-[#0369A1] truncate">{activeRun.fingerprint}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Precision SVG Chart */}
            <div className="lg:col-span-7 border border-[#CBD5E1] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h3 className="text-xs font-semibold text-[#0B1B34]">{activeRun.chartTitle}</h3>
                <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono text-[#64748B]">
                  <span className="text-[#0284C7]">— {activeRun.chartPrimaryLabel}</span>
                  {activeRun.chartSecondaryLabel && <span className="text-[#D97706]">-- {activeRun.chartSecondaryLabel}</span>}
                  {activeRun.chartPoints.some((p) => p.threshold !== undefined) && (
                    <span className="text-[#B91C1C]">··· Limit</span>
                  )}
                </div>
              </div>
              <MiniSvgChart result={activeRun} />
            </div>
          </div>

          {/* Epistemic Interpretation & Alternative Hypotheses */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="border border-[#CBD5E1] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-[#0B1B34]">Calculated Finding & Epistemic Note</h3>
                <span className="text-[10px] font-mono text-[#0369A1]">DQ {activeRun.dataQualityScorePct}%</span>
              </div>
              <p className="text-xs leading-relaxed text-[#334155]">{activeRun.interpretation}</p>
              <div className="border-t border-[#E2E8F0] pt-2 text-[11px] text-[#92400E]">
                <strong>Correlation ≠ Root Cause: </strong>
                {activeRun.uncertaintyAndLimits.join(' ')}
              </div>
            </div>

            <div className="border border-[#CBD5E1] p-4 space-y-2.5">
              <h3 className="text-xs font-semibold text-[#0B1B34]">Alternative Hypotheses & Validation Steps</h3>
              <ul className="space-y-1 text-[11px] text-[#475569]">
                {selected.alternativeHypotheses.map((h, i) => (
                  <li key={i} className="flex gap-1.5"><span className="text-[#D97706]">?</span><span>{h}</span></li>
                ))}
              </ul>
              <div className="border-t border-[#E2E8F0] pt-2">
                <div className="text-[10px] font-mono text-[#64748B] mb-1">Recommended Physical Validation</div>
                <ul className="space-y-1 text-[11px] text-[#0F766E]">
                  {activeRun.recommendedValidation.map((v, i) => (
                    <li key={i} className="flex gap-1.5"><span>✓</span><span>{v}</span></li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Brutally Various Algorithms & Why Data Connects */}
          <div className="border border-[#DDD6FE] bg-[#FAF8FF] p-4 space-y-3" data-testid="scenario-algorithms-panel">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-xs font-bold text-[#4C1D95]">
                <Calculator className="h-4 w-4 text-[#7C3AED]" />
                {lang === 'id'
                  ? `Metode, Algoritma & Alasan Data Terhubung (${selectedMethods.length})`
                  : `Algorithms, Evaluation Methods & Why Data Connects (${selectedMethods.length})`}
              </h3>
              <span className="text-[10.5px] text-[#6D28D9] font-medium">
                {lang === 'id' ? 'Cara mengolah & memanfaatkan data bersama' : 'How to combine, calculate & act on linked data'}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {selectedMethods.map((m) => (
                <div key={m.id} className="border border-[#E2E8F0] bg-white p-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-bold text-xs text-[#0B1B34]">
                      {lang === 'id' ? m.nameId : m.name}
                    </div>
                    <span className="shrink-0 text-[9.5px] font-semibold uppercase tracking-wide text-[#7C3AED]">
                      {m.category}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#334155]">
                    <strong className="text-[#0B1B34]">{lang === 'id' ? 'Kenapa terhubung: ' : 'Why connected: '}</strong>
                    {lang === 'id' ? m.whyConnectedId : m.whyConnected}
                  </div>
                  <div className="text-[11px] text-[#475569]">
                    <strong className="text-[#0B1B34]">{lang === 'id' ? 'Cara digabung: ' : 'How combined: '}</strong>
                    {lang === 'id' ? m.howCombinedId : m.howCombined}
                  </div>
                  <div className="bg-[#F8FAFC] border border-[#E2E8F0] px-2.5 py-1.5 font-mono text-[10.5px] text-[#4C1D95]">
                    {m.formula}
                  </div>
                  <div className="text-[10.5px] text-[#0F766E]">
                    <strong>{lang === 'id' ? 'Contoh nyata: ' : 'Worked example: '}</strong>
                    {m.workedExample}
                  </div>
                  <div className="text-[10.5px] text-[#0369A1]">
                    <strong>{lang === 'id' ? 'Manfaat bisnis: ' : 'Business use: '}</strong>
                    {lang === 'id' ? m.businessUseId : m.businessUse}
                  </div>
                  <div className="text-[10px] text-[#9A3412]">
                    <strong>{lang === 'id' ? 'Jebakan umum: ' : 'Pitfall: '}</strong>
                    {m.pitfall}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Intermediate Calculation Steps */}
          <div className="border border-[#CBD5E1] p-4">
            <h3 className="text-xs font-semibold text-[#0B1B34] mb-2">Intermediate Calculation Audit Trail</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11px] font-mono">
                <thead className="bg-[#F8FAFC] text-[#475569] border-b border-[#E2E8F0]">
                  <tr>
                    <th className="px-2.5 py-1.5">Step</th>
                    <th className="px-2.5 py-1.5">Formula / Logic</th>
                    <th className="px-2.5 py-1.5">Result</th>
                    <th className="px-2.5 py-1.5">Context</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {activeRun.intermediateSteps.map((s) => (
                    <tr key={s.step}>
                      <td className="px-2.5 py-2 text-[#0B1B34] font-semibold whitespace-nowrap">{s.step}. {s.name}</td>
                      <td className="px-2.5 py-2 text-[#475569]">{s.formula}</td>
                      <td className="px-2.5 py-2 text-[#0369A1] font-semibold whitespace-nowrap tabular-nums">{s.value}</td>
                      <td className="px-2.5 py-2 font-sans text-[#64748B]">{s.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Evidence Records Table */}
          <div className="border border-[#CBD5E1] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <h3 className="text-xs font-semibold text-[#0B1B34]">Supporting Seeded Records</h3>
              <span className="text-[10px] font-mono text-[#64748B]">Join: {selected.joinLogic}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11px] font-mono tabular-nums">
                <thead className="bg-[#F8FAFC] text-[#475569] border-b border-[#E2E8F0]">
                  <tr>
                    {activeRun.evidenceColumns.map((col) => (
                      <th key={col} className="px-2.5 py-1.5 whitespace-nowrap font-semibold">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {activeRun.evidenceRows.map((row, i) => (
                    <tr key={i} className="hover:bg-[#F8FAFC]">
                      {activeRun.evidenceColumns.map((col) => (
                        <td key={col} className="px-2.5 py-1.5 whitespace-nowrap text-[#0B1B34]">{String(row[col] ?? '')}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const MiniSvgChart: React.FC<{ result: ScenarioRunResult }> = ({ result }) => {
  const pts = result.chartPoints;
  const W = 540;
  const H = 190;
  const padL = 46;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const vals = pts.flatMap((p) => [p.primary, ...(p.secondary !== undefined ? [p.secondary] : []), ...(p.threshold !== undefined ? [p.threshold] : [])]);
  const minV = Math.min(...vals);
  const maxV = Math.max(...vals);
  const span = maxV - minV || 1;
  const yMin = minV - span * 0.1;
  const yMax = maxV + span * 0.1;

  const xPos = (i: number) => padL + (i / Math.max(1, pts.length - 1)) * (W - padL - padR);
  const yPos = (v: number) => padT + (1 - (v - yMin) / (yMax - yMin || 1)) * (H - padT - padB);

  const linePrimary = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xPos(i).toFixed(1)},${yPos(p.primary).toFixed(1)}`).join(' ');
  const hasSecondary = pts.some((p) => p.secondary !== undefined);
  const lineSecondary = hasSecondary
    ? pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xPos(i).toFixed(1)},${yPos(p.secondary ?? p.primary).toFixed(1)}`).join(' ')
    : '';

  const isBar = !hasSecondary && pts.length <= 7;
  const thresholdPts = pts.filter((p) => p.threshold !== undefined);
  const hasThreshold = thresholdPts.length > 0;
  const isConstantThreshold =
    hasThreshold && thresholdPts.every((p) => p.threshold === thresholdPts[0].threshold);
  const thresholdVal = hasThreshold ? thresholdPts[0].threshold! : 0;
  const thresholdPath =
    hasThreshold && !isConstantThreshold
      ? pts
          .map((p, i) =>
            p.threshold !== undefined ? `${i === 0 ? 'M' : 'L'}${xPos(i).toFixed(1)},${yPos(p.threshold).toFixed(1)}` : ''
          )
          .filter(Boolean)
          .join(' ')
      : '';

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-[190px] bg-[#F8FAFC] border border-[#E2E8F0]">
      {[0, 0.25, 0.5, 0.75, 1].map((t) => {
        const y = padT + t * (H - padT - padB);
        const val = yMax - t * (yMax - yMin);
        return (
          <g key={t}>
            <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#E2E8F0" strokeWidth={1} />
            <text x={padL - 6} y={y} textAnchor="end" dominantBaseline="central" fontSize={9} fontFamily="Plus Jakarta Sans, Inter, sans-serif" fill="#64748B">
              {val >= 100 ? Math.round(val) : val.toFixed(1)}
            </text>
          </g>
        );
      })}

      {hasThreshold && isConstantThreshold && (
        <g>
          <line
            x1={padL}
            y1={yPos(thresholdVal)}
            x2={W - padR}
            y2={yPos(thresholdVal)}
            stroke="#DC2626"
            strokeWidth={1.3}
            strokeDasharray="3 3"
          />
          <rect
            x={W - padR - 64}
            y={Math.max(2, yPos(thresholdVal) - 14)}
            width={62}
            height={12}
            rx={2}
            fill="#FEF2F2"
            stroke="#FCA5A5"
            strokeWidth={0.6}
          />
          <text
            x={W - padR - 33}
            y={Math.max(8, yPos(thresholdVal) - 8)}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={8}
            fontFamily="Plus Jakarta Sans, Inter, sans-serif"
            fill="#B91C1C"
          >
            {`Lim ${thresholdVal >= 100 ? Math.round(thresholdVal) : thresholdVal}`}
          </text>
        </g>
      )}
      {hasThreshold && !isConstantThreshold && thresholdPath && (
        <path d={thresholdPath} fill="none" stroke="#DC2626" strokeWidth={1.25} strokeDasharray="3 3" />
      )}

      {isBar ? (
        pts.map((p, i) => {
          const bw = Math.max(18, (W - padL - padR) / pts.length - 16);
          const x = padL + (i + 0.5) * ((W - padL - padR) / pts.length) - bw / 2;
          const y = yPos(p.primary);
          return (
            <g key={i}>
              <rect x={x} y={y} width={bw} height={Math.max(2, H - padB - y)} fill="#0284C7" />
              <text x={x + bw / 2} y={H - 12} textAnchor="middle" fontSize={9} fontFamily="Plus Jakarta Sans, Inter, sans-serif" fill="#475569">
                {p.label.slice(0, 8)}
              </text>
            </g>
          );
        })
      ) : (
        <>
          {lineSecondary && <path d={lineSecondary} fill="none" stroke="#D97706" strokeWidth={1.6} strokeDasharray="5 3" />}
          <path d={linePrimary} fill="none" stroke="#0284C7" strokeWidth={2.2} />
          {pts.map((p, i) => (
            <g key={i}>
              <circle cx={xPos(i)} cy={yPos(p.primary)} r={3} fill="#0284C7" stroke="#FFFFFF" strokeWidth={1} />
              {(pts.length <= 14 || i % 2 === 0) && (
                <text x={xPos(i)} y={H - 12} textAnchor="middle" fontSize={8.5} fontFamily="Plus Jakarta Sans, Inter, sans-serif" fill="#475569">
                  {p.label.slice(0, 7)}
                </text>
              )}
            </g>
          ))}
        </>
      )}
    </svg>
  );
};
