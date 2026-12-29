import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type AppLanguage = 'en' | 'id';

type TranslationDict = Record<string, { en: string; id: string }>;

/**
 * Bilingual UI dictionary (EN / ID).
 * Technical & business domain terms stay in English intentionally
 * (e.g., Ontology, Data Lineage, OEE, PLC, SCADA, COGS, OTIF, SLA, KPI, BPOM, P2P, O2C).
 */
const DICT: TranslationDict = {
  // TopBar
  'nav.guide': { en: 'Guide', id: 'Panduan' },
  'nav.dictionary': { en: 'Dictionary', id: 'Kamus' },
  'nav.glossary': { en: 'Glossary', id: 'Glosarium' },
  'nav.ontology': { en: 'Ontology', id: 'Ontology' },
  'nav.charts': { en: 'Charts', id: 'Grafik' },
  'nav.sim': { en: 'Sim', id: 'Simulasi' },
  'nav.trace': { en: 'Trace', id: 'Lacak' },
  'nav.compare': { en: 'Compare', id: 'Bandingkan' },
  'nav.tour': { en: 'Tour', id: 'Tur' },
  'nav.tools': { en: 'Tools', id: 'Alat' },
  'nav.shortcuts': { en: 'Shortcuts', id: 'Pintasan' },
  'nav.queryGraph': { en: 'Query Graph', id: 'Cari Graph' },

  // ToolbarControls
  'tb.all3': { en: 'All 3', id: 'Semua 3' },
  'tb.layers': { en: 'Layers', id: 'Lapisan' },
  'tb.radial': { en: 'Radial', id: 'Radial' },
  'tb.branch': { en: 'Branch', id: 'Cabang' },
  'tb.force': { en: 'Force', id: 'Jaringan' },
  'tb.expand1': { en: 'Expand +1', id: 'Buka +1' },
  'tb.collapse1': { en: 'Collapse -1', id: 'Tutup -1' },
  'tb.focus': { en: 'Focus', id: 'Fokus' },
  'tb.links': { en: 'Links', id: 'Relasi' },
  'tb.dataFlow': { en: 'Data Flow', id: 'Alur Data' },
  'tb.legend': { en: 'Legend', id: 'Legenda' },
  'tb.zen': { en: 'Zen', id: 'Fokus Layar' },
  'tb.exitZen': { en: 'Show UI', id: 'Tampilkan UI' },
  'tb.showAll': { en: 'Show All', id: 'Tampilkan Semua' },
  'tb.showCap': { en: 'Cap 24', id: 'Batasi 24' },
  'tb.filter': { en: 'Filter', id: 'Saring' },
  'tb.filteredView': { en: 'Filtered View', id: 'Tampilan Filter' },

  // OntologyConsole
  'oc.title': { en: 'Graph Governance & Versioning Console', id: 'Konsol Governance & Versi Graph' },
  'oc.subtitle': { en: 'Ontology & Relationship Intelligence', id: 'Ontology & Kecerdasan Relasi' },
  'oc.entities': { en: 'Entities', id: 'Entitas' },
  'oc.edges': { en: 'Semantic Edges', id: 'Relasi Semantik' },
  'oc.tab.integrity': { en: 'Integrity Audit', id: 'Audit Integritas' },
  'oc.tab.acceptance': { en: 'Acceptance', id: 'Laporan Uji' },
  'oc.tab.temporal': { en: 'Temporal Versions', id: 'Versi Temporal' },
  'oc.tab.resolution': { en: 'Entity Resolution', id: 'Resolusi Entitas' },
  'oc.tab.sessions': { en: 'Saved Sessions', id: 'Sesi Tersimpan' },
  'oc.tab.register': { en: 'Register Entity', id: 'Daftar Entitas' },
  'oc.score': { en: 'Integrity Score', id: 'Skor Integritas' },
  'oc.passed': { en: 'Checks Passed', id: 'Cek Lulus' },
  'oc.errors': { en: 'Errors', id: 'Kesalahan' },
  'oc.warnings': { en: 'Warnings / Info', id: 'Peringatan / Info' },
  'oc.inspect': { en: 'Inspect', id: 'Inspeksi' },

  // Acceptance Report labels (keeping technical terms English)
  'acc.header': {
    en: 'Live dynamically computed acceptance report across all three territories — zero hardcoded counts.',
    id: 'Laporan penerimaan yang dihitung dinamis langsung dari seluruh tiga zona — tanpa angka hardcoded.',
  },
  'acc.totalEntities': { en: 'Total Entities', id: 'Total Entitas' },
  'acc.entityTypes': { en: 'Unique Entity Types', id: 'Tipe Entitas Unik' },
  'acc.totalEdges': { en: 'Relationships', id: 'Total Relasi' },
  'acc.buildTime': { en: 'Build Latency', id: 'Waktu Bangun' },
  'acc.territorySplit': { en: 'Territory Distribution', id: 'Distribusi Zona' },
  'acc.provenanceSplit': { en: 'Epistemic Provenance Split', id: 'Pemisahan Provenance Epistemik' },
  'acc.verifiedRef': { en: 'Verified & Reference', id: 'Verified & Reference' },
  'acc.simCalc': { en: 'Simulated & Calculated', id: 'Simulated & Calculated' },
  'acc.propUnres': { en: 'Proposed & Unresolved', id: 'Proposed & Unresolved' },
  'acc.topClasses': { en: 'Top Entity Classes', id: 'Kelas Entitas Terbesar' },
  'acc.metricChecks': { en: 'Dynamic Formula Audit', id: 'Audit Rumus Dinamis' },
  'acc.truthNote': {
    en: 'Reference, simulated, proposed, and unresolved records are separated explicitly. No unverified real-world plant balances, installed OEM claims, or private meeting notes are fabricated.',
    id: 'Data reference, simulated, proposed, dan unresolved dipisahkan secara tegas. Tidak ada saldo keuangan asli, klaim instalasi OEM, atau notulen rapat pribadi yang dikarang.',
  },

  // Canvas hints
  'canvas.moreChildren': { en: 'more hidden children — use Search or Layers', id: 'anak tersembunyi lainnya — gunakan Cari atau Lapisan' },
};

interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
  toggleLang: () => void;
  t: (key: string, fallback?: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  toggleLang: () => {},
  t: (k, fb) => fb ?? k,
});

const STORAGE_KEY = 'aquavera_lang';

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'id') return saved;
    } catch {
      // ignore storage errors
    }
    return 'en';
  });

  const setLang = useCallback((next: AppLanguage) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'en' ? 'id' : 'en');
  }, [lang, setLang]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = useCallback(
    (key: string, fallback?: string) => {
      const entry = DICT[key];
      if (!entry) return fallback ?? key;
      return entry[lang];
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
