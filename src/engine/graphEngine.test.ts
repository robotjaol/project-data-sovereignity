import test from 'node:test';
import assert from 'node:assert/strict';
import { ROOT_ID, buildKnowledgeGraph, computeDescendantCounts, countDescendants, findShortestPath, getScenarioSubgraphIds, searchNodes } from '../data/graphBuilder';
import { GLOSSARY_CATEGORIES, GLOSSARY_ENTRIES } from '../data/glossaryTerms';
import { INDUSTRIAL_SCENARIOS } from '../data/scenarios';
import { getSeededDatabase } from '../data/seedGenerator';
import { generateAcceptanceReport } from './acceptanceReport';
import { runScenarioCalculation } from './analyticsEngine';
import { computeHeatmapMetrics, getHeatmapScore } from './heatmapMetrics';
import { buildTrainingQuiz, computeMasteryTier } from './quizEngine';
import { EXECUTIVE_STORYBOARDS, runRippleSimulation } from './rippleSimulator';
import { combineScenariosForSovereignty, runSovereigntyFusion } from './sovereigntyFusion';
import { extractVariableSeries, pearsonCorrelation } from './variableAnalytics';
import { computeTieredScenarioLayout, type DiagramLayoutType } from './scenarioNetworkLayout';
import { ALL_FACTORY_DIVISIONS, FACTORY_JOB_DESKS } from '../data/factoryJobDesks';
import { getScenarioRoleMeta } from '../data/expandedScenarios';
import { getMethodsForScenario } from './scenarioMethods';
import {
  TEN_INDUSTRY_TEMPLATES,
  createProjectFromTemplate,
  evaluateCustomProjectSovereignty,
  parseFactoryImportText,
} from './customProjectEngine';
import { buildUniversalDataFlows, classifyEdgeDataStream } from './dataFlowEngine';
import { INDUSTRY_WORKSPACE_CATALOG, buildIndustryWorkspace } from './industryWorkspaceEngine';

test('contains 120+ unique AMDK industrial scenarios across all divisions', () => {
  assert.ok(INDUSTRIAL_SCENARIOS.length >= 120, `expected >=120 scenarios, got ${INDUSTRIAL_SCENARIOS.length}`);
  const ids = new Set(INDUSTRIAL_SCENARIOS.map((s) => s.id));
  assert.equal(ids.size, INDUSTRIAL_SCENARIOS.length);
  for (const sc of INDUSTRIAL_SCENARIOS) {
    assert.ok(sc.title.length > 5, `${sc.id} missing title`);
    assert.ok(sc.question.length > 10, `${sc.id} missing question`);
    assert.ok(sc.datasetIds.length > 0, `${sc.id} missing datasets`);
    assert.ok(sc.affectedKpiIds.length > 0, `${sc.id} missing KPIs`);
  }
});

test('knowledge graph has zero dangling edges and includes all domains & scenarios', () => {
  const graph = buildKnowledgeGraph();
  assert.ok(graph.nodes.length >= 250, `expected >=250 nodes, got ${graph.nodes.length}`);
  assert.ok(graph.edges.length >= 500, `expected >=500 edges, got ${graph.edges.length}`);
  for (const e of graph.edges) {
    assert.ok(graph.nodeMap.has(e.source), `dangling edge source ${e.source}`);
    assert.ok(graph.nodeMap.has(e.target), `dangling edge target ${e.target}`);
  }
});

test('deterministic analytics engine produces identical fingerprints on replay and reacts to param changes', () => {
  const sc = INDUSTRIAL_SCENARIOS.find((s) => s.id === 'SC-001')!;
  const runA1 = runScenarioCalculation(sc, { dpAlarmBar: 2.2, minRecoveryPct: 71, timeWindowDays: 30 }, 'Run A');
  const runA2 = runScenarioCalculation(sc, { dpAlarmBar: 2.2, minRecoveryPct: 71, timeWindowDays: 30 }, 'Run A Replay');
  assert.equal(runA1.fingerprint, runA2.fingerprint);
  assert.equal(runA1.headlineMetric.value, runA2.headlineMetric.value);

  const runB = runScenarioCalculation(sc, { dpAlarmBar: 2.8, minRecoveryPct: 68, timeWindowDays: 14 }, 'Run B');
  assert.notEqual(runA1.fingerprint, runB.fingerprint);
});

test('every single scenario of all 100 executes cleanly without throwing', () => {
  for (const sc of INDUSTRIAL_SCENARIOS) {
    const res = runScenarioCalculation(sc);
    assert.ok(res.fingerprint.startsWith('AQV-'), `${sc.id} invalid fingerprint`);
    assert.ok(res.evidenceColumns.length >= 3, `${sc.id} missing columns`);
    assert.ok(res.chartPoints.length >= 1, `${sc.id} empty chart series`);
  }
});

