import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActionTrackerModal } from './components/ActionTrackerModal';
import { AnalyticsStudio } from './components/AnalyticsStudio';
import { CommandPalette } from './components/CommandPalette';
import { CustomPresentationBuilder } from './components/CustomPresentationBuilder';
import { CustomProjectDesigner } from './components/CustomProjectDesigner';
import { DrawioCanvasEditor } from './components/DrawioCanvasEditor';
import { ExecutiveBriefModal } from './components/ExecutiveBriefModal';
import { TemplateHubModal } from './components/TemplateHubModal';
import { FilterPanel } from './components/FilterPanel';
import { GlossaryModal } from './components/GlossaryModal';
import { GraphCanvas, type LayoutMode, type TruncatedParentInfo } from './components/GraphCanvas';
import { GuidedTour, type GuidedTourSurfaceState, type TourStepEffect } from './components/GuidedTour';
import { HyperGuideView } from './components/HyperGuideView';
import { JobDeskModal } from './components/JobDeskModal';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { LiveAddAssetModal } from './components/LiveAddAssetModal';
import { NodeInspector } from './components/NodeInspector';
import { OntologyConsole } from './components/OntologyConsole';
import { CompareNodesModal, PathFinderModal } from './components/PathAndCompareModal';
import { RippleSimulatorPanel } from './components/RippleSimulatorPanel';
import { ScenarioSopModal } from './components/ScenarioSopModal';
import { ScenarioWorkbench } from './components/ScenarioWorkbench';
import { SovereigntyFusionModal } from './components/SovereigntyFusionModal';
import { ToolbarControls } from './components/ToolbarControls';
import { TopBar, type TopBarMenuGroup } from './components/TopBar';
import { TrainingQuizModal } from './components/TrainingQuizModal';
import { VariableDictionary } from './components/VariableDictionary';
import { WelcomeLoader } from './components/WelcomeLoader';
import type { HeatmapMode } from './engine/heatmapMetrics';
import type { CorrelationFilterMode, DiagramLayoutType } from './engine/scenarioNetworkLayout';
import {
  runRippleSimulation,
  type ExecutiveStoryboard,
  type FaultType,
  type RippleSimulationResult,
} from './engine/rippleSimulator';
import { runSovereigntyFusion } from './engine/sovereigntyFusion';
import {
  buildFusionBrief,
  buildRippleBrief,
  type ExecutiveBriefData,
} from './utils/executiveExport';
import {
  loadCustomEdges,
  loadNodeNotes,
  loadQuizStats,
  loadRemediationActions,
  loadTheme,
  loadUxMode,
  saveCustomEdges,
  saveNodeNotes,
  saveQuizStats,
  saveRemediationActions,
  saveTheme,
  saveUxMode,
  type NodeAnnotation,
  type QuizStats,
  type RemediationAction,
  type StoredCustomEdge,
  type UserExperienceMode,
} from './utils/storage';
import {
  ROOT_ID,
  buildKnowledgeGraph,
  findShortestPath,
  getBreadcrumbTrail,
  getDirectNeighborhood,
  getScenarioSubgraphIds,
} from './data/graphBuilder';
import { INDUSTRIAL_SCENARIOS } from './data/scenarios';
import { buildIndustryWorkspace } from './engine/industryWorkspaceEngine';
import { evaluateNodeExpansion } from './engine/expansionEngine';
import { runGraphIntegrityAudit } from './engine/graphIntegrity';
import {
  clearPersistedGraphState,
  loadCustomEntities,
  loadPersistedGraphState,
  loadSavedSessions,
  persistCustomEntities,
  persistSavedSessions,
  savePersistedGraphState,
} from './engine/graphPersistence';
import { CURRENT_SNAPSHOT_ID, getTemporalSnapshot } from './engine/temporalVersioning';
import type {
  ClearanceLevel,
  CustomEntityInput,
  DomainClusterId,
  GraphNode,
  NodeClass,
  SavedExplorationSession,
  SemanticRelationCategory,
  TerritoryId,
} from './types/graph';

