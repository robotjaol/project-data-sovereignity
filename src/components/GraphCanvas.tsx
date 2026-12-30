import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { ROOT_ID, computeDescendantCounts, type KnowledgeGraph } from '../data/graphBuilder';
import { aggregateCrossTerritoryEdges, isNodeInViewport } from '../engine/clustering';
import { EPISTEMIC_META } from '../engine/ontology';
import type { GraphEdge, GraphNode, SemanticRelationCategory, TerritoryId } from '../types/graph';
import { NODE_VISUALS, PROVENANCE_LABELS, TERRITORY_META } from '../utils/nodeVisuals';
import { MachineSvgGlyph } from './MachineIcon';
import { useLanguage } from '../context/LanguageContext';
import {
  computeHeatmapMetrics,
  formatHeatmapValue,
  getHeatmapColor,
  getHeatmapScore,
  type HeatmapMode,
} from '../engine/heatmapMetrics';
import type { RippleSimulationResult } from '../engine/rippleSimulator';
import type { NodeAnnotation } from '../utils/storage';
import {
  classifyNodeCorrelationGroup,
  computeTieredScenarioLayout,
  DIAGRAM_LAYOUT_OPTIONS,
  edgeMatchesCorrelationFilter,
  extractScenarioIdFromLabel,
  type CorrelationFilterMode,
  type DiagramLayoutType,
} from '../engine/scenarioNetworkLayout';
import { exportDiagramAsPng, exportDiagramPrintPdf } from '../utils/diagramExport';
import {
  buildUniversalDataFlows,
  classifyEdgeDataStream,
  DATA_FLOW_STREAMS,
  type DataFlowFilter,
} from '../engine/dataFlowEngine';
import { DataFlowPanel } from './DataFlowPanel';

export type LayoutMode = 'radial' | 'branch' | 'force';

type BlockFamily = 'start' | 'goal' | 'intent' | 'fact' | 'risk' | 'hint' | 'digest';

const BLOCK_PALETTE: Record<
  BlockFamily,
  {
    label: string;
    iconBg: string;
    iconFg: string;
    border: string;
    pillBg: string;
    pillFg: string;
    bar: string;
    gradId: string;
  }
> = {
  start:  { label: 'Factory',     iconBg: '#1D1D1F', iconFg: '#FFFFFF', border: 'rgba(0,0,0,0.10)', pillBg: '#F5F5F7', pillFg: '#1D1D1F', bar: '#1D1D1F', gradId: 'url(#grad-card-start)' },
  goal:   { label: 'Zone',        iconBg: '#0E7490', iconFg: '#FFFFFF', border: 'rgba(14,116,144,0.18)', pillBg: '#ECFEFF', pillFg: '#0E7490', bar: '#0E7490', gradId: 'url(#grad-card-goal)' },
  intent: { label: 'Process',     iconBg: '#0071E3', iconFg: '#FFFFFF', border: 'rgba(0,113,227,0.16)', pillBg: '#F0F7FF', pillFg: '#0071E3', bar: '#0071E3', gradId: 'url(#grad-card-intent)' },
  fact:   { label: 'Equipment',   iconBg: '#C77700', iconFg: '#FFFFFF', border: 'rgba(199,119,0,0.18)', pillBg: '#FFF8EB', pillFg: '#9A5B00', bar: '#C77700', gradId: 'url(#grad-card-fact)' },
  risk:   { label: 'Alarm/Risk',  iconBg: '#D70015', iconFg: '#FFFFFF', border: 'rgba(215,0,21,0.18)', pillBg: '#FFF2F2', pillFg: '#B91C1C', bar: '#D70015', gradId: 'url(#grad-card-risk)' },
  hint:   { label: 'Variable',    iconBg: '#7E22CE', iconFg: '#FFFFFF', border: 'rgba(126,34,206,0.16)', pillBg: '#F7F2FF', pillFg: '#6B21A8', bar: '#7E22CE', gradId: 'url(#grad-card-hint)' },
  digest: { label: 'KPI / Doc',   iconBg: '#16794B', iconFg: '#FFFFFF', border: 'rgba(22,121,75,0.16)', pillBg: '#EFFAF3', pillFg: '#16794B', bar: '#16794B', gradId: 'url(#grad-card-digest)' },
};

function getBlockFamily(node: GraphNode): BlockFamily {
  const c = node.nodeClass;
  if (node.id === ROOT_ID || c === 'company') return 'start';
  if (c === 'territory' || c === 'domain' || c === 'strategic_objective' || c === 'business_entity') return 'goal';
  if (c === 'alarm' || c === 'data_conflict' || c === 'risk' || c === 'ncr' || c === 'capa' || c === 'audit_finding' || c === 'complaint' || c === 'credit_note' || c === 'interlock' || c === 'safety_function') return 'risk';
  if (c === 'variable' || c === 'sensor_tag' || c === 'data_field' || c === 'canonical_field' || c === 'raw_record' || c === 'hypothesis' || c === 'insight' || c === 'scenario' || c === 'formula' || c === 'algorithm' || c === 'market_segment') return 'hint';
  if (c === 'kpi' || c === 'report' || c === 'audit_record' || c === 'decision' || c === 'policy' || c === 'regulation' || c === 'standard' || c === 'access_policy' || c === 'control_matrix' || c === 'source_reference' || c === 'calibration_cert' || c === 'quality_result') return 'digest';
  if (c === 'process' || c === 'process_stage' || c === 'department' || c === 'subdepartment' || c === 'role' || c === 'job_role' || c === 'production_line' || c === 'plc' || c === 'control_loop' || c === 'software_platform' || c === 'tool_software' || c === 'project' || c === 'meeting' || c === 'action_item' || c === 'recipe' || c === 'recipe_step' || c === 'protocol' || c === 'network_zone' || c === 'network_device') return 'intent';
  return 'fact';
}

type EdgeLineFamily = 'spawns' | 'chain' | 'yields' | 'proves';

const EDGE_LINE_PALETTE: Record<EdgeLineFamily, { label: string; color: string; marker: string }> = {
  spawns: { label: 'hierarchy',    color: '#14B8A6', marker: 'url(#arrow-teal)' },
  chain:  { label: 'flow',         color: '#475569', marker: 'url(#arrow-slate)' },
  yields: { label: 'data output',  color: '#CA8A04', marker: 'url(#arrow-amber-line)' },
  proves: { label: 'governance',   color: '#991B1B', marker: 'url(#arrow-crimson)' },
};

function getEdgeLineFamily(edge: GraphEdge): EdgeLineFamily {
  const r = edge.relation;
  if (edge.isPrimaryHierarchy || r === 'contains' || r === 'owns' || r === 'stewards') return 'spawns';
  if (
    r === 'produces' || r === 'records' || r === 'derived_from' || r === 'contributes_to' ||
    r === 'measures' || r === 'consumes' || r === 'stores' || r === 'funded_by'
  ) {
    return 'yields';
  }
  if (
    r === 'validates' || r === 'governs' || r === 'references' || r === 'affects' ||
    r === 'conflicts_with' || r === 'catalog_reference' || r === 'governed_by' ||
    r === 'documented_by' || r === 'backed_by_source' || r === 'mitigates' || r === 'triggers_capa'
  ) {
    return 'proves';
  }
  return 'chain';
}

function getCardDims(node: { id: string; nodeClass: string }): { w: number; h: number } {
  if (node.id === ROOT_ID) return { w: 196, h: 60 };
  if (node.nodeClass === 'territory') return { w: 192, h: 56 };
  return { w: 184, h: 54 };
}

function truncateText(str: string, max: number): string {
  return str.length > max ? `${str.slice(0, max - 1)}…` : str;
}

function miniGlyph(fam: BlockFamily): string {
  switch (fam) {
    case 'start': return '■';
    case 'goal': return '◎';
    case 'intent': return '↻';
    case 'fact': return '▣';
    case 'risk': return '!';
    case 'hint': return '◆';
    case 'digest': return '✓';
  }
}

/** Single concise, non-duplicate Apple-spec variable/data line shown inside each card */
function getCardDataLine(
  node: GraphNode & { descCount: number },
  categoryLabel: string,
  isRoot: boolean,
  isTerritory: boolean
): string {
  if (isRoot) {
    const cleanName = node.label.replace(/^PT\s+/i, '').trim();
    const shortCompany = cleanName.split(/\s+/).slice(0, 2).join(' ');
    return `${shortCompany} · ${node.descCount.toLocaleString()} entities`;
  }
  if (isTerritory) {
    if (node.territory === 'shop_floor') return `${node.descCount.toLocaleString()} entities · OT & Assets`;
    if (node.territory === 'top_floor') return `${node.descCount.toLocaleString()} entities · Governance`;
    return `${node.descCount.toLocaleString()} entities · Commercial`;
  }

  const unit = node.unit ?? node.meta?.unit;
  const code = node.meta?.code;
  const titleLower = (node.shortLabel ?? node.label).toLowerCase();

  if (unit) {
    if (code && !titleLower.includes(code.toLowerCase())) return `${code} · ${unit}`;
    return `Unit · ${unit}`;
  }
  if (node.meta?.modelFamily && !titleLower.includes(node.meta.modelFamily.toLowerCase())) {
    return node.meta.modelFamily;
  }
  if (node.meta?.formulaText && node.meta.formulaText.length <= 28) {
    return node.meta.formulaText;
  }
  if (node.meta?.zone && !titleLower.includes(node.meta.zone.toLowerCase())) {
    return node.meta.zone;
  }
  if (code && !titleLower.includes(code.toLowerCase())) {
    return code;
  }
  return categoryLabel;
}

function getStatusDotColor(provenance: string): string | null {
  if (provenance === 'unresolved') return '#D97706';
  if (provenance === 'proposed') return '#7C3AED';
  if (provenance === 'simulated') return '#2563EB';
  return null;
}

export interface TruncatedParentInfo {
  parentId: string;
  label: string;
  shown: number;
  total: number;
  hidden: number;
  unlocked: boolean;
}

interface GraphCanvasProps {
  graph: KnowledgeGraph;
  visibleNodeIds: Set<string>;
  expandedIds: Set<string>;
  selectedNodeId: string | null;
  selectedVariableIds: string[];
  activeTerritory: TerritoryId | 'all';
  focusMode: boolean;
  isolatedSet: Set<string> | null;
  isolationLabel?: string | null;
  highlightedPath: { nodeIds: string[]; edgeIds: string[] } | null;
  layoutMode: LayoutMode;
  showCrossEdges: boolean;
  showDataFlowOverlay?: boolean;
  onToggleDataFlow?: () => void;
  showLegend?: boolean;
  zenMode?: boolean;
  filterOpen?: boolean;
  truncatedParents?: TruncatedParentInfo[];
  hiddenRelationCategories?: Set<SemanticRelationCategory>;
  hiddenEdgeFamilies?: Set<'spawns' | 'chain' | 'yields' | 'proves'>;
  onToggleEdgeFamily?: (fam: 'spawns' | 'chain' | 'yields' | 'proves') => void;
  diagramLayoutType?: DiagramLayoutType;
  onChangeDiagramLayout?: (layout: DiagramLayoutType) => void;
  correlationFilter?: CorrelationFilterMode;
  onChangeCorrelationFilter?: (filter: CorrelationFilterMode) => void;
  onOpenAddAssetModal?: () => void;
  onOpenSop?: (scenarioId: string) => void;
  heatmapMode?: HeatmapMode;
  rippleResult?: RippleSimulationResult | null;
  nodeNotes?: Record<string, NodeAnnotation>;
  darkMode?: boolean;
  initialPinnedCoords?: Record<string, { x: number; y: number }>;
  initialTransform?: { x: number; y: number; k: number } | null;
  zoomCommand: { type: 'in' | 'out' | 'fit' | 'center'; targetId?: string; seq: number } | null;
  onNodeClick: (node: GraphNode, hasChildren: boolean, shiftKey: boolean) => void;
  onInspectNode: (nodeId: string) => void;
  onToggleExpand: (nodeId: string) => void;
  onToggleUnlockParent?: (parentId: string) => void;
  onFilterParent?: (parentId: string) => void;
  onPinnedCoordsChange?: (coords: Record<string, { x: number; y: number }>) => void;
  onZoomTransformChange?: (t: { x: number; y: number; k: number }) => void;
}

interface PositionedNode extends GraphNode {
  tx: number;
  ty: number;
  radius: number;
  hasChildren: boolean;
  hiddenChildCount: number;
  descCount: number;
}

