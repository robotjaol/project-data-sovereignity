import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Copy,
  Download,
  Grid,
  Layers,
  Maximize2,
  Minus,
  MousePointer2,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Trash2,
  Undo2,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { loadJsonStore, saveJsonStore } from '../utils/storage';
import { triggerFileDownload } from '../utils/executiveExport';

export type DrawioShapeKind =
  | 'rounded'
  | 'rect'
  | 'pill'
  | 'diamond'
  | 'cylinder'
  | 'frame';

export type DrawioTier = 0 | 1 | 2 | 3; // 0 Top Resp, 1 Ground Resp, 2 Tools/Logic, 3 Data

export type DrawioStream = 'telemetry' | 'transform' | 'evidence' | 'impact';

export interface DrawioNode {
  id: string;
  label: string;
  subtitle: string;
  kind: string;
  shape: DrawioShapeKind;
  tier: DrawioTier;
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  stroke: string;
  textColor: string;
  dashed?: boolean;
}

export interface DrawioEdge {
  id: string;
  sourceId: string;
  targetId: string;
  label: string;
  stream: DrawioStream;
  routing: 'curved' | 'orthogonal' | 'straight';
  dashed: boolean;
  animated: boolean;
}

export interface DrawioDocument {
  id: string;
  name: string;
  updatedAt: string;
  nodes: DrawioNode[];
  edges: DrawioEdge[];
}

interface DrawioCanvasEditorProps {
  open: boolean;
  onOpenTemplates: () => void;
  onClose: () => void;
}

const STREAM_COLOR: Record<DrawioStream, { label: string; color: string; code: string }> = {
  telemetry: { label: 'Signal / Data', color: '#0071E3', code: 'SIG' },
  transform: { label: 'Logic / System', color: '#7C3AED', code: 'LOG' },
  evidence: { label: 'Proof / Owner', color: '#D97706', code: 'PRF' },
  impact: { label: 'Impact / KPI', color: '#16A34A', code: 'IMP' },
};

interface PaletteItem {
  kind: string;
  label: string;
  subtitle: string;
  shape: DrawioShapeKind;
  tier: DrawioTier;
  w: number;
  h: number;
  fill: string;
  stroke: string;
  textColor: string;
  dashed?: boolean;
}

const PALETTE_GROUPS: { group: string; items: PaletteItem[] }[] = [
  {
    group: 'Zones & Frames',
    items: [
      { kind: 'factory', label: 'FACTORY Root', subtitle: 'Enterprise Root', shape: 'rounded', tier: 0, w: 200, h: 68, fill: '#18181B', stroke: '#18181B', textColor: '#FFFFFF' },
      { kind: 'sf_zone', label: 'Shop Floor Zone', subtitle: 'OT & Assets', shape: 'frame', tier: 1, w: 320, h: 180, fill: 'rgba(0,113,227,0.06)', stroke: '#0071E3', textColor: '#0071E3', dashed: true },
      { kind: 'tf_zone', label: 'Top Floor Zone', subtitle: 'Governance & QA', shape: 'frame', tier: 0, w: 320, h: 180, fill: 'rgba(124,58,237,0.06)', stroke: '#7C3AED', textColor: '#7C3AED', dashed: true },
      { kind: 'biz_zone', label: 'Business Zone', subtitle: 'Cost & Customers', shape: 'frame', tier: 0, w: 320, h: 180, fill: 'rgba(22,163,74,0.06)', stroke: '#16A34A', textColor: '#16A34A', dashed: true },
    ],
  },
  {
    group: 'People & Targets',
    items: [
      { kind: 'role_top', label: 'Top Responsible', subtitle: 'CEO / COO / GM / Mgr', shape: 'rounded', tier: 0, w: 184, h: 62, fill: '#FFFFFF', stroke: '#0F172A', textColor: '#0F172A' },
      { kind: 'role_ground', label: 'Ground Responsible', subtitle: 'SPV / Operator / Tech', shape: 'rounded', tier: 1, w: 184, h: 62, fill: '#FFFFFF', stroke: '#0284C7', textColor: '#0F172A' },
      { kind: 'kpi', label: 'KPI / Target', subtitle: 'Metric Goal', shape: 'pill', tier: 0, w: 170, h: 56, fill: '#F0FDF4', stroke: '#16A34A', textColor: '#15803D' },
      { kind: 'decision', label: 'Decision Gate', subtitle: 'Check / Rule', shape: 'diamond', tier: 2, w: 150, h: 86, fill: '#FFFBEB', stroke: '#D97706', textColor: '#92400E' },
    ],
  },
  {
    group: 'Systems, Assets & Data',
    items: [
      { kind: 'asset', label: 'Machine / Asset', subtitle: 'Line / Equipment', shape: 'rect', tier: 2, w: 178, h: 60, fill: '#F0F9FF', stroke: '#0284C7', textColor: '#0C4A6E' },
      { kind: 'system', label: 'System / Tool', subtitle: 'SCADA / MES / ERP', shape: 'rounded', tier: 2, w: 178, h: 60, fill: '#F5F3FF', stroke: '#7C3AED', textColor: '#4C1D95' },
      { kind: 'logic', label: 'Algorithm / Logic', subtitle: 'Formula / Audit', shape: 'rounded', tier: 2, w: 178, h: 60, fill: '#FAF5FF', stroke: '#9333EA', textColor: '#581C87' },
      { kind: 'data', label: 'Data / Sensor', subtitle: 'Dataset / PLC Tag', shape: 'cylinder', tier: 3, w: 168, h: 68, fill: '#FEF3C7', stroke: '#D97706', textColor: '#78350F' },
      { kind: 'risk', label: 'Risk / Alert', subtitle: 'SPOF / Drift', shape: 'rounded', tier: 2, w: 170, h: 58, fill: '#FEF2F2', stroke: '#DC2626', textColor: '#991B1B' },
      { kind: 'note', label: 'Note', subtitle: 'Free annotation', shape: 'rect', tier: 1, w: 180, h: 74, fill: '#FEF9C3', stroke: '#CA8A04', textColor: '#713F12' },
    ],
  },
];

function makeStarterBlankDoc(name = 'Untitled Canvas'): DrawioDocument {
  return {
    id: `DRAW-${Date.now().toString(36).toUpperCase()}`,
    name,
    updatedAt: new Date().toISOString(),
    nodes: [],
    edges: [],
  };
}

function portCoords(n: DrawioNode, side: 'top' | 'right' | 'bottom' | 'left') {
  if (side === 'top') return { x: n.x + n.w / 2, y: n.y };
  if (side === 'right') return { x: n.x + n.w, y: n.y + n.h / 2 };
  if (side === 'bottom') return { x: n.x + n.w / 2, y: n.y + n.h };
  return { x: n.x, y: n.y + n.h / 2 };
}

