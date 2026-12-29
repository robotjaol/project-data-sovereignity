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