const SECTOR_RANGES: Record<Exclude<TerritoryId, 'root'>, [number, number]> = {
  // Angles in radians (0 = right, +90° = down, -90° = up)
  top_floor: [(-146 * Math.PI) / 180, (-34 * Math.PI) / 180], // Top wedge
  business: [(-26 * Math.PI) / 180, (86 * Math.PI) / 180], // Bottom-right wedge
  shop_floor: [(94 * Math.PI) / 180, (206 * Math.PI) / 180], // Bottom-left wedge
};

function arcWedgePath(cx: number, cy: number, rInner: number, rOuter: number, startA: number, endA: number): string {
  const x0 = cx + Math.cos(startA) * rOuter;
  const y0 = cy + Math.sin(startA) * rOuter;
  const x1 = cx + Math.cos(endA) * rOuter;
  const y1 = cy + Math.sin(endA) * rOuter;
  const x2 = cx + Math.cos(endA) * rInner;
  const y2 = cy + Math.sin(endA) * rInner;
  const x3 = cx + Math.cos(startA) * rInner;
  const y3 = cy + Math.sin(startA) * rInner;
  const large = endA - startA > Math.PI ? 1 : 0;
  return `M${x0.toFixed(1)},${y0.toFixed(1)} A${rOuter},${rOuter} 0 ${large} 1 ${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)} A${rInner},${rInner} 0 ${large} 0 ${x3.toFixed(1)},${y3.toFixed(1)} Z`;
}

/** Iterative AABB minimum-translation-vector separation so rectangular block cards never overlap */
function resolveCollisions(
  pos: Map<string, { x: number; y: number }>,
  nodeIds: string[],
  anchorId: string,
  minDistX: number,
  minDistY: number,
  iterations = 28
): void {
  const count = nodeIds.length;
  if (count <= 1 || count > 260) return;

  for (let iter = 0; iter < iterations; iter++) {
    let moved = false;
    for (let i = 0; i < count; i++) {
      const idA = nodeIds[i];
      const a = pos.get(idA);
      if (!a) continue;
      for (let j = i + 1; j < count; j++) {
        const idB = nodeIds[j];
        const b = pos.get(idB);
        if (!b) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const overlapX = minDistX - Math.abs(dx);
        const overlapY = minDistY - Math.abs(dy);
        if (overlapX > 0 && overlapY > 0) {
          moved = true;
          // Separate strictly along the axis requiring the smaller push (clean MTV box separation)
          if (overlapY <= overlapX * 0.9) {
            const sign = dy === 0 ? (j % 2 === 0 ? 1 : -1) : Math.sign(dy);
            const push = overlapY * 0.56 + 0.5;
            if (idA !== anchorId && idB !== anchorId) {
              a.y -= sign * push;
              b.y += sign * push;
            } else if (idA === anchorId) {
              b.y += sign * push * 2;
            } else {
              a.y -= sign * push * 2;
            }
          } else {
            const sign = dx === 0 ? (j % 2 === 0 ? 1 : -1) : Math.sign(dx);
            const push = overlapX * 0.56 + 0.5;
            if (idA !== anchorId && idB !== anchorId) {
              a.x -= sign * push;
              b.x += sign * push;
            } else if (idA === anchorId) {
              b.x += sign * push * 2;
            } else {
              a.x -= sign * push * 2;
            }
          }
        }
      }
    }
    if (!moved) break;
  }
}

function computePositions(
  graph: KnowledgeGraph,
  visibleIds: Set<string>,
  layoutMode: LayoutMode,
  width: number,
  height: number
): Map<string, { x: number; y: number }> {
  const pos = new Map<string, { x: number; y: number }>();
  const cx = width / 2;
  const cy = height / 2;
  const visibleNodes = graph.nodes.filter((n) => visibleIds.has(n.id));
  if (visibleNodes.length === 0) return pos;

  const visibleNodeMap = new Map<string, GraphNode>();
  for (const n of visibleNodes) visibleNodeMap.set(n.id, n);

  // Build pruned tree restricted to visible nodes
  const childrenByParent = new Map<string, GraphNode[]>();
  const rootNode: GraphNode = visibleNodeMap.get(ROOT_ID) ?? visibleNodes[0];

  for (const n of visibleNodes) {
    if (n.id === rootNode.id) continue;
    let pid = n.parentId;
    while (pid && !visibleIds.has(pid)) {
      pid = graph.nodeMap.get(pid)?.parentId;
    }
    const key = pid && pid !== n.id ? pid : rootNode.id;
    const list = childrenByParent.get(key) ?? [];
    list.push(n);
    childrenByParent.set(key, list);
  }

  const buildSubtree = (node: GraphNode, seen = new Set<string>()): any => {
    if (seen.has(node.id)) return { id: node.id, node, children: [] };
    seen.add(node.id);
    const kids = (childrenByParent.get(node.id) ?? []).sort((a, b) => a.label.localeCompare(b.label));
    return { id: node.id, node, children: kids.map((k) => buildSubtree(k, seen)) };
  };

  if (layoutMode === 'radial') {
    pos.set(rootNode.id, { x: cx, y: cy });
    const territoryHubs: { id: string; key: Exclude<TerritoryId, 'root'> }[] = [
      { id: 'ZONE-TOP-FLOOR', key: 'top_floor' },
      { id: 'ZONE-SHOP-FLOOR', key: 'shop_floor' },
      { id: 'ZONE-BUSINESS', key: 'business' },
    ];

    const isRootScene = visibleNodes.length <= 4;
    const baseTerritoryRadius = isRootScene ? 195 : 245;

    for (const hub of territoryHubs) {
      const hubNode = visibleNodeMap.get(hub.id);
      if (!hubNode) continue;
      const [aStart, aEnd] = SECTOR_RANGES[hub.key];
      const aMid = (aStart + aEnd) / 2;
      pos.set(hubNode.id, {
        x: cx + Math.cos(aMid) * baseTerritoryRadius,
        y: cy + Math.sin(aMid) * baseTerritoryRadius,
      });

      const subH = d3.hierarchy(buildSubtree(hubNode));
      if (!subH.children || subH.children.length === 0) continue;

      // Expand wedge slightly when a single zone has many visible nodes
      const padA = 0.06;
      const span = Math.max(0.6, aEnd - aStart - padA * 2);
      const maxD = Math.max(1, subH.height);
      const tree = d3
        .tree<any>()
        .size([span, maxD])
        .separation((a, b) => {
          const sameParent = a.parent === b.parent;
          const weightA = Math.max(1, Math.min(4, a.leaves().length * 0.45));
          const weightB = Math.max(1, Math.min(4, b.leaves().length * 0.45));
          return (sameParent ? 1.25 : 1.85) + (weightA + weightB) * 0.12;
        });
      tree(subH);

      // Compute dynamic radius per depth ring so adjacent nodes NEVER overlap along arc chords
      const byDepth = new Map<number, any[]>();
      subH.descendants().forEach((d: any) => {
        if (d.depth === 0) return;
        const arr = byDepth.get(d.depth) ?? [];
        arr.push(d);
        byDepth.set(d.depth, arr);
      });

      const ringRadii = new Map<number, number>();
      let prevR = baseTerritoryRadius;
      const minSpacing = 224;
      for (let d = 1; d <= maxD; d++) {
        const ring = (byDepth.get(d) ?? []).sort((a: any, b: any) => a.x - b.x);
        let minDeltaA = span;
        for (let i = 1; i < ring.length; i++) {
          const delta = Math.abs(ring[i].x - ring[i - 1].x);
          if (delta > 0.0001 && delta < minDeltaA) minDeltaA = delta;
        }
        const neededRForArc =
          ring.length > 1
            ? minSpacing / (2 * Math.sin(Math.min(Math.PI / 2, minDeltaA / 2)))
            : prevR + 245;
        const r = Math.max(prevR + 245, Math.min(prevR + 680, neededRForArc));
        ringRadii.set(d, r);
        prevR = r;
      }

      subH.descendants().forEach((d: any) => {
        if (d.depth === 0) return;
        const angle = aStart + padA + d.x;
        const r = ringRadii.get(d.depth) ?? baseTerritoryRadius + d.depth * 245;
        pos.set(d.data.id, { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r });
      });
    }

    // Place any isolated or detached nodes neatly around outer ring
    let isoIdx = 0;
    for (const n of visibleNodes) {
      if (pos.has(n.id)) continue;
      const tKey = (n.territory && n.territory !== 'root' ? n.territory : 'shop_floor') as Exclude<TerritoryId, 'root'>;
      const [s, e] = SECTOR_RANGES[tKey];
      const a = s + ((isoIdx % 9) / 9) * (e - s);
      isoIdx++;
      pos.set(n.id, { x: cx + Math.cos(a) * 380, y: cy + Math.sin(a) * 380 });
    }

    // Final non-overlap safety separation tailored for block cards keeping ROOT-FACTORY anchored
    resolveCollisions(
      pos,
      visibleNodes.map((n) => n.id),
      rootNode.id,
      208,
      74,
      40
    );
    return pos;
  }

  if (layoutMode === 'branch') {
    // Clean multi-column horizontal factory block flow: compact rows, zero tall skinny pole, zero overlap
    const colGap = 240;
    const gridColStep = 212;
    const gridRowStep = 78;
    const leafGroupGap = 32;
    const singleStepY = 74;

    interface LaidOutSubtree {
      id: string;
      relCoords: Map<string, { x: number; y: number }>;
      height: number;
      anchorY: number;
    }

    const layoutSubtree = (node: any): LaidOutSubtree => {
      const kids: any[] = node.children ?? [];
      const relCoords = new Map<string, { x: number; y: number }>();

      if (kids.length === 0) {
        relCoords.set(node.id, { x: 0, y: 0 });
        return { id: node.id, relCoords, height: singleStepY, anchorY: 0 };
      }

      const allLeaves = kids.every((k) => !k.children || k.children.length === 0);
      if (allLeaves && kids.length > 4) {
        const cols = kids.length >= 11 ? 3 : 2;
        const rows = Math.ceil(kids.length / cols);
        const totalH = rows * gridRowStep;
        const startY = -totalH / 2 + gridRowStep / 2;

        relCoords.set(node.id, { x: 0, y: 0 });
        kids.forEach((k, idx) => {
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          relCoords.set(k.id, {
            x: colGap + col * gridColStep,
            y: startY + row * gridRowStep,
          });
        });
        return { id: node.id, relCoords, height: totalH + leafGroupGap, anchorY: 0 };
      }

      // Mixed or branching subtree: stack children cleanly along Y with exact subtree heights
      const childLayouts = kids.map((k) => layoutSubtree(k));
      const totalChildH = childLayouts.reduce((acc, cl) => acc + cl.height, 0);
      let cursorY = -totalChildH / 2;

      for (const cl of childLayouts) {
        const slotCenterY = cursorY + cl.height / 2;
        const offsetY = slotCenterY - cl.anchorY;
        cl.relCoords.forEach((pt, id) => {
          relCoords.set(id, { x: pt.x + colGap, y: pt.y + offsetY });
        });
        cursorY += cl.height;
      }

      relCoords.set(node.id, { x: 0, y: 0 });
      return { id: node.id, relCoords, height: Math.max(singleStepY, totalChildH), anchorY: 0 };
    };

    const treeObj = buildSubtree(rootNode);
    const laidOut = layoutSubtree(treeObj);

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    laidOut.relCoords.forEach((pt) => {
      if (pt.x < minX) minX = pt.x;
      if (pt.x > maxX) maxX = pt.x;
      if (pt.y < minY) minY = pt.y;
      if (pt.y > maxY) maxY = pt.y;
    });
    const midX = (minX + maxX) / 2;
    const midY = (minY + maxY) / 2;

    laidOut.relCoords.forEach((pt, id) => {
      pos.set(id, {
        x: cx + (pt.x - midX),
        y: cy + (pt.y - midY),
      });
    });

    // Final guarantee of zero rectangular overlap in branch mode
    resolveCollisions(
      pos,
      visibleNodes.map((n) => n.id),
      rootNode.id,
      202,
      68,
      24
    );
    return pos;
  }

  // Deterministic Force Network with gentle territory sector gravity
  const simNodes: any[] = visibleNodes.map((n, i) => {
    const tKey = (n.territory && n.territory !== 'root' ? n.territory : 'shop_floor') as Exclude<TerritoryId, 'root'>;
    const [s, e] = SECTOR_RANGES[tKey];
    const mid = (s + e) / 2;
    const dist = n.id === ROOT_ID ? 0 : 140 + n.depth * 130;
    return {
      id: n.id,
      depth: n.depth,
      territory: n.territory,
      tx: cx + Math.cos(mid) * dist,
      ty: cy + Math.sin(mid) * dist,
      x: cx + Math.cos(mid + ((i % 7) - 3) * 0.16) * dist,
      y: cy + Math.sin(mid + ((i % 7) - 3) * 0.16) * dist,
      fx: n.id === ROOT_ID ? cx : undefined,
      fy: n.id === ROOT_ID ? cy : undefined,
    };
  });
  const idSet = new Set(simNodes.map((s) => s.id));
  const simLinks = graph.edges
    .filter((e) => idSet.has(e.source) && idSet.has(e.target) && (e.isPrimaryHierarchy || visibleNodes.length < 130))
    .map((e) => ({ source: e.source, target: e.target, isHier: e.isPrimaryHierarchy }));

  const sim = d3
    .forceSimulation(simNodes)
    .force(
      'link',
      d3
        .forceLink(simLinks)
        .id((d: any) => d.id)
        .distance((l: any) => (l.isHier ? 245 : 300))
        .strength((l: any) => (l.isHier ? 0.78 : 0.14))
    )
    .force('charge', d3.forceManyBody().strength(visibleNodes.length > 75 ? -720 : -980))
    .force('collide', d3.forceCollide().radius((d: any) => (d.depth === 0 ? 128 : 114)).strength(1))
    .force('x', d3.forceX((d: any) => d.tx).strength(0.14))
    .force('y', d3.forceY((d: any) => d.ty).strength(0.14))
    .stop();

  const ticks = Math.min(200, Math.max(90, 220 - visibleNodes.length));
  for (let i = 0; i < ticks; i++) sim.tick();
  for (const s of simNodes) pos.set(s.id, { x: s.x, y: s.y });
  return pos;
}

