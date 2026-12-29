import React from 'react';
import { Keyboard, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface KeyboardShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

interface ShortcutItem {
  keys: string[];
  en: string;
  id: string;
  group: 'nav' | 'view' | 'tools';
}

const SHORTCUTS: ShortcutItem[] = [
  { keys: ['/'], en: 'Quick search entities, tags & paths', id: 'Cari cepat entitas, tag & jalur', group: 'tools' },
  { keys: ['⌘', 'K'], en: 'Open Search command palette', id: 'Buka palet pencarian', group: 'tools' },
  { keys: ['G'], en: 'Start frameless Guided Tour', id: 'Mulai panduan spotlight interaktif', group: 'tools' },
  { keys: ['?'], en: 'Show keyboard shortcuts dialog', id: 'Tampilkan daftar pintasan keyboard', group: 'tools' },
  { keys: ['Esc'], en: 'Close active panel or dialog', id: 'Tutup panel atau dialog aktif', group: 'tools' },
  { keys: ['F'], en: 'Fit entire graph cleanly to view', id: 'Sesuaikan seluruh graph ke layar', group: 'nav' },
  { keys: ['R'], en: 'Reset back to FACTORY root', id: 'Reset kembali ke akar FACTORY', group: 'nav' },
  { keys: ['+'], en: 'Zoom in on canvas', id: 'Perbesar canvas', group: 'nav' },
  { keys: ['-'], en: 'Zoom out on canvas', id: 'Perkecil canvas', group: 'nav' },
  { keys: ['['], en: 'Navigate back in selection history', id: 'Kembali ke riwayat pilihan sebelumnya', group: 'nav' },
  { keys: [']'], en: 'Navigate forward in selection history', id: 'Maju ke riwayat pilihan berikutnya', group: 'nav' },
  { keys: ['D'], en: 'Toggle Cross-Zone Data Flow overlay', id: 'Tampilkan / sembunyikan Alur Data lintas zona', group: 'view' },
  { keys: ['L'], en: 'Toggle compact Legend panel', id: 'Tampilkan / sembunyikan Legenda', group: 'view' },
  { keys: ['Z'], en: 'Toggle Zen mode (auto-hide toolbars)', id: 'Mode Zen (sembunyikan toolbar otomatis)', group: 'view' },
];

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({ open, onClose }) => {
  const { lang } = useLanguage();
  if (!open) return null;

  const groups: { key: ShortcutItem['group']; labelEn: string; labelId: string }[] = [
    { key: 'nav', labelEn: 'Navigation & Zoom', labelId: 'Navigasi & Zoom' },
    { key: 'view', labelEn: 'Canvas Overlays', labelId: 'Tampilan Canvas' },
    { key: 'tools', labelEn: 'Search & Panels', labelId: 'Pencarian & Panel' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/[0.34] dark:bg-black/[0.6] p-4 backdrop-blur-[5px] apple-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'id' ? 'Pintasan Keyboard' : 'Keyboard Shortcuts'}
      data-testid="shortcuts-modal"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[20px] apple-glass ring-1 ring-black/[0.08] dark:ring-white/[0.12] shadow-[0_28px_72px_rgba(0,0,0,0.28)] overflow-hidden apple-sheet-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-black/[0.07] dark:border-white/[0.09] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Keyboard className="h-4 w-4 text-[#6E6E73] dark:text-[#98989D]" />
            <div>
              <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-[#1D1D1F] dark:text-[#F5F5F7]">
                {lang === 'id' ? 'Pintasan Keyboard' : 'Keyboard Shortcuts'}
              </h2>
              <p className="text-[11.5px] text-[#6E6E73] dark:text-[#98989D]">
                {lang === 'id' ? 'Akses cepat tanpa klik untuk eksplorasi graph' : 'Fast hands-on controls for graph exploration'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'id' ? 'Tutup dialog pintasan' : 'Close shortcuts dialog'}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-black/[0.05] dark:bg-white/[0.1] text-[#6E6E73] dark:text-[#AEAEB2] hover:bg-black/[0.1] dark:hover:bg-white/[0.16] transition-colors cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto atlas-scroll">
          {groups.map((grp) => (
            <div key={grp.key}>
              <div className="mb-2 text-[10.5px] font-semibold tracking-[0.04em] text-[#6E6E73] dark:text-[#8E8E93]">
                {lang === 'id' ? grp.labelId : grp.labelEn}
              </div>
              <div className="divide-y divide-black/[0.05] dark:divide-white/[0.07] rounded-xl bg-black/[0.025] dark:bg-white/[0.04] ring-1 ring-black/[0.05] dark:ring-white/[0.07]">
                {SHORTCUTS.filter((s) => s.group === grp.key).map((s) => (
                  <div key={s.keys.join('+')} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-[12px]">
                    <span className="text-[#1D1D1F] dark:text-[#F5F5F7] font-medium">{lang === 'id' ? s.id : s.en}</span>
                    <span className="flex items-center gap-1 shrink-0">
                      {s.keys.map((k) => (
                        <kbd
                          key={k}
                          className="inline-flex min-w-[22px] items-center justify-center rounded-md border border-black/[0.1] dark:border-white/[0.16] bg-white dark:bg-[#2C2C2E] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] shadow-[0_1px_0_rgba(0,0,0,0.05)]"
                        >
                          {k}
                        </kbd>
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-black/[0.06] dark:border-white/[0.08] px-5 py-3 text-[11px] text-[#6E6E73] dark:text-[#8E8E93]">
          <span>{lang === 'id' ? 'Dinonaktifkan otomatis saat mengetik' : 'Auto-disabled while typing'}</span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#1D1D1F] dark:bg-[#F5F5F7] px-3.5 py-1.5 text-[11.5px] font-semibold text-white dark:text-[#111113] hover:opacity-90 transition-opacity cursor-pointer"
          >
            {lang === 'id' ? 'Selesai' : 'Done'}
          </button>
        </div>
      </div>
    </div>
  );
};