function bestAnchorPair(a: DrawioNode, b: DrawioNode) {
  const ax = a.x + a.w / 2;
  const ay = a.y + a.h / 2;
  const bx = b.x + b.w / 2;
  const by = b.y + b.h / 2;
  const dx = bx - ax;
  const dy = by - ay;
  if (Math.abs(dy) >= Math.abs(dx)) {
    return dy >= 0
      ? { s: portCoords(a, 'bottom'), t: portCoords(b, 'top'), dir: 'v' as const }
      : { s: portCoords(a, 'top'), t: portCoords(b, 'bottom'), dir: 'v' as const };
  }
  return dx >= 0
    ? { s: portCoords(a, 'right'), t: portCoords(b, 'left'), dir: 'h' as const }
    : { s: portCoords(a, 'left'), t: portCoords(b, 'right'), dir: 'h' as const };
}

function computeEdgePath(a: DrawioNode, b: DrawioNode, routing: DrawioEdge['routing']) {
  const { s, t, dir } = bestAnchorPair(a, b);
  if (routing === 'straight') {
    return { d: `M${s.x},${s.y} L${t.x},${t.y}`, lx: (s.x + t.x) / 2, ly: (s.y + t.y) / 2 };
  }
  if (routing === 'orthogonal') {
    if (dir === 'v') {
      const my = (s.y + t.y) / 2;
      return { d: `M${s.x},${s.y} L${s.x},${my} L${t.x},${my} L${t.x},${t.y}`, lx: (s.x + t.x) / 2, ly: my };
    }
    const mx = (s.x + t.x) / 2;
    return { d: `M${s.x},${s.y} L${mx},${s.y} L${mx},${t.y} L${t.x},${t.y}`, lx: mx, ly: (s.y + t.y) / 2 };
  }
  if (dir === 'v') {
    const my = (s.y + t.y) / 2;
    return { d: `M${s.x},${s.y} C${s.x},${my} ${t.x},${my} ${t.x},${t.y}`, lx: (s.x + t.x) / 2, ly: my };
  }
  const mx = (s.x + t.x) / 2;
  return { d: `M${s.x},${s.y} C${mx},${s.y} ${mx},${t.y} ${t.x},${t.y}`, lx: mx, ly: (s.y + t.y) / 2 };
}