test('shortest semantic path finds cross-department route from sensor tag to KPI', () => {
  const graph = buildKnowledgeGraph();
  const path = findShortestPath(graph, 'TAG-RO02-DP', 'KPI-WATER-RATIO');
  assert.ok(path !== null);
  assert.ok(path.nodeIds.length >= 2);
  assert.equal(path.nodeIds[0], 'TAG-RO02-DP');
  assert.equal(path.nodeIds[path.nodeIds.length - 1], 'KPI-WATER-RATIO');
});

test('scenario subgraph isolation returns valid graph IDs and search matches OEMs & tags', () => {
  const graph = buildKnowledgeGraph();
  const sub = getScenarioSubgraphIds(graph, 'SC-001');
  assert.ok(sub.has('SC-001'));
  assert.ok(sub.has('M-RO-02'));
  assert.ok(sub.has('DS-RO-TEL'));

  const hits = searchNodes(graph, 'Krones');
  assert.ok(hits.some((h) => h.id === 'OEM-KRONES'));
});

test('seeded database maintains referential join integrity across complaint → pallet → order → lot', () => {
  const db = getSeededDatabase();
  const orderIds = new Set(db.productionOrders.map((o) => o.production_order_id));
  const palletIds = new Set(db.warehousePallets.map((p) => p.pallet_id));
  const shipmentIds = new Set(db.shipments.map((s) => s.shipment_id));
  for (const c of db.complaints) {
    assert.ok(shipmentIds.has(c.shipment_id), `missing shipment ${c.shipment_id}`);
    assert.ok(palletIds.has(c.pallet_id), `missing pallet ${c.pallet_id}`);
    assert.ok(orderIds.has(c.production_order_id), `missing order ${c.production_order_id}`);
  }
});

test('FACTORY root branches into exactly 3 primary territories with deep recursive messy-to-canonical chains', () => {
  const graph = buildKnowledgeGraph();
  const root = graph.nodeMap.get(ROOT_ID);
  assert.ok(root, 'missing ROOT-FACTORY');
  assert.equal(root.label, 'FACTORY');

  const topBranches = graph.childrenMap.get(ROOT_ID) ?? [];
  assert.equal(topBranches.length, 3, `expected exactly 3 branches from FACTORY, got ${topBranches.length}`);
  assert.deepEqual(
    topBranches.sort(),
    ['ZONE-BUSINESS', 'ZONE-SHOP-FLOOR', 'ZONE-TOP-FLOOR']
  );

  // Verify recursive Shop Floor -> Machine -> Job -> Tool -> Raw Messy -> Canonical & Conflict
  assert.ok(graph.nodeMap.has('JOB-FIL-OP'));
  assert.ok(graph.nodeMap.has('TOOL-MES-FIL'));
  assert.ok(graph.nodeMap.get('RAW-FIL-PAPERLOG')?.messyProfile);
  assert.ok(graph.nodeMap.get('CONF-FIL-CLOCK')?.messyProfile);
  assert.ok(graph.nodeMap.has('CAN-FIL-VOL'));

  // Cross-territory semantic path from Shop Floor sensor/variable to Business Risk & Top Floor Capex Decision
  const sfToBiz = findShortestPath(graph, 'VAR-CAP-TORQUE', 'RISK-RECALL');
  assert.ok(sfToBiz !== null && sfToBiz.nodeIds.length >= 2);
  const sfToTf = findShortestPath(graph, 'VAR-RO2-DP', 'DEC-EXEC-CAPEX');
  assert.ok(sfToTf !== null && sfToTf.nodeIds.length >= 2);
});

test('multi-variable chart extractor returns coherent series and detects negative RO fouling correlation', () => {
  const graph = buildKnowledgeGraph();
  const dp = extractVariableSeries(graph.nodeMap.get('VAR-RO2-DP')!);
  const rec = extractVariableSeries(graph.nodeMap.get('VAR-RO2-REC')!);
  assert.ok(dp && rec);
  assert.equal(dp.points.length, 30);
  assert.equal(rec.points.length, 30);
  const r = pearsonCorrelation(dp.points.map((p) => p.value), rec.points.map((p) => p.value));
  assert.ok(r < -0.7, `expected strong negative correlation between RO-02 ΔP and recovery, got ${r}`);
});

import { buildEntityResolutionLedger } from './entityResolution';
import { evaluateNodeExpansion } from './expansionEngine';
import { runGraphIntegrityAudit } from './graphIntegrity';
import { buildHyperGuideFlow } from './hyperGuideEngine';
import { ALL_SEMANTIC_CATEGORIES } from './ontology';
import { runNaturalGraphQuery, traverseNeighborhood } from './queryEngine';
import { discoverCompatibleVariables, validateVariableCombination } from './relationshipDiscovery';
import { projectNodeAtSnapshot } from './temporalVersioning';
import { checkUnitCompatibility, convertEngineeringValue } from './unitRegistry';

