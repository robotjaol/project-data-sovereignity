import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { ActionPriority, ActionStatus, RemediationAction } from '../utils/storage';
import { triggerFileDownload } from '../utils/executiveExport';

interface ActionTrackerModalProps {
  open: boolean;
  actions: Record<string, RemediationAction>;
  onUpsert: (key: string, action: RemediationAction) => void;
  onDelete: (key: string) => void;
  onClose: () => void;
}

const STATUS_LABEL: Record<ActionStatus, { en: string; id: string; cls: string }> = {
  open: { en: 'Open', id: 'Terbuka', cls: 'bg-rose-500/15 text-rose-700 dark:text-rose-300' },
  assigned: { en: 'Assigned', id: 'Ditugaskan', cls: 'bg-blue-500/15 text-blue-700 dark:text-blue-300' },
  in_progress: { en: 'In Progress', id: 'Berjalan', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
  blocked: { en: 'Blocked', id: 'Terhambat', cls: 'bg-purple-500/15 text-purple-700 dark:text-purple-300' },
  mitigated: { en: 'Done', id: 'Selesai', cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
};

export const ActionTrackerModal: React.FC<ActionTrackerModalProps> = ({
  open,
  actions,
  onUpsert,
  onDelete,
  onClose,
}) => {
  const { lang } = useLanguage();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ActionStatus | 'all'>('all');
  const [title, setTitle] = useState('');
  const [owner, setOwner] = useState('');
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().slice(0, 10);
  });
  const [priority, setPriority] = useState<ActionPriority>('high');
  const [linkedId, setLinkedId] = useState('');

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return Object.entries(actions)
      .map(([key, act]) => ({ key, ...act }))
      .filter((r) => statusFilter === 'all' || r.status === statusFilter)
      .filter((r) =>
        !q ||
        r.key.toLowerCase().includes(q) ||
        (r.title ?? '').toLowerCase().includes(q) ||
        (r.owner ?? '').toLowerCase().includes(q) ||
        (r.note ?? '').toLowerCase().includes(q)
      )
      .sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'));
  }, [actions, statusFilter, search]);

  const today = new Date().toISOString().slice(0, 10);
  const allList = Object.values(actions);
  const overdueCount = allList.filter((a) => a.status !== 'mitigated' && a.dueDate && a.dueDate < today).length;
  const openCount = allList.filter((a) => a.status !== 'mitigated').length;
  const doneCount = allList.filter((a) => a.status === 'mitigated').length;

  if (!open) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const key = linkedId.trim() || `ACT-${Date.now().toString(36).toUpperCase().slice(-5)}`;
    onUpsert(key, {
      title: title.trim(),
      owner: owner.trim() || 'Unassigned',
      dueDate,
      priority,
      status: owner.trim() ? 'assigned' : 'open',
      note: '',
      linkedId: linkedId.trim() || undefined,
      updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    });
    setTitle('');
    setOwner('');
    setLinkedId('');
  };

  const handleExportCsv = () => {
    const header = ['ID', 'Title', 'Owner', 'DueDate', 'Priority', 'Status', 'Note'];
    const lines = [
      header.join(','),
      ...rows.map((r) =>
        [
          r.key,
          `"${(r.title ?? r.key).replace(/"/g, '""')}"`,
          `"${(r.owner ?? '').replace(/"/g, '""')}"`,
          r.dueDate ?? '',
          r.priority ?? 'medium',
          r.status,
          `"${(r.note ?? '').replace(/"/g, '""')}"`,
        ].join(',')
      ),
    ];
    triggerFileDownload('factory-action-tracker.csv', lines.join('\n'), 'text/csv;charset=utf-8');
  };

  return (
    <div
      data-testid="action-tracker-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Persistent Action Tracker"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5 backdrop-blur-sm apple-fade-in"
    >
      <div className="flex max-h-[90vh] w-full max-w-[980px] flex-col rounded-3xl apple-glass ring-1 ring-black/[0.08] dark:ring-white/[0.12] shadow-[0_32px_96px_rgba(0,0,0,0.35)] overflow-hidden apple-sheet-in">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.08] dark:border-white/[0.1] px-6 py-4">
          <div>
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#0071E3] dark:text-[#409CFF]">
              {lang === 'id' ? 'Pelacak Tindak Lanjut · Tersimpan Lokal' : 'Action Tracker · Persistent Local Ledger'}
            </div>
            <h2 className="text-lg font-bold tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7]">
              {lang === 'id' ? 'Daftar Aksi, PIC & Tenggat Waktu' : 'Owners, Deadlines & Closure Status'}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.1] px-3 py-1.5 text-[11.5px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.12] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" /> CSV
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Action Tracker"
              className="rounded-full p-1.5 text-[#6E6E73] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-b border-black/[0.07] dark:border-white/[0.08] px-6 py-3 bg-black/[0.015] dark:bg-white/[0.02]">
          <div>
            <div className="text-[10.5px] text-[#6E6E73] dark:text-[#98989D]">Total</div>
            <div className="text-xl font-bold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">{allList.length}</div>
          </div>
          <div>
            <div className="text-[10.5px] text-[#6E6E73] dark:text-[#98989D]">{lang === 'id' ? 'Aktif' : 'Open / Active'}</div>
            <div className="text-xl font-bold tabular-nums text-[#0071E3] dark:text-[#409CFF]">{openCount}</div>
          </div>
          <div>
            <div className="text-[10.5px] text-[#6E6E73] dark:text-[#98989D]">{lang === 'id' ? 'Terlambat' : 'Overdue'}</div>
            <div className="text-xl font-bold tabular-nums text-[#D70015] dark:text-[#FF6961]">{overdueCount}</div>
          </div>
          <div>
            <div className="text-[10.5px] text-[#6E6E73] dark:text-[#98989D]">{lang === 'id' ? 'Selesai' : 'Closed'}</div>
            <div className="text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">{doneCount}</div>
          </div>
        </div>

        {/* Quick Create Form */}
        <form onSubmit={handleCreate} className="flex flex-wrap items-center gap-2 border-b border-black/[0.07] dark:border-white/[0.08] px-6 py-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={lang === 'id' ? 'Aksi perbaikan baru (mis: Cek torque head #7)...' : 'New corrective action (e.g., Recalibrate ozone probe)...'}
            className="flex-1 min-w-[200px] rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-3 py-1.5 text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7]"
          />
          <input
            value={owner}
            onChange={(e) => setOwner(e.target.value)}
            placeholder="Owner / PIC"
            className="w-32 rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-2.5 py-1.5 text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7]"
          />
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-2.5 py-1.5 text-[11.5px] text-[#1D1D1F] dark:text-[#F5F5F7]"
          />
          <select value={priority} onChange={(e) => setPriority(e.target.value as ActionPriority)} className="rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-2 py-1.5 text-[11.5px]">
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <input
            value={linkedId}
            onChange={(e) => setLinkedId(e.target.value)}
            placeholder="SC-001 (opt)"
            className="w-24 rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-2 py-1.5 text-[11.5px]"
          />
          <button type="submit" className="inline-flex items-center gap-1 rounded-full bg-[#0071E3] px-3.5 py-1.5 text-[12px] font-semibold text-white hover:bg-[#0077ED] cursor-pointer">
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </form>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-2.5 border-b border-black/[0.06] dark:border-white/[0.08]">
          <div className="flex flex-wrap gap-1">
            {(['all', 'open', 'assigned', 'in_progress', 'blocked', 'mitigated'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#1D1D1F] dark:bg-white text-white dark:text-[#0B0B0D]'
                    : 'bg-black/[0.05] dark:bg-white/[0.08] text-[#6E6E73] dark:text-[#AEAEB2]'
                }`}
              >
                {st === 'all' ? (lang === 'id' ? 'Semua' : 'All') : lang === 'id' ? STATUS_LABEL[st].id : STATUS_LABEL[st].en}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="absolute left-2.5 top-1.5 h-3.5 w-3.5 text-[#6E6E73]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search owner, note, ID..."
              className="rounded-full border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] pl-8 pr-3 py-1 text-[11.5px]"
            />
          </div>
        </div>

        {/* Action Rows */}
        <div className="atlas-scroll flex-1 overflow-y-auto px-6 py-4 space-y-2">
          {rows.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-black/[0.12] dark:border-white/[0.15] py-12 text-center text-[13px] text-[#6E6E73] dark:text-[#98989D]">
              {lang === 'id'
                ? 'Belum ada aksi. Tambahkan aksi di atas atau langsung dari Scenario / SOP / Fusion.'
                : 'No action items yet. Create one above or escalate directly from any Scenario SOP Card or Fusion.'}
            </div>
          ) : (
            rows.map((r) => {
              const isOverdue = r.status !== 'mitigated' && Boolean(r.dueDate && r.dueDate < today);
              const badge = STATUS_LABEL[r.status] ?? STATUS_LABEL.open;
              return (
                <div
                  key={r.key}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/[0.07] dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.04] px-4 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {r.status === 'mitigated' ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                      ) : isOverdue ? (
                        <AlertCircle className="h-4 w-4 text-rose-500 shrink-0" />
                      ) : null}
                      <span className="text-[12.5px] font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
                        {r.title || r.key}
                      </span>
                      <span className="rounded-full bg-black/[0.05] dark:bg-white/[0.1] px-2 py-0.5 text-[10px] font-semibold text-[#6E6E73] dark:text-[#AEAEB2]">
                        {r.key}
                      </span>
                      {r.priority && (
                        <span className="text-[10px] font-bold uppercase text-amber-600 dark:text-amber-400">
                          {r.priority}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-[#6E6E73] dark:text-[#98989D]">
                      <span>PIC: <strong className="text-[#1D1D1F] dark:text-[#E5E5EA]">{r.owner || 'Unassigned'}</strong></span>
                      <span>Due: <strong className={isOverdue ? 'text-rose-600 dark:text-rose-400' : 'text-[#1D1D1F] dark:text-[#E5E5EA]'}>{r.dueDate || '—'}</strong></span>
                      {r.note && <span className="truncate max-w-[260px]">“{r.note}”</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={r.status}
                      onChange={(e) =>
                        onUpsert(r.key, {
                          ...r,
                          status: e.target.value as ActionStatus,
                          updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
                        })
                      }
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${badge.cls}`}
                    >
                      {(Object.keys(STATUS_LABEL) as ActionStatus[]).map((st) => (
                        <option key={st} value={st}>
                          {lang === 'id' ? STATUS_LABEL[st].id : STATUS_LABEL[st].en}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => onDelete(r.key)}
                      aria-label={`Delete action ${r.key}`}
                      className="rounded-full p-1 text-[#6E6E73] hover:text-[#D70015] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
