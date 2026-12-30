import React, { useMemo, useState } from 'react';
import {
  Check,
  ClipboardList,
  Copy,
  Download,
  FileText,
  Printer,
  Send,
  X,
} from 'lucide-react';
import { INDUSTRIAL_SCENARIOS } from '../data/scenarios';
import { getScenarioRoleMeta } from '../data/expandedScenarios';
import { getJobDeskByDeptId } from '../data/factoryJobDesks';
import { getMethodsForScenario } from '../engine/scenarioMethods';
import { runScenarioCalculation } from '../engine/analyticsEngine';
import { useLanguage } from '../context/LanguageContext';

interface ScenarioSopModalProps {
  open: boolean;
  scenarioId: string | null;
  onAddActionItem?: (payload: {
    title: string;
    owner: string;
    division: string;
    linkedId: string;
    note: string;
  }) => void;
  onClose: () => void;
}

type SopTab = 'sop' | 'handover' | 'brief';

function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function printHtmlViaHiddenIframe(html: string) {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);
  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }
  doc.open();
  doc.write(html);
  doc.close();
  iframe.onload = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => {
        if (document.body.contains(iframe)) document.body.removeChild(iframe);
      }, 1000);
    }
  };
}

export const ScenarioSopModal: React.FC<ScenarioSopModalProps> = ({
  open,
  scenarioId,
  onAddActionItem,
  onClose,
}) => {
  const { lang } = useLanguage();
  const [tab, setTab] = useState<SopTab>('sop');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [addedAction, setAddedAction] = useState(false);

  const scenario = useMemo(
    () => INDUSTRIAL_SCENARIOS.find((s) => s.id === scenarioId) ?? INDUSTRIAL_SCENARIOS[0],
    [scenarioId]
  );

  const runResult = useMemo(() => runScenarioCalculation(scenario), [scenario]);
  const roleMeta = useMemo(() => getScenarioRoleMeta(scenario), [scenario]);
  const methods = useMemo(() => getMethodsForScenario(scenario), [scenario]);
  const leadJobDesk = useMemo(
    () => (scenario.responsibleDeptId ? getJobDeskByDeptId(scenario.responsibleDeptId) : undefined),
    [scenario.responsibleDeptId]
  );

  const handoverText = useMemo(() => {
    const today = new Date().toLocaleDateString('en-GB');
    const line1 =
      lang === 'id'
        ? `*SERAH TERIMA SHIFT — ${today}*`
        : `*SHIFT HANDOVER BRIEF — ${today}*`;
    return [
      line1,
      `• *${scenario.id}:* ${scenario.title}`,
      `• *Divisi / Level:* ${roleMeta?.division ?? scenario.category} (${roleMeta?.responsibilityLevel ?? 'Supervisor'})`,
      `• *Status Angka:* ${runResult.headlineMetric.label} = *${runResult.headlineMetric.value} ${runResult.headlineMetric.unit}* (${runResult.headlineMetric.deltaLabel})`,
      `• *Penanggung Jawab:* ${scenario.dataOwnership}`,
      `• *Cek Lapangan Prioritas:*`,
      ...runResult.recommendedValidation.slice(0, 3).map((v, i) => `  ${i + 1}. ${v}`),
      `• *Sumber Data:* ${scenario.datasetIds.join(', ')}`,
      `• *Catatan Kejujuran:* Data referensi simulasi (${runResult.datasetVersion}) — verifikasi fisik tetap wajib.`,
    ].join('\n');
  }, [lang, scenario, roleMeta, runResult]);

  const managementBriefMd = useMemo(() => {
    const dateStr = new Date().toISOString().slice(0, 10);
    return [
      `# Management Decision Brief — ${scenario.id}`,
      `**Date:** ${dateStr} | **Category:** ${scenario.category} | **Authority:** ${scenario.decisionAuthority}`,
      `**Division:** ${roleMeta?.division ?? scenario.category} | **Target Role:** ${roleMeta?.responsibilityLevel ?? 'Manager'}`,
      ``,
      `## 1. Executive Question`,
      `${scenario.question}`,
      ``,
      `## 2. Current Quantitative Snapshot`,
      `- **Headline KPI:** ${runResult.headlineMetric.label} = **${runResult.headlineMetric.value} ${runResult.headlineMetric.unit}** (${runResult.headlineMetric.deltaLabel})`,
      `- **Severity:** ${runResult.headlineMetric.severity.toUpperCase()}`,
      `- **Data Quality Score:** ${runResult.dataQualityScorePct}%`,
      `- **Reproducibility Fingerprint:** \`${runResult.fingerprint}\``,
      ``,
      `## 3. Finding & Epistemic Warning`,
      `${runResult.interpretation}`,
      `> Correlation ≠ Root Cause: ${runResult.uncertaintyAndLimits.join(' ')}`,
      ``,
      `## 4. Analytical Methods Used`,
      ...methods.slice(0, 3).map((m) => `- **${lang === 'id' ? m.nameId : m.name}** (\`${m.formula}\`) — ${lang === 'id' ? m.whyConnectedId : m.whyConnected}`),
      ``,
      `## 5. Recommended Physical Validation & Actions`,
      ...runResult.recommendedValidation.map((v, i) => `${i + 1}. ${v}`),
      ``,
      `*Generated from PT AQUAVERA NUSANTARA — Seeded Dataset ${runResult.datasetVersion}*`,
    ].join('\n');
  }, [scenario, roleMeta, runResult, methods, lang]);

  if (!open) return null;

  const copyText = (text: string, key: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handlePrintSop = () => {
    const primaryMethod = methods[0];
    const html = `<!doctype html><html><head><meta charset="utf-8"/><title>SOP ${scenario.id}</title>
    <style>
      @page { size: A4 portrait; margin: 14mm; }
      body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0F172A; line-height: 1.45; font-size: 11px; }
      .hdr { border-bottom: 2px solid #0F172A; padding-bottom: 8px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: flex-end; }
      .hdr h1 { margin: 0; font-size: 16px; }
      .meta { font-size: 10px; color: #475569; }
      .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px; }
      .box { border: 1px solid #CBD5E1; border-radius: 6px; padding: 8px 10px; background: #F8FAFC; }
      .box h2 { margin: 0 0 4px; font-size: 10px; text-transform: uppercase; letter-spacing: .06em; color: #0369A1; }
      ol, ul { margin: 4px 0 0; padding-left: 16px; }
      .warn { background: #FFFBEB; border: 1px solid #FCD34D; padding: 8px 10px; border-radius: 6px; margin-top: 10px; font-size: 10.5px; }
      .sig { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; margin-top: 22px; font-size: 10px; }
      .sig div { border-top: 1px solid #64748B; padding-top: 4px; text-align: center; }
    </style></head><body>
      <div class="hdr">
        <div>
          <div class="meta">PT AQUAVERA NUSANTARA · ZERO-KNOWLEDGE STANDARD OPERATING PROCEDURE</div>
          <h1>${scenario.id}: ${scenario.title}</h1>
        </div>
        <div class="meta" style="text-align:right">
          <div>Level: <strong>${roleMeta?.responsibilityLevel ?? 'Supervisor'}</strong></div>
          <div>${runResult.datasetVersion}</div>
        </div>
      </div>
      <div class="box" style="margin-bottom:10px">
        <h2>Masalah / Problem Statement</h2>
        <strong>${scenario.question}</strong>
        <div class="meta" style="margin-top:3px">Trigger: ${scenario.triggerEvent} · Authority: ${scenario.decisionAuthority}</div>
      </div>
      <div class="grid">
        <div class="box">
          <h2>Penanggung Jawab (Who Acts)</h2>
          <div>Owner: <strong>${scenario.dataOwnership}</strong></div>
          <div>Dept: ${scenario.responsibleDeptId}</div>
          <div>Support: ${scenario.contributingDeptIds.join(', ')}</div>
          ${leadJobDesk ? `<div class="meta" style="margin-top:3px">Role: ${leadJobDesk.title} (${leadJobDesk.level})</div>` : ''}
        </div>
        <div class="box">
          <h2>Target Angka Saat Ini</h2>
          <div style="font-size:15px;font-weight:700">${runResult.headlineMetric.value} ${runResult.headlineMetric.unit}</div>
          <div class="meta">${runResult.headlineMetric.label} · ${runResult.headlineMetric.deltaLabel}</div>
          <div class="meta">DQ Score: ${runResult.dataQualityScorePct}% · Datasets: ${scenario.datasetIds.join(', ')}</div>
        </div>
      </div>
      <div class="box" style="margin-bottom:10px">
        <h2>Langkah Kerja Mudah (Step-by-Step)</h2>
        <ol>
          ${runResult.recommendedValidation.map((v) => `<li>${v}</li>`).join('')}
        </ol>
      </div>
      ${primaryMethod ? `<div class="box">
        <h2>Kenapa Data Terhubung &amp; Cara Hitungnya</h2>
        <div><strong>${lang === 'id' ? primaryMethod.nameId : primaryMethod.name}</strong> — <code>${primaryMethod.formula}</code></div>
        <div class="meta" style="margin-top:2px">${lang === 'id' ? primaryMethod.whyConnectedId : primaryMethod.whyConnected}</div>
        <div style="margin-top:4px">${lang === 'id' ? primaryMethod.howCombinedId : primaryMethod.howCombined}</div>
      </div>` : ''}
      <div class="warn"><strong>Jangan Lupa (Safety &amp; Epistemic Note):</strong> ${runResult.uncertaintyAndLimits.join(' ')} Verifikasi langsung ke mesin/dokumen fisik sebelum eskalasi.</div>
      <div class="sig">
        <div>Dibuat / Operator</div>
        <div>Diperiksa / Supervisor</div>
        <div>Disetujui / Manager</div>
      </div>
    </body></html>`;
    printHtmlViaHiddenIframe(html);
  };

  const handleCreateAction = () => {
    onAddActionItem?.({
      title: `${scenario.id}: ${scenario.title}`,
      owner: scenario.dataOwnership,
      division: roleMeta?.division ?? scenario.category,
      linkedId: scenario.id,
      note: runResult.recommendedValidation[0] ?? scenario.question,
    });
    setAddedAction(true);
    setTimeout(() => setAddedAction(false), 2200);
  };

  return (
    <div
      data-testid="scenario-sop-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`SOP Card, Shift Handover & Management Brief for ${scenario.id}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-3 sm:p-5"
    >
      <div className="flex max-h-[90vh] w-full max-w-[820px] flex-col overflow-hidden rounded-2xl border border-[#CBD5E1] dark:border-white/15 bg-white dark:bg-[#16181D] text-[#0F172A] dark:text-[#F5F5F7] shadow-2xl apple-sheet-in">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] dark:border-white/10 px-5 py-3.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#0284C7]">
              <span>{scenario.id}</span>
              <span>·</span>
              <span>{roleMeta?.division ?? scenario.category}</span>
              {roleMeta && (
                <>
                  <span>·</span>
                  <span className="text-[#7C3AED]">{roleMeta.responsibilityLevel}</span>
                </>
              )}
            </div>
            <h2 className="mt-0.5 text-base font-bold truncate">{scenario.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close SOP modal"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab Strip */}
        <div className="flex gap-1 border-b border-[#E2E8F0] dark:border-white/10 bg-[#F8FAFC] dark:bg-white/[0.03] px-5 pt-2">
          {(
            [
              ['sop', lang === 'id' ? 'Kartu SOP Cetak' : 'Printable SOP Card', ClipboardList],
              ['handover', lang === 'id' ? 'Serah Terima Shift' : 'Shift Handover', Send],
              ['brief', lang === 'id' ? 'Brief Manajemen' : 'Management Brief', FileText],
            ] as [SopTab, string, React.FC<{ className?: string }>][]
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                tab === id
                  ? 'border-[#0284C7] text-[#0284C7] bg-white dark:bg-[#16181D] rounded-t-lg'
                  : 'border-transparent text-[#64748B] hover:text-[#0F172A] dark:hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="atlas-scroll flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {tab === 'sop' && (
            <>
              <div className="rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] dark:bg-[#0284C7]/15 dark:border-[#0284C7]/35 p-3.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#0369A1] dark:text-[#7DD3FC]">
                  {lang === 'id' ? 'Masalah yang Diselesaikan' : 'Plain-Language Problem'}
                </div>
                <p className="mt-1 text-[13px] font-semibold leading-snug">{scenario.question}</p>
                <p className="mt-1 text-[11px] text-[#475569] dark:text-[#CBD5E1]">
                  Trigger: {scenario.triggerEvent} · {lang === 'id' ? 'Keputusan:' : 'Authority:'} {scenario.decisionAuthority}
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#E2E8F0] dark:border-white/10 p-3.5 space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                    {lang === 'id' ? 'Siapa Bertanggung Jawab' : 'Accountable & Support'}
                  </div>
                  <div className="font-semibold text-[12.5px]">{scenario.dataOwnership}</div>
                  <div className="text-[11px] text-[#475569] dark:text-[#98989D]">
                    Lead: {scenario.responsibleDeptId}
                  </div>
                  <div className="text-[11px] text-[#475569] dark:text-[#98989D]">
                    Support: {scenario.contributingDeptIds.join(', ')}
                  </div>
                  {leadJobDesk && (
                    <div className="pt-1 text-[10.5px] text-[#0284C7]">
                      Job Desk: {lang === 'id' ? leadJobDesk.titleId : leadJobDesk.title}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-[#E2E8F0] dark:border-white/10 p-3.5 space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                    {lang === 'id' ? 'Indikator Saat Ini' : 'Current Headline Signal'}
                  </div>
                  <div className="text-2xl font-bold tabular-nums">
                    {runResult.headlineMetric.value}{' '}
                    <span className="text-xs font-medium text-[#64748B]">{runResult.headlineMetric.unit}</span>
                  </div>
                  <div className="text-[11px] text-[#475569] dark:text-[#98989D]">
                    {runResult.headlineMetric.label} · {runResult.headlineMetric.deltaLabel}
                  </div>
                  <div className="text-[10.5px] text-[#64748B]">
                    DQ {runResult.dataQualityScorePct}% · Datasets: {scenario.datasetIds.join(', ')}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] dark:border-white/10 p-3.5 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                  {lang === 'id' ? 'Langkah Cek Fisik (Zero-Knowledge)' : 'Zero-Knowledge Action Checklist'}
                </div>
                <ol className="space-y-1.5 list-decimal pl-4 text-[12px]">
                  {runResult.recommendedValidation.map((step, idx) => (
                    <li key={idx} className="leading-snug">{step}</li>
                  ))}
                </ol>
              </div>

              {methods[0] && (
                <div className="rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] dark:bg-[#7C3AED]/15 dark:border-[#7C3AED]/30 p-3.5 space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD]">
                    {lang === 'id' ? 'Kenapa Data Ini Dihubungkan?' : 'Why These Datasets Connect'}
                  </div>
                  <div className="font-semibold">{lang === 'id' ? methods[0].nameId : methods[0].name}</div>
                  <p className="text-[11.5px] text-[#334155] dark:text-[#E2E8F0]">
                    {lang === 'id' ? methods[0].whyConnectedId : methods[0].whyConnected}
                  </p>
                  <div className="mt-1 rounded bg-white/80 dark:bg-black/30 px-2.5 py-1.5 font-mono text-[10.5px] text-[#4C1D95] dark:text-[#DDD6FE]">
                    {methods[0].formula}
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] dark:bg-[#D97706]/15 p-3 text-[11px] text-[#92400E] dark:text-[#FDE68A]">
                <strong>{lang === 'id' ? 'Catatan Penting:' : 'Epistemic Guardrail:'}</strong>{' '}
                {runResult.uncertaintyAndLimits.join(' ')}
              </div>
            </>
          )}

          {tab === 'handover' && (
            <div className="space-y-3">
              <p className="text-[11.5px] text-[#64748B] dark:text-[#98989D]">
                {lang === 'id'
                  ? 'Siap tempel langsung ke grup WhatsApp shift atau logbook harian tanpa perlu mengedit format.'
                  : 'Ready to paste directly into your shift WhatsApp group, email, or handover log.'}
              </p>
              <pre className="whitespace-pre-wrap rounded-xl border border-[#CBD5E1] dark:border-white/15 bg-[#F8FAFC] dark:bg-black/30 p-4 font-sans text-[12px] leading-relaxed">
                {handoverText}
              </pre>
            </div>
          )}

          {tab === 'brief' && (
            <div className="space-y-3">
              <p className="text-[11.5px] text-[#64748B] dark:text-[#98989D]">
                {lang === 'id'
                  ? 'Ringkasan 1 menit untuk rapat harian Manager, GM, atau Direksi.'
                  : 'One-minute structured decision summary for Manager, GM, or Board review.'}
              </p>
              <pre className="whitespace-pre-wrap rounded-xl border border-[#CBD5E1] dark:border-white/15 bg-[#F8FAFC] dark:bg-black/30 p-4 font-mono text-[11px] leading-relaxed">
                {managementBriefMd}
              </pre>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] dark:border-white/10 bg-[#F8FAFC] dark:bg-white/[0.03] px-5 py-3">
          {onAddActionItem ? (
            <button
              type="button"
              onClick={handleCreateAction}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#16A34A] bg-[#F0FDF4] dark:bg-[#16A34A]/15 px-3 py-1.5 text-xs font-semibold text-[#15803D] dark:text-[#86EFAC] hover:bg-[#DCFCE7] cursor-pointer"
            >
              {addedAction ? <Check className="h-3.5 w-3.5" /> : <ClipboardList className="h-3.5 w-3.5" />}
              <span>
                {addedAction
                  ? lang === 'id'
                    ? 'Masuk ke Action Tracker'
                    : 'Added to Action Tracker'
                  : lang === 'id'
                  ? '+ Kirim ke Action Tracker'
                  : '+ Add to Action Tracker'}
              </span>
            </button>
          ) : (
            <span />
          )}

          <div className="flex flex-wrap items-center gap-2">
            {tab === 'sop' && (
              <button
                type="button"
                onClick={handlePrintSop}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0284C7] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0369A1] cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>{lang === 'id' ? 'Cetak / Simpan PDF' : 'Print / Save PDF'}</span>
              </button>
            )}
            {tab === 'handover' && (
              <>
                <button
                  type="button"
                  onClick={() => downloadTextFile(`handover-${scenario.id}.txt`, handoverText)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] dark:border-white/15 px-3 py-1.5 text-xs font-semibold hover:bg-black/5 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>.TXT</span>
                </button>
                <button
                  type="button"
                  onClick={() => copyText(handoverText, 'handover')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#16A34A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#15803D] cursor-pointer"
                >
                  {copiedKey === 'handover' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedKey === 'handover' ? 'Copied' : lang === 'id' ? 'Salin WhatsApp' : 'Copy Handover'}</span>
                </button>
              </>
            )}
            {tab === 'brief' && (
              <>
                <button
                  type="button"
                  onClick={() => downloadTextFile(`brief-${scenario.id}.md`, managementBriefMd, 'text/markdown;charset=utf-8')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] dark:border-white/15 px-3 py-1.5 text-xs font-semibold hover:bg-black/5 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>.MD</span>
                </button>
                <button
                  type="button"
                  onClick={() => copyText(managementBriefMd, 'brief')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0284C7] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0369A1] cursor-pointer"
                >
                  {copiedKey === 'brief' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedKey === 'brief' ? 'Copied' : lang === 'id' ? 'Salin Brief' : 'Copy Brief'}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