export const DrawioCanvasEditor: React.FC<DrawioCanvasEditorProps> = ({
  open,
  onOpenTemplates,
  onClose,
}) => {
  const { lang } = useLanguage();
  const [docs, setDocs] = useState<DrawioDocument[]>(() => {
    const saved = loadJsonStore<DrawioDocument[]>('drawioCanvases', []);
    return saved.length > 0 ? saved : [makeStarterBlankDoc('My Blank Canvas')];
  });
  const [activeDocId, setActiveDocId] = useState<string>(() => docs[0]?.id ?? '');
  const [undoStack, setUndoStack] = useState<DrawioDocument[]>([]);
  const [redoStack, setRedoStack] = useState<DrawioDocument[]>([]);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  const [pan, setPan] = useState({ x: 80, y: 60 });
  const [zoom, setZoom] = useState(1);
  const [snapGrid, setSnapGrid] = useState(true);
  const [showPalette, setShowPalette] = useState(true);
  const [showInspector, setShowInspector] = useState(true);
  const [savedToast, setSavedToast] = useState(false);

  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<
    | { type: 'pan'; startX: number; startY: number; origX: number; origY: number }
    | { type: 'node'; id: string; startX: number; startY: number; origX: number; origY: number; snapshot: DrawioDocument }
    | { type: 'resize'; id: string; startX: number; startY: number; origW: number; origH: number; snapshot: DrawioDocument }
    | { type: 'connect'; sourceId: string; startX: number; startY: number; curX: number; curY: number }
    | null
  >(null);
  const [connectPreview, setConnectPreview] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);

  useEffect(() => {
    saveJsonStore('drawioCanvases', docs);
  }, [docs]);

  const activeDoc = useMemo(() => docs.find((d) => d.id === activeDocId) ?? docs[0], [docs, activeDocId]);
  const selectedNode = useMemo(
    () => activeDoc?.nodes.find((n) => n.id === selectedNodeId) ?? null,
    [activeDoc, selectedNodeId]
  );
  const selectedEdge = useMemo(
    () => activeDoc?.edges.find((e) => e.id === selectedEdgeId) ?? null,
    [activeDoc, selectedEdgeId]
  );

  const commitDoc = useCallback(
    (updater: (d: DrawioDocument) => DrawioDocument, pushUndo = true) => {
      if (!activeDoc) return;
      if (pushUndo) {
        setUndoStack((prev) => [...prev.slice(-29), activeDoc]);
        setRedoStack([]);
      }
      setDocs((prev) =>
        prev.map((d) => (d.id === activeDoc.id ? { ...updater(d), updatedAt: new Date().toISOString() } : d))
      );
    },
    [activeDoc]
  );

  const snap = (v: number) => (snapGrid ? Math.round(v / 20) * 20 : Math.round(v));

  const clientToWorld = (clientX: number, clientY: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: (clientX - rect.left - pan.x) / zoom,
      y: (clientY - rect.top - pan.y) / zoom,
    };
  };

  const addBlockAt = (item: PaletteItem, wx: number, wy: number) => {
    const id = `N-${Date.now().toString(36).slice(-5).toUpperCase()}-${Math.floor(Math.random() * 90 + 10)}`;
    const newNode: DrawioNode = {
      id,
      label: item.label,
      subtitle: item.subtitle,
      kind: item.kind,
      shape: item.shape,
      tier: item.tier,
      x: snap(wx - item.w / 2),
      y: snap(wy - item.h / 2),
      w: item.w,
      h: item.h,
      fill: item.fill,
      stroke: item.stroke,
      textColor: item.textColor,
      dashed: item.dashed,
    };
    commitDoc((d) => ({ ...d, nodes: [...d.nodes, newNode] }));
    setSelectedNodeId(id);
    setSelectedEdgeId(null);
  };

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0 || !activeDoc) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((r) => [...r, activeDoc]);
    setDocs((list) => list.map((d) => (d.id === activeDoc.id ? prev : d)));
  }, [undoStack, activeDoc]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0 || !activeDoc) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((s) => [...s, activeDoc]);
    setDocs((list) => list.map((d) => (d.id === activeDoc.id ? next : d)));
  }, [redoStack, activeDoc]);

  const deleteSelection = useCallback(() => {
    if (selectedNodeId) {
      commitDoc((d) => ({
        ...d,
        nodes: d.nodes.filter((n) => n.id !== selectedNodeId),
        edges: d.edges.filter((e) => e.sourceId !== selectedNodeId && e.targetId !== selectedNodeId),
      }));
      setSelectedNodeId(null);
    } else if (selectedEdgeId) {
      commitDoc((d) => ({ ...d, edges: d.edges.filter((e) => e.id !== selectedEdgeId) }));
      setSelectedEdgeId(null);
    }
  }, [selectedNodeId, selectedEdgeId, commitDoc]);

  const duplicateSelected = useCallback(() => {
    if (!selectedNode) return;
    const copy: DrawioNode = {
      ...selectedNode,
      id: `N-${Date.now().toString(36).slice(-5).toUpperCase()}`,
      x: selectedNode.x + 28,
      y: selectedNode.y + 28,
    };
    commitDoc((d) => ({ ...d, nodes: [...d.nodes, copy] }));
    setSelectedNodeId(copy.id);
  }, [selectedNode, commitDoc]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || editingNodeId) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        duplicateSelected();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        deleteSelection();
      } else if (e.key === 'Escape') {
        setSelectedNodeId(null);
        setSelectedEdgeId(null);
        setEditingNodeId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, editingNodeId, handleUndo, handleRedo, duplicateSelected, deleteSelection]);

  const handleAutoLayout = (mode: 'tiered' | 'branch' | 'spider') => {
    if (!activeDoc || activeDoc.nodes.length === 0) return;
    const regular = activeDoc.nodes.filter((n) => n.shape !== 'frame');
    if (regular.length === 0) return;

    const posMap = new Map<string, { x: number; y: number }>();
    if (mode === 'tiered') {
      const tiers: DrawioNode[][] = [[], [], [], []];
      regular.forEach((n) => tiers[n.tier].push(n));
      let curY = 40;
      tiers.forEach((arr) => {
        if (arr.length === 0) return;
        const gapX = 220;
        const startX = Math.max(40, 440 - ((arr.length - 1) * gapX) / 2);
        arr.forEach((n, idx) => {
          posMap.set(n.id, { x: snap(startX + idx * gapX - n.w / 2), y: snap(curY) });
        });
        curY += 150;
      });
    } else if (mode === 'branch') {
      const cols = Math.max(1, Math.ceil(Math.sqrt(regular.length)));
      regular.forEach((n, i) => {
        const col = Math.floor(i / cols);
        const row = i % cols;
        posMap.set(n.id, { x: snap(60 + col * 240), y: snap(60 + row * 110) });
      });
    } else {
      const cx = 460;
      const cy = 320;
      regular.forEach((n, i) => {
        if (i === 0) {
          posMap.set(n.id, { x: snap(cx - n.w / 2), y: snap(cy - n.h / 2) });
        } else {
          const angle = ((i - 1) / Math.max(1, regular.length - 1)) * Math.PI * 2 - Math.PI / 2;
          const r = 240 + Math.floor((i - 1) / 8) * 140;
          posMap.set(n.id, {
            x: snap(cx + Math.cos(angle) * r - n.w / 2),
            y: snap(cy + Math.sin(angle) * r - n.h / 2),
          });
        }
      });
    }
    commitDoc((d) => ({
      ...d,
      nodes: d.nodes.map((n) => {
        const p = posMap.get(n.id);
        return p ? { ...n, x: p.x, y: p.y } : n;
      }),
    }));
  };

  const fitView = () => {
    if (!activeDoc || activeDoc.nodes.length === 0) {
      setPan({ x: 80, y: 60 });
      setZoom(1);
      return;
    }
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const n of activeDoc.nodes) {
      minX = Math.min(minX, n.x);
      minY = Math.min(minY, n.y);
      maxX = Math.max(maxX, n.x + n.w);
      maxY = Math.max(maxY, n.y + n.h);
    }
    const pad = 60;
    const bw = Math.max(200, maxX - minX + pad * 2);
    const bh = Math.max(160, maxY - minY + pad * 2);
    const k = Math.max(0.25, Math.min(1.4, Math.min(rect.width / bw, rect.height / bh)));
    setZoom(k);
    setPan({
      x: rect.width / 2 - ((minX + maxX) / 2) * k,
      y: rect.height / 2 - ((minY + maxY) / 2) * k,
    });
  };

  const exportSvg = () => {
    if (!activeDoc) return;
    let minX = 0, minY = 0, maxX = 1000, maxY = 640;
    if (activeDoc.nodes.length) {
      minX = Math.min(...activeDoc.nodes.map((n) => n.x)) - 40;
      minY = Math.min(...activeDoc.nodes.map((n) => n.y)) - 40;
      maxX = Math.max(...activeDoc.nodes.map((n) => n.x + n.w)) + 40;
      maxY = Math.max(...activeDoc.nodes.map((n) => n.y + n.h)) + 40;
    }
    const w = maxX - minX;
    const h = maxY - minY;
    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const edgeSvg = activeDoc.edges
      .map((e) => {
        const a = activeDoc.nodes.find((n) => n.id === e.sourceId);
        const b = activeDoc.nodes.find((n) => n.id === e.targetId);
        if (!a || !b) return '';
        const { d, lx, ly } = computeEdgePath(a, b, e.routing);
        const c = STREAM_COLOR[e.stream].color;
        return `<path d="${d}" fill="none" stroke="${c}" stroke-width="2" ${e.dashed ? 'stroke-dasharray="6 4"' : ''} />${
          e.label ? `<text x="${lx}" y="${ly - 5}" text-anchor="middle" font-size="10" font-family="sans-serif" fill="${c}">${esc(e.label)}</text>` : ''
        }`;
      })
      .join('\n');
    const nodeSvg = activeDoc.nodes
      .map(
        (n) =>
          `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="${n.shape === 'pill' ? n.h / 2 : n.shape === 'rect' ? 2 : 10}" fill="${n.fill}" stroke="${n.stroke}" stroke-width="1.6" ${n.dashed ? 'stroke-dasharray="6 4"' : ''} />
           <text x="${n.x + n.w / 2}" y="${n.y + n.h / 2 - 4}" text-anchor="middle" font-size="12" font-weight="600" font-family="sans-serif" fill="${n.textColor}">${esc(n.label)}</text>
           <text x="${n.x + n.w / 2}" y="${n.y + n.h / 2 + 12}" text-anchor="middle" font-size="9.5" font-family="sans-serif" fill="${n.textColor}" opacity="0.7">${esc(n.subtitle)}</text>`
      )
      .join('\n');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${w} ${h}" width="${w}" height="${h}" style="background:#FFFFFF">${edgeSvg}${nodeSvg}</svg>`;
    triggerFileDownload(`${activeDoc.name.toLowerCase().replace(/\s+/g, '-')}.svg`, svg, 'image/svg+xml');
  };

  const exportPng = () => {
    if (!activeDoc) return;
    const canvas = document.createElement('canvas');
    let minX = 0, minY = 0, maxX = 1000, maxY = 640;
    if (activeDoc.nodes.length) {
      minX = Math.min(...activeDoc.nodes.map((n) => n.x)) - 50;
      minY = Math.min(...activeDoc.nodes.map((n) => n.y)) - 50;
      maxX = Math.max(...activeDoc.nodes.map((n) => n.x + n.w)) + 50;
      maxY = Math.max(...activeDoc.nodes.map((n) => n.y + n.h)) + 50;
    }
    const w = maxX - minX;
    const h = maxY - minY;
    canvas.width = w * 2;
    canvas.height = h * 2;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(2, 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.translate(-minX, -minY);
    for (const e of activeDoc.edges) {
      const a = activeDoc.nodes.find((n) => n.id === e.sourceId);
      const b = activeDoc.nodes.find((n) => n.id === e.targetId);
      if (!a || !b) continue;
      const { s, t } = bestAnchorPair(a, b);
      ctx.strokeStyle = STREAM_COLOR[e.stream].color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(t.x, t.y);
      ctx.stroke();
    }
    for (const n of activeDoc.nodes) {
      ctx.fillStyle = n.fill;
      ctx.strokeStyle = n.stroke;
      ctx.lineWidth = 1.6;
      ctx.fillRect(n.x, n.y, n.w, n.h);
      ctx.strokeRect(n.x, n.y, n.w, n.h);
      ctx.fillStyle = n.textColor;
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(n.label, n.x + n.w / 2, n.y + n.h / 2 - 2);
      ctx.font = '10px sans-serif';
      ctx.fillText(n.subtitle, n.x + n.w / 2, n.y + n.h / 2 + 12);
    }
    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeDoc.name.toLowerCase().replace(/\s+/g, '-')}.png`;
    link.click();
  };

  const handleImportJson = async (file: File | undefined) => {
    if (!file) return;
    try {
      const raw = JSON.parse(await file.text()) as Partial<DrawioDocument>;
      if (!Array.isArray(raw.nodes) || !Array.isArray(raw.edges)) return;
      const doc: DrawioDocument = {
        id: `DRAW-${Date.now().toString(36).toUpperCase()}`,
        name: raw.name || file.name.replace(/\.json$/i, ''),
        updatedAt: new Date().toISOString(),
        nodes: raw.nodes,
        edges: raw.edges,
      };
      setDocs((prev) => [doc, ...prev]);
      setActiveDocId(doc.id);
      setTimeout(fitView, 80);
    } catch {
      // ignore invalid JSON silently
    }
  };

  if (!open || !activeDoc) return null;

  const sortedNodes = [...activeDoc.nodes].sort((a, b) => (a.shape === 'frame' ? -1 : b.shape === 'frame' ? 1 : 0));

  return (
    <div
      data-testid="drawio-canvas-editor"
      role="dialog"
      aria-modal="true"
      aria-label="Freeform Canvas Editor"
      className="fixed inset-0 z-[55] flex flex-col bg-[#F5F7FA] text-[#1D1D1F] apple-fade-in select-none"
    >
      {/* Top Toolbar */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.08] bg-white px-3 py-2 shadow-xs z-20">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-lg border border-black/[0.1] px-2.5 py-1.5 text-xs font-semibold hover:bg-black/[0.05] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{lang === 'id' ? 'Kembali' : 'Back'}</span>
          </button>
          <input
            type="text"
            aria-label="Canvas name"
            value={activeDoc.name}
            onChange={(e) => commitDoc((d) => ({ ...d, name: e.target.value }), false)}
            className="rounded-lg border border-transparent hover:border-black/[0.1] focus:border-[#0071E3] px-2 py-1 text-sm font-bold focus:outline-none w-36 sm:w-52 bg-transparent"
          />
          <select
            aria-label="Switch saved canvas"
            value={activeDoc.id}
            onChange={(e) => {
              setActiveDocId(e.target.value);
              setSelectedNodeId(null);
              setSelectedEdgeId(null);
            }}
            className="hidden md:block rounded-lg border border-black/[0.1] bg-white px-2 py-1 text-[11px] font-medium max-w-[160px]"
          >
            {docs.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.nodes.length})
              </option>
            ))}
          </select>
          <button
            type="button"
            data-testid="drawio-new-blank"
            onClick={() => {
              const fresh = makeStarterBlankDoc(`Blank Canvas ${docs.length + 1}`);
              setDocs((prev) => [fresh, ...prev]);
              setActiveDocId(fresh.id);
              setSelectedNodeId(null);
              setSelectedEdgeId(null);
              setPan({ x: 80, y: 60 });
              setZoom(1);
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-[#0071E3] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#0062C4] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> New Blank
          </button>
          <button
            type="button"
            onClick={onOpenTemplates}
            className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-[#7C3AED]/30 bg-[#7C3AED]/10 px-2.5 py-1.5 text-[11px] font-semibold text-[#6D28D9] hover:bg-[#7C3AED]/18 cursor-pointer"
          >
            <Layers className="h-3.5 w-3.5" /> Templates
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <button type="button" onClick={handleUndo} disabled={undoStack.length === 0} title="Undo (Ctrl+Z)" className="rounded-lg p-1.5 hover:bg-black/[0.06] disabled:opacity-30 cursor-pointer"><Undo2 className="h-3.5 w-3.5" /></button>
          <button type="button" onClick={handleRedo} disabled={redoStack.length === 0} title="Redo (Ctrl+Y)" className="rounded-lg p-1.5 hover:bg-black/[0.06] disabled:opacity-30 cursor-pointer"><Redo2 className="h-3.5 w-3.5" /></button>
          <button
            type="button"
            onClick={() => setSnapGrid((v) => !v)}
            title="Toggle Snap Grid"
            className={`rounded-lg px-2 py-1 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${snapGrid ? 'bg-[#0071E3]/12 text-[#0071E3]' : 'hover:bg-black/[0.06]'}`}
          >
            <Grid className="h-3.5 w-3.5" /> Grid
          </button>
          <div className="hidden xl:flex items-center rounded-lg bg-black/[0.05] p-0.5 text-[10.5px] font-semibold">
            <button type="button" onClick={() => handleAutoLayout('tiered')} className="rounded px-2 py-1 hover:bg-white cursor-pointer">4-Tier</button>
            <button type="button" onClick={() => handleAutoLayout('branch')} className="rounded px-2 py-1 hover:bg-white cursor-pointer">Branch</button>
            <button type="button" onClick={() => handleAutoLayout('spider')} className="rounded px-2 py-1 hover:bg-white cursor-pointer">Spider</button>
          </div>
          <div className="flex items-center gap-0.5 rounded-lg border border-black/[0.08] px-1 py-0.5 text-[11px] font-semibold tabular-nums">
            <button type="button" onClick={() => setZoom((z) => Math.max(0.25, z - 0.15))} className="p-0.5 hover:bg-black/[0.06] rounded cursor-pointer"><ZoomOut className="h-3.5 w-3.5" /></button>
            <span className="w-10 text-center">{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => setZoom((z) => Math.min(2.5, z + 0.15))} className="p-0.5 hover:bg-black/[0.06] rounded cursor-pointer"><ZoomIn className="h-3.5 w-3.5" /></button>
            <button type="button" onClick={fitView} title="Fit View" className="p-0.5 hover:bg-black/[0.06] rounded cursor-pointer"><Maximize2 className="h-3.5 w-3.5" /></button>
          </div>
          <label className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-black/[0.1] px-2 py-1 text-[11px] font-semibold hover:bg-black/[0.05] cursor-pointer">
            <Upload className="h-3 w-3" /> Import
            <input type="file" accept=".json" className="hidden" onChange={(e) => { void handleImportJson(e.target.files?.[0]); e.currentTarget.value = ''; }} />
          </label>
          <button type="button" onClick={exportPng} className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-black/[0.1] px-2 py-1 text-[11px] font-semibold hover:bg-black/[0.05] cursor-pointer"><Download className="h-3 w-3" /> PNG</button>
          <button type="button" onClick={exportSvg} className="hidden md:inline-flex items-center gap-1 rounded-lg border border-black/[0.1] px-2 py-1 text-[11px] font-semibold hover:bg-black/[0.05] cursor-pointer"><Download className="h-3 w-3" /> SVG</button>
          <button
            type="button"
            onClick={() => triggerFileDownload(`${activeDoc.name.toLowerCase().replace(/\s+/g, '-')}.json`, JSON.stringify(activeDoc, null, 2), 'application/json')}
            className="hidden md:inline-flex items-center gap-1 rounded-lg border border-black/[0.1] px-2 py-1 text-[11px] font-semibold hover:bg-black/[0.05] cursor-pointer"
          >
            <Download className="h-3 w-3" /> JSON
          </button>
          <button
            type="button"
            onClick={() => {
              saveJsonStore('drawioCanvases', docs);
              setSavedToast(true);
              setTimeout(() => setSavedToast(false), 1400);
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-[#16A34A] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#15803D] cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" /> {savedToast ? 'Saved!' : 'Save'}
          </button>
        </div>
      </header>

      {/* Main Draw.io Editor Area */}
      <div className="flex flex-1 min-h-0 relative overflow-hidden">
        {/* Left Shape Palette */}
        {showPalette && (
          <aside className="w-[210px] shrink-0 overflow-y-auto border-r border-black/[0.08] bg-white p-2.5 space-y-3 z-10">
            <div className="flex items-center justify-between px-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E6E73]">
                {lang === 'id' ? 'Bentuk & Blok' : 'Shapes & Blocks'}
              </span>
              <button type="button" onClick={() => setShowPalette(false)} className="text-[#6E6E73] hover:text-black cursor-pointer"><Minus className="h-3.5 w-3.5" /></button>
            </div>
            <p className="px-1 text-[10px] text-[#6E6E73] leading-snug">
              {lang === 'id'
                ? 'Seret ke kanvas atau klik untuk tambah. Seret titik biru pada blok untuk menarik garis.'
                : 'Drag onto canvas or click to add. Drag any blue port dot to draw arrows.'}
            </p>
            {PALETTE_GROUPS.map((grp) => (
              <div key={grp.group} className="space-y-1.5">
                <div className="px-1 text-[9.5px] font-bold uppercase tracking-wider text-[#8E8E93]">{grp.group}</div>
                <div className="grid grid-cols-1 gap-1">
                  {grp.items.map((item) => (
                    <button
                      key={item.kind}
                      type="button"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('application/drawio-item', JSON.stringify(item));
                      }}
                      onClick={() => {
                        const rect = svgRef.current?.getBoundingClientRect();
                        const center = clientToWorld((rect?.left ?? 0) + (rect?.width ?? 800) / 2, (rect?.top ?? 0) + (rect?.height ?? 600) / 2);
                        const jitter = (activeDoc.nodes.length % 5) * 18;
                        addBlockAt(item, center.x + jitter, center.y + jitter);
                      }}
                      className="flex items-center gap-2 rounded-lg border border-black/[0.07] bg-white px-2 py-1.5 text-left hover:border-[#0071E3] hover:bg-[#0071E3]/[0.03] cursor-grab active:cursor-grabbing transition-colors"
                    >
                      <span
                        className="h-4 w-5 shrink-0 rounded-[4px] border"
                        style={{
                          backgroundColor: item.fill,
                          borderColor: item.stroke,
                          borderStyle: item.dashed ? 'dashed' : 'solid',
                        }}
                      />
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold truncate">{item.label}</div>
                        <div className="text-[9.5px] text-[#6E6E73] truncate">{item.subtitle}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </aside>
        )}

        {!showPalette && (
          <button
            type="button"
            onClick={() => setShowPalette(true)}
            className="absolute top-3 left-3 z-20 rounded-lg bg-white border border-black/[0.1] shadow px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
          >
            + Shapes
          </button>
        )}

        {/* Infinite Canvas */}
        <div
          className="flex-1 relative overflow-hidden"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const raw = e.dataTransfer.getData('application/drawio-item');
            if (!raw) return;
            try {
              const item = JSON.parse(raw) as PaletteItem;
              const world = clientToWorld(e.clientX, e.clientY);
              addBlockAt(item, world.x, world.y);
            } catch {
              // ignore
            }
          }}
        >
          <svg
            ref={svgRef}
            data-testid="drawio-svg-canvas"
            className="w-full h-full cursor-grab active:cursor-grabbing"
            onPointerDown={(e) => {
              if (e.target === svgRef.current || (e.target as Element).getAttribute('data-bg') === 'true') {
                setSelectedNodeId(null);
                setSelectedEdgeId(null);
                setEditingNodeId(null);
                dragRef.current = {
                  type: 'pan',
                  startX: e.clientX,
                  startY: e.clientY,
                  origX: pan.x,
                  origY: pan.y,
                };
                (e.currentTarget as Element).setPointerCapture(e.pointerId);
              }
            }}
            onPointerMove={(e) => {
              const dr = dragRef.current;
              if (!dr) return;
              if (dr.type === 'pan') {
                setPan({ x: dr.origX + (e.clientX - dr.startX), y: dr.origY + (e.clientY - dr.startY) });
              } else if (dr.type === 'node') {
                const dx = (e.clientX - dr.startX) / zoom;
                const dy = (e.clientY - dr.startY) / zoom;
                setDocs((prev) =>
                  prev.map((d) =>
                    d.id === activeDoc.id
                      ? {
                          ...d,
                          nodes: d.nodes.map((n) =>
                            n.id === dr.id ? { ...n, x: snap(dr.origX + dx), y: snap(dr.origY + dy) } : n
                          ),
                        }
                      : d
                  )
                );
              } else if (dr.type === 'resize') {
                const dx = (e.clientX - dr.startX) / zoom;
                const dy = (e.clientY - dr.startY) / zoom;
                setDocs((prev) =>
                  prev.map((d) =>
                    d.id === activeDoc.id
                      ? {
                          ...d,
                          nodes: d.nodes.map((n) =>
                            n.id === dr.id
                              ? { ...n, w: Math.max(96, snap(dr.origW + dx)), h: Math.max(44, snap(dr.origH + dy)) }
                              : n
                          ),
                        }
                      : d
                  )
                );
              } else if (dr.type === 'connect') {
                const w = clientToWorld(e.clientX, e.clientY);
                setConnectPreview({ x1: dr.startX, y1: dr.startY, x2: w.x, y2: w.y });
              }
            }}
            onPointerUp={(e) => {
              const dr = dragRef.current;
              if (!dr) return;
              if ((dr.type === 'node' || dr.type === 'resize') && dr.snapshot) {
                setUndoStack((prev) => [...prev.slice(-29), dr.snapshot]);
                setRedoStack([]);
              } else if (dr.type === 'connect') {
                const w = clientToWorld(e.clientX, e.clientY);
                const hit = [...activeDoc.nodes]
                  .reverse()
                  .find((n) => n.id !== dr.sourceId && w.x >= n.x && w.x <= n.x + n.w && w.y >= n.y && w.y <= n.y + n.h);
                if (hit) {
                  const newEdge: DrawioEdge = {
                    id: `E-${Date.now().toString(36).slice(-5).toUpperCase()}`,
                    sourceId: dr.sourceId,
                    targetId: hit.id,
                    label: 'feeds',
                    stream: 'telemetry',
                    routing: 'curved',
                    dashed: false,
                    animated: true,
                  };
                  commitDoc((d) => ({ ...d, edges: [...d.edges, newEdge] }));
                  setSelectedEdgeId(newEdge.id);
                  setSelectedNodeId(null);
                }
                setConnectPreview(null);
              }
              dragRef.current = null;
            }}
            onWheel={(e) => {
              e.preventDefault();
              const delta = -e.deltaY * 0.0012;
              const nextZoom = Math.max(0.25, Math.min(2.5, zoom + delta));
              const rect = svgRef.current?.getBoundingClientRect();
              if (!rect) return;
              const mx = e.clientX - rect.left;
              const my = e.clientY - rect.top;
              const wx = (mx - pan.x) / zoom;
              const wy = (my - pan.y) / zoom;
              setZoom(nextZoom);
              setPan({ x: mx - wx * nextZoom, y: my - wy * nextZoom });
            }}
          >
            <defs>
              <pattern id="drawio-dot-grid" width={20 * zoom} height={20 * zoom} patternUnits="userSpaceOnUse" x={pan.x % (20 * zoom)} y={pan.y % (20 * zoom)}>
                <circle cx={1} cy={1} r={1} fill="rgba(100,116,139,0.3)" />
              </pattern>
              {(['telemetry', 'transform', 'evidence', 'impact'] as DrawioStream[]).map((st) => (
                <marker key={st} id={`drawio-arr-${st}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill={STREAM_COLOR[st].color} />
                </marker>
              ))}
            </defs>

            <rect data-bg="true" x={0} y={0} width="100%" height="100%" fill="url(#drawio-dot-grid)" />

            <g transform={`translate(${pan.x},${pan.y}) scale(${zoom})`}>
              {/* Empty state hint right on canvas */}
              {activeDoc.nodes.length === 0 && (
                <g transform="translate(360, 220)" pointerEvents="none">
                  <text textAnchor="middle" fontSize={18} fontWeight={700} fill="#334155">
                    {lang === 'id' ? 'Kanvas Kosong Siap Digambar' : 'Your Freeform Blank Canvas'}
                  </text>
                  <text y={26} textAnchor="middle" fontSize={12.5} fill="#64748B">
                    {lang === 'id'
                      ? 'Seret bentuk dari panel kiri, geser bebas, lalu tarik titik biru antar blok untuk membuat alur.'
                      : 'Drag shapes from the left palette, move freely, and drag blue port dots to wire arrows.'}
                  </text>
                </g>
              )}

              {/* Edges */}
              {activeDoc.edges.map((e) => {
                const a = activeDoc.nodes.find((n) => n.id === e.sourceId);
                const b = activeDoc.nodes.find((n) => n.id === e.targetId);
                if (!a || !b) return null;
                const { d, lx, ly } = computeEdgePath(a, b, e.routing);
                const st = STREAM_COLOR[e.stream];
                const sel = selectedEdgeId === e.id;
                return (
                  <g
                    key={e.id}
                    className="cursor-pointer"
                    onClick={(ev) => {
                      ev.stopPropagation();
                      setSelectedEdgeId(e.id);
                      setSelectedNodeId(null);
                    }}
                  >
                    <path d={d} fill="none" stroke="transparent" strokeWidth={14} />
                    <path
                      d={d}
                      fill="none"
                      stroke={st.color}
                      strokeWidth={sel ? 3.2 : 2}
                      strokeDasharray={e.dashed || e.animated ? '6 4' : undefined}
                      className={e.animated ? 'edge-animated-flow' : undefined}
                      markerEnd={`url(#drawio-arr-${e.stream})`}
                    />
                    {e.label && (
                      <g transform={`translate(${lx},${ly})`}>
                        <rect x={-36} y={-10} width={72} height={20} rx={5} fill="#FFFFFF" stroke={st.color} strokeWidth={sel ? 1.8 : 1} />
                        <text textAnchor="middle" dominantBaseline="central" fontSize={9.5} fontWeight={600} fill={st.color}>
                          {e.label.length > 14 ? `${e.label.slice(0, 13)}…` : e.label}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Nodes */}
              {sortedNodes.map((n) => {
                const sel = selectedNodeId === n.id;
                const hov = hoveredNodeId === n.id;
                const showPorts = sel || hov;
                return (
                  <g
                    key={n.id}
                    transform={`translate(${n.x},${n.y})`}
                    onMouseEnter={() => setHoveredNodeId(n.id)}
                    onMouseLeave={() => setHoveredNodeId((prev) => (prev === n.id ? null : prev))}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setSelectedNodeId(n.id);
                      setSelectedEdgeId(null);
                      dragRef.current = {
                        type: 'node',
                        id: n.id,
                        startX: e.clientX,
                        startY: e.clientY,
                        origX: n.x,
                        origY: n.y,
                        snapshot: activeDoc,
                      };
                      svgRef.current?.setPointerCapture(e.pointerId);
                    }}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      setEditingNodeId(n.id);
                    }}
                    className="cursor-move"
                  >
                    {n.shape === 'diamond' ? (
                      <polygon
                        points={`${n.w / 2},0 ${n.w},${n.h / 2} ${n.w / 2},${n.h} 0,${n.h / 2}`}
                        fill={n.fill}
                        stroke={sel ? '#0071E3' : n.stroke}
                        strokeWidth={sel ? 2.4 : 1.5}
                      />
                    ) : n.shape === 'cylinder' ? (
                      <g>
                        <rect x={0} y={8} width={n.w} height={n.h - 14} fill={n.fill} stroke={sel ? '#0071E3' : n.stroke} strokeWidth={sel ? 2.4 : 1.5} rx={6} />
                        <ellipse cx={n.w / 2} cy={10} rx={n.w / 2} ry={9} fill={n.fill} stroke={sel ? '#0071E3' : n.stroke} strokeWidth={sel ? 2.4 : 1.5} />
                      </g>
                    ) : (
                      <rect
                        width={n.w}
                        height={n.h}
                        rx={n.shape === 'pill' ? n.h / 2 : n.shape === 'rect' ? 3 : 12}
                        fill={n.fill}
                        stroke={sel ? '#0071E3' : n.stroke}
                        strokeWidth={sel ? 2.4 : 1.5}
                        strokeDasharray={n.dashed ? '6 4' : undefined}
                      />
                    )}

                    {/* Text / Inline editor */}
                    {editingNodeId === n.id ? (
                      <foreignObject x={8} y={Math.max(4, n.h / 2 - 18)} width={Math.max(60, n.w - 16)} height={36}>
                        <input
                          autoFocus
                          value={n.label}
                          onChange={(e) => commitDoc((d) => ({ ...d, nodes: d.nodes.map((x) => (x.id === n.id ? { ...x, label: e.target.value } : x)) }), false)}
                          onBlur={() => setEditingNodeId(null)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === 'Escape') setEditingNodeId(null);
                          }}
                          className="w-full rounded border border-[#0071E3] bg-white px-1.5 py-0.5 text-center text-xs font-semibold text-black focus:outline-none"
                        />
                      </foreignObject>
                    ) : (
                      <>
                        <text
                          x={n.shape === 'frame' ? 14 : n.w / 2}
                          y={n.shape === 'frame' ? 20 : n.h / 2 - (n.subtitle ? 5 : 0)}
                          textAnchor={n.shape === 'frame' ? 'start' : 'middle'}
                          dominantBaseline="central"
                          fontSize={n.shape === 'frame' ? 11.5 : 12}
                          fontWeight={700}
                          fill={n.textColor}
                          pointerEvents="none"
                        >
                          {n.label}
                        </text>
                        {n.subtitle && (
                          <text
                            x={n.shape === 'frame' ? 14 : n.w / 2}
                            y={n.shape === 'frame' ? 36 : n.h / 2 + 12}
                            textAnchor={n.shape === 'frame' ? 'start' : 'middle'}
                            dominantBaseline="central"
                            fontSize={9.5}
                            fill={n.textColor}
                            opacity={0.72}
                            pointerEvents="none"
                          >
                            {n.subtitle}
                          </text>
                        )}
                      </>
                    )}

                    {/* 4 Connection Port Handles (Drag to wire arrows!) */}
                    {showPorts &&
                      (['top', 'right', 'bottom', 'left'] as const).map((side) => {
                        const px = side === 'left' ? 0 : side === 'right' ? n.w : n.w / 2;
                        const py = side === 'top' ? 0 : side === 'bottom' ? n.h : n.h / 2;
                        return (
                          <circle
                            key={side}
                            cx={px}
                            cy={py}
                            r={5.5}
                            fill="#0071E3"
                            stroke="#FFFFFF"
                            strokeWidth={1.6}
                            className="cursor-crosshair"
                            onPointerDown={(e) => {
                              e.stopPropagation();
                              dragRef.current = {
                                type: 'connect',
                                sourceId: n.id,
                                startX: n.x + px,
                                startY: n.y + py,
                                curX: n.x + px,
                                curY: n.y + py,
                              };
                              setConnectPreview({ x1: n.x + px, y1: n.y + py, x2: n.x + px, y2: n.y + py });
                              svgRef.current?.setPointerCapture(e.pointerId);
                            }}
                          />
                        );
                      })}

                    {/* Resize Handle */}
                    {sel && (
                      <rect
                        x={n.w - 6}
                        y={n.h - 6}
                        width={10}
                        height={10}
                        rx={2}
                        fill="#0071E3"
                        stroke="#FFFFFF"
                        strokeWidth={1.2}
                        className="cursor-nwse-resize"
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          dragRef.current = {
                            type: 'resize',
                            id: n.id,
                            startX: e.clientX,
                            startY: e.clientY,
                            origW: n.w,
                            origH: n.h,
                            snapshot: activeDoc,
                          };
                          svgRef.current?.setPointerCapture(e.pointerId);
                        }}
                      />
                    )}
                  </g>
                );
              })}

              {/* Live drag-to-connect preview arrow */}
              {connectPreview && (
                <line
                  x1={connectPreview.x1}
                  y1={connectPreview.y1}
                  x2={connectPreview.x2}
                  y2={connectPreview.y2}
                  stroke="#0071E3"
                  strokeWidth={2}
                  strokeDasharray="5 3"
                  markerEnd="url(#drawio-arr-telemetry)"
                  pointerEvents="none"
                />
              )}
            </g>
          </svg>
        </div>

        {/* Right Properties Inspector */}
        {showInspector && (
          <aside className="hidden lg:flex w-[250px] shrink-0 flex-col border-l border-black/[0.08] bg-white p-3 space-y-3 overflow-y-auto text-xs z-10">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E6E73] inline-flex items-center gap-1">
                <MousePointer2 className="h-3 w-3" /> Properties
              </span>
              <button type="button" onClick={() => setShowInspector(false)} className="text-[#6E6E73] hover:text-black cursor-pointer"><Minus className="h-3.5 w-3.5" /></button>
            </div>

            {selectedNode ? (
              <div className="space-y-2.5">
                <div className="flex gap-1.5">
                  <button type="button" onClick={duplicateSelected} className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-black/[0.1] py-1.5 text-[11px] font-semibold hover:bg-black/[0.04] cursor-pointer"><Copy className="h-3 w-3" /> Copy</button>
                  <button type="button" onClick={deleteSelection} className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-rose-500/10 text-rose-600 py-1.5 text-[11px] font-semibold hover:bg-rose-500/20 cursor-pointer"><Trash2 className="h-3 w-3" /> Delete</button>
                </div>
                <label className="block space-y-1">
                  <span className="text-[10px] font-semibold text-[#6E6E73]">Title</span>
                  <input value={selectedNode.label} onChange={(e) => commitDoc((d) => ({ ...d, nodes: d.nodes.map((n) => (n.id === selectedNode.id ? { ...n, label: e.target.value } : n)) }), false)} className="w-full rounded-lg border border-black/[0.12] px-2 py-1 focus:border-[#0071E3] focus:outline-none" />
                </label>
                <label className="block space-y-1">
                  <span className="text-[10px] font-semibold text-[#6E6E73]">Subtitle / Details</span>
                  <input value={selectedNode.subtitle} onChange={(e) => commitDoc((d) => ({ ...d, nodes: d.nodes.map((n) => (n.id === selectedNode.id ? { ...n, subtitle: e.target.value } : n)) }), false)} className="w-full rounded-lg border border-black/[0.12] px-2 py-1 focus:border-[#0071E3] focus:outline-none" />
                </label>
                <label className="block space-y-1">
                  <span className="text-[10px] font-semibold text-[#6E6E73]">Shape</span>
                  <select value={selectedNode.shape} onChange={(e) => commitDoc((d) => ({ ...d, nodes: d.nodes.map((n) => (n.id === selectedNode.id ? { ...n, shape: e.target.value as DrawioShapeKind } : n)) }))} className="w-full rounded-lg border border-black/[0.12] px-2 py-1 bg-white">
                    <option value="rounded">Rounded Block</option>
                    <option value="rect">Rectangle</option>
                    <option value="pill">Pill</option>
                    <option value="diamond">Diamond (Gate)</option>
                    <option value="cylinder">Cylinder (Database)</option>
                    <option value="frame">Zone Frame</option>
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="text-[10px] font-semibold text-[#6E6E73]">Auto-Layout Tier</span>
                  <select value={selectedNode.tier} onChange={(e) => commitDoc((d) => ({ ...d, nodes: d.nodes.map((n) => (n.id === selectedNode.id ? { ...n, tier: Number(e.target.value) as DrawioTier } : n)) }))} className="w-full rounded-lg border border-black/[0.12] px-2 py-1 bg-white">
                    <option value={0}>01 · Top Responsible / KPI</option>
                    <option value={1}>02 · Ground Responsible</option>
                    <option value={2}>03 · Tools, Systems &amp; Logic</option>
                    <option value={3}>04 · Data &amp; Signals</option>
                  </select>
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  <label className="block space-y-0.5"><span className="text-[9.5px] text-[#6E6E73]">Fill</span><input type="color" value={selectedNode.fill.startsWith('#') ? selectedNode.fill : '#ffffff'} onChange={(e) => commitDoc((d) => ({ ...d, nodes: d.nodes.map((n) => (n.id === selectedNode.id ? { ...n, fill: e.target.value } : n)) }), false)} className="h-7 w-full rounded cursor-pointer" /></label>
                  <label className="block space-y-0.5"><span className="text-[9.5px] text-[#6E6E73]">Border</span><input type="color" value={selectedNode.stroke} onChange={(e) => commitDoc((d) => ({ ...d, nodes: d.nodes.map((n) => (n.id === selectedNode.id ? { ...n, stroke: e.target.value } : n)) }), false)} className="h-7 w-full rounded cursor-pointer" /></label>
                  <label className="block space-y-0.5"><span className="text-[9.5px] text-[#6E6E73]">Text</span><input type="color" value={selectedNode.textColor} onChange={(e) => commitDoc((d) => ({ ...d, nodes: d.nodes.map((n) => (n.id === selectedNode.id ? { ...n, textColor: e.target.value } : n)) }), false)} className="h-7 w-full rounded cursor-pointer" /></label>
                </div>
                <label className="flex items-center gap-2 text-[11px] font-medium cursor-pointer">
                  <input type="checkbox" checked={Boolean(selectedNode.dashed)} onChange={(e) => commitDoc((d) => ({ ...d, nodes: d.nodes.map((n) => (n.id === selectedNode.id ? { ...n, dashed: e.target.checked } : n)) }))} />
                  Dashed Border
                </label>
              </div>
            ) : selectedEdge ? (
              <div className="space-y-2.5">
                <button type="button" onClick={deleteSelection} className="w-full inline-flex items-center justify-center gap-1 rounded-lg bg-rose-500/10 text-rose-600 py-1.5 text-[11px] font-semibold hover:bg-rose-500/20 cursor-pointer"><Trash2 className="h-3 w-3" /> Delete Link</button>
                <label className="block space-y-1">
                  <span className="text-[10px] font-semibold text-[#6E6E73]">Label</span>
                  <input value={selectedEdge.label} onChange={(e) => commitDoc((d) => ({ ...d, edges: d.edges.map((x) => (x.id === selectedEdge.id ? { ...x, label: e.target.value } : x)) }), false)} className="w-full rounded-lg border border-black/[0.12] px-2 py-1 focus:border-[#0071E3] focus:outline-none" />
                </label>
                <label className="block space-y-1">
                  <span className="text-[10px] font-semibold text-[#6E6E73]">Data Stream</span>
                  <select value={selectedEdge.stream} onChange={(e) => commitDoc((d) => ({ ...d, edges: d.edges.map((x) => (x.id === selectedEdge.id ? { ...x, stream: e.target.value as DrawioStream } : x)) }))} className="w-full rounded-lg border border-black/[0.12] px-2 py-1 bg-white">
                    {(Object.keys(STREAM_COLOR) as DrawioStream[]).map((k) => (
                      <option key={k} value={k}>{STREAM_COLOR[k].label}</option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="text-[10px] font-semibold text-[#6E6E73]">Line Routing</span>
                  <select value={selectedEdge.routing} onChange={(e) => commitDoc((d) => ({ ...d, edges: d.edges.map((x) => (x.id === selectedEdge.id ? { ...x, routing: e.target.value as DrawioEdge['routing'] } : x)) }))} className="w-full rounded-lg border border-black/[0.12] px-2 py-1 bg-white">
                    <option value="curved">Curved Bezier</option>
                    <option value="orthogonal">Orthogonal Elbow</option>
                    <option value="straight">Straight Line</option>
                  </select>
                </label>
                <label className="flex items-center gap-2 text-[11px] font-medium cursor-pointer">
                  <input type="checkbox" checked={selectedEdge.animated} onChange={(e) => commitDoc((d) => ({ ...d, edges: d.edges.map((x) => (x.id === selectedEdge.id ? { ...x, animated: e.target.checked } : x)) }))} />
                  Animated Data Flow
                </label>
                <label className="flex items-center gap-2 text-[11px] font-medium cursor-pointer">
                  <input type="checkbox" checked={selectedEdge.dashed} onChange={(e) => commitDoc((d) => ({ ...d, edges: d.edges.map((x) => (x.id === selectedEdge.id ? { ...x, dashed: e.target.checked } : x)) }))} />
                  Dashed Line
                </label>
              </div>
            ) : (
              <div className="space-y-2 text-[11px] text-[#6E6E73]">
                <p>Select any block or arrow to edit style, colors, labels, and routing.</p>
                <div className="rounded-lg bg-black/[0.03] p-2.5 space-y-1 text-[10.5px]">
                  <div><strong className="text-[#1D1D1F]">Nodes:</strong> {activeDoc.nodes.length}</div>
                  <div><strong className="text-[#1D1D1F]">Links:</strong> {activeDoc.edges.length}</div>
                  <div className="pt-1 border-t border-black/[0.06]">Double-click block to rename.</div>
                  <div>Drag blue dot to connect blocks.</div>
                  <div>Ctrl+Z / Ctrl+Y undo &amp; redo.</div>
                </div>
                {activeDoc.nodes.length > 0 && (
                  <button
                    type="button"
                    onClick={() => commitDoc((d) => ({ ...d, nodes: [], edges: [] }))}
                    className="w-full inline-flex items-center justify-center gap-1 rounded-lg border border-rose-200 text-rose-600 py-1.5 text-[11px] font-semibold hover:bg-rose-50 cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" /> Clear Canvas
                  </button>
                )}
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
};