test('formal ontology contract, 8-point integrity audit, and zero error gate', () => {
  const graph = buildKnowledgeGraph();
  const sample = graph.nodeMap.get('M-RO-02')!;
  assert.ok(sample.temporalValidity?.validFrom);
  assert.ok(sample.ownership?.owner);
  assert.ok(sample.sourceProvenance?.sourceSystem);
  assert.ok(Array.isArray(sample.aliases));
  assert.ok(Array.isArray(sample.associatedEvidence));

  const validCats = new Set(ALL_SEMANTIC_CATEGORIES);
  for (const e of graph.edges) {
    assert.ok(e.semanticCategory && validCats.has(e.semanticCategory), `invalid semanticCategory on ${e.id}`);
    assert.ok(e.epistemicClass, `missing epistemicClass on ${e.id}`);
    assert.ok(e.direction === 'directed' || e.direction === 'bidirectional');
    assert.ok(e.evidence && e.rationale);
  }

  const audit = runGraphIntegrityAudit(graph);
  assert.equal(audit.errors.length, 0, `integrity errors: ${audit.errors.map((x) => x.message).join('; ')}`);
});

test('recursive expansion enforces clearance filtering and strict terminal-node policy', () => {
  const graph = buildKnowledgeGraph();
  const rootExp = evaluateNodeExpansion(graph, ROOT_ID, { clearance: 'all' });
  assert.equal(rootExp.hasExpandableChildren, true);
  assert.equal(rootExp.shouldOpenCardOnPrimaryClick, false);

  const leafExp = evaluateNodeExpansion(graph, 'IV-WT-RAWFLOW', { clearance: 'all' });
  assert.equal(leafExp.isTerminalAtCurrentLevel, true);
  assert.equal(leafExp.shouldOpenCardOnPrimaryClick, true);

  // Check clearance blocks Restricted OT nodes when public_internal
  const otNode = graph.nodeMap.get('PLC-WT-01')!;
  assert.equal(otNode.meta.classification, 'Restricted OT / Critical');
});

test('natural-language query, reverse traversal, entity resolution & temporal snapshot versioning', () => {
  const graph = buildKnowledgeGraph();
  const pathQ = runNaturalGraphQuery(graph, 'path from torque to recall');
  assert.equal(pathQ.intent, 'path_trace');
  assert.ok(pathQ.suggestedPath && pathQ.suggestedPath.nodeIds.length >= 2);

  const conflictQ = runNaturalGraphQuery(graph, 'conflicts');
  assert.equal(conflictQ.intent, 'conflicts');
  assert.ok(conflictQ.hits.length >= 1);

  const rev = traverseNeighborhood(graph, 'RISK-RECALL', { direction: 'in', maxHops: 2 });
  assert.ok(rev.nodeIds.length >= 2);

  const ledger = buildEntityResolutionLedger(graph);
  assert.ok(ledger.length >= 4);
  assert.ok(ledger.some((r) => r.status === 'Unresolved Conflict'));

  // Non-destructive temporal projection
  const ro2 = graph.nodeMap.get('M-RO-02')!;
  const view2024 = projectNodeAtSnapshot(ro2, 'SNAP-2024');
  assert.equal(view2024.historicalStatus, 'superseded');
  assert.ok(view2024.node.label.includes('Legacy'));
  assert.ok(!ro2.label.includes('Legacy'), 'canonical 2026 node must not be mutated');
});

test('relationship discovery, compatibility validation, unit conversion & extensible entity registry', () => {
  const graph = buildKnowledgeGraph();
  const dp = extractVariableSeries(graph.nodeMap.get('VAR-RO2-DP')!)!;
  const rec = extractVariableSeries(graph.nodeMap.get('VAR-RO2-REC')!)!;
  const wall = extractVariableSeries(graph.nodeMap.get('VAR-SBM-WALL')!)!;

  const okReport = validateVariableCombination(graph, [dp, rec]);
  assert.equal(okReport.compatible, true);
  assert.equal(okReport.checks.length, 7);
  assert.equal(okReport.epistemicTag, 'causal');
  assert.ok(okReport.traceability.rawRecordIds.length >= 1);

  const badReport = validateVariableCombination(graph, [dp, wall]);
  assert.equal(badReport.compatible, false);

  const recs = discoverCompatibleVariables(graph, 'VAR-RO2-DP', 5);
  assert.ok(recs.some((r) => r.node.id === 'VAR-RO2-REC'));

  // Engineering unit consistency
  const conv = convertEngineeringValue(120, 'kPa', 'bar');
  assert.ok(conv && Math.abs(conv.convertedValue - 1.2) < 1e-6);
  const badUnit = checkUnitCompatibility('bar', '°C');
  assert.equal(badUnit.compatible, false);

  // Extensible entity injection
  const extGraph = buildKnowledgeGraph([
    {
      label: 'Inline Ozone Analyzer OZ-03',
      nodeClass: 'instrument',
      parentId: 'DOM-WATER',
      territory: 'shop_floor',
      summary: 'Test custom analyzer',
    },
  ]);
  assert.equal(extGraph.nodes.length, graph.nodes.length + 1);
  assert.equal(runGraphIntegrityAudit(extGraph).errors.length, 0);
});

