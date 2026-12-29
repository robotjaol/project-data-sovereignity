import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Compass, X } from 'lucide-react';
import type { SovereigntyFusionReport } from '../engine/sovereigntyFusion';
import type { RemediationAction } from '../utils/storage';

interface BoardroomPresentationProps {
  open: boolean;
  report: SovereigntyFusionReport;
  actions: Record<string, RemediationAction>;
  onJumpToCanvas: (nodeIds?: string[]) => void;
  onClose: () => void;
}

export const BoardroomPresentation: React.FC<BoardroomPresentationProps> = ({
  open,
  report,
  actions,
  onJumpToCanvas,
  onClose,
}) => {
  const [slide, setSlide] = useState(0);
  const totalSlides = 6;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setSlide((s) => Math.min(totalSlides - 1, s + 1));
      } else if (e.key === 'ArrowLeft') {
        setSlide((s) => Math.max(0, s - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const trackedIds = [
    ...report.truthCollisions.map((c) => c.id),
    ...report.spofBlindSpots.map((s) => s.nodeId),
  ];
  const mitigated = trackedIds.filter((id) => actions[id]?.status === 'mitigated').length;
  const assigned = trackedIds.filter((id) => actions[id]?.status === 'assigned').length;

  return (
    <div
      data-testid="boardroom-presentation"
      role="dialog"
      aria-modal="true"
      aria-label="Boardroom Presentation Mode"
      className="fixed inset-0 z-[60] flex flex-col bg-[#0B0B0D] text-[#F5F5F7] apple-fade-in"
    >
      {/* Top Minimal Chrome */}
      <div className="flex items-center justify-between px-6 sm:px-10 py-5">
        <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8E8E93]">
          PT AQUAVERA NUSANTARA · Boardroom Deck · {slide + 1} / {totalSlides}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Exit presentation"
          className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-white/20 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
          <span>Exit</span>
        </button>
      </div>

      {/* Main Slide Canvas */}
      <div className="flex-1 flex items-center justify-center px-6 sm:px-16 overflow-y-auto">
        <div key={slide} className="w-full max-w-[1040px] apple-sheet-in">
          {slide === 0 && (
            <div className="space-y-6">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#409CFF]">
                Executive Data Sovereignty Briefing
              </div>
              <h1 className="text-4xl sm:text-6xl font-bold tracking-[-0.035em] leading-[1.05]">
                One Truth Across<br />Shop Floor, Top Floor<br />&amp; Business.
              </h1>
              <p className="max-w-2xl text-lg text-[#AEAEB2] leading-relaxed">
                Unifying {report.totalEntities.toLocaleString()} canonical entities,{' '}
                {report.totalEdges.toLocaleString()} lineage links, and {report.totalScenarios}{' '}
                cross-divisional forensic investigations into a single decision architecture.
              </p>
            </div>
          )}

          {slide === 1 && (
            <div className="space-y-8">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#409CFF]">
                Blueprint Scale &amp; Coverage
              </div>
              <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em]">
                Lean Canonical Architecture
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 border-t border-white/15 pt-8">
                <div>
                  <div className="text-4xl sm:text-5xl font-bold tabular-nums">{report.totalEntities}</div>
                  <div className="mt-2 text-sm text-[#8E8E93]">Canonical Entities</div>
                </div>
                <div>
                  <div className="text-4xl sm:text-5xl font-bold tabular-nums">{report.totalEdges.toLocaleString()}</div>
                  <div className="mt-2 text-sm text-[#8E8E93]">Semantic Edges</div>
                </div>
                <div>
                  <div className="text-4xl sm:text-5xl font-bold tabular-nums text-[#409CFF]">{report.totalScenarios}</div>
                  <div className="mt-2 text-sm text-[#8E8E93]">Executive Cases</div>
                </div>
                <div>
                  <div className="text-4xl sm:text-5xl font-bold tabular-nums text-[#FF6961]">{report.totalCollisions}</div>
                  <div className="mt-2 text-sm text-[#8E8E93]">Truth Collisions</div>
                </div>
              </div>
            </div>
          )}

          {slide === 2 && (
            <div className="space-y-6">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FF6961]">
                Forensic Truth Collisions
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em]">
                Where Factory Systems Disagree
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {report.truthCollisions.slice(0, 4).map((c) => (
                  <div key={c.id} className="rounded-2xl border border-white/12 bg-white/[0.04] p-5 space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-[#FF6961]">
                      {c.id} · {c.leftSystem} ↔ {c.rightSystem}
                    </div>
                    <div className="text-lg font-semibold">{c.title}</div>
                    <p className="text-sm text-[#AEAEB2] leading-relaxed">{c.evidenceSummary}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {slide === 3 && (
            <div className="space-y-6">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FFD60A]">
                Systemic Leverage Clusters
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em]">
                Fix One Dataset, Harden Dozens of Decisions
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {report.systemicClusters.slice(0, 4).map((cl) => (
                  <div key={cl.id} className="rounded-2xl border border-white/12 bg-white/[0.04] p-5 space-y-2">
                    <div className="flex justify-between text-xs text-[#409CFF] font-semibold">
                      <span>{cl.id} · {cl.scenarioIds.length} cases</span>
                      <span>Jaccard {cl.avgJaccard}</span>
                    </div>
                    <div className="text-lg font-semibold">{cl.title}</div>
                    <p className="text-sm text-[#AEAEB2]">{cl.leverageSummary}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {slide === 4 && (
            <div className="space-y-6">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FF9F0A]">
                Single Points of Failure
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em]">
                Top Critical Nodes to Harden First
              </h2>
              <div className="space-y-2.5">
                {report.spofBlindSpots.slice(0, 5).map((s) => (
                  <div
                    key={s.nodeId}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/12 bg-white/[0.04] px-5 py-3.5"
                  >
                    <div>
                      <div className="text-base font-semibold">
                        {s.label} <span className="text-xs text-[#8E8E93] font-normal">({s.nodeId})</span>
                      </div>
                      <div className="text-xs text-[#AEAEB2]">{s.recommendedFix}</div>
                    </div>
                    <div className="text-right tabular-nums">
                      <div className="text-2xl font-bold text-[#FF6961]">{s.criticalityIndex}</div>
                      <div className="text-[10px] uppercase tracking-wider text-[#8E8E93]">Criticality</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {slide === 5 && (
            <div className="space-y-6">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#30D158]">
                Governance Action Status
              </div>
              <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em]">
                From Diagnosis to Accountability
              </h2>
              <div className="grid grid-cols-3 gap-6 border-t border-white/15 pt-6">
                <div>
                  <div className="text-4xl font-bold tabular-nums text-[#30D158]">{mitigated}</div>
                  <div className="mt-1 text-sm text-[#8E8E93]">Mitigated</div>
                </div>
                <div>
                  <div className="text-4xl font-bold tabular-nums text-[#FFD60A]">{assigned}</div>
                  <div className="mt-1 text-sm text-[#8E8E93]">Assigned</div>
                </div>
                <div>
                  <div className="text-4xl font-bold tabular-nums text-[#FF6961]">
                    {Math.max(0, trackedIds.length - mitigated - assigned)}
                  </div>
                  <div className="mt-1 text-sm text-[#8E8E93]">Open Risk Items</div>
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
            </div>
          )}
        </div>
      </div>

      {/* Bottom Slide Controls */}
      <div className="flex items-center justify-between px-6 sm:px-10 py-5 border-t border-white/10">
        <div className="flex items-center gap-1.5">
          {Array.from({ length: totalSlides }).map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => setSlide(i)}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                i === slide ? 'w-8 bg-[#0071E3]' : 'w-2 bg-white/25 hover:bg-white/45'
              }`}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={slide === 0}
            onClick={() => setSlide((s) => Math.max(0, s - 1))}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 cursor-pointer"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            disabled={slide === totalSlides - 1}
            onClick={() => setSlide((s) => Math.min(totalSlides - 1, s + 1))}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-30 cursor-pointer"
            aria-label="Next slide"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