export default function App() {
  // Load persisted workspace preferences & dynamically registered custom entities
  const persisted = useMemo(() => loadPersistedGraphState(), []);
  const [customEntities, setCustomEntities] = useState<CustomEntityInput[]>(() => loadCustomEntities());
  const [customEdges, setCustomEdges] = useState<StoredCustomEdge[]>(() => loadCustomEdges());
  const [savedSessions, setSavedSessions] = useState<SavedExplorationSession[]>(() => loadSavedSessions());

  // Active workspace: canonical AMDK ('ind-amdk') or any of 9 full SF·TF·BIZ industry workspaces
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>('ind-amdk');
  const activeIndustryWorkspace = useMemo(
    () => (activeWorkspaceId === 'ind-amdk' ? null : buildIndustryWorkspace(activeWorkspaceId)),
    [activeWorkspaceId]
  );

  // Live canonical KnowledgeGraph (or full industry workspace graph)
  const amdkGraph = useMemo(
    () =>
      buildKnowledgeGraph(
        customEntities,
        customEdges.map((e) => ({
          id: e.id,
          source: e.source,
          target: e.target,
          relation: e.relation as any,
          detail: e.detail,
        }))
      ),
    [customEntities, customEdges]
  );
  const graph = activeIndustryWorkspace ? activeIndustryWorkspace.graph : amdkGraph;
  const activeScenarios = activeIndustryWorkspace ? activeIndustryWorkspace.scenarios : INDUSTRIAL_SCENARIOS;
  const integrityQuick = useMemo(() => runGraphIntegrityAudit(graph), [graph]);

  // Workspace state (survives reloads via localStorage, starts cleanly at FACTORY -> 3 territories when fresh)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(persisted?.expandedIds?.length ? persisted.expandedIds : [ROOT_ID])
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(persisted?.selectedNodeId ?? null);
  const [activeAnchorId, setActiveAnchorId] = useState<string>(persisted?.activeAnchorId ?? ROOT_ID);
  const [history, setHistory] = useState<string[]>(persisted?.history?.length ? persisted.history : [ROOT_ID]);
  const [historyIndex, setHistoryIndex] = useState(persisted?.historyIndex ?? 0);

  const [layoutMode, setLayoutMode] = useState<LayoutMode>(persisted?.layoutMode ?? 'branch');
  const [activeTerritory, setActiveTerritory] = useState<TerritoryId | 'all'>(persisted?.activeTerritory ?? 'all');
  const [focusMode, setFocusMode] = useState(persisted?.focusMode ?? false);
  const [showCrossEdges, setShowCrossEdges] = useState(persisted?.showCrossEdges ?? true);
  const [filterOpen, setFilterOpen] = useState(false);
  const [hiddenClasses, setHiddenClasses] = useState<Set<NodeClass>>(
    () => new Set(persisted?.hiddenClasses ?? [])
  );
  const [hiddenRelationCategories, setHiddenRelationCategories] = useState<Set<SemanticRelationCategory>>(
    () => new Set(persisted?.hiddenRelationCategories ?? [])
  );
  const [activeDomainFilter, setActiveDomainFilter] = useState<DomainClusterId | 'all'>(
    persisted?.activeDomainFilter ?? 'all'
  );
  const [clearanceLevel, setClearanceLevel] = useState<ClearanceLevel>(persisted?.clearanceLevel ?? 'all');
  const [temporalSnapshotId, setTemporalSnapshotId] = useState<string>(
    persisted?.temporalSnapshotId ?? CURRENT_SNAPSHOT_ID
  );
  const [pinnedCoords, setPinnedCoords] = useState<Record<string, { x: number; y: number }>>(
    persisted?.pinnedCoords ?? {}
  );
  const [zoomTransform, setZoomTransform] = useState<{ x: number; y: number; k: number } | null>(
    persisted?.zoomTransform ?? null
  );

  const [isolatedSet, setIsolatedSet] = useState<Set<string> | null>(null);
  const [isolationLabel, setIsolationLabel] = useState<string | null>(null);
  const [highlightedPath, setHighlightedPath] = useState<{ nodeIds: string[]; edgeIds: string[] } | null>(null);

  const [searchOpen, setSearchOpen] = useState(false);
  const [hyperGuideOpen, setHyperGuideOpen] = useState(false);
  const [dictionaryOpen, setDictionaryOpen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [ontologyOpen, setOntologyOpen] = useState(false);
  const [scenariosOpen, setScenariosOpen] = useState(false);
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>('SC-001');
  const [activeGuideQuestionId, setActiveGuideQuestionId] = useState<string>('SC-001');
  const [chartStudioOpen, setChartStudioOpen] = useState(false);
  const [selectedVariableIds, setSelectedVariableIds] = useState<string[]>(
    persisted?.selectedVariableIds?.length ? persisted.selectedVariableIds : ['VAR-RO2-DP', 'VAR-RO2-REC']
  );
  const [pathModalOpen, setPathModalOpen] = useState(false);
  const [pathInitialStart, setPathInitialStart] = useState<string | undefined>(undefined);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>(['M-RO-01', 'M-RO-02']);
  const [tourOpen, setTourOpen] = useState(false);
  const [tourStartStep, setTourStartStep] = useState(0);
  const [tourPausedStep, setTourPausedStep] = useState<number | null>(null);
  const [tourSurface, setTourSurface] = useState<GuidedTourSurfaceState>({ menu: null, viewSheet: false });
  const [fusionOpen, setFusionOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [showDataFlowOverlay, setShowDataFlowOverlay] = useState(false);
  const [showLegend, setShowLegend] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  const [unlockedAllParents, setUnlockedAllParents] = useState<Set<string>>(() => new Set());

  // Next-gen executive suite state (persisted in localStorage)
  const [darkMode, setDarkMode] = useState<boolean>(() => loadTheme() === 'dark');
  const [uxMode, setUxMode] = useState<UserExperienceMode>(() => loadUxMode());
  const [diagramLayoutType, setDiagramLayoutType] = useState<DiagramLayoutType>('tiered');
  const [correlationFilter, setCorrelationFilter] = useState<CorrelationFilterMode>('all');
  const [heatmapMode, setHeatmapMode] = useState<HeatmapMode>('off');
  const [hiddenEdgeFamilies, setHiddenEdgeFamilies] = useState<Set<'spawns' | 'chain' | 'yields' | 'proves'>>(
    () => new Set()
  );
  const [nodeNotes, setNodeNotes] = useState<Record<string, NodeAnnotation>>(() => loadNodeNotes());
  const [remediationActions, setRemediationActions] = useState<Record<string, RemediationAction>>(
    () => loadRemediationActions()
  );
  const [quizStats, setQuizStats] = useState<QuizStats>(() => loadQuizStats());

  const [rippleOpen, setRippleOpen] = useState(false);
  const [rippleOriginId, setRippleOriginId] = useState<string>('M-RO-02');
  const [rippleFault, setRippleFault] = useState<FaultType>('asset_outage');
  const [rippleSeverity, setRippleSeverity] = useState<number>(0.85);
  const [rippleHops, setRippleHops] = useState<number>(3);
  const [rippleResult, setRippleResult] = useState<RippleSimulationResult | null>(null);

  const [briefOpen, setBriefOpen] = useState(false);
  const [briefData, setBriefData] = useState<ExecutiveBriefData | null>(null);
  const [quizOpen, setQuizOpen] = useState(false);
  const [presentOpen, setPresentOpen] = useState(false);
  const [jobDesksOpen, setJobDesksOpen] = useState(false);
  const [actionTrackerOpen, setActionTrackerOpen] = useState(false);
  const [customProjectOpen, setCustomProjectOpen] = useState(false);
  const [templateHubOpen, setTemplateHubOpen] = useState(false);
  const [drawioOpen, setDrawioOpen] = useState(false);
  const [sopScenarioId, setSopScenarioId] = useState<string | null>(null);
  const [addAssetModalOpen, setAddAssetModalOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);

  const fusionReport = useMemo(() => runSovereigntyFusion(graph), [graph]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    saveTheme(darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    saveUxMode(uxMode);
  }, [uxMode]);

  useEffect(() => {
    saveCustomEdges(customEdges);
  }, [customEdges]);

  useEffect(() => {
    saveNodeNotes(nodeNotes);
  }, [nodeNotes]);

  useEffect(() => {
    saveRemediationActions(remediationActions);
  }, [remediationActions]);

  useEffect(() => {
    saveQuizStats(quizStats);
  }, [quizStats]);

  // Auto-launch frameless guided tour once for first-time visitors right after Welcome Strategist dissolves
  useEffect(() => {
    if (showWelcome) return;
    try {
      const seen = window.localStorage.getItem('aquavera_tour_seen_v1');
      if (!seen) {
        const t = window.setTimeout(() => setTourOpen(true), 420);
        return () => window.clearTimeout(t);
      }
    } catch {
      // Ignore storage access errors
    }
  }, [showWelcome]);

  const handleCloseTour = useCallback(() => {
    setTourOpen(false);
    setTourPausedStep(null);
    setTourSurface({ menu: null, viewSheet: false });
    try {
      window.localStorage.setItem('aquavera_tour_seen_v1', '1');
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const handleSyncTourSurface = useCallback((next: GuidedTourSurfaceState) => {
    setTourSurface((prev) =>
      prev.menu === next.menu && prev.viewSheet === next.viewSheet ? prev : next
    );
  }, []);

  const handleStartTourFresh = useCallback(() => {
    setTourStartStep(0);
    setTourPausedStep(null);
    setTourOpen(true);
  }, []);

  const handlePauseTourAtStep = useCallback((stepIndex: number) => {
    setTourOpen(false);
    setTourPausedStep(stepIndex);
    setTourSurface({ menu: null, viewSheet: false });
    try {
      window.localStorage.setItem('aquavera_tour_seen_v1', '1');
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const [zoomCommand, setZoomCommand] = useState<{
    type: 'in' | 'out' | 'fit' | 'center';
    targetId?: string;
    seq: number;
  } | null>(persisted?.zoomTransform ? null : { type: 'fit', seq: 1 });

  const fireZoom = useCallback((type: 'in' | 'out' | 'fit' | 'center', targetId?: string) => {
    setZoomCommand((prev) => ({ type, targetId, seq: (prev?.seq ?? 0) + 1 }));
  }, []);

  // Auto-persist workspace state to localStorage (debounced gently)
  useEffect(() => {
    const t = setTimeout(() => {
      savePersistedGraphState({
        version: 1,
        expandedIds: [...expandedIds],
        selectedNodeId,
        activeAnchorId,
        activeTerritory,
        activeDomainFilter,
        layoutMode,
        showCrossEdges,
        focusMode,
        hiddenClasses: [...hiddenClasses],
        hiddenRelationCategories: [...hiddenRelationCategories],
        selectedVariableIds,
        temporalSnapshotId,
        clearanceLevel,
        history,
        historyIndex,
        pinnedCoords,
        zoomTransform: zoomTransform ?? undefined,
      });
    }, 220);
    return () => clearTimeout(t);
  }, [
    expandedIds,
    selectedNodeId,
    activeAnchorId,
    activeTerritory,
    activeDomainFilter,
    layoutMode,
    showCrossEdges,
    focusMode,
    hiddenClasses,
    hiddenRelationCategories,
    selectedVariableIds,
    temporalSnapshotId,
    clearanceLevel,
    history,
    historyIndex,
    pinnedCoords,
    zoomTransform,
  ]);

  const activeSnapshot = useMemo(() => getTemporalSnapshot(temporalSnapshotId), [temporalSnapshotId]);

  // Compute visible nodes strictly from expanded tree + clearance + temporal snapshot + filters
  // Cap rendered direct children per expanded container (24) unless unlocked inline via "Show All"
  const MAX_RENDERED_CHILDREN = 24;
  const { visibleNodeIds, truncatedParents } = useMemo(() => {
    const ids = new Set<string>([ROOT_ID]);
    const queue = [ROOT_ID];
    let qHead = 0;
    const seen = new Set<string>([ROOT_ID]);
    const truncated: TruncatedParentInfo[] = [];

    while (qHead < queue.length) {
      const cur = queue[qHead++];
      if (!expandedIds.has(cur)) continue;
      const decision = evaluateNodeExpansion(graph, cur, {
        clearance: clearanceLevel,
        snapshotId: temporalSnapshotId,
        hiddenCategories: hiddenRelationCategories,
      });
      const kids = decision.directChildren;
      const isOverCap = kids.length > 28;
      const isUnlocked = unlockedAllParents.has(cur);
      const limit = isOverCap && !isUnlocked ? MAX_RENDERED_CHILDREN : kids.length;
      if (isOverCap) {
        const parentNode = graph.nodeMap.get(cur);
        truncated.push({
          parentId: cur,
          label: parentNode?.shortLabel ?? parentNode?.label ?? cur,
          shown: limit,
          total: kids.length,
          hidden: kids.length - limit,
          unlocked: isUnlocked,
        });
      }
      for (let i = 0; i < limit; i++) {
        const child = kids[i];
        if (seen.has(child.id)) continue;
        seen.add(child.id);
        ids.add(child.id);
        queue.push(child.id);
      }
    }

    if (selectedNodeId && graph.nodeMap.has(selectedNodeId)) ids.add(selectedNodeId);
    if (highlightedPath) highlightedPath.nodeIds.forEach((id) => ids.add(id));

    const filtered = new Set<string>();
    for (const id of ids) {
      const n = graph.nodeMap.get(id);
      if (!n) continue;
      if (id === ROOT_ID || n.nodeClass === 'territory' || id === selectedNodeId) {
        filtered.add(id);
        continue;
      }
      if (activeTerritory !== 'all' && n.territory !== activeTerritory) continue;
      if (hiddenClasses.has(n.nodeClass)) continue;
      if (activeDomainFilter !== 'all' && n.domain !== activeDomainFilter && n.nodeClass !== 'domain') continue;
      filtered.add(id);
    }
    return { visibleNodeIds: filtered, truncatedParents: truncated };
  }, [
    graph,
    expandedIds,
    unlockedAllParents,
    clearanceLevel,
    temporalSnapshotId,
    hiddenRelationCategories,
    selectedNodeId,
    highlightedPath,
    hiddenClasses,
    activeDomainFilter,
    activeTerritory,
  ]);

  const pushHistory = useCallback(
    (nodeId: string) => {
      setActiveAnchorId(nodeId);
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIndex + 1);
        if (sliced[sliced.length - 1] === nodeId) return sliced;
        return [...sliced, nodeId].slice(-30);
      });
      setHistoryIndex((i) => Math.min(29, i + 1));
    },
    [historyIndex]
  );

  // Close overlays cleanly when switching top-level views
  const closeAllDrawers = useCallback(() => {
    setHyperGuideOpen(false);
    setDictionaryOpen(false);
    setGlossaryOpen(false);
    setOntologyOpen(false);
    setScenariosOpen(false);
    setChartStudioOpen(false);
    setFusionOpen(false);
    setQuizOpen(false);
    setBriefOpen(false);
    setPresentOpen(false);
    setJobDesksOpen(false);
    setActionTrackerOpen(false);
    setCustomProjectOpen(false);
    setTemplateHubOpen(false);
    setSopScenarioId(null);
    setAddAssetModalOpen(false);
  }, []);

  const handleResumeTour = useCallback(() => {
    closeAllDrawers();
    setSearchOpen(false);
    setRippleOpen(false);
    setFilterOpen(false);
    const next = Math.min(16, (tourPausedStep ?? 0) + 1);
    setTourStartStep(next);
    setTourPausedStep(null);
    setTourOpen(true);
  }, [closeAllDrawers, tourPausedStep]);

  const handleToggleEdgeFamily = useCallback((fam: 'spawns' | 'chain' | 'yields' | 'proves') => {
    setHiddenEdgeFamilies((prev) => {
      const next = new Set(prev);
      if (next.has(fam)) next.delete(fam);
      else next.add(fam);
      return next;
    });
  }, []);

  const handleSaveNodeNote = useCallback((nodeId: string, note: NodeAnnotation | null) => {
    setNodeNotes((prev) => {
      const next = { ...prev };
      if (!note || !note.text.trim()) delete next[nodeId];
      else next[nodeId] = note;
      return next;
    });
  }, []);

  const handleUpdateRemediation = useCallback((key: string, nextAction: RemediationAction) => {
    setRemediationActions((prev) => ({ ...prev, [key]: nextAction }));
  }, []);

  const handleDeleteRemediation = useCallback((key: string) => {
    setRemediationActions((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const handleAddActionFromSop = useCallback(
    (payload: { title: string; owner: string; division: string; linkedId: string; note: string }) => {
      const due = new Date();
      due.setDate(due.getDate() + 3);
      const key = `ACT-${payload.linkedId}-${Date.now().toString().slice(-4)}`;
      setRemediationActions((prev) => ({
        ...prev,
        [key]: {
          status: 'open',
          owner: payload.owner,
          dueDate: due.toISOString().slice(0, 10),
          note: payload.note,
          updatedAt: new Date().toISOString(),
          title: payload.title,
          priority: 'high',
          linkedId: payload.linkedId,
          division: payload.division,
        },
      }));
    },
    []
  );

  const openActionCount = useMemo(
    () => Object.values(remediationActions).filter((a) => a.status !== 'mitigated').length,
    [remediationActions]
  );

  const handleRunRipple = useCallback(
    (origin?: string, fault?: FaultType, sev?: number, hops?: number) => {
      const o = origin ?? rippleOriginId;
      const f = fault ?? rippleFault;
      const s = sev ?? rippleSeverity;
      const h = hops ?? rippleHops;
      const res = runRippleSimulation(graph, o, f, s, h);
      setRippleResult(res);
      if (res) {
        const ids = res.impactedNodes.slice(0, 22).map((n) => n.nodeId);
        setIsolatedSet(new Set(ids));
        setIsolationLabel(`Ripple: ${res.originLabel} (${res.totalImpacted} nodes)`);
        setTimeout(() => fireZoom('fit'), 120);
      }
    },
    [graph, rippleOriginId, rippleFault, rippleSeverity, rippleHops, fireZoom]
  );

  const handleSelectStoryboard = useCallback(
    (sb: ExecutiveStoryboard) => {
      closeAllDrawers();
      setRippleResult(null);
      setIsolatedSet(new Set(sb.rootNodeIds));
      setIsolationLabel(`Storyboard: ${sb.title}`);
      setActiveTerritory(sb.zoneFocus);
      if (sb.faultPreset) {
        setRippleOriginId(sb.faultPreset.originNodeId);
        setRippleFault(sb.faultPreset.faultType);
        setRippleSeverity(sb.faultPreset.severity);
      }
      setTimeout(() => fireZoom('fit'), 120);
    },
    [closeAllDrawers, fireZoom]
  );

  // Inspect node explicitly (reveals Contextual Detail Card)
  const handleInspectNode = useCallback(
    (nodeId: string, pushHist = true) => {
      if (!graph.nodeMap.has(nodeId)) return;
      const trail = getBreadcrumbTrail(graph, nodeId);
      setExpandedIds((prev) => {
        const next = new Set(prev);
        for (const anc of trail.slice(0, -1)) next.add(anc.id);
        return next;
      });
      setSelectedNodeId(nodeId);
      if (pushHist) pushHistory(nodeId);
    },
    [graph, pushHistory]
  );

  const handleToggleExpand = useCallback((nodeId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
    setActiveAnchorId(nodeId);
  }, []);

  const handleToggleUnlockParent = useCallback(
    (parentId: string) => {
      setUnlockedAllParents((prev) => {
        const next = new Set(prev);
        if (next.has(parentId)) next.delete(parentId);
        else next.add(parentId);
        return next;
      });
      setTimeout(() => fireZoom('fit'), 140);
    },
    [fireZoom]
  );

  const handleFilterParent = useCallback(
    (parentId: string) => {
      setFilterOpen(true);
      const node = graph.nodeMap.get(parentId);
      if (node?.domain) {
        setActiveDomainFilter(node.domain);
      }
    },
    [graph]
  );

  const handleJumpToNode = useCallback(
    (nodeId: string) => {
      if (!graph.nodeMap.has(nodeId)) return;
      handleInspectNode(nodeId);
      setTimeout(() => fireZoom('center', nodeId), 110);
    },
    [graph, handleInspectNode, fireZoom]
  );

  const handleToggleChartVariable = useCallback((nodeId: string) => {
    setSelectedVariableIds((prev) => {
      if (prev.includes(nodeId)) return prev.filter((id) => id !== nodeId);
      return [...prev.slice(-3), nodeId];
    });
  }, []);

  // STRICT TERMINAL-NODE POLICY via recursive expansion engine
  const handleNodeClick = useCallback(
    (node: GraphNode, _hasChildren: boolean, shiftKey: boolean) => {
      if (shiftKey && node.variableSeriesKey) {
        handleToggleChartVariable(node.id);
        closeAllDrawers();
        setChartStudioOpen(true);
        return;
      }
      const decision = evaluateNodeExpansion(graph, node.id, {
        clearance: clearanceLevel,
        snapshotId: temporalSnapshotId,
        hiddenCategories: hiddenRelationCategories,
      });
      if (!decision.shouldOpenCardOnPrimaryClick) {
        handleToggleExpand(node.id);
        setSelectedNodeId(null);
        pushHistory(node.id);
        const willExpand = !expandedIds.has(node.id);
        if (willExpand) setTimeout(() => fireZoom('fit'), 120);
      } else {
        handleInspectNode(node.id);
      }
    },
    [
      graph,
      clearanceLevel,
      temporalSnapshotId,
      hiddenRelationCategories,
      expandedIds,
      handleToggleExpand,
      handleInspectNode,
      handleToggleChartVariable,
      pushHistory,
      fireZoom,
      closeAllDrawers,
    ]
  );

  const handleExpandOneLevel = useCallback(() => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      for (const id of visibleNodeIds) {
        const kids = graph.childrenMap.get(id) ?? [];
        if (kids.length > 0 && id !== 'DOM-SCEN' && id !== 'DOM-OEM') next.add(id);
      }
      return next;
    });
    setTimeout(() => fireZoom('fit'), 160);
  }, [visibleNodeIds, graph, fireZoom]);

  const canCollapseOneLevel = useMemo(() => {
    for (const id of expandedIds) {
      if (id === ROOT_ID) continue;
      if (visibleNodeIds.has(id) && (graph.childrenMap.get(id)?.length ?? 0) > 0) return true;
    }
    return false;
  }, [expandedIds, visibleNodeIds, graph]);

  const handleCollapseOneLevel = useCallback(() => {
    let maxDepth = -1;
    for (const id of expandedIds) {
      if (id === ROOT_ID) continue;
      if (!visibleNodeIds.has(id)) continue;
      if ((graph.childrenMap.get(id)?.length ?? 0) === 0) continue;
      const d = graph.nodeMap.get(id)?.depth ?? 0;
      if (d > maxDepth) maxDepth = d;
    }
    if (maxDepth < 1) return;

    setExpandedIds((prev) => {
      const next = new Set(prev);
      for (const id of prev) {
        if (id === ROOT_ID) continue;
        const d = graph.nodeMap.get(id)?.depth ?? 0;
        if (d >= maxDepth) next.delete(id);
      }
      return next;
    });

    if (selectedNodeId) {
      const selDepth = graph.nodeMap.get(selectedNodeId)?.depth ?? 0;
      if (selDepth > maxDepth) setSelectedNodeId(null);
    }

    setTimeout(() => fireZoom('fit'), 160);
  }, [expandedIds, visibleNodeIds, graph, selectedNodeId, fireZoom]);

  const handleResetRoot = useCallback(() => {
    closeAllDrawers();
    setIsolatedSet(null);
    setIsolationLabel(null);
    setHighlightedPath(null);
    setActiveDomainFilter('all');
    setActiveTerritory('all');
    setSelectedNodeId(null);
    setActiveAnchorId(ROOT_ID);
    setUnlockedAllParents(new Set());
    setExpandedIds(new Set([ROOT_ID]));
    setTimeout(() => fireZoom('fit'), 90);
  }, [closeAllDrawers, fireZoom]);

  const handleResetPersistedWorkspace = useCallback(() => {
    clearPersistedGraphState();
    setHiddenClasses(new Set());
    setHiddenRelationCategories(new Set());
    setClearanceLevel('all');
    setTemporalSnapshotId(CURRENT_SNAPSHOT_ID);
    setPinnedCoords({});
    setLayoutMode('radial');
    handleResetRoot();
  }, [handleResetRoot]);

  const handleChangeTerritory = useCallback(
    (t: TerritoryId | 'all') => {
      setActiveTerritory(t);
      setIsolatedSet(null);
      setIsolationLabel(null);
      if (t !== 'all') {
        const zoneId = t === 'shop_floor' ? 'ZONE-SHOP-FLOOR' : t === 'top_floor' ? 'ZONE-TOP-FLOOR' : 'ZONE-BUSINESS';
        setExpandedIds((prev) => new Set([...prev, ROOT_ID, zoneId]));
        setActiveAnchorId(zoneId);
      }
      setTimeout(() => fireZoom('fit'), 120);
    },
    [fireZoom]
  );

  const handleIsolateSubgraph = useCallback(
    (nodeId: string) => {
      const nb = getDirectNeighborhood(graph, nodeId);
      setIsolatedSet(nb.nodeIds);
      setIsolationLabel(`Neighborhood: ${graph.nodeMap.get(nodeId)?.shortLabel ?? nodeId}`);
      setSelectedNodeId(nodeId);
      setTimeout(() => fireZoom('fit'), 90);
    },
    [graph, fireZoom]
  );

  const handleHighlightChainOnGraph = useCallback(
    (nodeIds: string[], label: string) => {
      const valid = nodeIds.filter((id) => graph.nodeMap.has(id));
      if (valid.length === 0) return;
      const edgeIds: string[] = [];
      const set = new Set(valid);
      for (const e of graph.edges) {
        if (set.has(e.source) && set.has(e.target)) edgeIds.push(e.id);
      }
      closeAllDrawers();
      setIsolatedSet(set);
      setHighlightedPath({ nodeIds: valid, edgeIds });
      setIsolationLabel(label);
      setSelectedNodeId(null);
      setTimeout(() => fireZoom('fit'), 120);
    },
    [graph, closeAllDrawers, fireZoom]
  );

  const handleIsolateScenarioSubgraph = useCallback(
    (scenarioId: string) => {
      const sub = getScenarioSubgraphIds(graph, scenarioId, activeScenarios);
      const nodeKey = graph.nodeMap.has(scenarioId) ? scenarioId : `SCNODE-${scenarioId}`;
      closeAllDrawers();
      setIsolatedSet(sub);
      setIsolationLabel(`Scenario Subgraph: ${scenarioId}`);
      setSelectedNodeId(graph.nodeMap.has(nodeKey) ? nodeKey : null);
      setFocusMode(false);
      setTimeout(() => fireZoom('fit'), 90);
    },
    [graph, activeScenarios, closeAllDrawers, fireZoom]
  );

  const handleSelectWorkspace = useCallback(
    (industryId: string) => {
      setActiveWorkspaceId(industryId);
      setTemplateHubOpen(false);
      setDrawioOpen(false);
      closeAllDrawers();
      setSelectedNodeId(null);
      setIsolatedSet(null);
      setIsolationLabel(null);
      setHighlightedPath(null);
      setActiveTerritory('all');
      setActiveDomainFilter('all');
      setUnlockedAllParents(new Set());
      setExpandedIds(new Set([ROOT_ID]));
      const nextWs = industryId === 'ind-amdk' ? null : buildIndustryWorkspace(industryId);
      const nextScenarios = nextWs ? nextWs.scenarios : INDUSTRIAL_SCENARIOS;
      setActiveScenarioId(nextScenarios[0]?.id ?? null);
      setTimeout(() => fireZoom('fit'), 120);
    },
    [closeAllDrawers, fireZoom]
  );

  const handleOpenScenario = useCallback(
    (scenarioId: string) => {
      closeAllDrawers();
      setActiveScenarioId(scenarioId);
      setScenariosOpen(true);
    },
    [closeAllDrawers]
  );

  const handleSaveSession = useCallback(
    (name: string) => {
      const s: SavedExplorationSession = {
        id: `SES-${Date.now()}`,
        name,
        savedAt: new Date().toISOString(),
        expandedIds: [...expandedIds],
        selectedNodeId,
        activeTerritory,
        layoutMode,
        temporalSnapshotId,
        clearanceLevel,
        selectedVariableIds,
      };
      const next = [s, ...savedSessions].slice(0, 20);
      setSavedSessions(next);
      persistSavedSessions(next);
    },
    [expandedIds, selectedNodeId, activeTerritory, layoutMode, temporalSnapshotId, clearanceLevel, selectedVariableIds, savedSessions]
  );

  const handleLoadSession = useCallback(
    (s: SavedExplorationSession) => {
      setExpandedIds(new Set(s.expandedIds));
      setSelectedNodeId(s.selectedNodeId);
      setActiveTerritory(s.activeTerritory);
      setLayoutMode(s.layoutMode);
      setTemporalSnapshotId(s.temporalSnapshotId);
      setClearanceLevel(s.clearanceLevel);
      setSelectedVariableIds(s.selectedVariableIds);
      setIsolatedSet(null);
      setHighlightedPath(null);
      setTimeout(() => fireZoom('fit'), 120);
    },
    [fireZoom]
  );

  const handleDeleteSession = useCallback(
    (id: string) => {
      const next = savedSessions.filter((s) => s.id !== id);
      setSavedSessions(next);
      persistSavedSessions(next);
    },
    [savedSessions]
  );

  const handleRegisterEntity = useCallback(
    (input: CustomEntityInput) => {
      const next = [...customEntities, input];
      setCustomEntities(next);
      persistCustomEntities(next);
      setExpandedIds((prev) => new Set([...prev, ROOT_ID, input.parentId]));
    },
    [customEntities]
  );

  const handleAddToCompare = useCallback((nodeId: string) => {
    setCompareIds((prev) => (prev.includes(nodeId) ? prev : [...prev.slice(-2), nodeId]));
    setCompareOpen(true);
  }, []);

  const handleToggleClassGroup = useCallback((classes: NodeClass[]) => {
    setHiddenClasses((prev) => {
      const next = new Set(prev);
      const allHidden = classes.every((c) => next.has(c));
      for (const c of classes) {
        if (allHidden) next.delete(c);
        else next.add(c);
      }
      return next;
    });
  }, []);

  const handleToggleRelationCategory = useCallback((cat: SemanticRelationCategory) => {
    setHiddenRelationCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  }, []);

  const handleSelectDomainFilter = useCallback(
    (domain: DomainClusterId | 'all') => {
      setActiveDomainFilter(domain);
      setIsolatedSet(null);
      if (domain !== 'all') {
        const domainRoot = graph.nodes.find((n) => n.nodeClass === 'domain' && n.domain === domain);
        if (domainRoot) {
          setExpandedIds((prev) => new Set([...prev, ROOT_ID, domainRoot.parentId ?? ROOT_ID, domainRoot.id]));
        }
      }
      setTimeout(() => fireZoom('fit'), 90);
    },
    [graph, fireZoom]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setPathModalOpen(false);
        setCompareOpen(false);
        setShortcutsOpen(false);
        setZenMode(false);
        closeAllDrawers();
      } else if (
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        if (e.key === 'f' || e.key === 'F') fireZoom('fit');
        else if (e.key === 'r' || e.key === 'R') handleResetRoot();
        else if (e.key === 'g' || e.key === 'G') {
          e.preventDefault();
          setTourOpen((v) => !v);
        } else if (e.key === '/' && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
          e.preventDefault();
          setSearchOpen(true);
        } else if (e.key === '?' || (e.shiftKey && e.key === '/')) {
          e.preventDefault();
          setShortcutsOpen((v) => !v);
        } else if (e.key === 'z' || e.key === 'Z') {
          setZenMode((v) => !v);
        } else if (e.key === 'd' || e.key === 'D') {
          setShowDataFlowOverlay((v) => !v);
        } else if (e.key === 'l' || e.key === 'L') {
          setShowLegend((v) => !v);
        } else if (e.key === '+' || e.key === '=') {
          e.preventDefault();
          fireZoom('in');
        } else if (e.key === '-') {
          e.preventDefault();
          fireZoom('out');
        } else if (e.key === '[') {
          if (historyIndex > 0) {
            const idx = historyIndex - 1;
            setHistoryIndex(idx);
            const target = history[idx];
            setActiveAnchorId(target);
            setSelectedNodeId((graph.childrenMap.get(target)?.length ?? 0) === 0 ? target : null);
          }
        } else if (e.key === ']') {
          if (historyIndex < history.length - 1) {
            const idx = historyIndex + 1;
            setHistoryIndex(idx);
            const target = history[idx];
            setActiveAnchorId(target);
            setSelectedNodeId((graph.childrenMap.get(target)?.length ?? 0) === 0 ? target : null);
          }
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fireZoom, handleResetRoot, closeAllDrawers, historyIndex, history, graph]);

  const breadcrumbs = useMemo(
    () => getBreadcrumbTrail(graph, selectedNodeId ?? activeAnchorId ?? ROOT_ID),
    [graph, selectedNodeId, activeAnchorId]
  );

  return (
    <div className={`relative h-screen w-screen overflow-hidden ${darkMode ? 'bg-[#0C0C0F] text-[#F5F5F7]' : 'bg-[#FAFBFC] text-[#0F172A]'}`}>
      <TopBar
        onOpenSearch={() => setSearchOpen(true)}
        onOpenHyperGuide={() => {
          closeAllDrawers();
          setHyperGuideOpen(true);
        }}
        onOpenDictionary={() => {
          closeAllDrawers();
          setDictionaryOpen(true);
        }}
        onOpenGlossary={() => {
          closeAllDrawers();
          setGlossaryOpen(true);
        }}
        onOpenOntology={() => {
          closeAllDrawers();
          setOntologyOpen(true);
        }}
        onOpenFusion={() => {
          closeAllDrawers();
          setFusionOpen(true);
        }}
        onOpenRipple={() => {
          closeAllDrawers();
          setFilterOpen(false);
          setRippleOpen(true);
        }}
        onOpenQuiz={() => {
          closeAllDrawers();
          setQuizOpen(true);
        }}
        onOpenBrief={() => {
          closeAllDrawers();
          setBriefData(rippleResult ? buildRippleBrief(rippleResult) : buildFusionBrief(fusionReport, remediationActions));
          setBriefOpen(true);
        }}
        onOpenPresentation={() => {
          closeAllDrawers();
          setPresentOpen(true);
        }}
        onOpenJobDesks={() => {
          closeAllDrawers();
          setJobDesksOpen(true);
        }}
        onOpenActionTracker={() => {
          closeAllDrawers();
          setActionTrackerOpen(true);
        }}
        onOpenCustomProject={() => {
          closeAllDrawers();
          setTemplateHubOpen(true);
        }}
        onOpenDrawio={() => {
          closeAllDrawers();
          setDrawioOpen(true);
        }}
        activeWorkspaceCode={activeIndustryWorkspace?.blueprint.shortCode ?? 'AMDK'}
        activeWorkspaceName={activeIndustryWorkspace?.blueprint.companyName ?? 'PT Aquavera Nusantara'}
        onSelectStoryboard={handleSelectStoryboard}
        onOpenScenarios={() => {
          closeAllDrawers();
          setScenariosOpen(true);
        }}
        onOpenChartStudio={() => {
          closeAllDrawers();
          setChartStudioOpen(true);
        }}
        onOpenPathFinder={() => {
          setPathInitialStart(selectedNodeId ?? 'RAW-FIL-PAPERLOG');
          setPathModalOpen(true);
        }}
        onOpenCompare={() => setCompareOpen(true)}
        onStartTour={handleStartTourFresh}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onResetRoot={handleResetRoot}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        uxMode={uxMode}
        onToggleUxMode={() => setUxMode((m) => (m === 'simple' ? 'architect' : 'simple'))}
        openActionCount={openActionCount}
        activeScenarioCount={activeScenarios.length}
        selectedVariableCount={selectedVariableIds.length}
        activeSnapshotLabel={activeSnapshot.label}
        isHistoricalSnapshot={temporalSnapshotId !== CURRENT_SNAPSHOT_ID}
        integrityErrorCount={integrityQuick.errors.length}
        zenMode={zenMode}
        forcedMenu={tourSurface.menu as TopBarMenuGroup}
      />

      <main className={`h-full w-full transition-[padding] duration-300 ${zenMode ? 'pt-0' : 'pt-13'}`}>
        <GraphCanvas
          graph={graph}
          visibleNodeIds={visibleNodeIds}
          expandedIds={expandedIds}
          selectedNodeId={selectedNodeId}
          selectedVariableIds={selectedVariableIds}
          activeTerritory={activeTerritory}
          focusMode={focusMode}
          isolatedSet={isolatedSet}
          isolationLabel={isolationLabel}
          highlightedPath={highlightedPath}
          layoutMode={layoutMode}
          showCrossEdges={showCrossEdges}
          showDataFlowOverlay={showDataFlowOverlay}
          onToggleDataFlow={() => setShowDataFlowOverlay((v) => !v)}
          showLegend={showLegend}
          zenMode={zenMode}
          filterOpen={filterOpen || rippleOpen}
          truncatedParents={truncatedParents}
          hiddenRelationCategories={hiddenRelationCategories}
          hiddenEdgeFamilies={hiddenEdgeFamilies}
          onToggleEdgeFamily={handleToggleEdgeFamily}
          diagramLayoutType={diagramLayoutType}
          onChangeDiagramLayout={(next) => {
            setDiagramLayoutType(next);
            setTimeout(() => fireZoom('fit'), 120);
          }}
          correlationFilter={correlationFilter}
          onChangeCorrelationFilter={setCorrelationFilter}
          onOpenAddAssetModal={() => setAddAssetModalOpen(true)}
          onOpenSop={(scId) => setSopScenarioId(scId)}
          heatmapMode={heatmapMode}
          rippleResult={rippleResult}
          nodeNotes={nodeNotes}
          darkMode={darkMode}
          initialPinnedCoords={pinnedCoords}
          initialTransform={zoomTransform}
          zoomCommand={zoomCommand}
          onNodeClick={handleNodeClick}
          onInspectNode={(id) => handleInspectNode(id)}
          onToggleExpand={handleToggleExpand}
          onToggleUnlockParent={handleToggleUnlockParent}
          onFilterParent={handleFilterParent}
          onPinnedCoordsChange={setPinnedCoords}
          onZoomTransformChange={setZoomTransform}
        />
      </main>

      <ToolbarControls
        breadcrumbs={breadcrumbs}
        layoutMode={layoutMode}
        activeTerritory={activeTerritory}
        focusMode={focusMode}
        showCrossEdges={showCrossEdges}
        showDataFlowOverlay={showDataFlowOverlay}
        showLegend={showLegend}
        zenMode={zenMode}
        filterOpen={filterOpen}
        canGoBack={historyIndex > 0}
        canGoForward={historyIndex < history.length - 1}
        hasActiveIsolation={Boolean(isolatedSet || highlightedPath)}
        isolationLabel={isolationLabel}
        onSelectBreadcrumb={(id) => {
          handleInspectNode(id);
          fireZoom('center', id);
        }}
        onChangeLayout={(m) => {
          setLayoutMode(m);
          setTimeout(() => fireZoom('fit'), 120);
        }}
        onChangeTerritory={handleChangeTerritory}
        onToggleFocus={() => setFocusMode((v) => !v)}
        onToggleCrossEdges={() => setShowCrossEdges((v) => !v)}
        onToggleDataFlowOverlay={() => setShowDataFlowOverlay((v) => !v)}
        onToggleLegend={() => setShowLegend((v) => !v)}
        onToggleZen={() => setZenMode((v) => !v)}
        onToggleFilter={() => setFilterOpen((v) => !v)}
        onBack={() => {
          if (historyIndex > 0) {
            const idx = historyIndex - 1;
            setHistoryIndex(idx);
            const target = history[idx];
            setActiveAnchorId(target);
            setSelectedNodeId((graph.childrenMap.get(target)?.length ?? 0) === 0 ? target : null);
          }
        }}
        onForward={() => {
          if (historyIndex < history.length - 1) {
            const idx = historyIndex + 1;
            setHistoryIndex(idx);
            const target = history[idx];
            setActiveAnchorId(target);
            setSelectedNodeId((graph.childrenMap.get(target)?.length ?? 0) === 0 ? target : null);
          }
        }}
        onZoomIn={() => fireZoom('in')}
        onZoomOut={() => fireZoom('out')}
        onFitView={() => fireZoom('fit')}
        onResetRoot={handleResetRoot}
        onClearIsolation={() => {
          setIsolatedSet(null);
          setHighlightedPath(null);
          setIsolationLabel(null);
          setTimeout(() => fireZoom('fit'), 90);
        }}
        canCollapseOneLevel={canCollapseOneLevel}
        onExpandOneLevel={handleExpandOneLevel}
        onCollapseOneLevel={handleCollapseOneLevel}
        heatmapMode={heatmapMode}
        onChangeHeatmapMode={setHeatmapMode}
        forcedViewSheet={tourSurface.viewSheet}
      />

      <FilterPanel
        open={filterOpen}
        graph={graph}
        hiddenClasses={hiddenClasses}
        hiddenRelationCategories={hiddenRelationCategories}
        activeDomainFilter={activeDomainFilter}
        clearanceLevel={clearanceLevel}
        visibleCount={isolatedSet ? isolatedSet.size : visibleNodeIds.size}
        totalCount={graph.nodes.length}
        onToggleClassGroup={handleToggleClassGroup}
        onToggleRelationCategory={handleToggleRelationCategory}
        onShowAllRelationCategories={() => setHiddenRelationCategories(new Set())}
        onSelectDomainFilter={handleSelectDomainFilter}
        onChangeClearance={setClearanceLevel}
        onShowAllClasses={() => setHiddenClasses(new Set())}
        onJumpToNode={handleJumpToNode}
        onClose={() => setFilterOpen(false)}
      />

      <NodeInspector
        graph={graph}
        nodeId={selectedNodeId}
        expandedIds={expandedIds}
        selectedVariableIds={selectedVariableIds}
        snapshotId={temporalSnapshotId}
        clearanceLevel={clearanceLevel}
        hiddenRelationCategories={hiddenRelationCategories}
        nodeNote={selectedNodeId ? nodeNotes[selectedNodeId] : undefined}
        uxMode={uxMode}
        onSaveNote={handleSaveNodeNote}
        onSimulateNode={(id) => {
          setFilterOpen(false);
          setRippleOriginId(id);
          setRippleOpen(true);
          handleRunRipple(id);
        }}
        onClose={() => setSelectedNodeId(null)}
        onSelectNode={(id) => {
          handleInspectNode(id);
          setTimeout(() => fireZoom('center', id), 80);
        }}
        onToggleExpand={handleToggleExpand}
        onOpenScenario={handleOpenScenario}
        onAddToCompare={handleAddToCompare}
        onToggleChartVariable={handleToggleChartVariable}
        onTraceFromNode={(id) => {
          setPathInitialStart(id);
          setPathModalOpen(true);
        }}
        onIsolateSubgraph={handleIsolateSubgraph}
      />

      <HyperGuideView
        open={hyperGuideOpen}
        graph={graph}
        activeQuestionId={activeGuideQuestionId}
        onSelectQuestion={setActiveGuideQuestionId}
        onJumpToGraphNode={(id) => {
          handleInspectNode(id);
          setTimeout(() => fireZoom('center', id), 120);
        }}
        onHighlightChainOnGraph={handleHighlightChainOnGraph}
        onRunInWorkbench={handleOpenScenario}
        onOpenSop={(scId) => setSopScenarioId(scId)}
        onClose={() => setHyperGuideOpen(false)}
      />

      <VariableDictionary
        open={dictionaryOpen}
        graph={graph}
        selectedVariableIds={selectedVariableIds}
        onToggleChartVariable={handleToggleChartVariable}
        onJumpToNode={(id) => {
          handleInspectNode(id);
          setTimeout(() => fireZoom('center', id), 120);
        }}
        onOpenChartStudio={() => {
          closeAllDrawers();
          setChartStudioOpen(true);
        }}
        onClose={() => setDictionaryOpen(false)}
      />

      <GlossaryModal
        open={glossaryOpen}
        graph={graph}
        onJumpToNode={(id) => {
          handleInspectNode(id);
          setTimeout(() => fireZoom('center', id), 120);
        }}
        onClose={() => setGlossaryOpen(false)}
      />

      <OntologyConsole
        open={ontologyOpen}
        graph={graph}
        activeSnapshotId={temporalSnapshotId}
        sessions={savedSessions}
        customEntityCount={customEntities.length}
        onChangeSnapshot={setTemporalSnapshotId}
        onSaveSession={handleSaveSession}
        onLoadSession={handleLoadSession}
        onDeleteSession={handleDeleteSession}
        onResetWorkspace={handleResetPersistedWorkspace}
        onRegisterEntity={handleRegisterEntity}
        onJumpToNode={(id) => {
          handleInspectNode(id);
          setTimeout(() => fireZoom('center', id), 120);
        }}
        onClose={() => setOntologyOpen(false)}
      />

      <AnalyticsStudio
        open={chartStudioOpen}
        graph={graph}
        selectedVariableIds={selectedVariableIds}
        graphVersion={activeSnapshot.versionTag}
        onToggleVariable={handleToggleChartVariable}
        onJumpToNode={(id) => {
          handleInspectNode(id);
          setTimeout(() => fireZoom('center', id), 120);
        }}
        onClose={() => setChartStudioOpen(false)}
      />

      <ScenarioWorkbench
        open={scenariosOpen}
        activeScenarioId={activeScenarioId}
        scenarios={activeScenarios}
        workspaceLabel={activeIndustryWorkspace?.blueprint.shortCode ?? 'AMDK'}
        onSelectScenario={setActiveScenarioId}
        onIsolateScenarioSubgraph={handleIsolateScenarioSubgraph}
        onIsolateWithDataFlow={(scId) => {
          setShowDataFlowOverlay(true);
          handleIsolateScenarioSubgraph(scId);
        }}
        onOpenSop={(scId) => setSopScenarioId(scId)}
        onClose={() => setScenariosOpen(false)}
      />

      <CommandPalette
        open={searchOpen}
        graph={graph}
        scenarios={activeScenarios}
        workspaceLabel={activeIndustryWorkspace?.blueprint.shortCode ?? 'AMDK'}
        clearanceLevel={clearanceLevel}
        onSelectNode={(id) => {
          handleInspectNode(id);
          setTimeout(() => fireZoom('center', id), 90);
        }}
        onHighlightPath={(path, label) => {
          setHighlightedPath(path);
          setIsolationLabel(label);
          setIsolatedSet(new Set(path.nodeIds));
          setTimeout(() => fireZoom('fit'), 90);
        }}
        onOpenScenario={handleOpenScenario}
        onClose={() => setSearchOpen(false)}
      />

      <PathFinderModal
        open={pathModalOpen}
        graph={graph}
        initialStartId={pathInitialStart}
        onHighlightPath={(path, label) => {
          setHighlightedPath(path);
          setIsolationLabel(label);
          setIsolatedSet(new Set(path.nodeIds));
          setTimeout(() => fireZoom('fit'), 90);
        }}
        onClearPath={() => {
          setHighlightedPath(null);
          setIsolatedSet(null);
          setIsolationLabel(null);
          setTimeout(() => fireZoom('fit'), 90);
        }}
        onClose={() => setPathModalOpen(false)}
      />

      <CompareNodesModal
        open={compareOpen}
        graph={graph}
        nodeIds={compareIds}
        onRemoveNode={(id) => setCompareIds((prev) => prev.filter((x) => x !== id))}
        onClose={() => setCompareOpen(false)}
      />

      <GuidedTour
        open={tourOpen}
        startStep={tourStartStep}
        pausedStep={tourPausedStep}
        scenarioCount={activeScenarios.length}
        entityCount={graph.nodes.length}
        onSyncSurface={handleSyncTourSurface}
        onRunEffect={(effect: TourStepEffect) => {
          if (effect === 'inspect_root') {
            handleResetRoot();
          } else if (effect === 'expand_depth') {
            handleExpandOneLevel();
          } else if (effect === 'toggle_legend') {
            setShowLegend((v) => !v);
          } else if (effect === 'open_hyperguide') {
            closeAllDrawers();
            setHyperGuideOpen(true);
          } else if (effect === 'open_scenarios') {
            closeAllDrawers();
            setScenariosOpen(true);
          } else if (effect === 'open_quiz') {
            closeAllDrawers();
            setQuizOpen(true);
          } else if (effect === 'open_dictionary') {
            closeAllDrawers();
            setDictionaryOpen(true);
          } else if (effect === 'open_fusion') {
            closeAllDrawers();
            setFusionOpen(true);
          } else if (effect === 'open_ripple') {
            closeAllDrawers();
            setFilterOpen(false);
            setRippleOpen(true);
          } else if (effect === 'open_brief') {
            closeAllDrawers();
            setBriefData(rippleResult ? buildRippleBrief(rippleResult) : buildFusionBrief(fusionReport, remediationActions));
            setBriefOpen(true);
          } else if (effect === 'open_presentation') {
            closeAllDrawers();
            setPresentOpen(true);
          } else if (effect === 'open_charts') {
            closeAllDrawers();
            setChartStudioOpen(true);
          } else if (effect === 'open_search') {
            setSearchOpen(true);
          } else if (effect === 'toggle_dark') {
            setDarkMode((d) => !d);
          } else if (effect === 'enable_heatmap_alerts') {
            handleExpandOneLevel();
            setHeatmapMode('alerts');
          } else if (effect === 'toggle_dataflow') {
            setShowDataFlowOverlay((v) => !v);
          } else if (effect === 'fit_view') {
            fireZoom('fit');
          }
        }}
        onPauseAtStep={handlePauseTourAtStep}
        onResumeTour={handleResumeTour}
        onDismissPaused={() => setTourPausedStep(null)}
        onClose={handleCloseTour}
      />

      <KeyboardShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

      <SovereigntyFusionModal
        open={fusionOpen}
        graph={graph}
        remediationActions={remediationActions}
        onUpdateRemediation={handleUpdateRemediation}
        onExportBrief={(rep) => {
          setFusionOpen(false);
          setBriefData(buildFusionBrief(rep, remediationActions));
          setBriefOpen(true);
        }}
        onIsolateCombinedGraph={(nodeIds, label) => handleHighlightChainOnGraph(nodeIds, label)}
        onInspectNode={(id) => {
          handleInspectNode(id);
          setTimeout(() => fireZoom('center', id), 120);
        }}
        onOpenScenario={handleOpenScenario}
        onClose={() => setFusionOpen(false)}
      />

      <RippleSimulatorPanel
        open={rippleOpen}
        graph={graph}
        originNodeId={rippleOriginId}
        faultType={rippleFault}
        severity={rippleSeverity}
        maxHops={rippleHops}
        result={rippleResult}
        onChangeOrigin={setRippleOriginId}
        onChangeFault={setRippleFault}
        onChangeSeverity={setRippleSeverity}
        onChangeHops={setRippleHops}
        onRun={() => handleRunRipple()}
        onClear={() => {
          setRippleResult(null);
          setIsolatedSet(null);
          setIsolationLabel(null);
          setTimeout(() => fireZoom('fit'), 90);
        }}
        onFocusNode={(id) => {
          handleInspectNode(id);
          setTimeout(() => fireZoom('center', id), 100);
        }}
        onOpenBrief={() => {
          if (rippleResult) {
            setBriefData(buildRippleBrief(rippleResult));
            setBriefOpen(true);
          }
        }}
        onClose={() => setRippleOpen(false)}
      />

      <ExecutiveBriefModal
        open={briefOpen}
        brief={briefData}
        onClose={() => setBriefOpen(false)}
      />

      <TrainingQuizModal
        open={quizOpen}
        graph={graph}
        stats={quizStats}
        onUpdateStats={setQuizStats}
        onInspectNode={(id) => {
          handleInspectNode(id);
          setTimeout(() => fireZoom('center', id), 120);
        }}
        onClose={() => setQuizOpen(false)}
      />

      <CustomPresentationBuilder
        open={presentOpen}
        report={fusionReport}
        actions={remediationActions}
        onJumpToCanvas={(ids) => {
          if (ids?.length) {
            setIsolatedSet(new Set(ids));
            setIsolationLabel('Top SPOF Blind Spots');
            setTimeout(() => fireZoom('fit'), 120);
          }
        }}
        onClose={() => setPresentOpen(false)}
      />

      <JobDeskModal
        open={jobDesksOpen}
        onJumpToDept={(deptId) => {
          setJobDesksOpen(false);
          handleInspectNode(deptId);
          setTimeout(() => fireZoom('center', deptId), 120);
        }}
        onOpenScenario={(scId) => {
          setJobDesksOpen(false);
          handleOpenScenario(scId);
        }}
        onClose={() => setJobDesksOpen(false)}
      />

      <ActionTrackerModal
        open={actionTrackerOpen}
        actions={remediationActions}
        onUpsert={handleUpdateRemediation}
        onDelete={handleDeleteRemediation}
        onClose={() => setActionTrackerOpen(false)}
      />

      <CustomProjectDesigner
        open={customProjectOpen}
        onClose={() => setCustomProjectOpen(false)}
      />

      <TemplateHubModal
        open={templateHubOpen}
        activeWorkspaceId={activeWorkspaceId}
        onSelectWorkspace={handleSelectWorkspace}
        onOpenDrawio={() => {
          setTemplateHubOpen(false);
          setDrawioOpen(true);
        }}
        onOpenLegacyDesigner={() => {
          setTemplateHubOpen(false);
          setCustomProjectOpen(true);
        }}
        onClose={() => setTemplateHubOpen(false)}
      />

      <DrawioCanvasEditor
        open={drawioOpen}
        onOpenTemplates={() => {
          setDrawioOpen(false);
          setTemplateHubOpen(true);
        }}
        onClose={() => setDrawioOpen(false)}
      />

      <ScenarioSopModal
        open={sopScenarioId !== null}
        scenarioId={sopScenarioId}
        onAddActionItem={handleAddActionFromSop}
        onClose={() => setSopScenarioId(null)}
      />

      <LiveAddAssetModal
        open={addAssetModalOpen}
        graph={graph}
        defaultParentId={selectedNodeId ?? 'ZONE-SHOP-FLOOR'}
        onAddEntity={handleRegisterEntity}
        onAddEdge={(edge) => setCustomEdges((prev) => [...prev, edge])}
        onClose={() => setAddAssetModalOpen(false)}
      />

      {showWelcome && <WelcomeLoader onFinish={() => setShowWelcome(false)} />}
    </div>
  );
}