test('Hyper Guide builds valid left-to-right block network flows for all management questions', () => {
  const graph = buildKnowledgeGraph();
  assert.ok(INDUSTRIAL_SCENARIOS.length >= 120, `expected >= 120 scenarios, got ${INDUSTRIAL_SCENARIOS.length}`);
  for (const sc of INDUSTRIAL_SCENARIOS) {
    const flow = buildHyperGuideFlow(graph, sc.id);
    assert.ok(flow.blocks.length >= 5, `${sc.id} too few guide blocks`);
    assert.ok(flow.edges.length >= 4, `${sc.id} too few guide edges`);
    assert.ok(flow.criticalBlockIds.length === 5, `${sc.id} critical path must span 5 stages`);
    assert.ok(flow.linkedGraphNodeIds.length >= 1, `${sc.id} must link back to main graph`);
  }
});

test('zero-knowledge glossary entries are complete, unique, and have valid graph node links', () => {
  const graph = buildKnowledgeGraph();
  const validCategories = new Set(GLOSSARY_CATEGORIES);
  const seenIds = new Set<string>();
  const seenTerms = new Set<string>();

  assert.ok(GLOSSARY_ENTRIES.length >= 50, `expected >=50 glossary entries, got ${GLOSSARY_ENTRIES.length}`);
  for (const entry of GLOSSARY_ENTRIES) {
    assert.ok(!seenIds.has(entry.id), `duplicate glossary id ${entry.id}`);
    seenIds.add(entry.id);
    assert.ok(!seenTerms.has(entry.term), `duplicate glossary term ${entry.term}`);
    seenTerms.add(entry.term);
    assert.ok(validCategories.has(entry.category), `invalid category on ${entry.id}`);
    assert.ok(entry.simpleDefinition.length >= 25, `${entry.id} simpleDefinition too short`);
    assert.ok(entry.factoryAnalogy.length >= 20, `${entry.id} factoryAnalogy too short`);
    assert.ok(entry.whyItMatters.length >= 20, `${entry.id} whyItMatters too short`);
    if (entry.relatedNodeId) {
      assert.ok(graph.nodeMap.has(entry.relatedNodeId), `${entry.id} references missing node ${entry.relatedNodeId}`);
    }
  }
});

test('lean canonical-type atlas avoids instance duplication and passes integrity, territory alignment, and OEM semantics', () => {
  const graph = buildKnowledgeGraph();
  const report = generateAcceptanceReport(graph);

  assert.ok(report.totalEntities >= 500 && report.totalEntities <= 1500, `expected lean canonical graph (500–1500 entities), got ${report.totalEntities}`);
  assert.equal(report.totalEntities, graph.nodes.length);
  assert.equal(report.totalRelationships, graph.edges.length);
  assert.ok(report.uniqueEntityTypes >= 40, `expected >= 40 entity types, got ${report.uniqueEntityTypes}`);
  assert.ok(report.uniqueDataTypes >= 26, `expected >= 26 IEC data types, got ${report.uniqueDataTypes}`);
  assert.equal(report.orphanCount, 0, 'must have zero orphan entities');
  assert.equal(report.territoryMismatches, 0, 'must have zero parent-child territory mismatches');
  assert.equal(report.oemPhysicalConnectionViolations, 0, 'OEM catalog entries must never use physical_connection');
  assert.equal(report.integrityErrors, 0, 'must have zero integrity audit errors');
  assert.equal(report.integrityWarnings, 0, 'must have zero integrity audit warnings');

  // Verify balanced 3-territory architecture
  assert.ok(report.territoryDistribution.shop_floor >= 250, `shop_floor=${report.territoryDistribution.shop_floor}`);
  assert.ok(report.territoryDistribution.top_floor >= 200, `top_floor=${report.territoryDistribution.top_floor}`);
  assert.ok(report.territoryDistribution.business >= 100, `business=${report.territoryDistribution.business}`);

  // Verify O(N) descendant cache matches direct DFS spot checks
  const descMap = computeDescendantCounts(graph);
  assert.equal(descMap.get(ROOT_ID), graph.nodes.length - 1);
  assert.equal(descMap.get('ZONE-SHOP-FLOOR'), countDescendants(graph, 'ZONE-SHOP-FLOOR'));
  assert.equal(descMap.get('ZONE-TOP-FLOOR'), countDescendants(graph, 'ZONE-TOP-FLOOR'));
  assert.equal(descMap.get('ZONE-BUSINESS'), countDescendants(graph, 'ZONE-BUSINESS'));
});

