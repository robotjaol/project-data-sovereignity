import React from 'react';
import { Download, FileCode2, Printer, X } from 'lucide-react';
import {
  formatBriefAsMarkdown,
  triggerFileDownload,
  type ExecutiveBriefData,
} from '../utils/executiveExport';

interface ExecutiveBriefModalProps {
  open: boolean;
  brief: ExecutiveBriefData | null;
  onClose: () => void;
}

export const ExecutiveBriefModal: React.FC<ExecutiveBriefModalProps> = ({
  open,
  brief,
  onClose,
}) => {
  if (!open || !brief) return null;

  const handleDownloadMd = () => {
    triggerFileDownload(
      `aquavera-${brief.source}-brief.md`,
      formatBriefAsMarkdown(brief),
      'text/markdown;charset=utf-8'
    );
  };

  const handleDownloadJson = () => {
    triggerFileDownload(
      `aquavera-${brief.source}-evidence.json`,
      JSON.stringify(brief.rawPayload, null, 2),
      'application/json;charset=utf-8'
    );
  };

  return (
    <div
      data-testid="executive-brief-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Executive Decision Brief"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 sm:p-6 backdrop-blur-sm apple-fade-in"
    >
      <div className="print-brief-surface flex max-h-[90vh] w-full max-w-[880px] flex-col rounded-3xl apple-glass ring-1 ring-black/[0.08] dark:ring-white/[0.12] shadow-[0_32px_96px_rgba(0,0,0,0.3)] overflow-hidden apple-sheet-in">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-black/[0.08] dark:border-white/[0.1] px-6 py-5">
          <div className="min-w-0">
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#6E6E73] dark:text-[#98989D]">
              Executive Decision Brief · {brief.generatedAt}
            </div>
            <h2 className="mt-1 text-xl font-bold tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7]">
              {brief.title}
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#6E6E73] dark:text-[#AEAEB2]">
              {brief.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-1.5 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0071E3] px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-[#0077ED] cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print / PDF</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadMd}
              className="inline-flex items-center gap-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.1] px-3 py-1.5 text-[12px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.12] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">MD</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.1] px-3 py-1.5 text-[12px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.12] cursor-pointer"
            >
              <FileCode2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">JSON</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close brief"
              className="rounded-full p-1.5 text-[#6E6E73] hover:bg-black/[0.07] dark:hover:bg-white/[0.12] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="atlas-scroll flex-1 overflow-y-auto px-6 py-5 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-b border-black/[0.07] dark:border-white/[0.1] pb-5">
            {brief.kpis.map((k) => (
              <div key={k.label}>
                <div className="text-[11px] font-medium text-[#6E6E73] dark:text-[#98989D]">{k.label}</div>
                <div
                  className={`mt-1 text-2xl font-bold tabular-nums tracking-[-0.02em] ${
                    k.accent === 'red'
                      ? 'text-[#D70015] dark:text-[#FF6961]'
                      : k.accent === 'green'
                      ? 'text-[#16794B] dark:text-[#30D158]'
                      : k.accent === 'blue'
                      ? 'text-[#0071E3] dark:text-[#409CFF]'
                      : 'text-[#1D1D1F] dark:text-[#F5F5F7]'
                  }`}
                >
                  {k.value}
                </div>
              </div>
            ))}
          </div>

          <section>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#6E6E73] dark:text-[#98989D]">
              Executive Summary
            </h3>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[#1D1D1F] dark:text-[#E5E5EA]">
              {brief.executiveSummary}
            </p>
          </section>

          <section>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#6E6E73] dark:text-[#98989D] mb-2.5">
              Prioritized Findings
            </h3>
            <div className="divide-y divide-black/[0.06] dark:divide-white/[0.09] rounded-2xl border border-black/[0.07] dark:border-white/[0.1] bg-white/70 dark:bg-white/[0.03]">
              {brief.findings.map((f, i) => (
                <div key={i} className="px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[13px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">{f.title}</div>
                    <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wide">
                      <span
                        className={
                          f.severity === 'CRITICAL'
                            ? 'text-[#D70015] dark:text-[#FF6961]'
                            : f.severity === 'HIGH'
                            ? 'text-[#C77700] dark:text-[#FFD60A]'
                            : 'text-[#6E6E73]'
                        }
                      >
                        {f.severity}
                      </span>
                      {f.status && (
                        <span className="rounded-full bg-black/[0.06] dark:bg-white/[0.1] px-2 py-0.5 text-[#424245] dark:text-[#D1D1D6]">
                          {f.status}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="mt-1 text-[12px] text-[#48484A] dark:text-[#AEAEB2]">{f.detail}</p>
                  <p className="mt-1 text-[11.5px] font-medium text-[#0071E3] dark:text-[#409CFF]">
                    Action: {f.action}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#6E6E73] dark:text-[#98989D] mb-2">
              Boardroom Recommendations
            </h3>
            <ul className="space-y-1.5 text-[13px] text-[#1D1D1F] dark:text-[#E5E5EA] list-disc pl-5">
              {brief.recommendations.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};
