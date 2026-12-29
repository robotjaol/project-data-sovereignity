import type { KnowledgeGraph } from '../data/graphBuilder';
import { INDUSTRIAL_SCENARIOS } from '../data/scenarios';
import { runSovereigntyFusion } from './sovereigntyFusion';

export interface QuizQuestion {
  id: string;
  division: string;
  difficulty: 'Foundational' | 'Executive' | 'Forensic';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  linkedNodeId?: string;
}

function stableShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = seed;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildTrainingQuiz(graph: KnowledgeGraph, maxQuestions = 15): QuizQuestion[] {
  const fusion = runSovereigntyFusion(graph);
  const questions: QuizQuestion[] = [];

  // 1. Truth Collision Forensic Questions
  fusion.truthCollisions.slice(0, 5).forEach((col, idx) => {
    const distractors = [
      'Disable automated logging and rely strictly on monthly Excel summaries',
      'Delete older records before reconciling timestamps across shifts',
      'Increase sampling tolerance until both reports match automatically',
    ];
    const correct = col.remediationPlaybook;
    const opts = stableShuffle([correct, ...distractors], 41 + idx * 17);
    questions.push({
      id: `QZ-COL-${col.id}`,
      division: 'Data Sovereignty',
      difficulty: 'Forensic',
      prompt: `Truth collision detected: "${col.title}". Which governance action resolves it permanently?`,
      options: opts,
      correctIndex: opts.indexOf(correct),
      explanation: `${col.evidenceSummary} Canonical fix: ${correct}`,
      linkedNodeId: col.sourceNodeId,
    });
  });

  // 2. SPOF Criticality Questions
  fusion.spofBlindSpots.slice(0, 4).forEach((spof, idx) => {
    const otherLabels = fusion.spofBlindSpots
      .filter((s) => s.nodeId !== spof.nodeId)
      .slice(idx, idx + 3)
      .map((s) => s.label);
    while (otherLabels.length < 3) otherLabels.push(`Unmapped Aux Node ${otherLabels.length + 1}`);
    const correct = spof.label;
    const opts = stableShuffle([correct, ...otherLabels], 97 + idx * 23);
    questions.push({
      id: `QZ-SPOF-${spof.nodeId}`,
      division: 'Executive Governance',
      difficulty: 'Executive',
      prompt: `Which entity carries a criticality index of ${spof.criticalityIndex}/100 with ${spof.scenarioExposure} linked cases and ${spof.blastDegree} direct edges?`,
      options: opts,
      correctIndex: opts.indexOf(correct),
      explanation: `${spof.label} (${spof.nodeId}) spans ${spof.crossZoneBridges} cross-zone bridges. Recommended fix: ${spof.recommendedFix}`,
      linkedNodeId: spof.nodeId,
    });
  });

  // 3. Cross-Division Scenario Decision Questions
  const allOwners = [...new Set(INDUSTRIAL_SCENARIOS.map((s) => s.dataOwnership))];
  const featuredScenarios = INDUSTRIAL_SCENARIOS.filter((_, i) => i % 11 === 0).slice(0, 6);
  featuredScenarios.forEach((sc, idx) => {
    const distractors = allOwners.filter((o) => o !== sc.dataOwnership).slice(idx % 4, (idx % 4) + 3);
    const correct = sc.dataOwnership;
    const opts = stableShuffle([correct, ...distractors], 211 + idx * 31);
    questions.push({
      id: `QZ-SC-${sc.id}`,
      division: sc.category,
      difficulty: idx < 3 ? 'Foundational' : 'Executive',
      prompt: `Case ${sc.id} ("${sc.title}"): Who holds primary data ownership to arbitrate "${sc.question}"?`,
      options: opts,
      correctIndex: opts.indexOf(correct),
      explanation: `Primary owner: ${correct}. Decision authority: ${sc.decisionAuthority}. Method: ${sc.analyticalMethod}.`,
      linkedNodeId: sc.id,
    });
  });

  return questions.slice(0, maxQuestions);
}

export function computeMasteryTier(accuracyPct: number, answered: number): {
  label: string;
  description: string;
} {
  if (answered < 3) {
    return { label: 'Calibration', description: 'Answer at least 3 questions to establish your division readiness baseline.' };
  }
  if (accuracyPct >= 85) {
    return { label: 'Sovereign Architect', description: 'Boardroom-ready fluency across OT, Top Floor, and commercial lineage.' };
  }
  if (accuracyPct >= 65) {
    return { label: 'Cross-Zone Operator', description: 'Strong grasp of core controls; review forensic truth collisions for mastery.' };
  }
  return { label: 'Field Trainee', description: 'Use the Hyper Guide and Fusion modal to inspect ownership and conflict bridges.' };
}
