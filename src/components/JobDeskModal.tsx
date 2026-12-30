import React, { useMemo, useState } from 'react';
import { Briefcase, ExternalLink, Search, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  ALL_FACTORY_DIVISIONS,
  FACTORY_JOB_DESKS,
  RESPONSIBILITY_ORDER,
  type FactoryDivision,
  type ResponsibilityLevel,
} from '../data/factoryJobDesks';
import { INDUSTRIAL_SCENARIOS } from '../data/scenarios';
import { getScenarioRoleMeta } from '../data/expandedScenarios';

interface JobDeskModalProps {
  open: boolean;
  onJumpToDept: (deptId: string) => void;
  onOpenScenario: (scenarioId: string) => void;
  onClose: () => void;
}

export const JobDeskModal: React.FC<JobDeskModalProps> = ({
  open,
  onJumpToDept,
  onOpenScenario,
  onClose,
}) => {
  const { lang } = useLanguage();
  const [division, setDivision] = useState<FactoryDivision | 'all'>('all');
  const [level, setLevel] = useState<ResponsibilityLevel | 'all'>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(FACTORY_JOB_DESKS[0].id);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FACTORY_JOB_DESKS.filter((j) => division === 'all' || j.division === division)
      .filter((j) => level === 'all' || j.level === level)
      .filter(
        (j) =>
          !q ||
          j.title.toLowerCase().includes(q) ||
          j.titleId.toLowerCase().includes(q) ||
          j.mission.toLowerCase().includes(q) ||
          j.kpis.some((k) => k.toLowerCase().includes(q)) ||
          j.toolsSystems.some((t) => t.toLowerCase().includes(q))
      )
      .sort((a, b) => a.tierOrder - b.tierOrder);
  }, [division, level, search]);

  const active = filtered.find((j) => j.id === selectedId) ?? filtered[0];

  const relatedScenarios = useMemo(() => {
    if (!active) return [];
    return INDUSTRIAL_SCENARIOS.filter((sc) => {
      const m = getScenarioRoleMeta(sc);
      return m.division === active.division && (m.responsibilityLevel === active.level || sc.responsibleDeptId === active.deptId);
    }).slice(0, 6);
  }, [active]);

  if (!open) return null;

  return (
    <div
      data-testid="job-desk-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Real Industrial Factory Job Descriptions"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-2 sm:p-5 backdrop-blur-sm apple-fade-in"
    >
      <div className="flex h-[90vh] w-full max-w-[1160px] flex-col rounded-3xl apple-glass ring-1 ring-black/[0.08] dark:ring-white/[0.12] shadow-[0_32px_96px_rgba(0,0,0,0.35)] overflow-hidden apple-sheet-in">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-black/[0.08] dark:border-white/[0.1] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0071E3] text-white">
              <Briefcase className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#0071E3] dark:text-[#409CFF]">
                {lang === 'id' ? 'Job Desk Industri Nyata · Operator sampai CEO' : 'Real Factory Job Desks · Operator to CEO'}
              </div>
              <h2 className="text-base sm:text-lg font-bold tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7]">
                {FACTORY_JOB_DESKS.length} {lang === 'id' ? 'Peran Pabrik, KPI, Wewenang & Rutinitas Harian' : 'Roles, Daily Routines, KPIs & Escalation Rules'}
              </h2>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close Job Desks" className="rounded-full p-1.5 text-[#6E6E73] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-1 min-h-0 flex-col md:flex-row">
          {/* List */}
          <aside className="md:w-[310px] shrink-0 flex flex-col border-b md:border-b-0 md:border-r border-black/[0.08] dark:border-white/[0.1] bg-black/[0.02] dark:bg-white/[0.02]">
            <div className="p-3 space-y-2 border-b border-black/[0.06] dark:border-white/[0.08]">
              <div className="relative">
                <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-[#6E6E73]" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search role, KPI, tool..."
                  className="w-full rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] pl-8 pr-3 py-1.5 text-[12px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <select value={division} onChange={(e) => setDivision(e.target.value as typeof division)} className="rounded-lg border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-2 py-1 text-[10.5px]">
                  <option value="all">All Divisions</option>
                  {ALL_FACTORY_DIVISIONS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                <select value={level} onChange={(e) => setLevel(e.target.value as typeof level)} className="rounded-lg border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-2 py-1 text-[10.5px]">
                  <option value="all">All Levels</option>
                  {RESPONSIBILITY_ORDER.map((lv) => <option key={lv} value={lv}>{lv}</option>)}
                </select>
              </div>
            </div>
            <div className="atlas-scroll flex-1 overflow-y-auto p-2 space-y-1 max-h-[30vh] md:max-h-none">
              {filtered.map((j) => (
                <button
                  key={j.id}
                  type="button"
                  onClick={() => setSelectedId(j.id)}
                  className={`w-full rounded-xl px-3 py-2 text-left transition-colors cursor-pointer ${
                    active?.id === j.id
                      ? 'bg-[#0071E3] text-white'
                      : 'hover:bg-black/[0.05] dark:hover:bg-white/[0.08] text-[#1D1D1F] dark:text-[#E5E5EA]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-semibold opacity-80">
                    <span>{j.level}</span>
                    <span>T{j.tierOrder}</span>
                  </div>
                  <div className="text-[12px] font-bold leading-snug">
                    {lang === 'id' ? j.titleId : j.title}
                  </div>
                  <div className="text-[10px] opacity-75 truncate">{j.division}</div>
                </button>
              ))}
            </div>
          </aside>

          {/* Detail */}
          <div className="atlas-scroll flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
            {active ? (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0071E3] dark:text-[#409CFF]">
                      {active.division} · {active.level}
                    </div>
                    <h3 className="text-2xl font-bold tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {lang === 'id' ? active.titleId : active.title}
                    </h3>
                    <p className="mt-1 text-[13px] text-[#48484A] dark:text-[#AEAEB2] max-w-2xl">{active.mission}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => { onJumpToDept(active.deptId); onClose(); }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0071E3] px-3.5 py-1.5 text-[12px] font-medium text-white cursor-pointer"
                  >
                    <span>Show in Graph</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12px]">
                  <div className="rounded-2xl border border-black/[0.07] dark:border-white/[0.1] bg-white/75 dark:bg-white/[0.04] p-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#6E6E73] dark:text-[#98989D]">Reports To</div>
                    <div className="mt-1 font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">{active.reportsTo}</div>
                  </div>
                  <div className="rounded-2xl border border-black/[0.07] dark:border-white/[0.1] bg-white/75 dark:bg-white/[0.04] p-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#6E6E73] dark:text-[#98989D]">Manages</div>
                    <div className="mt-1 font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">{active.manages}</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-[12.5px]">
                  <section className="rounded-2xl border border-black/[0.07] dark:border-white/[0.1] bg-white/75 dark:bg-white/[0.04] p-4 space-y-2">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#0071E3] dark:text-[#409CFF]">Daily Routine</h4>
                    <ul className="list-disc pl-4 space-y-1 text-[#1D1D1F] dark:text-[#E5E5EA]">
                      {active.dailyRoutine.map((x, i) => <li key={i}>{x}</li>)}
                    </ul>
                    <h4 className="pt-2 text-[11px] font-bold uppercase tracking-wider text-[#6E6E73] dark:text-[#98989D]">Weekly Duties</h4>
                    <ul className="list-disc pl-4 space-y-1 text-[#48484A] dark:text-[#AEAEB2]">
                      {active.weeklyDuties.map((x, i) => <li key={i}>{x}</li>)}
                    </ul>
                  </section>

                  <section className="space-y-3">
                    <div className="rounded-2xl border border-black/[0.07] dark:border-white/[0.1] bg-white/75 dark:bg-white/[0.04] p-4">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">Key KPIs</h4>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {active.kpis.map((k) => (
                          <span key={k} className="rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">{k}</span>
                        ))}
                      </div>
                      <h4 className="mt-3 text-[11px] font-bold uppercase tracking-wider text-[#6E6E73] dark:text-[#98989D]">Decision Authority</h4>
                      <p className="mt-1 text-[12px] text-[#1D1D1F] dark:text-[#E5E5EA]">{active.decisionAuthority}</p>
                    </div>
                    <div className="rounded-2xl border border-rose-500/20 bg-rose-500/[0.06] p-4">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#D70015] dark:text-[#FF6961]">Common Failure Modes & Escalation</h4>
                      <ul className="mt-1.5 list-disc pl-4 space-y-1 text-[12px] text-rose-900 dark:text-rose-200">
                        {active.commonFailureModes.map((f, i) => <li key={i}>{f}</li>)}
                      </ul>
                      <div className="mt-2 text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                        Triggers: {active.escalationTriggers.join(' · ')}
                      </div>
                    </div>
                  </section>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11.5px]">
                  <div className="rounded-2xl border border-black/[0.07] dark:border-white/[0.1] bg-white/75 dark:bg-white/[0.04] p-3.5">
                    <div className="font-bold uppercase tracking-wider text-[10px] text-[#7C3AED] dark:text-[#C4B5FD] mb-1.5">Tools & Systems</div>
                    <div className="flex flex-wrap gap-1.5">
                      {active.toolsSystems.map((t) => <span key={t} className="rounded-lg bg-purple-500/12 px-2 py-0.5 font-medium text-purple-800 dark:text-purple-200">{t}</span>)}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-black/[0.07] dark:border-white/[0.1] bg-white/75 dark:bg-white/[0.04] p-3.5">
                    <div className="font-bold uppercase tracking-wider text-[10px] text-amber-700 dark:text-amber-300 mb-1.5">Required Data Logs</div>
                    <div className="flex flex-wrap gap-1.5">
                      {active.requiredDataLogs.map((d) => <span key={d} className="rounded-lg bg-amber-500/12 px-2 py-0.5 font-medium text-amber-800 dark:text-amber-200">{d}</span>)}
                    </div>
                  </div>
                </div>

                {relatedScenarios.length > 0 && (
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E6E73] dark:text-[#98989D] mb-2">
                      Linked Factory Scenarios ({relatedScenarios.length})
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {relatedScenarios.map((sc) => (
                        <button
                          key={sc.id}
                          type="button"
                          onClick={() => { onOpenScenario(sc.id); onClose(); }}
                          className="rounded-xl border border-black/[0.08] dark:border-white/[0.1] bg-white/75 dark:bg-white/[0.04] px-3 py-2 text-left hover:border-[#0071E3] cursor-pointer"
                        >
                          <div className="text-[10px] font-bold text-[#0071E3] dark:text-[#409CFF]">{sc.id} · {sc.category}</div>
                          <div className="text-[12px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] line-clamp-1">{sc.title}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};
