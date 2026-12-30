import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Copy,
  Download,
  Play,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  CUSTOM_BLOCK_CATEGORIES,
  TEN_INDUSTRY_TEMPLATES,
  createProjectFromTemplate,
  evaluateCustomProjectSovereignty,
  parseFactoryImportText,
  type CustomBlockCategory,
  type CustomLinkRelation,
  type CustomProjectBlock,
  type CustomSovereigntyProject,
  type FaultSimulationType,
} from '../engine/customProjectEngine';
import { loadJsonStore, saveJsonStore } from '../utils/storage';
import { triggerFileDownload } from '../utils/executiveExport';

interface CustomProjectDesignerProps {
  open: boolean;
  onClose: () => void;
}

const FAULTS: { id: FaultSimulationType; label: string }[] = [
  { id: 'data_offline', label: 'Data Source Offline' },
  { id: 'clock_drift', label: 'Clock Drift / Desync' },
  { id: 'sensor_bias', label: 'Sensor / Log Bias' },
  { id: 'owner_unavailable', label: 'Key Owner Unavailable' },
  { id: 'logic_bug', label: 'Algorithm / Rule Bug' },
  { id: 'access_breach', label: 'Cyber / Access Breach' },
];

const RELATIONS: CustomLinkRelation[] = ['owns', 'monitors', 'feeds', 'evaluates', 'audits', 'affects'];

