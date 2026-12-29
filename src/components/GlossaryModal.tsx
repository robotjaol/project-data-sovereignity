import React, { useMemo, useState } from 'react';
import { ArrowUpRight, BookMarked, Search, X } from 'lucide-react';
import {
  GLOSSARY_CATEGORIES,
  GLOSSARY_ENTRIES,
  type GlossaryCategory,
  type GlossaryEntry,
} from '../data/glossaryTerms';
import type { KnowledgeGraph } from '../data/graphBuilder';

interface GlossaryModalProps {
  open: boolean;
  graph: KnowledgeGraph;
  onJumpToNode: (nodeId: string) => void;
  onClose: () => void;
}

const LEVEL_FILTERS = ['Semua', 'Dasar', 'Menengah', 'Teknis'] as const;
type LevelFilter = (typeof LEVEL_FILTERS)[number];

export const GlossaryModal: React.FC<GlossaryModalProps> = ({
  open,
  graph,
  onJumpToNode,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<GlossaryCategory | 'Semua'>('Semua');
  const [activeLevel, setActiveLevel] = useState<LevelFilter>('Semua');

  const categoryCounts = useMemo(() => {
    const counts = new Map<GlossaryCategory, number>();
    for (const entry of GLOSSARY_ENTRIES) {
      counts.set(entry.category, (counts.get(entry.category) ?? 0) + 1);
    }
    return counts;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_ENTRIES.filter((item) => {
      if (activeCategory !== 'Semua' && item.category !== activeCategory) return false;
      if (activeLevel !== 'Semua' && item.level !== activeLevel) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.englishOrCode.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.simpleDefinition.toLowerCase().includes(q) ||
        item.factoryAnalogy.toLowerCase().includes(q) ||
        item.whyItMatters.toLowerCase().includes(q)
      );
    });
  }, [query, activeCategory, activeLevel]);

  if (!open) return null;

  const grouped = new Map<GlossaryCategory, GlossaryEntry[]>();
  for (const item of filtered) {
    const arr = grouped.get(item.category) ?? [];
    arr.push(item);
    grouped.set(item.category, arr);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="glossary-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-5xl flex-col overflow-hidden bg-white sm:h-[88vh] sm:rounded-xl sm:border sm:border-[#E2E8F0] sm:shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <BookMarked className="h-4.5 w-4.5 shrink-0 text-[#0284C7]" />
              <h2
                id="glossary-modal-title"
                className="text-base sm:text-lg font-bold tracking-tight text-[#0F172A]"
              >
                Glosarium Bahasa Awam
              </h2>
            </div>
            <p className="mt-1 text-xs sm:text-[13px] text-[#475569]">
              Panduan istilah pabrik, otomasi, keuangan, dan peta data untuk pembaca tanpa latar belakang teknis ·{' '}
              <span className="font-semibold text-[#0F172A] tabular-nums">{GLOSSARY_ENTRIES.length}</span> istilah ·{' '}
              <span className="font-semibold text-[#0F172A] tabular-nums">{GLOSSARY_CATEGORIES.length}</span> kategori
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Glosarium"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Search & Interactive Filters */}
        <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 sm:px-6 space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari istilah (contoh: RO, OEE, BPOM, COGS, PLC, Delta P, kedaulatan)..."
                className="w-full rounded-lg border border-[#CBD5E1] bg-white py-2 pl-9 pr-9 text-xs sm:text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0284C7] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Hapus pencarian"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1 overflow-x-auto shrink-0">
              {LEVEL_FILTERS.map((lvl) => {
                const active = activeLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setActiveLevel(lvl)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#0F172A] text-white'
                        : 'bg-white text-[#475569] border border-[#E2E8F0] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                    }`}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => setActiveCategory('Semua')}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeCategory === 'Semua'
                  ? 'bg-[#0284C7] text-white'
                  : 'bg-white text-[#334155] border border-[#E2E8F0] hover:bg-[#F1F5F9]'
              }`}
            >
              Semua ({GLOSSARY_ENTRIES.length})
            </button>
            {GLOSSARY_CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0284C7] text-white'
                      : 'bg-white text-[#334155] border border-[#E2E8F0] hover:bg-[#F1F5F9]'
                  }`}
                >
                  {cat} ({categoryCounts.get(cat) ?? 0})
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Search className="h-8 w-8 text-[#94A3B8]" />
              <p className="mt-3 text-sm font-semibold text-[#0F172A]">
                Istilah tidak ditemukan
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                Coba kata kunci lain atau ubah filter kategori dan tingkat.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveCategory('Semua');
                  setActiveLevel('Semua');
                }}
                className="mt-4 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
              >
                Reset filter
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <p className="text-xs text-[#64748B] tabular-nums">
                Menampilkan <span className="font-semibold text-[#0F172A]">{filtered.length}</span> dari{' '}
                {GLOSSARY_ENTRIES.length} istilah · Tip: klik <span className="font-medium text-[#0369A1]">Lihat di Graph</span> untuk langsung menyorot titiknya di peta.
              </p>

              {[...grouped.entries()].map(([category, items]) => (
                <section key={category} className="space-y-3">
                  <div className="flex items-baseline justify-between border-b border-[#E2E8F0] pb-1.5">
                    <h3 className="text-sm font-bold text-[#0F172A]">{category}</h3>
                    <span className="text-xs text-[#64748B] tabular-nums">
                      {items.length} istilah
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {items.map((entry) => {
                      const canJump =
                        Boolean(entry.relatedNodeId) &&
                        graph.nodeMap.has(entry.relatedNodeId!);
                      return (
                        <article
                          key={entry.id}
                          className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white p-4 hover:border-[#CBD5E1] transition-colors"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h4 className="text-[14px] font-bold text-[#0F172A] leading-snug">
                                {entry.term}
                              </h4>
                              <p className="mt-0.5 text-[11.5px] text-[#64748B]">
                                {entry.englishOrCode} · {entry.level}
                              </p>
                            </div>
                            {canJump && (
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onJumpToNode(entry.relatedNodeId!);
                                }}
                                className="flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-[#0369A1] hover:bg-[#F0F9FF] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                              >
                                <span>Lihat di Graph</span>
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>

                          <p className="mt-2.5 text-[13px] leading-relaxed text-[#1E293B]">
                            {entry.simpleDefinition}
                          </p>

                          <div className="mt-3 rounded-lg bg-[#F8FAFC] px-3 py-2 text-[12px] leading-relaxed text-[#334155]">
                            <span className="font-semibold text-[#0F172A]">Analogi: </span>
                            {entry.factoryAnalogy}
                          </div>

                          <p className="mt-2.5 text-[12px] leading-relaxed text-[#475569]">
                            <span className="font-semibold text-[#0F172A]">Mengapa penting: </span>
                            {entry.whyItMatters}
                          </p>
                        </article>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>

        {/* Footer Note */}
        <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 sm:px-6 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#64748B]">
          <span>
            Model konseptual PT AQUAVERA NUSANTARA · Angka transaksi dan biaya bersifat simulasi edukatif.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="font-semibold text-[#0F172A] hover:text-[#0284C7] cursor-pointer"
          >
            Selesai membaca
          </button>
        </div>
      </div>
    </div>
  );
};
