import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Compass,
  Copy,
  Download,
  Edit3,
  FilePlus2,
  Play,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import PptxGenJS from 'pptxgenjs';
import type { SovereigntyFusionReport } from '../engine/sovereigntyFusion';
import type { RemediationAction } from '../utils/storage';
import { loadJsonStore, saveJsonStore } from '../utils/storage';
import { INDUSTRIAL_SCENARIOS } from '../data/scenarios';
import { runScenarioCalculation } from '../engine/analyticsEngine';

export type SlideLayout = 'hero' | 'kpi' | 'bullets' | 'scenario' | 'actions';

export interface CustomSlide {
  id: string;
  layout: SlideLayout;
  eyebrow: string;
  title: string;
  body: string;
  bullets: string[];
  accent: string;
  scenarioId?: string;
  notes?: string;
}

export interface CustomDeck {
  id: string;
  name: string;
  description: string;
  updatedAt: string;
  slides: CustomSlide[];
}

interface CustomPresentationBuilderProps {
  open: boolean;
  report: SovereigntyFusionReport;
  actions: Record<string, RemediationAction>;
  onJumpToCanvas: (nodeIds?: string[]) => void;
  onClose: () => void;
}

function makeTemplates(
  report: SovereigntyFusionReport,
  actions: Record<string, RemediationAction>
): CustomDeck[] {
  const actionList = Object.values(actions);
  const mitigated = actionList.filter((a) => a.status === 'mitigated').length;
  const openCount = actionList.filter((a) => a.status !== 'mitigated').length;
  const now = new Date().toISOString();

  return [
    {
      id: 'TPL-BOARD',
      name: 'Boardroom Executive Review',
      description: '6-slide director briefing covering architecture, collisions, SPOFs & governance.',
      updatedAt: now,
      slides: [
        {
          id: 'b-1',
          layout: 'hero',
          eyebrow: 'Executive Data Sovereignty Briefing',
          title: 'One Truth Across Shop Floor, Top Floor & Business.',
          body: `Unifying ${report.totalEntities.toLocaleString()} canonical entities, ${report.totalEdges.toLocaleString()} semantic links, and ${report.totalScenarios} cross-divisional investigations.`,
          bullets: [],
          accent: '#409CFF',
        },
        {
          id: 'b-2',
          layout: 'kpi',
          eyebrow: 'Blueprint Scale & Coverage',
          title: 'Lean Canonical Architecture',
          body: 'Live counts computed directly from the factory knowledge graph.',
          bullets: [
            `${report.totalEntities.toLocaleString()}|Canonical Entities`,
            `${report.totalEdges.toLocaleString()}|Semantic Links`,
            `${report.totalScenarios}|Industrial Scenarios`,
            `${report.totalCollisions}|Truth Collisions`,
          ],
          accent: '#409CFF',
        },
        {
          id: 'b-3',
          layout: 'bullets',
          eyebrow: 'Forensic Truth Collisions',
          title: 'Where Factory Systems Disagree',
          body: 'Priority conflicts requiring timestamp, unit, or ownership alignment.',
          bullets: report.truthCollisions
            .slice(0, 4)
            .map((c) => `${c.id} · ${c.title}: ${c.evidenceSummary}`),
          accent: '#FF6961',
        },
        {
          id: 'b-4',
          layout: 'scenario',
          eyebrow: 'Live Scenario Spotlight',
          title: 'RO-02 Fouling vs Water Ratio Cost',
          body: 'Interactive deterministic calculation attached from the Scenario Lab.',
          bullets: [],
          accent: '#FFD60A',
          scenarioId: 'SC-001',
        },
        {
          id: 'b-5',
          layout: 'bullets',
          eyebrow: 'Single Points of Failure',
          title: 'Top Critical Nodes to Harden First',
          body: 'Ranked by downstream dependency blast radius across divisions.',
          bullets: report.spofBlindSpots
            .slice(0, 5)
            .map((s) => `${s.label} (Index ${s.criticalityIndex}): ${s.recommendedFix}`),
          accent: '#FF9F0A',
        },
        {
          id: 'b-6',
          layout: 'actions',
          eyebrow: 'Governance Accountability',
          title: 'From Diagnosis to Action Closure',
          body: `${mitigated} mitigated · ${openCount} open/in-progress tracked inside the persistent Action Tracker.`,
          bullets: [],
          accent: '#30D158',
        },
      ],
    },
    {
      id: 'TPL-SHIFT',
      name: 'Daily Shift Handover Deck',
      description: 'Short 4-slide briefing for Line Supervisors & Plant Leads.',
      updatedAt: now,
      slides: [
        {
          id: 's-1',
          layout: 'hero',
          eyebrow: 'Morning / Shift Change Stand-Up',
          title: 'Operational Focus & Handover Readiness',
          body: 'Review top downtime, quality holds, and pending maintenance checks before starting the line.',
          bullets: [],
          accent: '#30D158',
        },
        {
          id: 's-2',
          layout: 'scenario',
          eyebrow: 'Priority Line Issue',
          title: 'Fill Volume / Cap Torque Check',
          body: 'Verify inline Cpk before ramping up to full bottling speed.',
          bullets: [],
          accent: '#409CFF',
          scenarioId: 'SC-004',
        },
        {
          id: 's-3',
          layout: 'bullets',
          eyebrow: 'Supervisor Checklist',
          title: 'Top 4 Checks Before Line Release',
          body: 'Confirm physical evidence directly on HMI/SCADA and clipboard.',
          bullets: [
            'Verify NTP clock sync across PLC, SCADA & LIMS (< 2s drift)',
            'Confirm RO-02 ΔP and permeate conductivity inside spec',
            'Reconcile yesterday HMI counter vs WMS pallet scan',
            'Escalate any unclosed safety or QA hold immediately',
          ],
          accent: '#FFD60A',
        },
        {
          id: 's-4',
          layout: 'actions',
          eyebrow: 'Shift Action Ownership',
          title: 'Open Items Carried Forward',
          body: `${openCount} active items require owner confirmation this shift.`,
          bullets: [],
          accent: '#FF9F0A',
        },
      ],
    },
    {
      id: 'TPL-QA',
      name: 'Quality & Food-Safety Audit',
      description: 'BPOM / SNI / GMP readiness & traceability walkthrough.',
      updatedAt: now,
      slides: [
        {
          id: 'q-1',
          layout: 'hero',
          eyebrow: 'QA/QC & Regulatory Readiness',
          title: 'Batch Traceability & Zero Recall Discipline',
          body: 'End-to-end linkage from raw water/material lot to shipped customer pallet.',
          bullets: [],
          accent: '#0A84FF',
        },
        {
          id: 'q-2',
          layout: 'scenario',
          eyebrow: 'Traceability Drill',
          title: 'Customer Complaint Genealogy Traceback',
          body: 'Confirm recall scope can be isolated in minutes rather than days.',
          bullets: [],
          accent: '#FF6961',
          scenarioId: 'SC-008',
        },
        {
          id: 'q-3',
          layout: 'bullets',
          eyebrow: 'Critical Control Gates',
          title: 'Non-Negotiable Verification Rules',
          body: 'Every release lot must pass independent Lab + OT proof.',
          bullets: [
            'Zero manual overrides on UV/Ozone disinfection interlocks',
            'Supplier COA matched to physical pallet lot barcode',
            'CIP final rinse conductivity & swab signed off by QC',
            'Retained samples indexed by production order & shift',
          ],
          accent: '#30D158',
        },
      ],
    },
    {
      id: 'TPL-MAINT',
      name: 'Reliability & Maintenance Plan',
      description: 'MTBF, PM backlog, and top downtime Pareto review.',
      updatedAt: now,
      slides: [
        {
          id: 'm-1',
          layout: 'hero',
          eyebrow: 'Maintenance & Asset Care',
          title: 'Stop Firefighting. Predict Wear-Out Early.',
          body: 'Connect CMMS breakdown history with live machine pressure, torque, and energy signals.',
          bullets: [],
          accent: '#FF9F0A',
        },
        {
          id: 'm-2',
          layout: 'scenario',
          eyebrow: 'Pareto Bottleneck',
          title: 'Micro-Stop & Energy Efficiency Review',
          body: 'Prioritize the top 2 failure modes driving 80% of lost cases.',
          bullets: [],
          accent: '#FFD60A',
          scenarioId: 'SC-006',
        },
        {
          id: 'm-3',
          layout: 'bullets',
          eyebrow: 'Weekly PM Priorities',
          title: 'Preventive Actions With Fastest Payback',
          body: 'Protect critical equipment before unplanned outage hits revenue.',
          bullets: [
            'Replace high-wear capper chuck springs before torque drift',
            'Fix compressed air ultrasonic leaks during weekend idle',
            'Compare OEM vs third-party spare failure intervals (Weibull)',
            'Lock safety LOTO verification inside digital work order',
          ],
          accent: '#409CFF',
        },
      ],
    },
    {
      id: 'TPL-COST',
      name: 'CFO Margin & Energy Bridge',
      description: 'Cost per 1,000 bottles, electricity peak shifting & claims control.',
      updatedAt: now,
      slides: [
        {
          id: 'c-1',
          layout: 'hero',
          eyebrow: 'Finance & Cost Sovereignty',
          title: 'Every Sensor Drift Is a Margin Variance.',
          body: 'Link kWh, water ratio, scrap, and freight directly to order-level net profit.',
          bullets: [],
          accent: '#30D158',
        },
        {
          id: 'c-2',
          layout: 'kpi',
          eyebrow: 'Cost & Risk Lens',
          title: 'Key Exposure Counters',
          body: 'Live architecture metrics anchoring monthly close reconciliation.',
          bullets: [
            `${report.totalEntities.toLocaleString()}|Audited Entities`,
            `${report.totalCollisions}|System Gaps`,
            `${report.spofBlindSpots.length}|SPOF Risks`,
            `${report.totalScenarios}|Margin Cases`,
          ],
          accent: '#30D158',
        },
        {
          id: 'c-3',
          layout: 'bullets',
          eyebrow: 'Fast Zero-CapEx Wins',
          title: 'Rupiah Savings Playbook',
          body: 'Immediate operational levers feeding directly into EBITDA.',
          bullets: [
            'Shift RO/chiller load out of PLN WBP peak tariff hours',
            'Close MES vs ERP finished-goods count gap below 0.5%',
            'Eliminate unbilled scrap & hidden carton/label damage',
            'Gate customer discounts by net margin after freight & claims',
          ],
          accent: '#FFD60A',
        },
      ],
    },
  ];
}