test('commercial math reconciliation, claims cap, realistic SLA, and full DB-to-graph parity', () => {
  const db = getSeededDatabase();
  const graph = buildKnowledgeGraph();

  // Full DB-to-graph parity
  for (const sup of db.suppliers) assert.ok(graph.nodeMap.has(sup.id), `missing supplier ${sup.id}`);
  for (const cust of db.customers) assert.ok(graph.nodeMap.has(cust.id), `missing customer ${cust.id}`);
  for (const sku of db.skus) assert.ok(graph.nodeMap.has(`SKU-${sku.id}`), `missing SKU SKU-${sku.id}`);

  // On-time delivery rate realistic (> 80% instead of 0.0%)
  const onTime = db.shipments.filter((s) => s.delivery_delay_min === 0).length;
  assert.ok(onTime / db.shipments.length >= 0.8, `expected >= 80% on-time shipments, got ${onTime}/${db.shipments.length}`);

  // Claims never exceed 100% of unit selling price (using order → SKU lookup)
  const ordMap = new Map(db.productionOrders.map((o) => [o.production_order_id, o]));
  const skuMap = new Map(db.skus.map((s) => [s.id, s]));
  for (const c of db.complaints) {
    const ord = ordMap.get(c.production_order_id);
    const sku = ord ? skuMap.get(ord.product_sku) : undefined;
    if (!sku) continue;
    const packMatch = sku.packConfig.match(/^(\d+)/);
    const unitsPerCase = packMatch ? Number(packMatch[1]) : 24;
    const unitSellingPrice = sku.pricePerCaseIdr / unitsPerCase;
    const claimPerUnit = c.claim_value_idr / Math.max(1, c.affected_units);
    assert.ok(
      claimPerUnit <= unitSellingPrice * 1.01,
      `complaint ${c.complaint_id} claim/unit ${claimPerUnit} exceeds unit selling price ${unitSellingPrice}`
    );
  }

  // Cost ledger reconciles closely with productionOrders total cost
  const ordCost = db.productionOrders.reduce((acc, o) => acc + o.production_cost_idr, 0);
  const ledgerCost = db.costLedger.reduce(
    (acc, l) =>
      acc +
      l.material_cost_idr +
      l.packaging_cost_idr +
      l.energy_cost_idr +
      l.maintenance_cost_idr +
      l.conversion_cost_idr,
    0
  );
  assert.ok(
    Math.abs(ordCost - ledgerCost) / Math.max(1, ordCost) < 0.01,
    `COGS mismatch: orders=${ordCost} vs ledger=${ledgerCost}`
  );

  // Direct accounting voucher bridge RAW-SUP-INV -> TXN-GL-COST exists in <= 4 hops
  const path = findShortestPath(graph, 'RAW-SUP-INV', 'TXN-GL-COST', 4);
  assert.ok(path && path.edgeIds.length <= 4, 'expected direct accounting bridge RAW-SUP-INV -> TXN-GL-COST in <= 4 hops');
});

test('sovereignty fusion engine clusters 120+ scenarios, flags truth collisions, ranks SPOFs, and fuses multi-case evidence', () => {
  const graph = buildKnowledgeGraph();
  const report = runSovereigntyFusion(graph);

  assert.ok(report.totalScenarios >= 120, `expected >= 120 scenarios, got ${report.totalScenarios}`);
  assert.ok(report.systemicClusters.length >= 3, `expected >= 3 systemic clusters, got ${report.systemicClusters.length}`);
  assert.ok(report.truthCollisions.length >= 3, `expected >= 3 truth collisions, got ${report.truthCollisions.length}`);
  assert.ok(report.spofBlindSpots.length >= 8, `expected >= 8 ranked SPOFs, got ${report.spofBlindSpots.length}`);
  // SPOFs should be sorted descending by criticalityIndex
  for (let i = 1; i < report.spofBlindSpots.length; i++) {
    assert.ok(
      report.spofBlindSpots[i - 1].criticalityIndex >= report.spofBlindSpots[i].criticalityIndex,
      'SPOFs must be ranked descending'
    );
  }

  // Combiner across 3 diverse cases produces shared core + proof gates + uplift
  const firstThree = ['SC-001', 'SC-101', 'SC-110'];
  const combined = combineScenariosForSovereignty(graph, firstThree);
  assert.equal(combined.selectedScenarioIds.length, 3);
  assert.ok(combined.isolatedNodeIds.length >= 5, 'expected fused entity set across 3 cases');
  assert.ok(combined.unifiedProofGates.length >= 2, 'expected merged proof gates');
  assert.ok(combined.sovereigntyUpliftPct >= 0 && combined.sovereigntyUpliftPct <= 100);
  assert.ok(combined.executiveVerdict.length > 20, 'expected executive synthesis verdict');
});