export const GraphCanvas: React.FC<GraphCanvasProps> = ({
  graph,
  visibleNodeIds,
  expandedIds,
  selectedNodeId,
  selectedVariableIds,
  activeTerritory,
  focusMode,
  isolatedSet,
  isolationLabel = null,
  highlightedPath,
  layoutMode,
  showCrossEdges,
  showDataFlowOverlay = false,
  onToggleDataFlow,
  showLegend = false,
  zenMode = false,
  filterOpen = false,
  truncatedParents = [],
  hiddenRelationCategories,
  hiddenEdgeFamilies,
  onToggleEdgeFamily,
  diagramLayoutType = 'tiered',
  onChangeDiagramLayout,
  correlationFilter = 'all',
  onChangeCorrelationFilter,
  onOpenAddAssetModal,
  onOpenSop,
  heatmapMode = 'off',
  rippleResult = null,
  nodeNotes = {},
  darkMode = false,
  initialPinnedCoords,
  initialTransform,
  zoomCommand,
  onNodeClick,
  onInspectNode,
  onToggleExpand,
  onToggleUnlockParent,
  onFilterParent,
  onPinnedCoordsChange,
  onZoomTransformChange,
}) => {
  const { t, lang } = useLanguage();
  const heatmapMetrics = useMemo(() => computeHeatmapMetrics(graph), [graph]);
  const rippleImpactMap = useMemo(() => {
    const m = new Map<string, { hop: number; score: number }>();
    if (rippleResult) {
      for (const n of rippleResult.impactedNodes) m.set(n.nodeId, { hop: n.hop, score: n.impactScore });
    }
    return m;
  }, [rippleResult]);
  const [dataFlowStreamFilter, setDataFlowStreamFilter] = useState<DataFlowFilter>('all');
  const [activeFlowChainIds, setActiveFlowChainIds] = useState<string[]>([]);
  const [hoveredFlowArcId, setHoveredFlowArcId] = useState<string | null>(null);
  useEffect(() => {
    if (!showDataFlowOverlay) {
      setActiveFlowChainIds([]);
      setHoveredFlowArcId(null);
    }
  }, [showDataFlowOverlay]);
  const rippleEdgeSet = useMemo(() => new Set(rippleResult?.impactedEdgeIds ?? []), [rippleResult]);
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [size, setSize] = useState({ width: 1440, height: 900 });
  const [transform, setTransform] = useState<d3.ZoomTransform>(() =>
    initialTransform
      ? d3.zoomIdentity.translate(initialTransform.x, initialTransform.y).scale(initialTransform.k)
      : d3.zoomIdentity
  );
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedCoords, setPinnedCoords] = useState<Map<string, { x: number; y: number }>>(() => {
    const m = new Map<string, { x: number; y: number }>();
    if (initialPinnedCoords) {
      for (const [k, v] of Object.entries(initialPinnedCoords)) m.set(k, v);
    }
    return m;
  });
  const pinnedCoordsRef = useRef<Map<string, { x: number; y: number }>>(pinnedCoords);
  const initialMountRef = useRef(true);
  const descCache = useMemo(() => computeDescendantCounts(graph), [graph]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0]?.contentRect;
      if (r && r.width > 0 && r.height > 0) setSize({ width: r.width, height: r.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (initialMountRef.current) {
      initialMountRef.current = false;
      return;
    }
    const empty = new Map<string, { x: number; y: number }>();
    pinnedCoordsRef.current = empty;
    setPinnedCoords(empty);
    onPinnedCoordsChange?.({});
  }, [layoutMode]);

  const effectiveVisibleIds = useMemo(() => {
    if (isolatedSet && isolatedSet.size > 0) return isolatedSet;
    return visibleNodeIds;
  }, [isolatedSet, visibleNodeIds]);

  const tieredLayout = useMemo(() => {
    if (!isolatedSet || isolatedSet.size === 0) return null;
    const scId = extractScenarioIdFromLabel(isolationLabel);
    return computeTieredScenarioLayout(
      graph,
      effectiveVisibleIds,
      size.width / 2,
      size.height / 2,
      scId,
      diagramLayoutType
    );
  }, [graph, isolatedSet, effectiveVisibleIds, isolationLabel, size.width, size.height, diagramLayoutType]);

  // Clear pinned manual node drags whenever diagram layout switches so fresh layout aligns cleanly
  const prevDiagramLayoutRef = useRef(diagramLayoutType);
  useEffect(() => {
    if (prevDiagramLayoutRef.current !== diagramLayoutType) {
      prevDiagramLayoutRef.current = diagramLayoutType;
      const empty = new Map<string, { x: number; y: number }>();
      pinnedCoordsRef.current = empty;
      setPinnedCoords(empty);
    }
  }, [diagramLayoutType]);

  const basePositions = useMemo(() => {
    if (tieredLayout) return tieredLayout.positions;
    return computePositions(graph, effectiveVisibleIds, layoutMode, size.width, size.height);
  }, [tieredLayout, graph, effectiveVisibleIds, layoutMode, size.width, size.height]);

  const positionedNodes: PositionedNode[] = useMemo(() => {
    return graph.nodes
      .filter((n) => effectiveVisibleIds.has(n.id))
      .map((n) => {
        const pin = pinnedCoords.get(n.id);
        const bp = basePositions.get(n.id) ?? { x: size.width / 2, y: size.height / 2 };
        const vis = NODE_VISUALS[n.nodeClass];
        const children = graph.childrenMap.get(n.id) ?? [];
        const hiddenChildCount = children.filter((cid) => !effectiveVisibleIds.has(cid)).length;
        return {
          ...n,
          tx: pin ? pin.x : bp.x,
          ty: pin ? pin.y : bp.y,
          radius: n.machineIllustration ? Math.max(21, vis.radius) : vis.radius,
          hasChildren: children.length > 0,
          hiddenChildCount,
          descCount: descCache.get(n.id) ?? 0,
        };
      });
  }, [graph.nodes, graph.childrenMap, effectiveVisibleIds, pinnedCoords, basePositions, size.width, size.height, descCache]);

  const posLookup = useMemo(() => {
    const m = new Map<string, PositionedNode>();
    for (const n of positionedNodes) m.set(n.id, n);
    return m;
  }, [positionedNodes]);

  // Dynamic outer radius for the 3 translucent hatched territory wedges (follows expansion!)
  const territoryOuterR = useMemo(() => {
    const cx = size.width / 2;
    const cy = size.height / 2;
    let maxDist = 335;
    for (const n of positionedNodes) {
      if (n.id === ROOT_ID) continue;
      maxDist = Math.max(maxDist, Math.hypot(n.tx - cx, n.ty - cy) + 104);
    }
    return Math.min(2000, maxDist);
  }, [positionedNodes, size.width, size.height]);

  const highlightedTerritory: TerritoryId | null = useMemo(() => {
    if (hoveredId) return posLookup.get(hoveredId)?.territory ?? null;
    if (selectedNodeId) return posLookup.get(selectedNodeId)?.territory ?? null;
    if (activeTerritory !== 'all') return activeTerritory;
    return null;
  }, [hoveredId, selectedNodeId, posLookup, activeTerritory]);

  const emphasis = useMemo(() => {
    const activeNodes = new Set<string>();
    const activeEdges = new Set<string>();
    if (highlightedPath && highlightedPath.nodeIds.length > 0) {
      highlightedPath.nodeIds.forEach((id) => activeNodes.add(id));
      highlightedPath.edgeIds.forEach((id) => activeEdges.add(id));
      return { hasEmphasis: true, activeNodes, activeEdges };
    }
    const anchor = hoveredId ?? (focusMode ? selectedNodeId : null);
    if (anchor && posLookup.has(anchor)) {
      activeNodes.add(anchor);
      const adj = graph.adjacencyMap.get(anchor) ?? [];
      for (const item of adj) {
        if (posLookup.has(item.neighborId)) {
          activeNodes.add(item.neighborId);
          activeEdges.add(item.edge.id);
        }
      }
      return { hasEmphasis: true, activeNodes, activeEdges };
    }
    return { hasEmphasis: false, activeNodes, activeEdges };
  }, [highlightedPath, hoveredId, focusMode, selectedNodeId, posLookup, graph.adjacencyMap]);

  const visibleEdges: GraphEdge[] = useMemo(() => {
    return graph.edges.filter((e) => {
      if (!posLookup.has(e.source) || !posLookup.has(e.target)) return false;
      if (e.semanticCategory && hiddenRelationCategories?.has(e.semanticCategory) && !e.isPrimaryHierarchy) return false;
      if (hiddenEdgeFamilies && hiddenEdgeFamilies.has(getEdgeLineFamily(e))) return false;
      if (e.isPrimaryHierarchy) return true;
      if (rippleEdgeSet.has(e.id)) return true;
      if (emphasis.activeEdges.has(e.id)) return true;
      if (isolatedSet) return true;
      return showCrossEdges && positionedNodes.length <= 220;
    });
  }, [graph.edges, posLookup, hiddenRelationCategories, hiddenEdgeFamilies, rippleEdgeSet, emphasis.activeEdges, isolatedSet, showCrossEdges, positionedNodes.length]);

  const crossBundles = useMemo(() => {
    if (positionedNodes.length <= 38 || layoutMode === 'branch' || isolatedSet) return [];
    const bundles = aggregateCrossTerritoryEdges(visibleEdges, graph.nodeMap);
    return bundles.filter((b) => b.edgeCount >= 2);
  }, [visibleEdges, graph.nodeMap, positionedNodes.length, layoutMode, isolatedSet]);

  // Universal live Data Flow across macro zones, expanded blocks, AND isolated scenario views
  const universalFlows = useMemo(() => {
    if (!showDataFlowOverlay) return null;
    const ids = positionedNodes.map((n) => n.id);
    return buildUniversalDataFlows(graph, ids, {
      isIsolatedScenario: Boolean(tieredLayout),
      streamFilter: dataFlowStreamFilter,
      maxArcs: tieredLayout ? 90 : 48,
      maxChains: 6,
    });
  }, [showDataFlowOverlay, graph, positionedNodes, tieredLayout, dataFlowStreamFilter]);

  const activeFlowChainSet = useMemo(() => new Set(activeFlowChainIds), [activeFlowChainIds]);

  const crossZoneFlows = useMemo(() => {
    if (!showDataFlowOverlay || !universalFlows) return [];
    const zoneAbbr = (id: string): string => {
      if (id === 'ZONE-SHOP-FLOOR') return 'SF';
      if (id === 'ZONE-TOP-FLOOR') return 'TF';
      if (id === 'ZONE-BUSINESS') return 'BIZ';
      return '';
    };
    return universalFlows.arcs
      .filter((arc) => posLookup.has(arc.sourceId) && posLookup.has(arc.targetId))
      .map((arc) => {
        const sNode = graph.nodeMap.get(arc.sourceId);
        const tNode = graph.nodeMap.get(arc.targetId);
        const meta = DATA_FLOW_STREAMS[arc.dominantStream];
        const sAbbr = zoneAbbr(arc.sourceId);
        const tAbbr = zoneAbbr(arc.targetId);
        const label =
          arc.isMacroZone && sAbbr && tAbbr
            ? `${sAbbr} → ${tAbbr}`
            : `${meta.code} · ${arc.count}`;
        return {
          ...arc,
          label,
          color: meta.color,
          marker: `url(#arrow-df-${arc.dominantStream})`,
          fromTitle: sNode?.shortLabel ?? sNode?.label ?? arc.sourceId,
          toTitle: tNode?.shortLabel ?? tNode?.label ?? arc.targetId,
        };
      });
  }, [showDataFlowOverlay, universalFlows, posLookup, graph.nodeMap]);

  const renderedNodes = useMemo(() => {
    if (positionedNodes.length <= 80) return positionedNodes;
    return positionedNodes.filter(
      (n) =>
        n.id === ROOT_ID ||
        n.nodeClass === 'territory' ||
        n.id === selectedNodeId ||
        n.id === hoveredId ||
        (highlightedPath?.nodeIds.includes(n.id) ?? false) ||
        isNodeInViewport(n.tx, n.ty, transform, size.width, size.height, 220)
    );
  }, [positionedNodes, selectedNodeId, hoveredId, highlightedPath, transform, size.width, size.height]);

  // Setup D3 zoom
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const svg = d3.select(svgEl);
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.2, 3.4])
      .on('zoom', (event) => {
        setTransform(event.transform);
        onZoomTransformChange?.({ x: event.transform.x, y: event.transform.y, k: event.transform.k });
      });
    zoomBehaviorRef.current = zoom;
    svg.call(zoom as any);
    if (initialTransform) {
      svg.call(zoom.transform as any, d3.zoomIdentity.translate(initialTransform.x, initialTransform.y).scale(initialTransform.k));
    }
    svg.on('dblclick.zoom', null);
    return () => {
      svg.on('.zoom', null);
    };
  }, []);

  // Fit / zoom / center commands
  useEffect(() => {
    const svgEl = svgRef.current;
    const zoom = zoomBehaviorRef.current;
    if (!svgEl || !zoom || !zoomCommand) return;
    const svg = d3.select(svgEl);

    if (zoomCommand.type === 'in') {
      svg.transition().duration(260).ease(d3.easeCubicOut).call(zoom.scaleBy as any, 1.32);
    } else if (zoomCommand.type === 'out') {
      svg.transition().duration(260).ease(d3.easeCubicOut).call(zoom.scaleBy as any, 0.76);
    } else if (zoomCommand.type === 'center' && zoomCommand.targetId) {
      const target = posLookup.get(zoomCommand.targetId);
      if (target) {
        const k = Math.max(0.85, Math.min(1.25, transform.k));
        const tx = size.width / 2 - target.tx * k;
        const ty = size.height / 2 - target.ty * k;
        svg.transition().duration(520).ease(d3.easeCubicOut).call(zoom.transform as any, d3.zoomIdentity.translate(tx, ty).scale(k));
      }
    } else if (zoomCommand.type === 'fit') {
      if (positionedNodes.length === 0) return;
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      const includeZones = layoutMode === 'radial' && positionedNodes.length <= 4 && !isolatedSet;
      if (includeZones) {
        const cx = size.width / 2;
        const cy = size.height / 2;
        minX = cx - 410;
        maxX = cx + 410;
        minY = cy - 380;
        maxY = cy + 345;
      } else if (tieredLayout && tieredLayout.tierBands.length > 0) {
        for (const band of tieredLayout.tierBands) {
          minX = Math.min(minX, band.x - 90);
          maxX = Math.max(maxX, band.x + band.width + 90);
          minY = Math.min(minY, band.y - 24);
          maxY = Math.max(maxY, band.y + band.height + 24);
        }
      } else {
        for (const n of positionedNodes) {
          minX = Math.min(minX, n.tx - 88);
          maxX = Math.max(maxX, n.tx + 88);
          minY = Math.min(minY, n.ty - 64);
          maxY = Math.max(maxY, n.ty + 72);
        }
      }
      const bw = Math.max(200, maxX - minX);
      const bh = Math.max(200, maxY - minY);
      const padX = 56;
      const rightInset = selectedNodeId && size.width >= 768 ? 424 : 0;
      const padTop = 78;
      const padBottom = 96;
      const availW = Math.max(180, size.width - rightInset - padX * 2);
      const availH = Math.max(180, size.height - padTop - padBottom);
      const scale = Math.max(0.24, Math.min(1.18, Math.min(availW / bw, availH / bh)));
      const tx = padX + availW / 2 - ((minX + maxX) / 2) * scale;
      const ty = padTop + availH / 2 - ((minY + maxY) / 2) * scale;
      svg.transition().duration(480).ease(d3.easeCubicOut).call(zoom.transform as any, d3.zoomIdentity.translate(tx, ty).scale(scale));
    }
  }, [zoomCommand, size.width, size.height]);

  // Drag-to-pin pointer logic
  const dragRef = useRef<{ id: string; startX: number; startY: number; nodeX: number; nodeY: number; moved: boolean } | null>(null);
  const handleNodePointerDown = (e: React.PointerEvent, node: PositionedNode) => {
    e.stopPropagation();
    dragRef.current = {
      id: node.id,
      startX: e.clientX,
      startY: e.clientY,
      nodeX: node.tx,
      nodeY: node.ty,
      moved: false,
    };
    const onMove = (me: PointerEvent) => {
      const ds = dragRef.current;
      if (!ds) return;
      const dx = (me.clientX - ds.startX) / transform.k;
      const dy = (me.clientY - ds.startY) / transform.k;
      if (Math.hypot(me.clientX - ds.startX, me.clientY - ds.startY) > 4.5) ds.moved = true;
      if (ds.moved) {
        const next = new Map(pinnedCoordsRef.current);
        next.set(ds.id, { x: ds.nodeX + dx, y: ds.nodeY + dy });
        pinnedCoordsRef.current = next;
        setPinnedCoords(next);
      }
    };
    const onUp = (ue: PointerEvent) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      const ds = dragRef.current;
      dragRef.current = null;
      if (ds && ds.moved) {
        const obj: Record<string, { x: number; y: number }> = {};
        pinnedCoordsRef.current.forEach((v, k) => { obj[k] = v; });
        onPinnedCoordsChange?.(obj);
      } else if (ds && !ds.moved) {
        onNodeClick(node, node.hasChildren, ue.shiftKey);
      }
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Minimap bounds
  const minimapData = useMemo(() => {
    if (positionedNodes.length === 0) return null;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const n of positionedNodes) {
      minX = Math.min(minX, n.tx - 60);
      maxX = Math.max(maxX, n.tx + 60);
      minY = Math.min(minY, n.ty - 60);
      maxY = Math.max(maxY, n.ty + 60);
    }
    const bw = Math.max(240, maxX - minX);
    const bh = Math.max(240, maxY - minY);
    const mapW = 148;
    const mapH = 92;
    const s = Math.min((mapW - 14) / bw, (mapH - 14) / bh);
    const ox = (mapW - bw * s) / 2 - minX * s;
    const oy = (mapH - bh * s) / 2 - minY * s;
    const vx = (-transform.x / transform.k) * s + ox;
    const vy = (-transform.y / transform.k) * s + oy;
    const vw = (size.width / transform.k) * s;
    const vh = (size.height / transform.k) * s;
    return { mapW, mapH, s, ox, oy, vx, vy, vw, vh };
  }, [positionedNodes, transform, size.width, size.height]);

  const hoveredNode = hoveredId ? posLookup.get(hoveredId) : null;
  const cx = size.width / 2;
  const cy = size.height / 2;

  return (
    <div
      ref={containerRef}
      data-testid="graph-canvas"
      data-visible-count={positionedNodes.length}
      data-selected-node={selectedNodeId ?? ''}
      data-layout-mode={layoutMode}
      className="relative h-full w-full overflow-hidden graph-dot-grid select-none"
    >
      <svg
        ref={svgRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        role="img"
        aria-label={`Interactive 2D knowledge graph starting from FACTORY across SHOP FLOOR DIVISION, TOP FLOOR, and BUSINESS showing ${positionedNodes.length} visible entities`}
      >
        <defs>
          {/* Delicate diagonal hatching patterns ("arsiran") for the 3 persistent spatial territories */}
          <pattern id="hatch-shop-floor" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(42)">
            <line x1="0" y1="0" x2="0" y2="12" stroke="rgba(2, 132, 199, 0.14)" strokeWidth="1.2" />
          </pattern>
          <pattern id="hatch-top-floor" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-42)">
            <line x1="0" y1="0" x2="0" y2="12" stroke="rgba(15, 23, 42, 0.11)" strokeWidth="1.2" />
          </pattern>
          <pattern id="hatch-business" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(0)">
            <line x1="0" y1="0" x2="0" y2="12" stroke="rgba(217, 119, 6, 0.14)" strokeWidth="1.15" />
          </pattern>

          {/* Apple Satin Surface & Anodized Obsidian Gradients */}
          <linearGradient id="grad-obsidian" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2C2C2E" />
            <stop offset="55%" stopColor="#1D1D1F" />
            <stop offset="100%" stopColor="#121214" />
          </linearGradient>
          <linearGradient id="grad-territory" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F5F5F7" />
          </linearGradient>
          <linearGradient id="grad-card-start" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F5F5F7" />
          </linearGradient>
          <linearGradient id="grad-card-goal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F4FAFC" />
          </linearGradient>
          <linearGradient id="grad-card-intent" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F5F9FF" />
          </linearGradient>
          <linearGradient id="grad-card-fact" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#FFFBF2" />
          </linearGradient>
          <linearGradient id="grad-card-risk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#FFF6F6" />
          </linearGradient>
          <linearGradient id="grad-card-hint" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#FAF6FF" />
          </linearGradient>
          <linearGradient id="grad-card-digest" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F4FBF7" />
          </linearGradient>

          {/* Soft Multi-Layered Apple Elevation Shadows */}
          <filter id="card-shadow" x="-18%" y="-24%" width="136%" height="168%">
            <feDropShadow dx="0" dy="3" stdDeviation="4.5" floodColor="#000000" floodOpacity="0.045" />
            <feDropShadow dx="0" dy="1" stdDeviation="1" floodColor="#000000" floodOpacity="0.04" />
          </filter>
          <filter id="card-shadow-root" x="-24%" y="-32%" width="148%" height="184%">
            <feDropShadow dx="0" dy="12" stdDeviation="14" floodColor="#000000" floodOpacity="0.18" />
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#000000" floodOpacity="0.10" />
          </filter>

          {/* Colored Edge Arrow Markers */}
          <marker id="arrow-teal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.4 L 9 5 L 0 8.6 z" fill="#14B8A6" />
          </marker>
          <marker id="arrow-slate" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.4 L 9 5 L 0 8.6 z" fill="#475569" />
          </marker>
          <marker id="arrow-obsidian" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#18181B" />
          </marker>
          <marker id="arrow-amber-line" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.4 L 9 5 L 0 8.6 z" fill="#CA8A04" />
          </marker>
          <marker id="arrow-crimson" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1.4 L 9 5 L 0 8.6 z" fill="#991B1B" />
          </marker>
          <marker id="arrow-highlight" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#D97706" />
          </marker>
          {/* Universal Data Flow Stream Arrow Markers */}
          <marker id="arrow-df-telemetry" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#0071E3" />
          </marker>
          <marker id="arrow-df-transform" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#7C3AED" />
          </marker>
          <marker id="arrow-df-evidence" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#D97706" />
          </marker>
          <marker id="arrow-df-impact" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#16A34A" />
          </marker>
        </defs>

        <g transform={`translate(${transform.x},${transform.y}) scale(${transform.k})`}>
          {/* 3 PERSISTENT TRANSLUCENT HATCHED TERRITORY REGIONS (Radial & Force views) */}
          {layoutMode !== 'branch' && !isolatedSet && (
            <g aria-hidden="true" data-testid="territory-zones">
              {/* Soft reference rings centered on FACTORY */}
              <circle cx={cx} cy={cy} r={185} fill="none" stroke="rgba(148, 163, 184, 0.24)" strokeDasharray="3 5" strokeWidth={1} />
              <circle cx={cx} cy={cy} r={territoryOuterR} fill="none" stroke="rgba(148, 163, 184, 0.18)" strokeWidth={1} />

              {(['top_floor', 'shop_floor', 'business'] as const).map((tKey) => {
                const meta = TERRITORY_META[tKey];
                const [aStart, aEnd] = SECTOR_RANGES[tKey];
                const isActive = !highlightedTerritory || highlightedTerritory === 'root' || highlightedTerritory === tKey;
                const wedgeD = arcWedgePath(cx, cy, 46, territoryOuterR, aStart, aEnd);
                const midA = (aStart + aEnd) / 2;
                const labelR = territoryOuterR + 18;
                const lx = cx + Math.cos(midA) * labelR;
                const ly = cy + Math.sin(midA) * labelR;
                const hatchId =
                  tKey === 'shop_floor' ? 'hatch-shop-floor' : tKey === 'top_floor' ? 'hatch-top-floor' : 'hatch-business';

                return (
                  <g
                    key={tKey}
                    style={{
                      opacity: isActive ? (highlightedTerritory === tKey ? 1 : 0.88) : 0.34,
                      transition: 'opacity 320ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  >
                    <path d={wedgeD} fill={meta.tint} />
                    <path d={wedgeD} fill={`url(#${hatchId})`} />
                    <path
                      d={wedgeD}
                      fill="none"
                      stroke={meta.stroke}
                      strokeWidth={highlightedTerritory === tKey ? 1.5 : 1}
                      strokeDasharray="6 5"
                    />
                    <text
                      x={lx}
                      y={ly}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={positionedNodes.length <= 4 ? 11 : 12.5}
                      fontWeight={700}
                      letterSpacing="0.14em"
                      fill={meta.accent}
                      opacity={0.85}
                      pointerEvents="none"
                    >
                      {meta.label}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* 4-TIER / MULTI-MODE SCENARIO SWIMLANE BANDS (shown automatically on highlighted/isolated scenario graphs) */}
          {tieredLayout && diagramLayoutType === 'spider' && (
            <g aria-hidden="true" data-testid="spider-ring-guides">
              {[190, 320, 450, 580].map((r, i) => (
                <g key={r}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill="none"
                    stroke={darkMode ? 'rgba(148,163,184,0.22)' : 'rgba(15,23,42,0.12)'}
                    strokeWidth={1.1}
                    strokeDasharray="6 6"
                  />
                  <text
                    x={cx}
                    y={cy - r - 8}
                    textAnchor="middle"
                    fontSize={9}
                    fontWeight={700}
                    letterSpacing="0.08em"
                    fill={darkMode ? '#98989D' : '#475569'}
                  >
                    {['01 TOP', '02 GROUND', '03 TOOLS/LOGIC', '04 DATA'][i]}
                  </text>
                </g>
              ))}
            </g>
          )}
          {tieredLayout && diagramLayoutType !== 'spider' && tieredLayout.tierBands.length > 0 && (
            <g data-testid="scenario-tier-bands" aria-label="4-tier scenario responsibility to data hierarchy">
              {tieredLayout.tierBands.map((band) => {
                const { tier } = band;
                const isVerticalCol =
                  diagramLayoutType === 'branch' || diagramLayoutType === 'matrix' || diagramLayoutType === 'flow';
                return (
                  <g key={tier.index}>
                    <rect
                      x={band.x}
                      y={band.y}
                      width={band.width}
                      height={band.height}
                      rx={14}
                      fill={darkMode ? tier.tintDark : tier.tintLight}
                      stroke={darkMode ? tier.strokeDark : tier.strokeLight}
                      strokeWidth={1.15}
                      strokeDasharray="6 4"
                    />
                    {isVerticalCol ? (
                      <rect
                        x={band.x + 12}
                        y={band.y}
                        width={Math.max(24, band.width - 24)}
                        height={4}
                        rx={2}
                        fill={tier.accent}
                        opacity={darkMode ? 0.85 : 0.72}
                      />
                    ) : (
                      <rect
                        x={band.x}
                        y={band.y + 10}
                        width={4}
                        height={Math.max(18, band.height - 20)}
                        rx={2}
                        fill={tier.accent}
                        opacity={darkMode ? 0.85 : 0.72}
                      />
                    )}
                    <text
                      x={band.x + 16}
                      y={band.y + 18}
                      dominantBaseline="central"
                      fontSize={10.5}
                      fontWeight={700}
                      letterSpacing="0.06em"
                      fill={darkMode ? '#F5F5F7' : tier.accent}
                    >
                      {(lang === 'id' ? tier.shortId : tier.shortEn).toUpperCase()}
                    </text>
                    {!isVerticalCol && (
                      <text
                        x={band.x + 210}
                        y={band.y + 18}
                        dominantBaseline="central"
                        fontSize={9.5}
                        fontWeight={500}
                        fill={darkMode ? '#98989D' : '#64748B'}
                      >
                        {lang === 'id' ? tier.subId : tier.subEn}
                      </text>
                    )}
                    <text
                      x={band.x + band.width - 16}
                      y={band.y + (isVerticalCol ? 33 : 18)}
                      textAnchor="end"
                      dominantBaseline="central"
                      fontSize={9.5}
                      fontWeight={700}
                      fill={darkMode ? '#D1D1D6' : '#475569'}
                      className="tabular-nums"
                    >
                      {band.nodeCount} {lang === 'id' ? 'entitas' : band.nodeCount === 1 ? 'item' : 'items'}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* EDGES LAYER — Clean orthogonal staggered buses in Scenario Tier Mode, Bezier curves in normal views */}
          <g>
            {visibleEdges.map((edge) => {
              const s = posLookup.get(edge.source);
              const t = posLookup.get(edge.target);
              if (!s || !t) return null;
              const isPathEdge = highlightedPath?.edgeIds.includes(edge.id) ?? false;
              const isActive = emphasis.activeEdges.has(edge.id);
              const isDim = emphasis.hasEmphasis && !isActive && (focusMode || Boolean(highlightedPath));

              const sDims = getCardDims(s);
              const tDims = getCardDims(t);
              let sx = s.tx;
              let sy = s.ty;
              let tx = t.tx;
              let ty = t.ty;
              let dPath = '';
              let lx = (s.tx + t.tx) / 2;
              let ly = (s.ty + t.ty) / 2;

              const routedTierEdge = tieredLayout?.edgeRoutes.get(edge.id);
              if (routedTierEdge) {
                dPath = routedTierEdge.d;
                lx = routedTierEdge.labelX;
                ly = routedTierEdge.labelY;
              } else if (layoutMode === 'branch') {
                // Route cleanly right-edge → left-edge (or reversed if target sits left)
                if (t.tx >= s.tx) {
                  sx = s.tx + sDims.w / 2;
                  tx = t.tx - tDims.w / 2;
                } else {
                  sx = s.tx - sDims.w / 2;
                  tx = t.tx + tDims.w / 2;
                }
                const spanX = tx - sx;
                if (Math.abs(spanX) > 290 && edge.isPrimaryHierarchy) {
                  // Wrapped multi-column card: arc smoothly through the horizontal corridor just above/below the target row
                  const dirY = ty >= sy ? -1 : 1;
                  const laneY = ty + dirY * (tDims.h / 2 + 12);
                  const c1x = sx + Math.min(72, Math.abs(spanX) * 0.22);
                  const c2x = tx - 38;
                  dPath = `M${sx.toFixed(1)},${sy.toFixed(1)} C${c1x.toFixed(1)},${sy.toFixed(1)} ${(sx + 56).toFixed(1)},${laneY.toFixed(1)} ${(sx + 108).toFixed(1)},${laneY.toFixed(1)} L${c2x.toFixed(1)},${laneY.toFixed(1)} C${(tx - 16).toFixed(1)},${laneY.toFixed(1)} ${(tx - 14).toFixed(1)},${ty.toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)}`;
                  lx = (sx + tx) / 2;
                  ly = laneY;
                } else {
                  const c1x = sx + spanX * 0.48;
                  const c2x = tx - spanX * 0.48;
                  dPath = `M${sx.toFixed(1)},${sy.toFixed(1)} C${c1x.toFixed(1)},${sy.toFixed(1)} ${c2x.toFixed(1)},${ty.toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)}`;
                  lx = (sx + tx) / 2;
                  ly = (sy + ty) / 2;
                }
              } else {
                const dx = t.tx - s.tx;
                const dy = t.ty - s.ty;
                const dist = Math.hypot(dx, dy) || 1;
                const ux = dx / dist;
                const uy = dy / dist;
                // Clip start/end onto rectangular card boundary cleanly
                const sScale = Math.min(Math.abs(ux) > 0.001 ? sDims.w / 2 / Math.abs(ux) : 9999, Math.abs(uy) > 0.001 ? sDims.h / 2 / Math.abs(uy) : 9999);
                const tScale = Math.min(Math.abs(ux) > 0.001 ? tDims.w / 2 / Math.abs(ux) : 9999, Math.abs(uy) > 0.001 ? tDims.h / 2 / Math.abs(uy) : 9999);
                sx = s.tx + ux * sScale;
                sy = s.ty + uy * sScale;
                tx = t.tx - ux * tScale;
                ty = t.ty - uy * tScale;
                const curve = edge.isCrossDomain ? 0.14 : 0.05;
                lx = (sx + tx) / 2 - (dy / dist) * (dist * curve);
                ly = (sy + ty) / 2 + (dx / dist) * (dist * curve);
                dPath = `M${sx.toFixed(1)},${sy.toFixed(1)} Q${lx.toFixed(1)},${ly.toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)}`;
              }

              const lineFamily = getEdgeLineFamily(edge);
              const lineSpec = EDGE_LINE_PALETTE[lineFamily];
              const isDataFlowActive = showDataFlowOverlay && edge.relation !== 'contains';
              const dfStream = isDataFlowActive ? classifyEdgeDataStream(edge, graph) : null;
              const dfMeta = dfStream ? DATA_FLOW_STREAMS[dfStream] : null;
              const matchesStream = !isDataFlowActive || dataFlowStreamFilter === 'all' || dfStream === dataFlowStreamFilter;
              const inActiveChain =
                activeFlowChainSet.size > 0 &&
                activeFlowChainSet.has(edge.source) &&
                activeFlowChainSet.has(edge.target);
              const isHoverEdgeDim =
                !focusMode && !highlightedPath && hoveredId !== null && !isActive && edge.isCrossDomain;
              const stroke = isPathEdge ? '#D97706' : inActiveChain && dfMeta ? dfMeta.color : dfMeta ? dfMeta.color : lineSpec.color;
              const strokeWidth = isPathEdge
                ? 2.6
                : inActiveChain
                ? 3.0
                : isActive
                ? edge.isCrossDomain
                  ? 2.5
                  : 2.1
                : isDataFlowActive && tieredLayout
                ? 2.0
                : edge.isPrimaryHierarchy
                ? 1.4
                : 1.25;
              const matchesCorr =
                !tieredLayout ||
                correlationFilter === 'all' ||
                edgeMatchesCorrelationFilter(edge, graph, correlationFilter);
              const opacity = !matchesCorr || !matchesStream
                ? 0.07
                : activeFlowChainSet.size > 0 && !inActiveChain
                ? 0.14
                : isDim
                ? 0.08
                : isHoverEdgeDim
                ? 0.16
                : isPathEdge || isActive || inActiveChain
                ? 1
                : isDataFlowActive && tieredLayout
                ? 0.92
                : edge.isCrossDomain
                ? 0.68
                : 0.82;
              const dash = isPathEdge
                ? '7 4'
                : isDataFlowActive && tieredLayout
                ? '6 4'
                : edge.relation === 'conflicts_with'
                ? '4 3'
                : edge.epistemicClass && EPISTEMIC_META[edge.epistemicClass].strokeDash
                ? EPISTEMIC_META[edge.epistemicClass].strokeDash
                : undefined;
              const showFlowPulse = Boolean(isDataFlowActive && tieredLayout && matchesCorr && matchesStream && opacity > 0.5);

              return (
                <g key={edge.id} style={{ opacity }}>
                  {showFlowPulse && dfMeta && (
                    <path
                      d={dPath}
                      fill="none"
                      stroke={dfMeta.color}
                      strokeOpacity={0.14}
                      strokeWidth={strokeWidth + 4}
                      strokeLinecap="round"
                    />
                  )}
                  <path
                    d={dPath}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                    strokeDasharray={dash}
                    className={isPathEdge || (isDataFlowActive && tieredLayout) ? 'edge-animated-flow' : undefined}
                    markerEnd={
                      isPathEdge
                        ? 'url(#arrow-highlight)'
                        : dfStream
                        ? `url(#arrow-df-${dfStream})`
                        : lineSpec.marker
                    }
                  />
                  {showFlowPulse && dfMeta && (
                    <circle r={3.2} fill={dfMeta.color} stroke="#FFFFFF" strokeWidth={0.9}>
                      <animateMotion dur="2.6s" repeatCount="indefinite" path={dPath} />
                    </circle>
                  )}
                  {showFlowPulse && dfMeta && (visibleEdges.length <= 42 || isActive || inActiveChain) && (
                    <g transform={`translate(${lx.toFixed(1)},${ly.toFixed(1)})`}>
                      <rect x={-16} y={-7.5} width={32} height={15} rx={4} fill={dfMeta.color} />
                      <text textAnchor="middle" dominantBaseline="central" fontSize={7.2} fontWeight={700} fill="#FFFFFF" letterSpacing="0.04em">
                        {dfMeta.code}
                      </text>
                    </g>
                  )}
                  {!showFlowPulse && (isPathEdge || (isActive && transform.k > 0.62 && visibleEdges.length < 180)) && edge.relation !== 'contains' && (
                    <g transform={`translate(${lx},${ly})`}>
                      <rect x={-48} y={-9} width={96} height={17} rx={4} fill={darkMode ? '#18181B' : '#FFFFFF'} stroke={stroke} strokeWidth={0.9} />
                      <text textAnchor="middle" dominantBaseline="central" fontSize={8} fontWeight={600} fill={stroke}>
                        {edge.relation.replace(/_/g, ' ')}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>

          {/* AGGREGATED CROSS-TERRITORY BUNDLE BADGES (reduces visual clutter at scale) */}
          {crossBundles.length > 0 && showCrossEdges && !showDataFlowOverlay && (
            <g aria-hidden="true">
              {crossBundles.map((b) => {
                const a1 = TERRITORY_META[b.fromTerritory].angleCenter;
                const a2 = TERRITORY_META[b.toTerritory].angleCenter;
                const mx = cx + ((Math.cos(a1) + Math.cos(a2)) / 2) * 142;
                const my = cy + ((Math.sin(a1) + Math.sin(a2)) / 2) * 142;
                return (
                  <g key={b.id} transform={`translate(${mx.toFixed(1)},${my.toFixed(1)})`}>
                    <rect x={-38} y={-10} width={76} height={20} rx={4} fill="#FFFFFF" stroke="#18181B" strokeOpacity={0.22} strokeWidth={1} />
                    <text textAnchor="middle" dominantBaseline="central" fontSize={8.2} fontWeight={700} fill="#18181B" className="tabular-nums">
                      {b.edgeCount} cross links
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* LIVE UNIVERSAL DATA FLOW RIBBONS OVERLAY (D key / Data Flow toggle — entire block graph!) */}
          {showDataFlowOverlay && !tieredLayout && crossZoneFlows.length > 0 && (
            <g data-testid="cross-zone-flow-overlay" aria-label="Universal live data flow overlay">
              {crossZoneFlows.map((flow, idx) => {
                const s = posLookup.get(flow.sourceId);
                const tgt = posLookup.get(flow.targetId);
                if (!s || !tgt) return null;
                const sDims = getCardDims(s);
                const tDims = getCardDims(tgt);
                let sx = s.tx;
                let sy = s.ty;
                let tx = tgt.tx;
                let ty = tgt.ty;
                let cpx = (sx + tx) / 2;
                let cpy = (sy + ty) / 2;
                let lx = cpx;
                let ly = cpy;

                const isArcHovered = hoveredFlowArcId === flow.id;
                const touchesHoveredNode = hoveredId === flow.sourceId || hoveredId === flow.targetId;
                const touchesChain =
                  activeFlowChainSet.size > 0 &&
                  activeFlowChainSet.has(flow.sourceId) &&
                  activeFlowChainSet.has(flow.targetId);
                const dimArc =
                  (activeFlowChainSet.size > 0 && !touchesChain) ||
                  (hoveredFlowArcId !== null && !isArcHovered) ||
                  (hoveredId !== null && !touchesHoveredNode && !isArcHovered);

                // Curve reciprocal arcs to opposite sides so arrows never overlap
                const reverseOffset = flow.sourceId < flow.targetId ? 1 : -1;

                if (layoutMode === 'branch' && flow.isMacroZone) {
                  // Route macro zone arcs cleanly along the RIGHT outer corridor — never behind FACTORY or overlapping pills
                  const maxRight = Math.max(s.tx + sDims.w / 2, tgt.tx + tDims.w / 2);
                  sx = s.tx + sDims.w / 2;
                  tx = tgt.tx + tDims.w / 2;
                  const laneOffset = 68 + idx * 42;
                  const bendX = maxRight + laneOffset;
                  cpx = bendX;
                  cpy = (sy + ty) / 2;
                  // Place pills in distinct non-overlapping vertical rows cleanly outside the right card edge
                  const slotY = ((idx - (crossZoneFlows.length - 1) / 2) * 34);
                  lx = maxRight + 62 + laneOffset * 0.45 + (idx % 2 === 0 ? 0 : 48);
                  ly = cy + slotY;
                } else if (layoutMode === 'branch') {
                  const dx = tgt.tx - s.tx;
                  const rightSide = dx >= 0;
                  sx = rightSide ? s.tx + sDims.w / 2 : s.tx - sDims.w / 2;
                  tx = rightSide ? tgt.tx - tDims.w / 2 : tgt.tx + tDims.w / 2;
                  const span = Math.hypot(tx - sx, ty - sy);
                  const arcBow = Math.min(96, Math.max(22, span * 0.14)) * reverseOffset;
                  cpx = (sx + tx) / 2;
                  cpy = (sy + ty) / 2 + arcBow;
                  lx = (sx + 2 * cpx + tx) / 4;
                  ly = (sy + 2 * cpy + ty) / 4;
                } else {
                  const dx = tgt.tx - s.tx;
                  const dy = tgt.ty - s.ty;
                  const dist = Math.hypot(dx, dy) || 1;
                  const ux = dx / dist;
                  const uy = dy / dist;
                  const sScale = Math.min(Math.abs(ux) > 0.001 ? sDims.w / 2 / Math.abs(ux) : 9999, Math.abs(uy) > 0.001 ? sDims.h / 2 / Math.abs(uy) : 9999);
                  const tScale = Math.min(Math.abs(ux) > 0.001 ? tDims.w / 2 / Math.abs(ux) : 9999, Math.abs(uy) > 0.001 ? tDims.h / 2 / Math.abs(uy) : 9999);
                  sx = s.tx + ux * (sScale + 3);
                  sy = s.ty + uy * (sScale + 3);
                  tx = tgt.tx - ux * (tScale + 4);
                  ty = tgt.ty - uy * (tScale + 4);
                  const midX = (sx + tx) / 2;
                  const midY = (sy + ty) / 2;
                  if (flow.isMacroZone) {
                    const outX = midX - cx;
                    const outY = midY - cy;
                    const outLen = Math.hypot(outX, outY) || 1;
                    const bow = (46 + (idx % 3) * 18) * reverseOffset;
                    cpx = midX + (outX / outLen) * Math.abs(bow) + (-uy) * (reverseOffset * 20);
                    cpy = midY + (outY / outLen) * Math.abs(bow) + ux * (reverseOffset * 20);
                  } else {
                    const perpX = -uy * reverseOffset;
                    const perpY = ux * reverseOffset;
                    const bow = Math.min(92, Math.max(24, dist * 0.16));
                    cpx = midX + perpX * bow;
                    cpy = midY + perpY * bow;
                  }
                  lx = (sx + 2 * cpx + tx) / 4;
                  ly = (sy + 2 * cpy + ty) / 4;
                }

                const pathD = `M${sx.toFixed(1)},${sy.toFixed(1)} Q${cpx.toFixed(1)},${cpy.toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)}`;
                const width = Math.min(3.8, Math.max(1.5, Math.log10(flow.count + 1) * 1.4));
                const showBadge = flow.isMacroZone || isArcHovered || touchesHoveredNode || touchesChain || idx < 6;
                const badgeW = flow.isMacroZone ? 90 : isArcHovered ? 116 : 62;
                const durSec = Math.max(1.8, Math.min(4.2, 3.6 - Math.log10(flow.count + 1) * 0.55));

                return (
                  <g
                    key={flow.id}
                    style={{ opacity: dimArc ? 0.13 : 1, transition: 'opacity 180ms ease' }}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredFlowArcId(flow.id)}
                    onMouseLeave={() => setHoveredFlowArcId(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveFlowChainIds([flow.sourceId, flow.targetId]);
                      onInspectNode(flow.targetId);
                    }}
                  >
                    <path
                      d={pathD}
                      fill="none"
                      stroke={flow.color}
                      strokeOpacity={isArcHovered || touchesChain ? 0.3 : 0.14}
                      strokeWidth={width + (isArcHovered ? 7 : 4.5)}
                      strokeLinecap="round"
                    />
                    <path
                      d={pathD}
                      fill="none"
                      stroke={flow.color}
                      strokeWidth={isArcHovered || touchesChain ? width + 0.8 : width}
                      strokeDasharray="6 4"
                      className="edge-animated-flow"
                      markerEnd={flow.marker}
                    />
                    {(flow.isMacroZone || idx < 18 || isArcHovered || touchesChain) && !dimArc && (
                      <circle r={isArcHovered ? 4 : 3} fill={flow.color} stroke="#FFFFFF" strokeWidth={0.9}>
                        <animateMotion dur={`${durSec.toFixed(1)}s`} repeatCount="indefinite" path={pathD} />
                      </circle>
                    )}
                    {showBadge && (
                      <g transform={`translate(${lx.toFixed(1)},${ly.toFixed(1)})`}>
                        <rect
                          x={-badgeW / 2}
                          y={-10}
                          width={badgeW}
                          height={20}
                          rx={5}
                          fill={isArcHovered ? flow.color : darkMode ? '#1C1C1E' : '#09090B'}
                          stroke="#FFFFFF"
                          strokeWidth={1}
                        />
                        <text
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize={7.8}
                          fontWeight={700}
                          letterSpacing="0.03em"
                          fill="#FFFFFF"
                        >
                          {isArcHovered
                            ? `${flow.label} · ${flow.sampleRelations[0] ?? 'flow'}`
                            : flow.isMacroZone
                            ? `${flow.label} · ${flow.count}`
                            : flow.label}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
          )}

          {/* NODES LAYER — Clean ARTEX-style rectangular block cards (pure SVG, zero foreignObject lag) */}
          <g>
            {renderedNodes.map((node) => {
              const vis = NODE_VISUALS[node.nodeClass];
              const isRoot = node.id === ROOT_ID;
              const isTerritory = node.nodeClass === 'territory';
              const isSelected = selectedNodeId === node.id;
              const isVarSelected = selectedVariableIds.includes(node.id);
              const isHovered = hoveredId === node.id;
              const isPathNode = highlightedPath?.nodeIds.includes(node.id) ?? false;
              const isActive = emphasis.activeNodes.has(node.id);
              const isDim = emphasis.hasEmphasis && !isActive && (focusMode || Boolean(highlightedPath));
              const isExpanded = expandedIds.has(node.id) && node.hasChildren && node.hiddenChildCount === 0;
              const isPinned = pinnedCoords.has(node.id);
              const isChartable = Boolean(node.variableSeriesKey);

              const fam = getBlockFamily(node);
              const pal = BLOCK_PALETTE[fam];
              const { w, h } = getCardDims(node);
              const hw = w / 2;
              const hh = h / 2;

              // Heatmap & Ripple overlays
              const hMetric = heatmapMetrics.get(node.id);
              const hScore = getHeatmapScore(hMetric, heatmapMode);
              const hStyle = heatmapMode !== 'off' && !isRoot ? getHeatmapColor(hScore, darkMode) : null;
              const rippleInfo = rippleImpactMap.get(node.id);
              const isRippleOrigin = rippleResult?.originNodeId === node.id;
              const hasNote = Boolean(nodeNotes[node.id]?.text?.trim());
              const isSemanticZoom = transform.k >= 1.15 && !isRoot && !isTerritory;

              const cardFill = hStyle
                ? hStyle.bg
                : isRoot
                ? 'url(#grad-obsidian)'
                : darkMode
                ? isTerritory
                  ? '#212126'
                  : '#1B1B1F'
                : isTerritory
                ? 'url(#grad-territory)'
                : pal.gradId;

              const borderStroke = isRippleOrigin
                ? '#D70015'
                : rippleInfo
                ? rippleInfo.score >= 60
                  ? '#D70015'
                  : '#FF9F0A'
                : hStyle
                ? hStyle.border
                : isPathNode || isVarSelected
                ? '#0071E3'
                : isSelected
                ? darkMode
                  ? '#409CFF'
                  : '#1D1D1F'
                : isHovered
                ? isRoot || darkMode
                  ? 'rgba(255,255,255,0.34)'
                  : 'rgba(0,0,0,0.24)'
                : isRoot
                ? 'rgba(255,255,255,0.14)'
                : darkMode
                ? 'rgba(255,255,255,0.10)'
                : isTerritory
                ? 'rgba(0,0,0,0.10)'
                : 'rgba(0,0,0,0.07)';

              const baseDataLine = getCardDataLine(node, vis.categoryLabel, isRoot, isTerritory);
              const dataLine = hStyle
                ? `${formatHeatmapValue(hMetric, heatmapMode)} · ${hStyle.label}`
                : rippleInfo
                ? `Wave H${rippleInfo.hop} · Impact ${rippleInfo.score}/100`
                : isSemanticZoom
                ? `${node.meta.ownerDeptId ?? node.id} · ${node.meta.classification ?? baseDataLine}`
                : baseDataLine;

              const statusDot = getStatusDotColor(node.provenance);
              const titleText = node.shortLabel ?? node.label;
              const territoryAccent =
                node.territory === 'shop_floor'
                  ? '#0071E3'
                  : node.territory === 'business'
                  ? '#C77700'
                  : darkMode
                  ? '#AEAEB2'
                  : '#1D1D1F';
              const symbolColor = hStyle ? hStyle.badge : isTerritory ? territoryAccent : pal.bar;
              const titleFill = isRoot || darkMode ? '#F5F5F7' : '#1D1D1F';
              const subFill = isRoot ? '#A1A1A6' : darkMode ? '#98989D' : '#6E6E73';

              const nodeCorrGroup = classifyNodeCorrelationGroup(node);
              const corrMatchesNode =
                !tieredLayout ||
                correlationFilter === 'all' ||
                nodeCorrGroup === correlationFilter;
              return (
                <g
                  key={node.id}
                  data-node-id={node.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`${node.label} — ${vis.categoryLabel}${node.hasChildren ? ` (${node.hiddenChildCount > 0 ? 'click to expand' : 'click to collapse'})` : ' (click to open details card)'}`}
                  transform={`translate(${node.tx.toFixed(1)},${node.ty.toFixed(1)})`}
                  style={{
                    opacity: !corrMatchesNode
                      ? 0.22
                      : isDim || (rippleResult && !rippleInfo && !isRoot)
                      ? rippleResult
                        ? 0.28
                        : 0.14
                      : 1,
                    cursor: 'pointer',
                    transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                    outline: 'none',
                  }}
                  onPointerDown={(e) => handleNodePointerDown(e, node)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onNodeClick(node, node.hasChildren, e.shiftKey);
                    }
                  }}
                  onMouseEnter={() => setHoveredId(node.id)}
                  onMouseLeave={() => setHoveredId((prev) => (prev === node.id ? null : prev))}
                >
                  <g
                    className="node-pop-in"
                    style={{
                      transform: isHovered ? 'translateY(-2px) scale(1.012)' : 'translateY(0) scale(1)',
                      transition: 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  >
                    {/* Animated Pulse Halo for Ripple Simulation Origin */}
                    {isRippleOrigin && (
                      <rect
                        x={-hw - 4}
                        y={-hh - 4}
                        width={w + 8}
                        height={h + 8}
                        rx={14}
                        fill="none"
                        stroke="#D70015"
                        strokeWidth={2}
                        className="ripple-origin-ring"
                        pointerEvents="none"
                      />
                    )}

                    {/* Apple Satin Machined Spatial Card (No thick left stripe!) */}
                    <rect
                      x={-hw}
                      y={-hh}
                      width={w}
                      height={h}
                      rx={isRoot ? 12 : 10}
                      fill={cardFill}
                      stroke={borderStroke}
                      strokeWidth={isSelected || isPathNode || isVarSelected || isRippleOrigin || Boolean(rippleInfo) ? 1.9 : 0.95}
                      filter={isRoot ? 'url(#card-shadow-root)' : 'url(#card-shadow)'}
                    />

                    {/* Subtle Top Specular Rim */}
                    <line
                      x1={-hw + 12}
                      y1={-hh + 0.9}
                      x2={hw - 12}
                      y2={-hh + 0.9}
                      stroke={isRoot || darkMode ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.96)'}
                      strokeWidth={0.9}
                      pointerEvents="none"
                    />

                    {/* Compact Semantic Symbol Chip OR Machine Glyph */}
                    {!isRoot && !node.machineIllustration && (
                      <g transform={`translate(${-hw + 17}, ${-hh + 20})`} pointerEvents="none">
                        <rect
                          x={-6.5}
                          y={-6.5}
                          width={13}
                          height={13}
                          rx={4}
                          fill={symbolColor}
                          fillOpacity={hStyle ? 0.22 : isTerritory ? 0.14 : 0.12}
                        />
                        <circle r={isTerritory ? 3.2 : 2.5} fill={symbolColor} />
                      </g>
                    )}

                    {/* Optional machine icon inline beside title */}
                    {node.machineIllustration && (
                      <g transform={`translate(${-hw + 16}, ${-hh + 18.5}) scale(0.56)`} pointerEvents="none">
                        <MachineSvgGlyph type={node.machineIllustration} size={22} />
                      </g>
                    )}

                    {/* Row 1: Entity Title */}
                    <text
                      x={-hw + (isRoot ? 14 : 28)}
                      y={-hh + (isRoot ? 22 : 20)}
                      dominantBaseline="central"
                      fontSize={isRoot ? 12.2 : isTerritory ? 10.2 : 9.8}
                      fontWeight={600}
                      letterSpacing={isRoot ? '0.02em' : '-0.015em'}
                      fill={titleFill}
                      pointerEvents="none"
                    >
                      {truncateText(titleText, node.machineIllustration ? 18 : node.hasChildren && !isRoot ? 19 : 22)}
                    </text>

                    {/* Expand / Collapse Capsule */}
                    {node.hasChildren && !isRoot && (
                      <g
                        transform={`translate(${hw - 19}, ${-hh + 20})`}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          onToggleExpand(node.id);
                        }}
                      >
                        <rect
                          x={-11.5}
                          y={-8}
                          width={23}
                          height={16}
                          rx={8}
                          fill={
                            node.hiddenChildCount > 0
                              ? darkMode
                                ? '#0071E3'
                                : '#1D1D1F'
                              : darkMode
                              ? 'rgba(255,255,255,0.12)'
                              : 'rgba(0,0,0,0.06)'
                          }
                        />
                        <text
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize={7.6}
                          fontWeight={600}
                          fill={node.hiddenChildCount > 0 ? '#FFFFFF' : darkMode ? '#D1D1D6' : '#6E6E73'}
                          pointerEvents="none"
                        >
                          {node.hiddenChildCount > 0
                            ? node.hiddenChildCount > 99
                              ? '99+'
                              : `+${node.hiddenChildCount}`
                            : isExpanded
                            ? '−'
                            : '+'}
                        </text>
                      </g>
                    )}

                    {/* Hover "i" inspect button */}
                    {node.hasChildren && isHovered && !isRoot && (
                      <g
                        transform={`translate(${hw - 41}, ${-hh + 20})`}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          onInspectNode(node.id);
                        }}
                      >
                        <circle r={7} fill={darkMode ? '#2C2C2E' : '#FFFFFF'} stroke={darkMode ? 'rgba(255,255,255,0.28)' : 'rgba(0,0,0,0.16)'} strokeWidth={0.9} />
                        <text textAnchor="middle" dominantBaseline="central" fontSize={8} fontWeight={600} fill={darkMode ? '#FFFFFF' : '#1D1D1F'} pointerEvents="none">
                          i
                        </text>
                      </g>
                    )}

                    {/* Hairline Separator for Root Monolith */}
                    {isRoot && (
                      <line
                        x1={-hw + 14}
                        y1={hh - 27}
                        x2={hw - 14}
                        y2={hh - 27}
                        stroke="rgba(255,255,255,0.10)"
                        strokeWidth={0.75}
                        pointerEvents="none"
                      />
                    )}

                    {/* Row 2: Rich Unboxed Apple Spec / Data Flow IN-OUT / Heatmap / Ripple Line */}
                    <text
                      x={-hw + (isRoot ? 14 : 12)}
                      y={hh - (isRoot ? 15 : 14)}
                      dominantBaseline="central"
                      fontSize={8.1}
                      fontWeight={hStyle || rippleInfo || (showDataFlowOverlay && universalFlows?.nodeStats.has(node.id)) ? 600 : 500}
                      letterSpacing={isRoot ? '0.015em' : '0'}
                      fill={
                        showDataFlowOverlay && universalFlows?.nodeStats.has(node.id)
                          ? DATA_FLOW_STREAMS[universalFlows.nodeStats.get(node.id)!.dominantStream].color
                          : hStyle
                          ? hStyle.border
                          : subFill
                      }
                      pointerEvents="none"
                    >
                      {truncateText(
                        showDataFlowOverlay && universalFlows?.nodeStats.has(node.id)
                          ? (() => {
                              const fs = universalFlows.nodeStats.get(node.id)!;
                              const code = DATA_FLOW_STREAMS[fs.dominantStream].code;
                              return `${code} · IN ${fs.inCount} ⇄ OUT ${fs.outCount}`;
                            })()
                          : tieredLayout
                          ? (() => {
                              const corr = tieredLayout.correlations.get(node.id);
                              if (!corr || corr.total === 0) return dataLine;
                              return `Div ${corr.division} · Sys ${corr.system} · Data ${corr.data}`;
                            })()
                          : dataLine,
                        statusDot || isChartable || isPinned || hasNote ? 24 : 32
                      )}
                    </text>

                    {/* Minimal Status / Chart / Note Micro-Dot */}
                    {(statusDot || isChartable || isPinned || hasNote) && (
                      <g transform={`translate(${hw - 13}, ${hh - (isRoot ? 15 : 14)})`} pointerEvents="none">
                        {hasNote && (
                          <circle cx={statusDot || isChartable ? -10 : 0} r={2.8} fill="#0071E3" />
                        )}
                        {!hasNote && isChartable && (
                          <circle cx={statusDot ? -9 : 0} r={2.5} fill="#0071E3" />
                        )}
                        {statusDot && <circle r={2.5} fill={statusDot} />}
                        {!statusDot && !isChartable && !hasNote && isPinned && (
                          <circle r={2.5} fill={darkMode ? '#FFFFFF' : '#1D1D1F'} />
                        )}
                      </g>
                    )}
                  </g>
                </g>
              );
            })}
          </g>
        </g>
      </svg>

      {/* Isolated Scenario Diagram Controls: 5 Layout Types · Correlation Filter · Live Add · SOP · PNG/PDF */}
      {tieredLayout && !zenMode && (
        <div
          data-testid="scenario-diagram-toolbar"
          className={`absolute top-[56px] max-sm:top-[72px] z-30 flex flex-wrap items-center justify-center gap-1.5 rounded-2xl apple-glass px-2.5 py-1 ring-1 ring-black/[0.08] dark:ring-white/[0.14] shadow-[0_8px_28px_rgba(0,0,0,0.08)] apple-fade-in ${
            selectedNodeId
              ? 'left-4 right-4 lg:right-[416px] w-fit mx-auto max-w-[calc(100vw-32px)] lg:max-w-[calc(100vw-436px)]'
              : 'left-1/2 -translate-x-1/2 max-w-[96vw]'
          }`}
        >
          {/* 5 Diagram Types */}
          <div className="flex items-center gap-0.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] p-0.5">
            {DIAGRAM_LAYOUT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                data-testid={`diagram-layout-${opt.id}`}
                onClick={() => onChangeDiagramLayout?.(opt.id)}
                className={`rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  diagramLayoutType === opt.id
                    ? 'bg-[#0071E3] text-white'
                    : 'text-[#424245] dark:text-[#D1D1D6] hover:text-[#1D1D1F] dark:hover:text-white'
                }`}
              >
                {lang === 'id' ? opt.labelId : opt.labelEn}
              </button>
            ))}
          </div>

          {/* Interactive Correlation Filter */}
          <div className="flex items-center gap-0.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] p-0.5">
            {(['all', 'division', 'system', 'data'] as CorrelationFilterMode[]).map((cf) => (
              <button
                key={cf}
                type="button"
                data-testid={`corr-filter-${cf}`}
                onClick={() => onChangeCorrelationFilter?.(cf)}
                className={`rounded-full px-2 py-1 text-[10px] font-semibold uppercase tracking-wide transition-colors cursor-pointer ${
                  correlationFilter === cf
                    ? 'bg-[#1D1D1F] dark:bg-white text-white dark:text-[#1D1D1F]'
                    : 'text-[#6E6E73] dark:text-[#AEAEB2] hover:text-[#1D1D1F] dark:hover:text-white'
                }`}
              >
                {cf === 'all' ? (lang === 'id' ? 'Semua' : 'All') : cf === 'division' ? 'Div' : cf === 'system' ? 'Sys' : 'Data'}
              </button>
            ))}
          </div>

          {/* Live Edit / SOP / Snapshot Export */}
          <div className="flex items-center gap-1">
            {onOpenAddAssetModal && (
              <button
                type="button"
                data-testid="add-asset-link-btn"
                onClick={onOpenAddAssetModal}
                className="rounded-full bg-black/[0.06] dark:bg-white/[0.1] px-2.5 py-1 text-[10.5px] font-semibold text-[#1D1D1F] dark:text-white hover:bg-black/[0.12] cursor-pointer whitespace-nowrap"
              >
                + Asset/Link
              </button>
            )}
            {onOpenSop && tieredLayout.activeScenarioId && (
              <button
                type="button"
                data-testid="canvas-sop-btn"
                onClick={() => onOpenSop(tieredLayout.activeScenarioId!)}
                className="rounded-full bg-[#16A34A]/15 px-2.5 py-1 text-[10.5px] font-semibold text-[#15803D] dark:text-[#86EFAC] hover:bg-[#16A34A]/25 cursor-pointer whitespace-nowrap"
              >
                SOP
              </button>
            )}
            <button
              type="button"
              data-testid="export-diagram-png-btn"
              onClick={() => {
                void exportDiagramAsPng(
                  graph,
                  tieredLayout,
                  `${tieredLayout.activeScenarioId ?? 'diagram'}-${diagramLayoutType}.png`,
                  {
                    title: isolationLabel ?? 'Scenario Architecture Diagram',
                    darkMode,
                    scale: 2,
                    correlationFilter,
                  }
                );
              }}
              className="rounded-full bg-[#0071E3]/12 px-2.5 py-1 text-[10.5px] font-semibold text-[#0071E3] hover:bg-[#0071E3]/22 cursor-pointer whitespace-nowrap"
            >
              PNG
            </button>
            <button
              type="button"
              data-testid="export-diagram-pdf-btn"
              onClick={() => {
                exportDiagramPrintPdf(graph, tieredLayout, {
                  title: isolationLabel ?? 'Scenario Architecture Diagram',
                  darkMode: false,
                  correlationFilter,
                });
              }}
              className="rounded-full bg-[#7C3AED]/12 px-2.5 py-1 text-[10.5px] font-semibold text-[#7C3AED] dark:text-[#C4B5FD] hover:bg-[#7C3AED]/22 cursor-pointer whitespace-nowrap"
            >
              PDF
            </button>
            {onToggleDataFlow && (
              <button
                type="button"
                data-testid="canvas-data-flow-btn"
                aria-pressed={showDataFlowOverlay}
                onClick={onToggleDataFlow}
                className={`rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  showDataFlowOverlay
                    ? 'bg-[#0071E3] text-white shadow-sm'
                    : 'bg-[#0071E3]/12 text-[#0071E3] hover:bg-[#0071E3]/22'
                }`}
              >
                {lang === 'id' ? 'Alur Data' : 'Data Flow'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Floating Live Multi-Variable Data Flow HUD (visible whenever Data Flow is active) */}
      {showDataFlowOverlay && universalFlows && !zenMode && (
        <DataFlowPanel
          summary={universalFlows}
          streamFilter={dataFlowStreamFilter}
          onChangeStreamFilter={setDataFlowStreamFilter}
          onFocusNode={(nodeId) => onInspectNode(nodeId)}
          onSelectChain={(ids) => setActiveFlowChainIds(ids)}
          onClose={() => onToggleDataFlow?.()}
          isIsolatedScenario={Boolean(tieredLayout)}
          activeScenarioTitle={isolationLabel ?? undefined}
          lang={lang}
        />
      )}

      {/* Collapsible Top-Left Floating Legend Card (interactive edge filtering + live Heatmap scale!) */}
      {showLegend && !zenMode && (
        <div
          data-testid="graph-legend"
          className={`hidden md:flex flex-col gap-1.5 absolute top-28 z-20 rounded-xl apple-glass ring-1 ring-black/[0.06] dark:ring-white/[0.1] px-3 py-2 apple-fade-in transition-[left] duration-200 ${
            filterOpen ? 'md:left-[316px]' : 'left-4'
          }`}
        >
          <div className="flex flex-wrap items-center gap-2.5 text-[10.5px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            {(['start', 'goal', 'intent', 'fact', 'risk', 'hint', 'digest'] as BlockFamily[]).map((k) => {
              const p = BLOCK_PALETTE[k];
              return (
                <span key={k} className="inline-flex items-center gap-1 whitespace-nowrap">
                  <span
                    className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-[4px] text-[8px] font-bold text-white"
                    style={{ backgroundColor: p.iconBg }}
                  >
                    {miniGlyph(k)}
                  </span>
                  <span>{p.label}</span>
                </span>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-medium text-[#6E6E73] dark:text-[#AEAEB2]">
            {(['spawns', 'chain', 'yields', 'proves'] as EdgeLineFamily[]).map((k) => {
              const spec = EDGE_LINE_PALETTE[k];
              const isHidden = hiddenEdgeFamilies?.has(k) ?? false;
              return (
                <button
                  key={k}
                  type="button"
                  data-testid={`legend-edge-${k}`}
                  onClick={() => onToggleEdgeFamily?.(k)}
                  className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-1.5 py-0.5 transition-all cursor-pointer ${
                    isHidden ? 'opacity-35 line-through' : 'hover:bg-black/[0.05] dark:hover:bg-white/[0.08]'
                  }`}
                >
                  <span className="inline-block h-[2px] w-3.5 rounded-full" style={{ backgroundColor: spec.color }} />
                  <span>{spec.label}</span>
                </button>
              );
            })}
          </div>
          {heatmapMode !== 'off' && (
            <div className="flex items-center gap-2.5 pt-1 border-t border-black/[0.06] dark:border-white/[0.08] text-[10px] font-medium text-[#48484A] dark:text-[#D1D1D6]">
              <span className="uppercase tracking-wider font-semibold text-[#6E6E73] dark:text-[#98989D]">
                {heatmapMode === 'alerts' ? 'Alert Freq' : heatmapMode === 'latency' ? 'Latency Lag' : 'SPOF Risk'}:
              </span>
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#059669]" />Nominal</span>
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#D97706]" />Elevated</span>
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#DC2626]" />Critical</span>
            </div>
          )}
        </div>
      )}

      {/* Compact Heatmap Scale Chip when legend is collapsed but heatmap is ON */}
      {heatmapMode !== 'off' && !showLegend && !zenMode && (
        <div
          data-testid="heatmap-scale-chip"
          className={`hidden md:flex items-center gap-2.5 absolute top-28 z-20 rounded-full apple-glass ring-1 ring-black/[0.07] dark:ring-white/[0.1] px-3 py-1.5 text-[10.5px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] apple-fade-in ${
            filterOpen ? 'md:left-[316px]' : 'left-4'
          }`}
        >
          <span className="font-semibold text-[#6E6E73] dark:text-[#98989D] uppercase tracking-wider text-[9.5px]">
            Heatmap · {heatmapMode === 'alerts' ? 'Telemetry Alerts' : heatmapMode === 'latency' ? 'Latency Severity' : 'SPOF Risk'}
          </span>
          <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#059669]" />Low</span>
          <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#D97706]" />Med</span>
          <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#DC2626]" />High</span>
        </div>
      )}

      {/* Lightweight Hover Tooltip */}
      {hoveredNode && !selectedNodeId && !zenMode && (
        <div
          className={`pointer-events-none absolute z-20 max-w-[300px] rounded-xl apple-glass px-3.5 py-2.5 apple-fade-in transition-[left] duration-200 ${
            showLegend ? 'top-44' : 'top-28'
          } ${filterOpen ? 'md:left-[316px]' : 'left-4'}`}
        >
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#6E6E73]">
            <span>{NODE_VISUALS[hoveredNode.nodeClass].categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className={PROVENANCE_LABELS[hoveredNode.provenance].colorClass}>
              {PROVENANCE_LABELS[hoveredNode.provenance].label}
            </span>
          </div>
          <div className="mt-0.5 text-xs font-semibold text-[#1D1D1F] tracking-[-0.01em]">{hoveredNode.label}</div>
          <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#48484A]">{hoveredNode.summary}</p>
        </div>
      )}

      {/* Inline Show All / Filter Chip Bar for Expanded Groups > 24 Children */}
      {truncatedParents.length > 0 && !zenMode && (
        <div
          data-testid="truncated-parents-bar"
          className={`absolute bottom-20 z-20 flex flex-col gap-1.5 max-w-[calc(100vw-220px)] transition-[left] duration-200 ${
            filterOpen ? 'md:left-[316px]' : 'left-4'
          }`}
        >
          {truncatedParents.map((tp) => (
            <div
              key={tp.parentId}
              className="flex flex-wrap items-center gap-1.5 rounded-xl apple-glass px-2.5 py-1.5 text-[11px] apple-fade-in"
            >
              <span className="font-semibold text-[#1D1D1F] truncate max-w-[140px]">{tp.label}</span>
              <span className="tabular-nums text-[#6E6E73] font-medium">
                {tp.shown}/{tp.total}
              </span>
              {onToggleUnlockParent && (
                <button
                  type="button"
                  data-testid={`unlock-parent-${tp.parentId}`}
                  onClick={() => onToggleUnlockParent(tp.parentId)}
                  className="rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold bg-[#1D1D1F] text-white hover:bg-[#3A3A3C] cursor-pointer transition-colors"
                >
                  {tp.unlocked ? t('tb.showCap') : `${t('tb.showAll')} (+${tp.hidden})`}
                </button>
              )}
              {onFilterParent && (
                <button
                  type="button"
                  data-testid={`filter-parent-${tp.parentId}`}
                  onClick={() => onFilterParent(tp.parentId)}
                  className="rounded-full bg-black/[0.06] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#1D1D1F] hover:bg-black/[0.11] cursor-pointer transition-colors"
                >
                  {t('tb.filter')}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Bottom-Right Apple Frosted Glass Architectural Minimap (Heatmap-aware!) */}
      {minimapData && (
        <div
          className={`hidden sm:block absolute z-20 rounded-xl apple-glass ring-1 ring-black/[0.06] dark:ring-white/[0.1] p-2 transition-[right,bottom,opacity,transform] duration-300 ${
            selectedNodeId ? 'bottom-[78px] md:right-[428px] right-4' : 'bottom-4 right-4'
          } ${
            zenMode ? 'opacity-0 translate-y-4 pointer-events-none' : 'opacity-100 translate-y-0'
          }`}
        >
          <div className="mb-1 flex items-center justify-between gap-2 text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#6E6E73] dark:text-[#98989D]">
            <span>Map</span>
            <span className="tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">{positionedNodes.length}</span>
          </div>
          <svg
            width={minimapData.mapW}
            height={minimapData.mapH}
            className={`block rounded-lg border ${darkMode ? 'bg-[#111114]/90 border-white/[0.08]' : 'bg-[#F5F5F7]/80 border-black/[0.06]'}`}
          >
            {positionedNodes.map((n) => {
              const fam = getBlockFamily(n);
              const hm = heatmapMetrics.get(n.id);
              const hScore = getHeatmapScore(hm, heatmapMode);
              const barColor =
                heatmapMode !== 'off' && n.id !== ROOT_ID
                  ? getHeatmapColor(hScore, darkMode).badge
                  : n.id === selectedNodeId
                  ? '#0071E3'
                  : n.id === ROOT_ID
                  ? darkMode
                    ? '#F5F5F7'
                    : '#1D1D1F'
                  : BLOCK_PALETTE[fam].bar;
              return (
                <rect
                  key={n.id}
                  x={n.tx * minimapData.s + minimapData.ox - 3}
                  y={n.ty * minimapData.s + minimapData.oy - 4}
                  width={n.id === ROOT_ID ? 6.5 : 4.5}
                  height={n.id === ROOT_ID ? 10 : 7.5}
                  rx={1.2}
                  fill={barColor}
                />
              );
            })}
            <rect
              x={minimapData.vx}
              y={minimapData.vy}
              width={Math.max(8, minimapData.vw)}
              height={Math.max(8, minimapData.vh)}
              rx={2}
              fill="rgba(0, 113, 227, 0.12)"
              stroke="#0071E3"
              strokeWidth={1}
            />
          </svg>
        </div>
      )}
    </div>
  );
};