export const CustomProjectDesigner: React.FC<CustomProjectDesignerProps> = ({ open, onClose }) => {
  const { lang } = useLanguage();
  const [projects, setProjects] = useState<CustomSovereigntyProject[]>(() => {
    const saved = loadJsonStore<CustomSovereigntyProject[]>('customProjects', []);
    return saved.length > 0 ? saved : [createProjectFromTemplate('ind-amdk', 'My Factory Blueprint')];
  });
  const [activeId, setActiveId] = useState<string>(() => projects[0]?.id ?? '');
  const [tab, setTab] = useState<'templates' | 'canvas' | 'blocks' | 'import' | 'simulate'>('canvas');
  const [templateQuery, setTemplateQuery] = useState('');

  // New Block form
  const [bLabel, setBLabel] = useState('');
  const [bCat, setBCat] = useState<CustomBlockCategory>('data_source');
  const [bCrit, setBCrit] = useState<'low' | 'medium' | 'high' | 'critical'>('high');
  const [bSys, setBSys] = useState('');

  // New Link form
  const [lSrc, setLSrc] = useState('');
  const [lTgt, setLTgt] = useState('');
  const [lRel, setLRel] = useState<CustomLinkRelation>('feeds');

  // Simulation state
  const [faultOrigin, setFaultOrigin] = useState('');
  const [faultType, setFaultType] = useState<FaultSimulationType>('data_offline');

  // Import state
  const [importPreview, setImportPreview] = useState<{ filename: string; headers: string[]; rows: Record<string, string>[] } | null>(null);
  const [importCol, setImportCol] = useState('');
  const [importMsg, setImportMsg] = useState('');

  useEffect(() => {
    saveJsonStore('customProjects', projects);
  }, [projects]);

  const active = useMemo(
    () => projects.find((p) => p.id === activeId) ?? projects[0],
    [projects, activeId]
  );

  useEffect(() => {
    if (!active) return;
    if (!active.blocks.some((b) => b.id === faultOrigin)) setFaultOrigin(active.blocks[0]?.id ?? '');
    if (!active.blocks.some((b) => b.id === lSrc)) setLSrc(active.blocks[0]?.id ?? '');
    if (!active.blocks.some((b) => b.id === lTgt)) setLTgt(active.blocks[1]?.id ?? active.blocks[0]?.id ?? '');
  }, [active, faultOrigin, lSrc, lTgt]);

  const simResult = useMemo(() => {
    if (!active) return null;
    return evaluateCustomProjectSovereignty(active, faultOrigin || active.blocks[0]?.id || '', faultType);
  }, [active, faultOrigin, faultType]);

  // Compute clean non-overlapping 4-tier SVG preview positions
  const svgLayout = useMemo(() => {
    if (!active) return null;
    const W = 860;
    const cardW = 166;
    const cardH = 52;
    const tiers: CustomProjectBlock[][] = [[], [], [], []];
    for (const b of active.blocks) {
      const meta = CUSTOM_BLOCK_CATEGORIES.find((c) => c.id === b.category);
      tiers[meta?.tier ?? 2].push(b);
    }
    const pos = new Map<string, { x: number; y: number }>();
    const bands: { tier: number; y: number; h: number; label: string; color: string }[] = [];
    const labels = [
      lang === 'id' ? '01 · Responsible Atas & Target' : '01 · Top Responsible, KPI & Gates',
      lang === 'id' ? '02 · Responsible Bawah' : '02 · Ground Responsible',
      lang === 'id' ? '03 · Alat, Sistem & Logic' : '03 · Tools, Systems & Logic',
      lang === 'id' ? '04 · Sumber Data' : '04 · Data Sources',
    ];
    const colors = ['#0F172A', '#0284C7', '#7C3AED', '#D97706'];
    let curY = 18;
    tiers.forEach((arr, t) => {
      const rows = Math.max(1, Math.ceil(arr.length / 4));
      const h = 34 + rows * cardH + (rows - 1) * 18 + 18;
      bands.push({ tier: t, y: curY, h, label: labels[t], color: colors[t] });
      for (let r = 0; r < rows; r++) {
        const slice = arr.slice(r * 4, (r + 1) * 4);
        const gap = 22;
        const rowW = slice.length * cardW + Math.max(0, slice.length - 1) * gap;
        const startX = (W - rowW) / 2 + cardW / 2;
        slice.forEach((b, i) => {
          pos.set(b.id, { x: startX + i * (cardW + gap), y: curY + 34 + r * (cardH + 18) + cardH / 2 });
        });
      }
      curY += h + 28;
    });
    return { width: W, height: Math.max(420, curY), pos, bands, cardW, cardH };
  }, [active, lang]);

  if (!open || !active) return null;

  const updateActive = (fn: (p: CustomSovereigntyProject) => CustomSovereigntyProject) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === active.id
          ? { ...fn(p), updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') }
          : p
      )
    );
  };

  const handleLoadIndustry = (tplId: string) => {
    const fresh = createProjectFromTemplate(tplId);
    setProjects((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setTab('canvas');
  };

  const handleCreateBlank = () => {
    const blank: CustomSovereigntyProject = {
      id: `PRJ-BLANK-${Date.now().toString(36).toUpperCase()}`,
      name: lang === 'id' ? 'Proyek Kosong Baru' : 'Untitled Blank Factory',
      industryId: 'blank',
      description: lang === 'id'
        ? 'Rancangan kedaulatan data dari nol. Tambahkan blok, sumber data, logika, dan koneksi sesuai kebutuhan.'
        : 'Custom data sovereignty blueprint built from scratch. Add your own blocks, data sources, logic, and links.',
      updatedAt: new Date().toISOString(),
      blocks: [],
      links: [],
    };
    setProjects((prev) => [blank, ...prev]);
    setActiveId(blank.id);
    setTab('blocks');
  };

  const handleAddBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bLabel.trim()) return;
    const newB: CustomProjectBlock = {
      id: `CB-${Date.now().toString(36).slice(-5).toUpperCase()}`,
      label: bLabel.trim(),
      category: bCat,
      criticality: bCrit,
      system: bSys.trim() || undefined,
    };
    updateActive((p) => ({ ...p, blocks: [...p.blocks, newB] }));
    setBLabel('');
    setBSys('');
  };

  const handleAddLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lSrc || !lTgt || lSrc === lTgt) return;
    updateActive((p) => ({
      ...p,
      links: [
        ...p.links,
        { id: `CL-${Date.now().toString(36)}`, sourceId: lSrc, targetId: lTgt, relation: lRel },
      ],
    }));
  };

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseFactoryImportText(text, file.name);
      setImportPreview({ filename: file.name, ...parsed });
      setImportCol(parsed.headers[0] ?? '');
      setImportMsg(`Loaded ${parsed.rows.length} rows and ${parsed.headers.length} columns from ${file.name}.`);
    } catch {
      setImportMsg('Could not parse file. Please upload a valid CSV, TSV, or JSON file.');
    }
  };

  const handleSpawnFromImport = () => {
    if (!importPreview || !importCol) return;
    const uniqueNames = [...new Set(importPreview.rows.map((r) => (r[importCol] || '').trim()).filter(Boolean))].slice(0, 10);
    if (uniqueNames.length === 0) return;
    const added: CustomProjectBlock[] = uniqueNames.map((name, i) => ({
      id: `IMP-${Date.now().toString(36).slice(-4)}-${i}`,
      label: name.slice(0, 28),
      category: 'data_source',
      criticality: 'medium',
      system: importPreview.filename,
    }));
    updateActive((p) => ({
      ...p,
      blocks: [...p.blocks, ...added],
      importedRowCount: (p.importedRowCount ?? 0) + importPreview.rows.length,
    }));
    setImportMsg(`Added ${added.length} real Data Source blocks from "${importCol}" into your blueprint!`);
    setTab('canvas');
  };

  return (
    <div
      data-testid="custom-project-designer"
      role="dialog"
      aria-modal="true"
      aria-label="Custom Data Sovereignty Project Designer — 10 Industries"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-2 sm:p-5 backdrop-blur-sm apple-fade-in"
    >
      <div className="flex h-[92vh] w-full max-w-[1280px] flex-col rounded-3xl apple-glass ring-1 ring-black/[0.08] dark:ring-white/[0.12] shadow-[0_32px_96px_rgba(0,0,0,0.35)] overflow-hidden apple-sheet-in">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.08] dark:border-white/[0.1] px-5 py-3.5 bg-white/60 dark:bg-black/30">
          <div className="min-w-0">
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#0071E3] dark:text-[#409CFF]">
              {lang === 'id' ? 'Desain Proyek Kedaulatan Data · 10 Industri' : 'Custom Sovereignty Designer · 10 Industries'}
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <input
                value={active.name}
                onChange={(e) => updateActive((p) => ({ ...p, name: e.target.value }))}
                aria-label="Project name"
                className="bg-transparent text-base sm:text-lg font-bold tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:underline max-w-[280px] sm:max-w-[380px]"
              />
              {simResult && (
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${
                  simResult.sovereigntyScore >= 75
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : simResult.sovereigntyScore >= 50
                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                }`}>
                  Score {simResult.sovereigntyScore}/100
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => triggerFileDownload(`${active.name.toLowerCase().replace(/\s+/g, '-')}.json`, JSON.stringify(active, null, 2), 'application/json')}
              className="inline-flex items-center gap-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.1] px-3 py-1.5 text-[11.5px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.12] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Custom Project Designer"
              className="rounded-full p-1.5 text-[#6E6E73] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-1 min-h-0 flex-col md:flex-row">
          {/* Left Sidebar: 10 Industry Templates & Saved Projects */}
          <aside className="atlas-scroll md:w-[252px] shrink-0 overflow-y-auto border-b md:border-b-0 md:border-r border-black/[0.08] dark:border-white/[0.1] bg-black/[0.02] dark:bg-white/[0.02] p-3 space-y-4">
            <div className="space-y-1.5">
              <button
                type="button"
                data-testid="new-blank-project-btn"
                onClick={handleCreateBlank}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0071E3] px-3 py-2 text-[11.5px] font-semibold text-white hover:bg-[#0062C4] transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                {lang === 'id' ? 'Buat dari Kosong (Blank)' : 'Start from Blank'}
              </button>
              <button
                type="button"
                data-testid="browse-templates-btn"
                onClick={() => setTab('templates')}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-white/80 dark:bg-white/[0.05] px-3 py-1.5 text-[11px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] hover:border-[#0071E3] transition-colors cursor-pointer"
              >
                {lang === 'id' ? 'Jelajahi Template (AMDK & 9 Lain)' : 'Explore Templates (AMDK & 9+)'}
              </button>
            </div>
            <div>
              <div className="px-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#6E6E73] dark:text-[#98989D] mb-1.5">
                {lang === 'id' ? `Proyek Tersimpan (${projects.length})` : `Saved Projects (${projects.length})`}
              </div>
              <div className="space-y-1">
                {projects.map((p) => (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between gap-1 rounded-xl px-2.5 py-1.5 text-[11.5px] cursor-pointer ${
                      p.id === active.id
                        ? 'bg-[#0071E3] text-white font-semibold'
                        : 'text-[#1D1D1F] dark:text-[#E5E5EA] hover:bg-black/[0.05] dark:hover:bg-white/[0.08]'
                    }`}
                    onClick={() => setActiveId(p.id)}
                  >
                    <span className="truncate">{p.name}</span>
                    {projects.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setProjects((prev) => prev.filter((x) => x.id !== p.id));
                          if (activeId === p.id) setActiveId(projects.find((x) => x.id !== p.id)?.id ?? '');
                        }}
                        aria-label="Delete project"
                        className="opacity-65 hover:opacity-100 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="px-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#6E6E73] dark:text-[#98989D] mb-1.5">
                {lang === 'id' ? 'Template 10 Industri' : '10 Industry Templates'}
              </div>
              <div className="grid grid-cols-2 md:grid-cols-1 gap-1.5">
                {TEN_INDUSTRY_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleLoadIndustry(tpl.id)}
                    className="flex items-start gap-2 rounded-xl border border-black/[0.07] dark:border-white/[0.09] bg-white/75 dark:bg-white/[0.04] px-2.5 py-2 text-left hover:border-[#0071E3] transition-colors cursor-pointer"
                  >
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: tpl.accent }} />
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] truncate">
                        {lang === 'id' ? tpl.nameId : tpl.name}
                      </div>
                      <div className="hidden md:block text-[9.5px] text-[#6E6E73] dark:text-[#98989D] line-clamp-1">
                        {tpl.tagline}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Main Workspace */}
          <div className="flex flex-1 flex-col min-w-0 min-h-0">
            {/* Tabs */}
            <div className="flex items-center justify-between gap-2 border-b border-black/[0.07] dark:border-white/[0.09] px-4 py-2">
              <div className="flex flex-wrap rounded-full bg-black/[0.05] dark:bg-white/[0.08] p-0.5 text-[11.5px] font-medium">
                {([
                  ['templates', lang === 'id' ? 'Template & Kosong' : 'Templates & Blank'],
                  ['canvas', lang === 'id' ? 'Diagram 4-Tingkat' : '4-Tier Blueprint'],
                  ['blocks', lang === 'id' ? `Blok & Koneksi (${active.blocks.length})` : `Blocks & Links (${active.blocks.length})`],
                  ['import', lang === 'id' ? 'Upload CSV/JSON' : 'Import CSV/JSON'],
                  ['simulate', lang === 'id' ? 'Simulasi Risiko' : 'Simulate Fault'],
                ] as [typeof tab, string][]).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    data-testid={`cpd-tab-${id}`}
                    onClick={() => setTab(id)}
                    className={`rounded-full px-3 py-1 transition-all cursor-pointer whitespace-nowrap ${
                      tab === id
                        ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white shadow-xs font-semibold'
                        : 'text-[#6E6E73] dark:text-[#AEAEB2]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  const copy: CustomSovereigntyProject = {
                    ...active,
                    id: `PRJ-${Date.now().toString(36).toUpperCase()}`,
                    name: `${active.name} (Copy)`,
                    blocks: active.blocks.map((b) => ({ ...b })),
                    links: active.links.map((l) => ({ ...l })),
                  };
                  setProjects((prev) => [copy, ...prev]);
                  setActiveId(copy.id);
                }}
                className="hidden sm:inline-flex items-center gap-1 rounded-full border border-black/[0.1] dark:border-white/[0.14] px-2.5 py-1 text-[11px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] hover:border-[#0071E3] cursor-pointer"
              >
                <Copy className="h-3 w-3" /> Duplicate
              </button>
            </div>

            <div className="atlas-scroll flex-1 overflow-auto p-4">
              {tab === 'templates' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#1D1D1F] dark:text-white">
                        {lang === 'id' ? 'Mulai dari Kosong atau Pilih Template Industri' : 'Start from Blank or Explore Industry Templates'}
                      </h3>
                      <p className="text-[11.5px] text-[#6E6E73] dark:text-[#AEAEB2]">
                        {lang === 'id'
                          ? 'Pilih proyek kosong untuk merancang sendiri dari awal, atau gunakan blueprint AMDK & 9 industri lain.'
                          : 'Create a blank project to design everything from scratch, or start from AMDK and 9 ready-made industry blueprints.'}
                      </p>
                    </div>
                    <input
                      type="text"
                      value={templateQuery}
                      onChange={(e) => setTemplateQuery(e.target.value)}
                      placeholder={lang === 'id' ? 'Cari template (AMDK, Farmasi…)' : 'Search templates (AMDK, Pharma…)'}
                      className="rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-white/[0.06] px-3 py-1.5 text-xs text-[#1D1D1F] dark:text-white focus:border-[#0071E3] focus:outline-none w-full sm:w-64"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {/* Blank Canvas Card */}
                    <button
                      type="button"
                      onClick={handleCreateBlank}
                      className="flex flex-col items-start justify-between rounded-2xl border-2 border-dashed border-[#0071E3]/50 bg-[#0071E3]/[0.04] hover:bg-[#0071E3]/[0.09] p-4 text-left transition-colors cursor-pointer min-h-[126px]"
                    >
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0071E3] text-white">
                        <Plus className="h-4 w-4" />
                      </div>
                      <div className="mt-3">
                        <div className="text-xs font-bold text-[#0071E3]">
                          {lang === 'id' ? 'Mulai dari Kosong (Blank)' : 'Start from Blank'}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#424245] dark:text-[#D1D1D6]">
                          {lang === 'id' ? '0 blok · Tambah sumber data, logika & peran sendiri.' : '0 blocks · Add your own data sources, logic & roles.'}
                        </div>
                      </div>
                    </button>

                    {/* 10 Industry Template Cards (AMDK first!) */}
                    {TEN_INDUSTRY_TEMPLATES.filter((t) => {
                      const q = templateQuery.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        t.name.toLowerCase().includes(q) ||
                        t.nameId.toLowerCase().includes(q) ||
                        t.tagline.toLowerCase().includes(q)
                      );
                    }).map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => handleLoadIndustry(tpl.id)}
                        className="flex flex-col items-start justify-between rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-white/[0.04] hover:border-[#0071E3] p-4 text-left transition-colors cursor-pointer min-h-[126px]"
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: tpl.accent }} />
                          <span className="text-[10px] font-semibold text-[#6E6E73] dark:text-[#AEAEB2]">
                            {tpl.blocks.length} blocks · {tpl.links.length} links
                          </span>
                        </div>
                        <div className="mt-3">
                          <div className="text-xs font-bold text-[#1D1D1F] dark:text-white">
                            {lang === 'id' ? tpl.nameId : tpl.name}
                          </div>
                          <div className="mt-0.5 text-[11px] text-[#6E6E73] dark:text-[#AEAEB2] line-clamp-2">
                            {tpl.tagline}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'canvas' && svgLayout && (
                <div className="space-y-3">
                  {active.blocks.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-[#0071E3]/40 bg-[#0071E3]/[0.04] p-5 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-bold text-[#1D1D1F] dark:text-white">
                          {lang === 'id' ? 'Kanvas masih kosong' : 'Your blank canvas is ready'}
                        </div>
                        <div className="text-[11px] text-[#6E6E73] dark:text-[#AEAEB2]">
                          {lang === 'id'
                            ? 'Tambahkan blok & koneksi pertama Anda, impor file CSV/JSON, atau pilih template AMDK.'
                            : 'Add your first blocks & links, import a CSV/JSON file, or pick the AMDK template.'}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setTab('blocks')}
                          className="rounded-full bg-[#0071E3] px-3 py-1.5 text-[11px] font-semibold text-white cursor-pointer"
                        >
                          + Add Block
                        </button>
                        <button
                          type="button"
                          onClick={() => setTab('templates')}
                          className="rounded-full border border-black/[0.12] dark:border-white/[0.16] px-3 py-1.5 text-[11px] font-semibold text-[#1D1D1F] dark:text-white cursor-pointer"
                        >
                          Explore Templates
                        </button>
                      </div>
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-2 text-[10.5px]">
                    {CUSTOM_BLOCK_CATEGORIES.map((c) => (
                      <span key={c.id} className="inline-flex items-center gap-1 rounded-full bg-black/[0.045] dark:bg-white/[0.07] px-2.5 py-1 font-medium text-[#1D1D1F] dark:text-[#E5E5EA]">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.color }} />
                        {lang === 'id' ? c.labelId : c.label}
                      </span>
                    ))}
                  </div>
                  <div className="overflow-auto rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-[#F5F7FA] dark:bg-[#0D0E12] p-2">
                    <svg viewBox={`0 0 ${svgLayout.width} ${svgLayout.height}`} className="w-full h-auto min-w-[680px]">
                      {svgLayout.bands.map((band) => (
                        <g key={band.tier}>
                          <rect x={12} y={band.y} width={svgLayout.width - 24} height={band.h} rx={12} fill="rgba(125,135,155,0.06)" stroke={band.color} strokeOpacity={0.28} strokeDasharray="5 4" />
                          <rect x={12} y={band.y + 10} width={3.5} height={band.h - 20} rx={2} fill={band.color} />
                          <text x={24} y={band.y + 20} fontSize={10.5} fontWeight={700} fill={band.color}>{band.label.toUpperCase()}</text>
                        </g>
                      ))}
                      {active.links.map((l) => {
                        const sp = svgLayout.pos.get(l.sourceId);
                        const tp = svgLayout.pos.get(l.targetId);
                        if (!sp || !tp) return null;
                        const hit = simResult && simResult.impactedIds.includes(l.sourceId) && simResult.impactedIds.includes(l.targetId);
                        const mx = (sp.x + tp.x) / 2;
                        const my = (sp.y + tp.y) / 2;
                        return (
                          <g key={l.id}>
                            <path
                              d={`M${sp.x},${sp.y} C${sp.x},${my} ${tp.x},${my} ${tp.x},${tp.y}`}
                              fill="none"
                              stroke={hit ? '#D97706' : '#64748B'}
                              strokeOpacity={hit ? 0.92 : 0.45}
                              strokeWidth={hit ? 2 : 1.3}
                              strokeDasharray={hit ? '5 3' : undefined}
                            />
                            <text x={mx} y={my - 3} textAnchor="middle" fontSize={8.5} fontWeight={600} fill={hit ? '#B45309' : '#64748B'}>{l.relation}</text>
                          </g>
                        );
                      })}
                      {active.blocks.map((b) => {
                        const p = svgLayout.pos.get(b.id);
                        if (!p) return null;
                        const cat = CUSTOM_BLOCK_CATEGORIES.find((c) => c.id === b.category);
                        const isOrigin = simResult?.originId === b.id;
                        const isImp = simResult?.impactedIds.includes(b.id);
                        return (
                          <g
                            key={b.id}
                            transform={`translate(${p.x - svgLayout.cardW / 2},${p.y - svgLayout.cardH / 2})`}
                            onClick={() => { setFaultOrigin(b.id); setTab('simulate'); }}
                            className="cursor-pointer"
                          >
                            <rect
                              width={svgLayout.cardW}
                              height={svgLayout.cardH}
                              rx={10}
                              fill="#FFFFFF"
                              stroke={isOrigin ? '#DC2626' : isImp ? '#D97706' : cat?.color ?? '#0071E3'}
                              strokeWidth={isOrigin ? 2.4 : 1.4}
                            />
                            <circle cx={14} cy={19} r={4} fill={cat?.color ?? '#0071E3'} />
                            <text x={24} y={22} fontSize={10.5} fontWeight={700} fill="#0F172A">
                              {b.label.length > 20 ? `${b.label.slice(0, 19)}…` : b.label}
                            </text>
                            <text x={14} y={39} fontSize={9} fill="#64748B">
                              {cat?.label ?? b.category} · {b.criticality}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                </div>
              )}

              {tab === 'blocks' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Add Block */}
                  <form onSubmit={handleAddBlock} className="rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white/75 dark:bg-white/[0.04] p-4 space-y-2.5">
                    <h3 className="text-[13px] font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {lang === 'id' ? 'Tambah Blok Kategori' : 'Add Architecture Block'}
                    </h3>
                    <input
                      value={bLabel}
                      onChange={(e) => setBLabel(e.target.value)}
                      placeholder="e.g., Inline Ozone Sensor, ERP Cost Ledger..."
                      className="w-full rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-3 py-2 text-[12.5px] text-[#1D1D1F] dark:text-[#F5F5F7]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={bCat}
                        onChange={(e) => setBCat(e.target.value as CustomBlockCategory)}
                        className="rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-2.5 py-2 text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7]"
                      >
                        {CUSTOM_BLOCK_CATEGORIES.map((c) => (
                          <option key={c.id} value={c.id}>{lang === 'id' ? c.labelId : c.label}</option>
                        ))}
                      </select>
                      <select
                        value={bCrit}
                        onChange={(e) => setBCrit(e.target.value as typeof bCrit)}
                        className="rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-2.5 py-2 text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7]"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>
                    <input
                      value={bSys}
                      onChange={(e) => setBSys(e.target.value)}
                      placeholder="Source System / Tool (optional)"
                      className="w-full rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-3 py-2 text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7]"
                    />
                    <button type="submit" className="inline-flex items-center gap-1.5 rounded-full bg-[#0071E3] px-4 py-1.5 text-[12px] font-semibold text-white hover:bg-[#0077ED] cursor-pointer">
                      <Plus className="h-3.5 w-3.5" /> Add Block
                    </button>
                  </form>

                  {/* Add Link */}
                  <form onSubmit={handleAddLink} className="rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white/75 dark:bg-white/[0.04] p-4 space-y-2.5">
                    <h3 className="text-[13px] font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {lang === 'id' ? 'Hubungkan Antar Blok' : 'Connect Two Blocks'}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <select value={lSrc} onChange={(e) => setLSrc(e.target.value)} className="rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-2 py-2 text-[11.5px] text-[#1D1D1F] dark:text-[#F5F5F7]">
                        {active.blocks.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
                      </select>
                      <select value={lRel} onChange={(e) => setLRel(e.target.value as CustomLinkRelation)} className="rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-2 py-2 text-[11.5px] text-[#1D1D1F] dark:text-[#F5F5F7]">
                        {RELATIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                      <select value={lTgt} onChange={(e) => setLTgt(e.target.value)} className="rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-2 py-2 text-[11.5px] text-[#1D1D1F] dark:text-[#F5F5F7]">
                        {active.blocks.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
                      </select>
                    </div>
                    <button type="submit" className="inline-flex items-center gap-1.5 rounded-full bg-[#1D1D1F] dark:bg-white dark:text-[#0B0B0D] px-4 py-1.5 text-[12px] font-semibold text-white cursor-pointer">
                      <Plus className="h-3.5 w-3.5" /> Wire Link
                    </button>
                  </form>

                  {/* Block List */}
                  <div className="lg:col-span-2 divide-y divide-black/[0.06] dark:divide-white/[0.08] rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white/70 dark:bg-white/[0.03] overflow-hidden">
                    {active.blocks.map((b) => {
                      const cat = CUSTOM_BLOCK_CATEGORIES.find((c) => c.id === b.category);
                      return (
                        <div key={b.id} className="flex items-center justify-between gap-2 px-4 py-2.5 text-[12px]">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: cat?.color }} />
                            <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] truncate">{b.label}</span>
                            <span className="text-[10.5px] text-[#6E6E73] dark:text-[#98989D]">{cat?.label} · {b.criticality}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => updateActive((p) => ({
                              ...p,
                              blocks: p.blocks.filter((x) => x.id !== b.id),
                              links: p.links.filter((l) => l.sourceId !== b.id && l.targetId !== b.id),
                            }))}
                            className="text-[#6E6E73] hover:text-[#D70015] cursor-pointer"
                            aria-label={`Remove ${b.label}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {tab === 'import' && (
                <div className="space-y-4 max-w-2xl">
                  <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-black/[0.16] dark:border-white/[0.2] bg-white/60 dark:bg-white/[0.03] px-6 py-10 text-center cursor-pointer hover:border-[#0071E3] transition-colors">
                    <Upload className="h-7 w-7 text-[#0071E3] mb-2" />
                    <div className="text-[13.5px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {lang === 'id' ? 'Upload File CSV, TSV, atau JSON Data Pabrik' : 'Upload Real Factory CSV, TSV, or JSON Sheet'}
                    </div>
                    <div className="mt-1 text-[11.5px] text-[#6E6E73] dark:text-[#98989D]">
                      Processed 100% locally in your browser. Zero upload to external servers.
                    </div>
                    <input
                      type="file"
                      accept=".csv,.tsv,.json,.txt"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e.target.files?.[0])}
                    />
                  </label>

                  {importMsg && (
                    <div className="rounded-xl bg-[#0071E3]/10 px-3.5 py-2 text-[12px] font-medium text-[#005BB5] dark:text-[#64D2FF]">
                      {importMsg}
                    </div>
                  )}

                  {importPreview && (
                    <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.04] p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-[12.5px] font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
                          Pick column to spawn Data Source blocks:
                        </div>
                        <div className="flex items-center gap-2">
                          <select value={importCol} onChange={(e) => setImportCol(e.target.value)} className="rounded-lg border border-black/[0.12] dark:border-white/[0.15] bg-white dark:bg-[#1C1C1E] px-2.5 py-1 text-[12px]">
                            {importPreview.headers.map((h) => <option key={h} value={h}>{h}</option>)}
                          </select>
                          <button type="button" onClick={handleSpawnFromImport} className="rounded-full bg-[#0071E3] px-3.5 py-1 text-[11.5px] font-semibold text-white cursor-pointer">
                            Add to Blueprint
                          </button>
                        </div>
                      </div>
                      <div className="overflow-x-auto text-[11px]">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-black/[0.08] dark:border-white/[0.1]">
                              {importPreview.headers.slice(0, 6).map((h) => (
                                <th key={h} className="py-1.5 pr-3 font-semibold text-[#6E6E73] dark:text-[#98989D]">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {importPreview.rows.slice(0, 5).map((r, i) => (
                              <tr key={i} className="border-b border-black/[0.04] dark:border-white/[0.06]">
                                {importPreview.headers.slice(0, 6).map((h) => (
                                  <td key={h} className="py-1.5 pr-3 text-[#1D1D1F] dark:text-[#E5E5EA] truncate max-w-[140px]">{r[h]}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {tab === 'simulate' && simResult && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-[#6E6E73] dark:text-[#98989D]">Target Block to Stress-Test</label>
                      <select value={faultOrigin} onChange={(e) => setFaultOrigin(e.target.value)} className="mt-1 w-full rounded-xl border border-black/[0.1] dark:border-white/[0.15] bg-white dark:bg-[#1C1C1E] px-3 py-2 text-[12.5px]">
                        {active.blocks.map((b) => <option key={b.id} value={b.id}>{b.label} ({b.criticality})</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-[#6E6E73] dark:text-[#98989D]">Failure Scenario</label>
                      <select value={faultType} onChange={(e) => setFaultType(e.target.value as FaultSimulationType)} className="mt-1 w-full rounded-xl border border-black/[0.1] dark:border-white/[0.15] bg-white dark:bg-[#1C1C1E] px-3 py-2 text-[12.5px]">
                        {FAULTS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.04] p-3.5">
                      <div className="text-[10.5px] font-medium text-[#6E6E73] dark:text-[#98989D]">Sovereignty Score</div>
                      <div className="text-2xl font-bold tabular-nums text-[#0071E3] dark:text-[#409CFF]">{simResult.sovereigntyScore}/100</div>
                    </div>
                    <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.04] p-3.5">
                      <div className="text-[10.5px] font-medium text-[#6E6E73] dark:text-[#98989D]">Blast Radius</div>
                      <div className="text-2xl font-bold tabular-nums text-[#D97706]">{simResult.blastRatioPct}%</div>
                    </div>
                    <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.04] p-3.5">
                      <div className="text-[10.5px] font-medium text-[#6E6E73] dark:text-[#98989D]">Tiers Impacted</div>
                      <div className="text-2xl font-bold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">{simResult.tiersHit.length}/4</div>
                    </div>
                    <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.04] p-3.5">
                      <div className="text-[10.5px] font-medium text-[#6E6E73] dark:text-[#98989D]">Blind Spots</div>
                      <div className="text-2xl font-bold tabular-nums text-[#D70015] dark:text-[#FF6961]">{simResult.blindSpots.length}</div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.08] px-4 py-3 text-[12.5px] text-[#7C2D12] dark:text-[#FCD34D] flex items-start gap-2.5">
                    <Play className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{simResult.summary}</span>
                  </div>

                  {simResult.blindSpots.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#D70015] dark:text-[#FF6961] flex items-center gap-1.5">
                        <AlertTriangle className="h-3.5 w-3.5" /> Blind Spots Found
                      </div>
                      {simResult.blindSpots.map((bs, i) => (
                        <div key={i} className="rounded-xl bg-rose-500/10 px-3 py-2 text-[12px] text-rose-800 dark:text-rose-200">{bs}</div>
                      ))}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E6E73] dark:text-[#98989D]">Recommended Hardening Actions</div>
                    <ul className="list-disc pl-5 space-y-1 text-[12.5px] text-[#1D1D1F] dark:text-[#E5E5EA]">
                      {simResult.recommendations.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