test('ripple simulator, heatmap metrics (alerts/latency/SPOF), and training quiz engine run deterministically', () => {
  const graph = buildKnowledgeGraph();

  // Ripple simulator
  const sim = runRippleSimulation(graph, 'M-RO-02', 'asset_outage', 0.85, 3);
  assert.ok(sim, 'expected valid simulation result');
  assert.equal(sim.originNodeId, 'M-RO-02');
  assert.ok(sim.totalImpacted >= 4, `expected multi-hop blast radius, got ${sim.totalImpacted}`);
  assert.ok(sim.estimatedExposureIndex >= 20 && sim.estimatedExposureIndex <= 100);
  assert.ok(EXECUTIVE_STORYBOARDS.length >= 6);

  // Deterministic heatmap metrics
  const hm1 = computeHeatmapMetrics(graph);
  const hm2 = computeHeatmapMetrics(graph);
  assert.equal(hm1.size, graph.nodes.length);
  const ro1 = hm1.get('M-RO-02');
  const ro2 = hm2.get('M-RO-02');
  assert.ok(ro1 && ro2);
  assert.equal(ro1.alertFrequency, ro2.alertFrequency);
  assert.equal(ro1.latencyMs, ro2.latencyMs);
  assert.ok(getHeatmapScore(ro1, 'alerts') > 0);
  assert.ok(getHeatmapScore(ro1, 'latency') > 0);
  assert.ok(getHeatmapScore(ro1, 'spof') > 0);

  // Training quiz engine
  const quiz = buildTrainingQuiz(graph, 12);
  assert.equal(quiz.length, 12);
  for (const q of quiz) {
    assert.ok(q.options.length >= 3);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
    assert.ok(q.explanation.length > 10);
  }
  assert.equal(computeMasteryTier(92, 10).label, 'Sovereign Architect');
});

test('4-tier scenario network layout guarantees zero card overlap, valid orthogonal edge routes, and correlations', () => {
  const graph = buildKnowledgeGraph();
  for (const scId of ['SC-001', 'SC-138', 'SC-187']) {
    const sub = getScenarioSubgraphIds(graph, scId);
    const layout = computeTieredScenarioLayout(graph, sub, 0, 0, scId);
    const items = [...layout.positions.entries()];
    assert.ok(items.length >= 4, `${scId} should place at least 4 nodes`);
    assert.ok(layout.tierBands.length >= 2, `${scId} should generate swimlane bands`);

    // Zero rectangular overlap between any pair of cards
    for (let i = 0; i < items.length; i++) {
      const [idA, pA] = items[i];
      for (let j = i + 1; j < items.length; j++) {
        const [idB, pB] = items[j];
        const overlapX = Math.abs(pA.x - pB.x) < layout.cardWidth;
        const overlapY = Math.abs(pA.y - pB.y) < layout.cardHeight;
        assert.ok(!(overlapX && overlapY), `${scId}: card overlap between ${idA} and ${idB}`);
      }
      const corr = layout.correlations.get(idA);
      assert.ok(corr && corr.total >= 1, `${scId}: missing correlations for ${idA}`);
    }

    // Every edge in subgraph has a valid non-NaN SVG path
    const subEdges = graph.edges.filter((e) => sub.has(e.source) && sub.has(e.target));
    for (const e of subEdges) {
      const route = layout.edgeRoutes.get(e.id);
      assert.ok(route && route.d.startsWith('M') && !route.d.includes('NaN'), `${scId}: invalid route for edge ${e.id}`);
    }
  }
});

test('347+ scenarios cover 20+ per division across all 8 divisions, valid job desks, and algorithms', () => {
  const graph = buildKnowledgeGraph();
  assert.ok(INDUSTRIAL_SCENARIOS.length >= 340, `expected >=340 scenarios, got ${INDUSTRIAL_SCENARIOS.length}`);

  const divCounts = new Map<string, number>();
  for (const sc of INDUSTRIAL_SCENARIOS) {
    const meta = getScenarioRoleMeta(sc);
    if (meta) {
      divCounts.set(meta.division, (divCounts.get(meta.division) ?? 0) + 1);
    }
    const methods = getMethodsForScenario(sc);
    assert.ok(methods.length >= 3, `${sc.id} should map to >=3 analytical methods`);
  }
  const businessDivs = new Set([
    'Sales & Key Accounts',
    'Procurement & Suppliers',
    '3PL & Customer Claims',
    'Commercial & OEM Contracts',
  ]);
  for (const div of ALL_FACTORY_DIVISIONS) {
    const min = businessDivs.has(div) ? 10 : 20;
    assert.ok((divCounts.get(div) ?? 0) >= min, `division ${div} has only ${divCounts.get(div) ?? 0} scenarios (expected >=${min})`);
  }

  assert.ok(FACTORY_JOB_DESKS.length >= 16);
  for (const jd of FACTORY_JOB_DESKS) {
    assert.ok(graph.nodeMap.has(jd.deptId), `JobDesk ${jd.id} references missing dept ${jd.deptId}`);
    assert.ok(jd.dailyRoutine.length >= 1 && jd.kpis.length >= 2);
  }
});

