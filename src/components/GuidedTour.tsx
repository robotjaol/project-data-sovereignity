import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';

interface GuidedTourProps {
  open: boolean;
  onJumpStep: (stepAction: {
    selectNodeId?: string;
    expandNodeId?: string;
    openScenarioId?: string;
    tracePath?: { from: string; to: string };
  }) => void;
  onClose: () => void;
}

const TOUR_STEPS = [
  {
    title: '01. Progressive Root Expansion',
    body: 'Start at PT AQUAVERA NUSANTARA and double-click (or click +) on any domain hub such as Water Treatment or Filling & Packaging to reveal departments, lines, and processes.',
    actionLabel: 'Expand Water Treatment',
    action: { expandNodeId: 'DOM-WATER', selectNodeId: 'DEPT-WT' },
  },
  {
    title: '02. Inspect a Critical Machine',
    body: 'Click RO Train 02 (RO-02) to open its technical inspector showing operating envelope, subassemblies, failure modes, linked scenarios, and differential pressure alerts.',
    actionLabel: 'Inspect RO-02 Skid',
    action: { expandNodeId: 'PROC-WT-RO', selectNodeId: 'M-RO-02' },
  },
  {
    title: '03. Trace Sensor Tag to KPI',
    body: 'Follow live semantic relationships from field telemetry (RO-02.DP_MEMB) across datasets into executive KPIs like Water Consumption Ratio (L/L).',
    actionLabel: 'Trace Sensor → KPI',
    action: { tracePath: { from: 'TAG-RO02-DP', to: 'KPI-WATER-RATIO' } },
  },
  {
    title: '04. Follow Cross-Department Order Lineage',
    body: 'Inspect Production Order PO-PRD-019 to trace cap lot LOT-CAP-2611B, Line 1 capping, laboratory results, pallets, shipments, and customer complaints at DC Bekasi.',
    actionLabel: 'Inspect PO-PRD-019',
    action: { selectNodeId: 'ORD-SAMPLE-19' },
  },
  {
    title: '05. Execute a Deterministic Scenario',
    body: 'Open the Scenarios Workbench to run real cross-divisional calculations on seeded data, adjust thresholds, inspect formulas, and compare Run A vs Run B hashes.',
    actionLabel: 'Open SC-001 Calculation',
    action: { openScenarioId: 'SC-001' },
  },
  {
    title: '06. Inspect Data Sovereignty Policy',
    body: 'Open POL-OT-DATA or DS-CUST-CMP to examine business ownership, technical custody, IEC 62443 DMZ zones, Indonesia data residency, and UU PDP masking controls.',
    actionLabel: 'Inspect OT Data Policy',
    action: { selectNodeId: 'POL-OT-DATA' },
  },
];

export const GuidedTour: React.FC<GuidedTourProps> = ({ open, onJumpStep, onClose }) => {
  const [step, setStep] = useState(0);
  if (!open) return null;

  const cur = TOUR_STEPS[step];

  return (
    <div
      className="fixed bottom-16 left-4 sm:left-48 z-40 w-[calc(100vw-2rem)] sm:w-[370px] border border-[#0284C7] bg-white p-4 shadow-lg"
      role="dialog"
      aria-label="Interactive guided tour"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="text-[10px] font-sans text-[#0369A1]">
          Guided Atlas Tour · Step {step + 1} of {TOUR_STEPS.length}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-[#64748B] hover:text-[#0B1B34] cursor-pointer"
          aria-label="Close guided tour"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <h3 className="mt-1 text-sm font-semibold text-[#0B1B34]">{cur.title}</h3>
      <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">{cur.body}</p>

      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onJumpStep(cur.action)}
          className="border border-[#0284C7] bg-[#F0F9FF] px-2.5 py-1.5 text-[11px] font-semibold text-[#0369A1] hover:bg-[#E0F2FE] cursor-pointer whitespace-nowrap"
        >
          {cur.actionLabel}
        </button>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="border border-[#CBD5E1] p-1.5 text-[#334155] disabled:opacity-30 cursor-pointer"
            aria-label="Previous tour step"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (step < TOUR_STEPS.length - 1) setStep((s) => s + 1);
              else onClose();
            }}
            className="flex items-center gap-1 bg-[#0B1B34] px-2.5 py-1.5 text-[11px] font-medium text-white cursor-pointer"
          >
            <span>{step < TOUR_STEPS.length - 1 ? 'Next' : 'Finish'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
