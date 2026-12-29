import type { RippleSimulationResult } from '../engine/rippleSimulator';
import type { SovereigntyFusionReport } from '../engine/sovereigntyFusion';
import type { RemediationAction } from './storage';

export interface ExecutiveBriefData {
  title: string;
  subtitle: string;
  generatedAt: string;
  source: 'fusion' | 'ripple' | 'node';
  kpis: { label: string; value: string; accent?: 'neutral' | 'blue' | 'red' | 'green' }[];
  executiveSummary: string;
  findings: { title: string; severity: string; detail: string; action: string; status?: string }[];
  recommendations: string[];
  rawPayload: unknown;
}

export function buildFusionBrief(
  report: SovereigntyFusionReport,
  actions: Record<string, RemediationAction>
): ExecutiveBriefData {
  const mitigatedCount = [...report.truthCollisions, ...report.spofBlindSpots].filter((item) => {
    const key = 'id' in item ? item.id : item.nodeId;
    return actions[key]?.status === 'mitigated';
  }).length;

  return {
    title: 'Ontology Sovereignty Executive Brief',
    subtitle: 'PT AQUAVERA NUSANTARA — Cross-Division Forensic Synthesis',
    generatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    source: 'fusion',
    kpis: [
      { label: 'Cases Fused', value: String(report.totalScenarios) },
      { label: 'Systemic Cascades', value: String(report.totalClusters), accent: 'blue' },
      { label: 'Truth Collisions', value: String(report.totalCollisions), accent: 'red' },
      { label: 'Mitigated Actions', value: String(mitigatedCount), accent: 'green' },
    ],
    executiveSummary: `Cross-divisional ontology synthesis across ${report.totalEntities.toLocaleString()} canonical entities, ${report.totalEdges.toLocaleString()} semantic edges, and ${report.totalScenarios} executive investigations surfaced ${report.totalClusters} systemic cascade clusters and ${report.totalCollisions} unaligned truth collisions requiring governance lock-down.`,
    findings: [
      ...report.truthCollisions.slice(0, 6).map((c) => ({
        title: `${c.id} · ${c.title}`,
        severity: c.severity.toUpperCase(),
        detail: `${c.leftSystem} ↔ ${c.rightSystem}: ${c.evidenceSummary}`,
        action: c.remediationPlaybook,
        status: actions[c.id]?.status?.toUpperCase() ?? 'OPEN',
      })),
      ...report.spofBlindSpots.slice(0, 5).map((s) => ({
        title: `${s.nodeId} · ${s.label} (SPOF ${s.criticalityIndex}/100)`,
        severity: s.criticalityIndex >= 70 ? 'CRITICAL' : 'HIGH',
        detail: `${s.blastDegree} direct edges, ${s.scenarioExposure} linked cases, ${s.crossZoneBridges} cross-zone bridges.`,
        action: s.recommendedFix,
        status: actions[s.nodeId]?.status?.toUpperCase() ?? 'OPEN',
      })),
    ],
    recommendations: [
      'Enforce single NTP canonical clock across PLC/SCADA, LIMS, WMS, and ERP journals.',
      'Close manual paper/Excel override loopholes with signed immutable record IDs.',
      'Assign accountable owners and target dates for top 5 SPOF blind-spot nodes.',
      'Re-run Ontology Sovereignty Audit quarterly against supplier COA & Halal certifications.',
    ],
    rawPayload: { report, actions },
  };
}

export function buildRippleBrief(sim: RippleSimulationResult): ExecutiveBriefData {
  return {
    title: `What-If Ripple Brief: ${sim.originLabel}`,
    subtitle: `${sim.faultType.replace('_', ' ').toUpperCase()} · Severity ${Math.round(sim.severity * 100)}% · ${sim.maxHops} Hops`,
    generatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    source: 'ripple',
    kpis: [
      { label: 'Exposure Index', value: `${sim.estimatedExposureIndex}/100`, accent: sim.estimatedExposureIndex >= 70 ? 'red' : 'blue' },
      { label: 'Impacted Nodes', value: String(sim.totalImpacted) },
      { label: 'Shop / Top / Biz', value: `${sim.zoneBreakdown.shop_floor}/${sim.zoneBreakdown.top_floor}/${sim.zoneBreakdown.business}` },
      { label: 'Cases Triggered', value: String(sim.linkedScenarios.length), accent: 'blue' },
    ],
    executiveSummary: `Simulated ${sim.faultType.replace('_', ' ')} originating at ${sim.originLabel} (${sim.originNodeId}) propagates across ${sim.totalImpacted} entities spanning ${sim.zoneBreakdown.shop_floor} Shop Floor, ${sim.zoneBreakdown.top_floor} Top Floor, and ${sim.zoneBreakdown.business} Business nodes, intersecting ${sim.linkedScenarios.length} active management investigations.`,
    findings: sim.impactedNodes.slice(0, 10).map((n) => ({
      title: `${n.label} (${n.nodeId})`,
      severity: n.impactScore >= 70 ? 'CRITICAL' : n.impactScore >= 45 ? 'HIGH' : 'MODERATE',
      detail: `Hop ${n.hop} via ${n.edgeRelation} · Zone: ${n.territory.replace('_', ' ')}`,
      action: `Monitor impact score (${n.impactScore}/100) and isolate upstream dependency.`,
    })),
    recommendations: sim.containmentActions,
    rawPayload: sim,
  };
}

export function formatBriefAsMarkdown(brief: ExecutiveBriefData): string {
  const lines = [
    `# ${brief.title}`,
    `**${brief.subtitle}**  `,
    `Generated: ${brief.generatedAt}`,
    '',
    '## Key Indicators',
    ...brief.kpis.map((k) => `- **${k.label}**: ${k.value}`),
    '',
    '## Executive Summary',
    brief.executiveSummary,
    '',
    '## Key Findings',
    ...brief.findings.map(
      (f, i) =>
        `${i + 1}. **${f.title}** [${f.severity}${f.status ? ` · ${f.status}` : ''}]\n   - ${f.detail}\n   - *Action*: ${f.action}`
    ),
    '',
    '## Recommended Executive Actions',
    ...brief.recommendations.map((r) => `- ${r}`),
    '',
  ];
  return lines.join('\n');
}

export function triggerFileDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