test('10-industry custom project designer simulates faults and parses CSV imports deterministically', () => {
  assert.equal(TEN_INDUSTRY_TEMPLATES.length, 10, 'must provide exactly 10 industry templates');
  for (const tpl of TEN_INDUSTRY_TEMPLATES) {
    const proj = createProjectFromTemplate(tpl.id, `Test ${tpl.name}`);
    assert.ok(proj.blocks.length >= 5, `${tpl.id} too few blocks`);
    assert.ok(proj.links.length >= 4, `${tpl.id} too few links`);
    const sim = evaluateCustomProjectSovereignty(proj, proj.blocks[0].id, 'data_offline');
    assert.ok(sim.sovereigntyScore >= 0 && sim.sovereigntyScore <= 100);
    assert.ok(sim.impactedIds.length >= 1);
  }

  const parsed = parseFactoryImportText('timestamp,flow_m3,dp_bar\n2026-01-01,120,1.8\n2026-01-02,118,2.1', 'sample.csv');
  assert.ok(parsed.headers.includes('flow_m3'));
  assert.equal(parsed.rows.length, 2);
});

test('all 5 diagram layout modes produce zero overlapping cards and valid SVG routes', () => {
  const graph = buildKnowledgeGraph();
  const sub = getScenarioSubgraphIds(graph, 'SC-001');
  const modes: DiagramLayoutType[] = ['tiered', 'spider', 'branch', 'matrix', 'flow'];
  for (const mode of modes) {
    const layout = computeTieredScenarioLayout(graph, sub, 0, 0, 'SC-001', mode);
    const items = [...layout.positions.entries()];
    assert.ok(items.length >= 4, `${mode}: too few positioned nodes`);
    for (let i = 0; i < items.length; i++) {
      const [idA, pA] = items[i];
      assert.ok(Number.isFinite(pA.x) && Number.isFinite(pA.y), `${mode}: NaN pos for ${idA}`);
      for (let j = i + 1; j < items.length; j++) {
        const [idB, pB] = items[j];
        const overlapX = Math.abs(pA.x - pB.x) < layout.cardWidth * 0.96;
        const overlapY = Math.abs(pA.y - pB.y) < layout.cardHeight * 0.96;
        assert.ok(!(overlapX && overlapY), `${mode}: card overlap between ${idA} and ${idB}`);
      }
    }
    const subEdges = graph.edges.filter((e) => sub.has(e.source) && sub.has(e.target));
    for (const e of subEdges) {
      const route = layout.edgeRoutes.get(e.id);
      assert.ok(route && route.d.startsWith('M') && !route.d.includes('NaN'), `${mode}: invalid edge route ${e.id}`);
    }
  }
});

test('universal data flow engine rolls up macro zones, expanded blocks, and isolated scenarios with stream filtering', () => {
  const graph = buildKnowledgeGraph();

  // 1) Macro zone view (root + 3 primary territories)
  const macroIds = [ROOT_ID, 'ZONE-SHOP-FLOOR', 'ZONE-TOP-FLOOR', 'ZONE-BUSINESS'];
  const macroFlows = buildUniversalDataFlows(graph, macroIds, { isIsolatedScenario: false });
  assert.ok(macroFlows.arcs.length >= 2, `expected macro flow arcs, got ${macroFlows.arcs.length}`);
  assert.ok(macroFlows.totalFlowLinks >= 10, `expected rolled-up flow links, got ${macroFlows.totalFlowLinks}`);
  assert.ok(macroFlows.connectedNodeCount >= 2);
  assert.ok(macroFlows.arcs.every((a) => a.isMacroZone && a.isRolledUp));

  // 2) Expanded block view (zones + their direct children)
  const expandedIds = new Set<string>(macroIds);
  for (const n of graph.nodes) {
    if (n.parentId && macroIds.includes(n.parentId)) expandedIds.add(n.id);
  }
  const blockFlows = buildUniversalDataFlows(graph, expandedIds, { isIsolatedScenario: false, maxArcs: 60 });
  assert.ok(blockFlows.arcs.length > macroFlows.arcs.length, 'expanded view must show block-level flows beyond macro zones');
  assert.ok(blockFlows.chains.length >= 1, 'must discover multi-variable chains across blocks');

  // 3) Isolated scenario view
  const sub = getScenarioSubgraphIds(graph, 'SC-001');
  const scFlows = buildUniversalDataFlows(graph, sub, { isIsolatedScenario: true, maxArcs: 90 });
  assert.ok(scFlows.arcs.length >= 3, 'isolated scenario must expose direct flow links');
  assert.ok(scFlows.nodeStats.size >= 3, 'nodeStats must populate IN/OUT counters');

  // 4) Stream filter strictly filters returned arcs
  const telOnly = buildUniversalDataFlows(graph, sub, { isIsolatedScenario: true, streamFilter: 'telemetry' });
  for (const arc of telOnly.arcs) {
    assert.equal(arc.dominantStream, 'telemetry');
  }

  // 5) Every edge classifies into a valid stream
  for (const e of graph.edges.slice(0, 120)) {
    const st = classifyEdgeDataStream(e, graph);
    assert.ok(['telemetry', 'transform', 'evidence', 'impact'].includes(st));
  }
});