function downloadFile(filename: string, text: string, mime: string) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const CustomPresentationBuilder: React.FC<CustomPresentationBuilderProps> = ({
  open,
  report,
  actions,
  onJumpToCanvas,
  onClose,
}) => {
  const templates = useMemo(() => makeTemplates(report, actions), [report, actions]);
  const [customDecks, setCustomDecks] = useState<CustomDeck[]>(() =>
    loadJsonStore<CustomDeck[]>('customDecks', [])
  );
  const [activeDeckId, setActiveDeckId] = useState<string>('TPL-BOARD');
  const [draftDeck, setDraftDeck] = useState<CustomDeck | null>(null);
  const [mode, setMode] = useState<'present' | 'edit'>('present');
  const [slideIdx, setSlideIdx] = useState(0);
  const [savedToast, setSavedToast] = useState(false);
  const [exportingPptx, setExportingPptx] = useState(false);
  const [importError, setImportError] = useState('');

  const allDecks = useMemo(() => [...templates, ...customDecks], [templates, customDecks]);
  const currentDeck = draftDeck ?? allDecks.find((d) => d.id === activeDeckId) ?? templates[0];
  const slides = currentDeck.slides;
  const safeIdx = Math.min(Math.max(0, slideIdx), Math.max(0, slides.length - 1));
  const activeSlide = slides[safeIdx];

  useEffect(() => {
    if (!open || mode !== 'present') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setSlideIdx((s) => Math.min(slides.length - 1, s + 1));
      } else if (e.key === 'ArrowLeft') {
        setSlideIdx((s) => Math.max(0, s - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, mode, slides.length, onClose]);

  if (!open) return null;

  const ensureEditableDeck = (): CustomDeck => {
    if (draftDeck) return draftDeck;
    const isCustom = customDecks.some((d) => d.id === currentDeck.id);
    const copy: CustomDeck = {
      ...currentDeck,
      id: isCustom ? currentDeck.id : `DECK-${Date.now()}`,
      name: isCustom ? currentDeck.name : `${currentDeck.name} (Custom)`,
      slides: currentDeck.slides.map((s) => ({ ...s, bullets: [...s.bullets] })),
    };
    setDraftDeck(copy);
    return copy;
  };

  const updateSlide = (patch: Partial<CustomSlide>) => {
    const deck = ensureEditableDeck();
    const nextSlides = deck.slides.map((s, i) => (i === safeIdx ? { ...s, ...patch } : s));
    setDraftDeck({ ...deck, slides: nextSlides, updatedAt: new Date().toISOString() });
  };

  const addSlide = () => {
    const deck = ensureEditableDeck();
    const next: CustomSlide = {
      id: `sl-${Date.now()}`,
      layout: 'bullets',
      eyebrow: 'Custom Topic',
      title: 'New Discussion Slide',
      body: 'Summarize key facts, risks, or decisions for the team.',
      bullets: ['Key observation #1', 'Key action owner & deadline'],
      accent: '#409CFF',
    };
    const nextSlides = [...deck.slides];
    nextSlides.splice(safeIdx + 1, 0, next);
    setDraftDeck({ ...deck, slides: nextSlides, updatedAt: new Date().toISOString() });
    setSlideIdx(safeIdx + 1);
  };

  const duplicateSlide = () => {
    const deck = ensureEditableDeck();
    const dup: CustomSlide = {
      ...deck.slides[safeIdx],
      id: `sl-${Date.now()}`,
      bullets: [...deck.slides[safeIdx].bullets],
    };
    const nextSlides = [...deck.slides];
    nextSlides.splice(safeIdx + 1, 0, dup);
    setDraftDeck({ ...deck, slides: nextSlides, updatedAt: new Date().toISOString() });
    setSlideIdx(safeIdx + 1);
  };

  const deleteSlide = () => {
    const deck = ensureEditableDeck();
    if (deck.slides.length <= 1) return;
    const nextSlides = deck.slides.filter((_, i) => i !== safeIdx);
    setDraftDeck({ ...deck, slides: nextSlides, updatedAt: new Date().toISOString() });
    setSlideIdx(Math.max(0, safeIdx - 1));
  };

  const moveSlide = (delta: -1 | 1) => {
    const target = safeIdx + delta;
    if (target < 0 || target >= slides.length) return;
    const deck = ensureEditableDeck();
    const arr = [...deck.slides];
    const [item] = arr.splice(safeIdx, 1);
    arr.splice(target, 0, item);
    setDraftDeck({ ...deck, slides: arr, updatedAt: new Date().toISOString() });
    setSlideIdx(target);
  };

  const saveDeck = () => {
    const deck = ensureEditableDeck();
    const saved: CustomDeck = { ...deck, updatedAt: new Date().toISOString() };
    const exists = customDecks.some((d) => d.id === saved.id);
    const nextList = exists
      ? customDecks.map((d) => (d.id === saved.id ? saved : d))
      : [saved, ...customDecks];
    setCustomDecks(nextList);
    saveJsonStore('customDecks', nextList);
    setActiveDeckId(saved.id);
    setDraftDeck(saved);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  const deleteCustomDeck = (id: string) => {
    const nextList = customDecks.filter((d) => d.id !== id);
    setCustomDecks(nextList);
    saveJsonStore('customDecks', nextList);
    setActiveDeckId('TPL-BOARD');
    setDraftDeck(null);
    setSlideIdx(0);
  };

  const exportMarkdown = () => {
    const md = [
      `# ${currentDeck.name}`,
      `> ${currentDeck.description}`,
      '',
      ...currentDeck.slides.flatMap((s, i) => [
        `---`,
        `## Slide ${i + 1}: ${s.title}`,
        `*${s.eyebrow}*`,
        '',
        s.body,
        ...(s.bullets.length ? ['', ...s.bullets.map((b) => `- ${b}`)] : []),
        ...(s.scenarioId ? ['', `Linked Scenario: **${s.scenarioId}**`] : []),
        '',
      ]),
    ].join('\n');
    downloadFile(`${currentDeck.name.toLowerCase().replace(/\s+/g, '-')}.md`, md, 'text/markdown;charset=utf-8');
  };

  const exportJson = () => {
    downloadFile(
      `${currentDeck.name.toLowerCase().replace(/\s+/g, '-')}.json`,
      JSON.stringify(currentDeck, null, 2),
      'application/json'
    );
  };

  const createBlankDeck = () => {
    const blank: CustomDeck = {
      id: `DECK-${Date.now()}`,
      name: 'Untitled Presentation',
      description: 'Custom presentation created from blank.',
      updatedAt: new Date().toISOString(),
      slides: [
        {
          id: `sl-${Date.now()}-1`,
          layout: 'hero',
          eyebrow: 'Presentation Title',
          title: 'Your Headline Goes Here',
          body: 'Click any field in the Slide Editor to customize your presentation and export it as an editable PowerPoint (.pptx).',
          bullets: [],
          accent: '#409CFF',
          notes: '',
        },
        {
          id: `sl-${Date.now()}-2`,
          layout: 'bullets',
          eyebrow: 'Key Points',
          title: 'Summary & Next Steps',
          body: 'Edit bullets below or change the slide layout to KPI, Scenario, or Actions.',
          bullets: ['First finding or decision', 'Second priority action & owner'],
          accent: '#30D158',
          notes: '',
        },
      ],
    };
    setDraftDeck(blank);
    setSlideIdx(0);
    setMode('edit');
  };

  const handleImportDeckJson = async (file: File | undefined) => {
    if (!file) return;
    setImportError('');
    try {
      const raw = JSON.parse(await file.text()) as Partial<CustomDeck>;
      if (!raw || !Array.isArray(raw.slides) || raw.slides.length === 0) {
        setImportError('Invalid deck JSON file.');
        return;
      }
      const imported: CustomDeck = {
        id: `DECK-${Date.now()}`,
        name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : file.name.replace(/\.json$/i, ''),
        description: typeof raw.description === 'string' ? raw.description : 'Imported custom deck',
        updatedAt: new Date().toISOString(),
        slides: raw.slides.map((s, idx) => ({
          id: s.id || `imp-${Date.now()}-${idx}`,
          layout: (['hero', 'kpi', 'bullets', 'scenario', 'actions'].includes(s.layout) ? s.layout : 'bullets') as SlideLayout,
          eyebrow: String(s.eyebrow ?? ''),
          title: String(s.title ?? `Slide ${idx + 1}`),
          body: String(s.body ?? ''),
          bullets: Array.isArray(s.bullets) ? s.bullets.map(String) : [],
          accent: typeof s.accent === 'string' ? s.accent : '#409CFF',
          scenarioId: s.scenarioId,
          notes: typeof s.notes === 'string' ? s.notes : '',
        })),
      };
      const nextList = [imported, ...customDecks];
      setCustomDecks(nextList);
      saveJsonStore('customDecks', nextList);
      setActiveDeckId(imported.id);
      setDraftDeck(imported);
      setSlideIdx(0);
      setMode('edit');
    } catch {
      setImportError('Could not read JSON deck file.');
    }
  };

  const exportPptx = async () => {
    setExportingPptx(true);
    try {
      const pptx = new PptxGenJS();
      pptx.layout = 'LAYOUT_WIDE';
      pptx.title = currentDeck.name;
      pptx.author = 'FACTORY';
      pptx.subject = currentDeck.description;

      const stripHash = (hex: string) => hex.replace(/^#/, '') || '409CFF';

      for (const s of currentDeck.slides) {
        const slide = pptx.addSlide();
        const accent = stripHash(s.accent || '#409CFF');
        slide.background = { color: '0B0B0D' };
        slide.addShape(pptx.ShapeType.rect, {
          x: 0,
          y: 0,
          w: 0.14,
          h: 7.5,
          fill: { color: accent },
        });
        slide.addText((s.eyebrow || '').toUpperCase(), {
          x: 0.7,
          y: 0.65,
          w: 11.8,
          h: 0.35,
          fontSize: 11,
          bold: true,
          color: accent,
        });
        slide.addText(s.title || 'Untitled Slide', {
          x: 0.7,
          y: 1.05,
          w: 11.8,
          h: 1.0,
          fontSize: s.layout === 'hero' ? 38 : 28,
          bold: true,
          color: 'F5F5F7',
        });
        if (s.body) {
          slide.addText(s.body, {
            x: 0.7,
            y: s.layout === 'hero' ? 2.35 : 2.05,
            w: 11.2,
            h: 1.0,
            fontSize: s.layout === 'hero' ? 16 : 13,
            color: 'AEAEB2',
          });
        }

        if (s.layout === 'kpi') {
          const items = s.bullets.filter((b) => b.trim());
          items.slice(0, 4).forEach((raw, idx) => {
            const [val, lbl] = raw.split('|');
            const x = 0.7 + idx * 3.05;
            slide.addShape(pptx.ShapeType.roundRect, {
              x,
              y: 3.35,
              w: 2.75,
              h: 1.75,
              fill: { color: '18181D' },
              line: { color: accent, width: 1 },
            });
            slide.addText(val?.trim() ?? raw, {
              x: x + 0.2,
              y: 3.65,
              w: 2.35,
              h: 0.75,
              fontSize: 28,
              bold: true,
              color: idx === 2 ? accent : 'F5F5F7',
            });
            slide.addText(lbl?.trim() ?? '', {
              x: x + 0.2,
              y: 4.45,
              w: 2.35,
              h: 0.45,
              fontSize: 12,
              color: '8E8E93',
            });
          });
        } else if (s.layout === 'bullets') {
          const pts = s.bullets.filter((b) => b.trim());
          pts.slice(0, 8).forEach((pt, idx) => {
            const col = idx % 2;
            const row = Math.floor(idx / 2);
            const x = 0.7 + col * 6.0;
            const y = 3.15 + row * 1.0;
            slide.addShape(pptx.ShapeType.roundRect, {
              x,
              y,
              w: 5.7,
              h: 0.82,
              fill: { color: '18181D' },
              line: { color: '2E2E36', width: 0.75 },
            });
            slide.addText(`0${idx + 1}  ${pt}`, {
              x: x + 0.2,
              y: y + 0.12,
              w: 5.3,
              h: 0.58,
              fontSize: 12,
              color: 'F5F5F7',
              valign: 'middle',
            });
          });
        } else if (s.layout === 'scenario' && s.scenarioId) {
          const sc = INDUSTRIAL_SCENARIOS.find((x) => x.id === s.scenarioId);
          if (sc) {
            const run = runScenarioCalculation(sc);
            slide.addShape(pptx.ShapeType.roundRect, {
              x: 0.7,
              y: 3.15,
              w: 11.8,
              h: 2.5,
              fill: { color: '18181D' },
              line: { color: accent, width: 1.2 },
            });
            slide.addText(`${sc.id} · ${sc.category}\n${sc.question}`, {
              x: 1.0,
              y: 3.4,
              w: 7.5,
              h: 1.0,
              fontSize: 15,
              bold: true,
              color: 'F5F5F7',
            });
            slide.addText(`${run.headlineMetric.value} ${run.headlineMetric.unit}\n${run.headlineMetric.deltaLabel}`, {
              x: 8.7,
              y: 3.4,
              w: 3.5,
              h: 1.0,
              fontSize: 22,
              bold: true,
              color: accent,
              align: 'right',
            });
            slide.addText(run.interpretation, {
              x: 1.0,
              y: 4.55,
              w: 11.2,
              h: 0.9,
              fontSize: 12,
              color: 'D1D1D6',
            });
          }
        } else if (s.layout === 'actions') {
          const acts = Object.values(actions);
          const stats = [
            { label: 'Mitigated', val: acts.filter((a) => a.status === 'mitigated').length, color: '30D158' },
            { label: 'In Progress', val: acts.filter((a) => a.status === 'in_progress' || a.status === 'assigned').length, color: 'FFD60A' },
            { label: 'Open / Blocked', val: acts.filter((a) => a.status === 'open' || a.status === 'blocked').length, color: 'FF6961' },
          ];
          stats.forEach((st, idx) => {
            const x = 0.7 + idx * 4.0;
            slide.addShape(pptx.ShapeType.roundRect, {
              x,
              y: 3.25,
              w: 3.65,
              h: 1.9,
              fill: { color: '18181D' },
              line: { color: st.color, width: 1.2 },
            });
            slide.addText(String(st.val), {
              x: x + 0.25,
              y: 3.55,
              w: 3.15,
              h: 0.85,
              fontSize: 36,
              bold: true,
              color: st.color,
            });
            slide.addText(st.label, {
              x: x + 0.25,
              y: 4.45,
              w: 3.15,
              h: 0.45,
              fontSize: 14,
              color: 'AEAEB2',
            });
          });
        }

        if (s.notes && s.notes.trim()) {
          slide.addNotes(s.notes.trim());
        }
      }

      const slug = currentDeck.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'presentation';
      await pptx.writeFile({ fileName: `${slug}.pptx` });
    } finally {
      setExportingPptx(false);
    }
  };

  const actionEntries = Object.values(actions);
  const mitigated = actionEntries.filter((a) => a.status === 'mitigated').length;
  const inProgress = actionEntries.filter((a) => a.status === 'in_progress' || a.status === 'assigned').length;
  const openItems = actionEntries.filter((a) => a.status === 'open' || a.status === 'blocked').length;

  const attachedScenario = activeSlide?.scenarioId
    ? INDUSTRIAL_SCENARIOS.find((s) => s.id === activeSlide.scenarioId)
    : undefined;
  const attachedRun = attachedScenario ? runScenarioCalculation(attachedScenario) : null;

  return (
    <div
      data-testid="boardroom-presentation"
      role="dialog"
      aria-modal="true"
      aria-label="Custom Presentation Builder"
      className="fixed inset-0 z-[60] flex flex-col bg-[#0B0B0D] text-[#F5F5F7] apple-fade-in"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 sm:px-8 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <select
            aria-label="Select presentation template or saved deck"
            value={draftDeck ? currentDeck.id : activeDeckId}
            onChange={(e) => {
              setActiveDeckId(e.target.value);
              setDraftDeck(null);
              setSlideIdx(0);
            }}
            className="max-w-[240px] rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white focus:outline-none"
          >
            <optgroup label="Ready-Made Templates" className="text-black">
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </optgroup>
            {customDecks.length > 0 && (
              <optgroup label="My Saved Decks" className="text-black">
                {customDecks.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
          <span className="hidden md:inline text-[11px] uppercase tracking-[0.12em] text-[#8E8E93] tabular-nums">
            {safeIdx + 1} / {slides.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex rounded-full bg-white/10 p-0.5 text-[11.5px] font-semibold">
            <button
              type="button"
              onClick={() => setMode('present')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 cursor-pointer ${
                mode === 'present' ? 'bg-[#0071E3] text-white' : 'text-[#AEAEB2] hover:text-white'
              }`}
            >
              <Play className="h-3 w-3" /> Present
            </button>
            <button
              type="button"
              onClick={() => setMode('edit')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 cursor-pointer ${
                mode === 'edit' ? 'bg-[#0071E3] text-white' : 'text-[#AEAEB2] hover:text-white'
              }`}
            >
              <Edit3 className="h-3 w-3" /> Customize
            </button>
          </div>

          <button
            type="button"
            data-testid="new-blank-deck-btn"
            onClick={createBlankDeck}
            className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold hover:bg-white/20 cursor-pointer"
          >
            <Plus className="h-3 w-3" /> Blank Deck
          </button>
          <label className="hidden sm:inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1.5 text-[11px] font-medium hover:bg-white/20 cursor-pointer">
            <Upload className="h-3 w-3" /> Import
            <input
              type="file"
              accept=".json"
              className="hidden"
              onChange={(e) => {
                void handleImportDeckJson(e.target.files?.[0]);
                e.currentTarget.value = '';
              }}
            />
          </label>
          <button
            type="button"
            data-testid="export-pptx-btn"
            disabled={exportingPptx}
            onClick={() => void exportPptx()}
            className="inline-flex items-center gap-1 rounded-full bg-[#FF9F0A]/25 border border-[#FF9F0A]/50 px-2.5 py-1.5 text-[11px] font-semibold text-[#FFD60A] hover:bg-[#FF9F0A]/35 disabled:opacity-50 cursor-pointer"
          >
            <Download className="h-3 w-3" /> {exportingPptx ? 'Exporting…' : 'PPTX'}
          </button>
          <button
            type="button"
            onClick={exportMarkdown}
            className="hidden md:inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1.5 text-[11px] font-medium hover:bg-white/20 cursor-pointer"
          >
            <Download className="h-3 w-3" /> MD
          </button>
          <button
            type="button"
            onClick={exportJson}
            className="hidden md:inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1.5 text-[11px] font-medium hover:bg-white/20 cursor-pointer"
          >
            <Download className="h-3 w-3" /> JSON
          </button>
          <button
            type="button"
            onClick={saveDeck}
            className="inline-flex items-center gap-1 rounded-full bg-[#30D158]/20 border border-[#30D158]/40 px-3 py-1.5 text-[11px] font-semibold text-[#30D158] hover:bg-[#30D158]/30 cursor-pointer"
          >
            <Save className="h-3 w-3" /> {savedToast ? 'Saved!' : 'Save'}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Exit presentation"
            className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-[11.5px] font-medium text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" /> Exit
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex flex-1 min-h-0 overflow-hidden flex-col lg:flex-row">
        {importError && (
          <div className="bg-[#FF6961]/20 border-b border-[#FF6961]/40 px-4 py-1.5 text-xs text-[#FF6961]">
            {importError}
          </div>
        )}
        {/* Left Slide Strip (in Edit mode) */}
        {mode === 'edit' && (
          <aside className="hidden lg:flex w-[220px] shrink-0 flex-col border-r border-white/10 bg-black/30 p-3 space-y-2 overflow-y-auto">
            <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[#8E8E93]">
              <span>Slides ({slides.length})</span>
              <button
                type="button"
                onClick={addSlide}
                className="inline-flex items-center gap-0.5 rounded bg-[#0071E3] px-1.5 py-0.5 text-[10px] font-semibold text-white cursor-pointer"
              >
                <Plus className="h-3 w-3" /> Add
              </button>
            </div>
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSlideIdx(i)}
                className={`w-full rounded-xl border p-2.5 text-left transition-colors cursor-pointer ${
                  i === safeIdx
                    ? 'border-[#0071E3] bg-[#0071E3]/15'
                    : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.08]'
                }`}
              >
                <div className="text-[9.5px] font-semibold uppercase text-[#8E8E93]">
                  {i + 1} · {s.layout}
                </div>
                <div className="mt-0.5 line-clamp-2 text-[11.5px] font-semibold leading-snug">
                  {s.title}
                </div>
              </button>
            ))}
            {customDecks.some((d) => d.id === currentDeck.id) && (
              <button
                type="button"
                onClick={() => deleteCustomDeck(currentDeck.id)}
                className="mt-auto inline-flex items-center justify-center gap-1 rounded-lg border border-[#FF6961]/40 py-1.5 text-[11px] font-semibold text-[#FF6961] hover:bg-[#FF6961]/15 cursor-pointer"
              >
                <Trash2 className="h-3 w-3" /> Delete Deck
              </button>
            )}
          </aside>
        )}

        {/* Center Slide Stage */}
        <div className="flex-1 flex items-center justify-center p-6 sm:p-12 overflow-y-auto">
          {activeSlide && (
            <div key={activeSlide.id} className="w-full max-w-[980px] space-y-6 apple-sheet-in">
              <div
                className="text-xs font-semibold uppercase tracking-[0.16em]"
                style={{ color: activeSlide.accent || '#409CFF' }}
              >
                {activeSlide.eyebrow}
              </div>

              {activeSlide.layout === 'hero' && (
                <>
                  <h1 className="text-4xl sm:text-6xl font-bold tracking-[-0.035em] leading-[1.06]">
                    {activeSlide.title}
                  </h1>
                  <p className="max-w-2xl text-lg text-[#AEAEB2] leading-relaxed">
                    {activeSlide.body}
                  </p>
                </>
              )}

              {activeSlide.layout === 'kpi' && (
                <>
                  <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em]">{activeSlide.title}</h2>
                  <p className="text-sm text-[#AEAEB2]">{activeSlide.body}</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 border-t border-white/15 pt-6">
                    {activeSlide.bullets.map((raw, i) => {
                      const [val, lbl] = raw.split('|');
                      return (
                        <div key={i}>
                          <div
                            className="text-3xl sm:text-5xl font-bold tabular-nums"
                            style={{ color: i === 2 ? activeSlide.accent : '#F5F5F7' }}
                          >
                            {val ?? raw}
                          </div>
                          <div className="mt-2 text-xs sm:text-sm text-[#8E8E93]">{lbl ?? ''}</div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {activeSlide.layout === 'bullets' && (
                <>
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em]">{activeSlide.title}</h2>
                  <p className="text-sm text-[#AEAEB2]">{activeSlide.body}</p>
                  <div className="grid sm:grid-cols-2 gap-3.5">
                    {activeSlide.bullets.map((b, i) => (
                      <div key={i} className="rounded-2xl border border-white/12 bg-white/[0.04] p-5 text-sm leading-relaxed">
                        <span className="mr-2 font-bold" style={{ color: activeSlide.accent }}>
                          0{i + 1}
                        </span>
                        {b}
                      </div>
                    ))}
                  </div>
                </>
              )}

              {activeSlide.layout === 'scenario' && (
                <>
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em]">{activeSlide.title}</h2>
                  <p className="text-sm text-[#AEAEB2]">{activeSlide.body}</p>
                  {attachedScenario && attachedRun ? (
                    <div className="rounded-2xl border border-white/15 bg-white/[0.05] p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#409CFF]">
                            {attachedScenario.id} · {attachedScenario.category}
                          </div>
                          <div className="text-xl font-bold">{attachedScenario.question}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-3xl font-bold tabular-nums" style={{ color: activeSlide.accent }}>
                            {attachedRun.headlineMetric.value} {attachedRun.headlineMetric.unit}
                          </div>
                          <div className="text-xs text-[#AEAEB2]">{attachedRun.headlineMetric.deltaLabel}</div>
                        </div>
                      </div>
                      <p className="text-sm text-[#D1D1D6]">{attachedRun.interpretation}</p>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-white/20 p-6 text-sm text-[#8E8E93]">
                      Pick any scenario ID in Customize mode to display live deterministic metrics here.
                    </div>
                  )}
                </>
              )}

              {activeSlide.layout === 'actions' && (
                <>
                  <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em]">{activeSlide.title}</h2>
                  <p className="text-sm text-[#AEAEB2]">{activeSlide.body}</p>
                  <div className="grid grid-cols-3 gap-6 border-t border-white/15 pt-6">
                    <div>
                      <div className="text-4xl font-bold tabular-nums text-[#30D158]">{mitigated}</div>
                      <div className="mt-1 text-sm text-[#8E8E93]">Mitigated</div>
                    </div>
                    <div>
                      <div className="text-4xl font-bold tabular-nums text-[#FFD60A]">{inProgress}</div>
                      <div className="mt-1 text-sm text-[#8E8E93]">In Progress / Assigned</div>
                    </div>
                    <div>
                      <div className="text-4xl font-bold tabular-nums text-[#FF6961]">{openItems}</div>
                      <div className="mt-1 text-sm text-[#8E8E93]">Open / Blocked</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onJumpToCanvas(report.spofBlindSpots.slice(0, 6).map((s) => s.nodeId));
                      onClose();
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-[#0071E3] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0077ED] cursor-pointer"
                  >
                    <Compass className="h-4 w-4" />
                    <span>Isolate Top SPOFs on Live Canvas</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Right Slide Inspector (in Edit mode — visible on ALL screen sizes!) */}
        {mode === 'edit' && activeSlide && (
          <aside className="flex w-full lg:w-[320px] max-h-[42vh] lg:max-h-none shrink-0 flex-col border-t lg:border-t-0 lg:border-l border-white/10 bg-[#121216] p-4 space-y-3 overflow-y-auto text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white flex items-center gap-1.5">
                <FilePlus2 className="h-3.5 w-3.5 text-[#409CFF]" /> Deck &amp; Slide Editor
              </span>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => moveSlide(-1)} title="Move Up" className="rounded bg-white/10 p-1 hover:bg-white/20 cursor-pointer"><ArrowUp className="h-3 w-3" /></button>
                <button type="button" onClick={() => moveSlide(1)} title="Move Down" className="rounded bg-white/10 p-1 hover:bg-white/20 cursor-pointer"><ArrowDown className="h-3 w-3" /></button>
                <button type="button" onClick={duplicateSlide} title="Duplicate Slide" className="rounded bg-white/10 p-1 hover:bg-white/20 cursor-pointer"><Copy className="h-3 w-3" /></button>
                <button type="button" onClick={deleteSlide} title="Delete Slide" className="rounded bg-[#FF6961]/20 p-1 text-[#FF6961] hover:bg-[#FF6961]/30 cursor-pointer"><Trash2 className="h-3 w-3" /></button>
              </div>
            </div>

            <label className="block space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-[#8E8E93]">Deck Name</span>
              <input
                type="text"
                value={currentDeck.name}
                onChange={(e) => setDraftDeck({ ...ensureEditableDeck(), name: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-white focus:border-[#409CFF] focus:outline-none"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-[#8E8E93]">Slide Layout</span>
              <select
                value={activeSlide.layout}
                onChange={(e) => updateSlide({ layout: e.target.value as SlideLayout })}
                className="w-full rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-white focus:border-[#409CFF] focus:outline-none"
              >
                <option value="hero" className="text-black">Hero Cover</option>
                <option value="kpi" className="text-black">KPI Strip (value|label)</option>
                <option value="bullets" className="text-black">Cards / Bullets</option>
                <option value="scenario" className="text-black">Live Scenario Embed</option>
                <option value="actions" className="text-black">Action Tracker Status</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-[#8E8E93]">Eyebrow</span>
              <input
                type="text"
                value={activeSlide.eyebrow}
                onChange={(e) => updateSlide({ eyebrow: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-white focus:border-[#409CFF] focus:outline-none"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-[#8E8E93]">Title</span>
              <input
                type="text"
                value={activeSlide.title}
                onChange={(e) => updateSlide({ title: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-white focus:border-[#409CFF] focus:outline-none"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-[#8E8E93]">Body</span>
              <textarea
                rows={3}
                value={activeSlide.body}
                onChange={(e) => updateSlide({ body: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-white focus:border-[#409CFF] focus:outline-none"
              />
            </label>

            {activeSlide.layout === 'scenario' && (
              <label className="block space-y-1">
                <span className="text-[10px] uppercase tracking-wider text-[#8E8E93]">Attach Live Scenario</span>
                <select
                  value={activeSlide.scenarioId ?? 'SC-001'}
                  onChange={(e) => updateSlide({ scenarioId: e.target.value })}
                  className="w-full rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-white focus:border-[#409CFF] focus:outline-none"
                >
                  {INDUSTRIAL_SCENARIOS.map((sc) => (
                    <option key={sc.id} value={sc.id} className="text-black">
                      {sc.id} — {sc.title.slice(0, 40)}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {(activeSlide.layout === 'bullets' || activeSlide.layout === 'kpi') && (
              <label className="block space-y-1">
                <span className="text-[10px] uppercase tracking-wider text-[#8E8E93]">
                  {activeSlide.layout === 'kpi' ? 'KPIs (one per line: Value|Label)' : 'Points (one per line)'}
                </span>
                <textarea
                  rows={5}
                  value={activeSlide.bullets.join('\n')}
                  onChange={(e) =>
                    updateSlide({
                      bullets: e.target.value.split('\n'),
                    })
                  }
                  className="w-full rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-white focus:border-[#409CFF] focus:outline-none"
                />
              </label>
            )}

            <label className="block space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-[#8E8E93]">Speaker Notes (exported to PPTX)</span>
              <textarea
                rows={2}
                value={activeSlide.notes ?? ''}
                placeholder="Talking points for your presentation…"
                onChange={(e) => updateSlide({ notes: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-white focus:border-[#409CFF] focus:outline-none"
              />
            </label>

            <div className="space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-[#8E8E93]">Accent Color</span>
              <div className="flex gap-2">
                {['#409CFF', '#30D158', '#FFD60A', '#FF9F0A', '#FF6961', '#BF5AF2'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Set accent ${c}`}
                    onClick={() => updateSlide({ accent: c })}
                    className={`h-6 w-6 rounded-full cursor-pointer ${
                      activeSlide.accent === c ? 'ring-2 ring-white ring-offset-2 ring-offset-[#121216]' : ''
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="flex items-center justify-between border-t border-white/10 px-6 sm:px-10 py-3.5">
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-[65%]">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => setSlideIdx(i)}
              className={`h-1.5 shrink-0 rounded-full transition-all cursor-pointer ${
                i === safeIdx ? 'w-8 bg-[#0071E3]' : 'w-2 bg-white/25 hover:bg-white/45'
              }`}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safeIdx === 0}
            onClick={() => setSlideIdx((s) => Math.max(0, s - 1))}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 cursor-pointer"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={safeIdx === slides.length - 1}
            onClick={() => setSlideIdx((s) => Math.min(slides.length - 1, s + 1))}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-30 cursor-pointer"
            aria-label="Next slide"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