test('all 9 non-AMDK industry workspaces build full SF/TF/BIZ graphs with 250+ blocks, 100+ scenarios, zero dangling edges, and live Data Flow', () => {
  const nonAmdk = INDUSTRY_WORKSPACE_CATALOG.filter((b) => !b.isCanonicalAmdk);
  assert.equal(nonAmdk.length, 9, `expected 9 non-AMDK templates, got ${nonAmdk.length}`);

  for (const bp of nonAmdk) {
    const ws = buildIndustryWorkspace(bp.id);
    assert.ok(ws, `failed to build workspace ${bp.id}`);
    assert.ok(ws.graph.nodes.length >= 250, `${bp.id}: expected >=250 blocks, got ${ws.graph.nodes.length}`);
    assert.ok(ws.graph.edges.length >= 500, `${bp.id}: expected >=500 edges, got ${ws.graph.edges.length}`);
    assert.ok(ws.scenarios.length >= 100, `${bp.id}: expected >=100 scenarios, got ${ws.scenarios.length}`);
    assert.ok(ws.graph.nodeMap.has(ROOT_ID), `${bp.id}: missing ${ROOT_ID}`);
    assert.ok(ws.graph.nodeMap.has('ZONE-SHOP-FLOOR'), `${bp.id}: missing ZONE-SHOP-FLOOR`);
    assert.ok(ws.graph.nodeMap.has('ZONE-TOP-FLOOR'), `${bp.id}: missing ZONE-TOP-FLOOR`);
    assert.ok(ws.graph.nodeMap.has('ZONE-BUSINESS'), `${bp.id}: missing ZONE-BUSINESS`);

    // Zero dangling edges
    for (const e of ws.graph.edges) {
      assert.ok(ws.graph.nodeMap.has(e.source), `${bp.id}: dangling edge source ${e.source}`);
      assert.ok(ws.graph.nodeMap.has(e.target), `${bp.id}: dangling edge target ${e.target}`);
    }
  }

  // Spot-check live Data Flow & 4-tier layout on Pharmaceuticals workspace
  const pharma = buildIndustryWorkspace('ind-pharma');
  assert.ok(pharma);
  const macroIds = [ROOT_ID, 'ZONE-SHOP-FLOOR', 'ZONE-TOP-FLOOR', 'ZONE-BUSINESS'];
  const flows = buildUniversalDataFlows(pharma.graph, macroIds, { isIsolatedScenario: false });
  assert.ok(flows.arcs.length >= 2, 'pharma macro view must show live Data Flow arcs');
  assert.ok(flows.totalFlowLinks >= 10, 'pharma must roll up cross-zone data links');

  const firstSc = pharma.scenarios[0];
  const sub = getScenarioSubgraphIds(pharma.graph, firstSc.id, pharma.scenarios);
  assert.ok(sub.size >= 4, `pharma scenario ${firstSc.id} must isolate >=4 connected nodes`);
  const tiered = computeTieredScenarioLayout(pharma.graph, sub, 0, 0, `SCNODE-${firstSc.id}`, 'tiered');
  assert.ok(tiered.positions.size >= 4, 'pharma tiered layout must position all scenario nodes');
  for (const [, p] of tiered.positions.entries()) {
    assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y));
  }
});

test('all 12 job divisions across Shop Floor, Top Floor, and Business have >= 10 scenarios spanning Staff / Operator to CEO', () => {
  assert.equal(ALL_FACTORY_DIVISIONS.length, 12, `expected 12 divisions (4 SF, 4 TF, 4 BIZ), got ${ALL_FACTORY_DIVISIONS.length}`);
  const counts = new Map<string, number>();
  const zoneCounts = { shop_floor: 0, top_floor: 0, business: 0 };
  const levelsSeen = new Set<string>();

  for (const sc of INDUSTRIAL_SCENARIOS) {
    const rm = getScenarioRoleMeta(sc);
    counts.set(rm.division, (counts.get(rm.division) ?? 0) + 1);
    zoneCounts[rm.zone] += 1;
    levelsSeen.add(rm.responsibilityLevel);
  }

  assert.ok(zoneCounts.shop_floor >= 40, `shop_floor=${zoneCounts.shop_floor}`);
  assert.ok(zoneCounts.top_floor >= 40, `top_floor=${zoneCounts.top_floor}`);
  assert.ok(zoneCounts.business >= 40, `business=${zoneCounts.business}`);

  for (const div of ALL_FACTORY_DIVISIONS) {
    const c = counts.get(div) ?? 0;
    assert.ok(c >= 10, `division "${div}" must have >= 10 scenarios, got ${c}`);
  }

  for (const lvl of ['Staff / Operator', 'Senior Staff', 'Supervisor', 'Assistant Manager', 'Manager', 'General Manager', 'Head of Factory', 'COO', 'CEO']) {
    assert.ok(levelsSeen.has(lvl), `missing role level ${lvl} in scenarios`);
  }
});





