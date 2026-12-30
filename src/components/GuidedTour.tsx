import React, { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Play, RotateCcw, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { TopBarMenuGroup } from './TopBar';

export type TourStepEffect =
  | 'inspect_root'
  | 'expand_depth'
  | 'toggle_legend'
  | 'open_hyperguide'
  | 'open_scenarios'
  | 'open_quiz'
  | 'open_dictionary'
  | 'open_fusion'
  | 'open_ripple'
  | 'open_brief'
  | 'open_presentation'
  | 'open_charts'
  | 'open_search'
  | 'toggle_dark'
  | 'enable_heatmap_alerts'
  | 'toggle_dataflow'
  | 'fit_view';

type TourChapterId = 'map' | 'explore' | 'knowledge' | 'synthesize' | 'controls';

interface TourChapterMeta {
  id: TourChapterId;
  labelEn: string;
  labelId: string;
  firstStepIndex: number;
}

interface TourStepDef {
  id: string;
  chapter: TourChapterId;
  selectors: string[];
  mobileSelectors?: string[];
  padding: number;
  radius: number;
  forceMenu?: TopBarMenuGroup;
  forceViewSheet?: boolean;
  kickerEn: string;
  kickerId: string;
  titleEn: string;
  titleId: string;
  bodyEn: (ctx: { scenarioCount: number; entityCount: number }) => string;
  bodyId: (ctx: { scenarioCount: number; entityCount: number }) => string;
  exampleEn: string;
  exampleId: string;
  actionLabelEn: string;
  actionLabelId: string;
  effect: TourStepEffect;
  pausesTourOnAction?: boolean;
  preferredSide: 'bottom' | 'top' | 'right' | 'left';
  hotkeyHint?: string;
}

const TOUR_CHAPTERS: TourChapterMeta[] = [
  { id: 'map', labelEn: 'Map', labelId: 'Peta', firstStepIndex: 0 },
  { id: 'explore', labelEn: 'Explore', labelId: 'Jelajah', firstStepIndex: 3 },
  { id: 'knowledge', labelEn: 'Knowledge', labelId: 'Referensi', firstStepIndex: 5 },
  { id: 'synthesize', labelEn: 'Synthesize', labelId: 'Sintesis', firstStepIndex: 7 },
  { id: 'controls', labelEn: 'Controls', labelId: 'Kontrol', firstStepIndex: 11 },
];

const TOUR_STEPS: TourStepDef[] = [
  {
    id: 'root',
    chapter: 'map',
    selectors: ['[data-node-id="ROOT-FACTORY"]', '[data-testid="graph-canvas"]'],
    padding: 16,
    radius: 18,
    kickerEn: 'Start Here · The Big Picture',
    kickerId: 'Mulai di Sini · Gambaran Besar',
    titleEn: 'One factory. Three worlds.',
    titleId: 'Satu pabrik. Tiga dunia.',
    bodyEn: () =>
      'No tech skills needed. This map connects the entire bottled-water factory into 3 clear zones: Shop Floor (machines & sensors), Top Floor (targets & rules), and Business (costs & customers).',
    bodyId: () =>
      'Tidak perlu latar teknis. Peta ini menghubungkan seluruh pabrik ke 3 zona sederhana: Shop Floor (mesin & sensor), Top Floor (target & aturan), dan Business (biaya & pelanggan).',
    exampleEn: 'Click any box to open its branch — click a final item to read its proof card.',
    exampleId: 'Klik kotak mana saja untuk membuka cabang — klik item paling ujung untuk melihat bukti & pemiliknya.',
    actionLabelEn: 'Center on FACTORY',
    actionLabelId: 'Fokus ke FACTORY',
    effect: 'inspect_root',
    preferredSide: 'left',
    hotkeyHint: 'R',
  },
  {
    id: 'depth',
    chapter: 'map',
    selectors: ['[data-testid="depth-stepper-group"]', '[data-testid="depth-expand-btn"]'],
    padding: 10,
    radius: 999,
    kickerEn: 'Map · Open or Fold Layers',
    kickerId: 'Peta · Buka atau Tutup Level',
    titleEn: 'Unfold one level at a time.',
    titleId: 'Buka satu lapis sekali klik.',
    bodyEn: () =>
      'Use +1 to open every division one layer deeper (from 3 zones to 27 departments to machines). Use −1 to fold it back when the screen feels busy.',
    bodyId: () =>
      'Tekan +1 untuk membuka semua divisi selapis lebih dalam (3 zona → 27 departemen → mesin). Tekan −1 untuk merapikan kembali saat layar terasa penuh.',
    exampleEn: 'Tip: Groups with over 28 items stay neatly capped with a “Show All” button right inside the map.',
    exampleId: 'Tips: Grup dengan lebih dari 28 item diringkas rapi dengan tombol “Show All” di dalam peta.',
    actionLabelEn: 'Try +1 Expand now',
    actionLabelId: 'Coba buka +1 sekarang',
    effect: 'expand_depth',
    preferredSide: 'top',
  },
  {
    id: 'breadcrumbs-legend',
    chapter: 'map',
    selectors: ['[data-testid="breadcrumb-legend-bar"]'],
    padding: 8,
    radius: 999,
    kickerEn: 'Map · Always Know Where You Are',
    kickerId: 'Peta · Selalu Tahu Posisi Anda',
    titleEn: 'Breadcrumbs & Legend.',
    titleId: 'Jejak Lokasi & Legenda.',
    bodyEn: () =>
      'The top-left trail works like a street address — tap Home or any earlier name to jump back instantly. Click Legend to decode what every line color and box shape means.',
    bodyId: () =>
      'Jejak kiri-atas seperti alamat jalan — klik ikon Rumah atau nama sebelumnya untuk kembali cepat. Klik Legenda untuk melihat arti setiap warna garis dan kotak.',
    exampleEn: 'When you filter a single problem, a blue chip appears here so you can clear it with one tap.',
    exampleId: 'Saat menyaring satu masalah, tombol biru muncul di sini agar mudah dikembalikan ke peta penuh.',
    actionLabelEn: 'Toggle Legend now',
    actionLabelId: 'Tampilkan Legenda',
    effect: 'toggle_legend',
    preferredSide: 'bottom',
    hotkeyHint: 'L',
  },
  {
    id: 'explore-hyperguide',
    chapter: 'explore',
    forceMenu: 'explore',
    selectors: ['[data-testid="menu-explore-hyperguide"]', '[data-testid="menu-explore-dropdown"]'],
    mobileSelectors: ['[data-testid="mobile-menu-dropdown"]', '[data-testid="mobile-menu-trigger"]'],
    padding: 8,
    radius: 14,
    kickerEn: 'Navbar › Explore › Hyper Guide',
    kickerId: 'Navbar › Jelajah › Panduan',
    titleEn: 'Every common factory problem, mapped.',
    titleId: 'Masalah umum pabrik, dipetakan.',
    bodyEn: ({ scenarioCount }) =>
      `We opened the Explore menu for you. Hyper Guide turns ${scenarioCount} everyday supervisor & manager problems into plain step-by-step cause chains — plus 4 one-click Executive Storyboards below.`,
    bodyId: ({ scenarioCount }) =>
      `Kami membuka menu Jelajah untuk Anda. Panduan merangkum ${scenarioCount} masalah harian supervisor & manajer menjadi alur sebab-akibat yang mudah dipahami — plus 4 Storyboard siap pakai di bawahnya.`,
    exampleEn: 'Example: “Why Shift B produces less than Shift A” or “Why electricity bill jumped”.',
    exampleId: 'Contoh: “Kenapa Shift B hasilnya kalah dari Shift A” atau “Kenapa tagihan listrik naik”.',
    actionLabelEn: 'Try Hyper Guide live',
    actionLabelId: 'Uji coba Panduan',
    effect: 'open_hyperguide',
    pausesTourOnAction: true,
    preferredSide: 'right',
  },
  {
    id: 'explore-scenarios',
    chapter: 'explore',
    forceMenu: 'explore',
    selectors: ['[data-testid="menu-explore-scenarios"]', '[data-testid="menu-explore-dropdown"]'],
    mobileSelectors: ['[data-testid="mobile-menu-dropdown"]', '[data-testid="mobile-menu-trigger"]'],
    padding: 8,
    radius: 14,
    kickerEn: 'Navbar › Explore › Scenario Lab',
    kickerId: 'Navbar › Jelajah › Simulasi Skenario',
    titleEn: 'Test “what if” numbers safely.',
    titleId: 'Uji angka “bagaimana jika” dengan aman.',
    bodyEn: () =>
      'Inside the same Explore menu, Scenario Lab lets you adjust real levers (downtime, reject rate, bottle waste, energy) and immediately see the rupiah & output impact before changing the actual line.',
    bodyId: () =>
      'Di dalam menu Jelajah yang sama, Simulasi Skenario memungkinkan Anda menggeser parameter (downtime, reject, limbah, energi) untuk melihat dampak biaya & output sebelum mengubah lini asli.',
    exampleEn: 'Below it, Guided Tour replays this walkthrough, and Storyboards launch ready-made meeting views.',
    exampleId: 'Di bawahnya ada Tur Interaktif untuk mengulang panduan ini dan Storyboards untuk rapat cepat.',
    actionLabelEn: 'Try Scenario Lab live',
    actionLabelId: 'Uji coba Simulasi',
    effect: 'open_scenarios',
    pausesTourOnAction: true,
    preferredSide: 'right',
  },
  {
    id: 'knowledge-quiz',
    chapter: 'knowledge',
    forceMenu: 'knowledge',
    selectors: ['[data-testid="open-quiz-menu-item"]', '[data-testid="menu-knowledge-dropdown"]'],
    mobileSelectors: ['[data-testid="mobile-menu-dropdown"]', '[data-testid="mobile-menu-trigger"]'],
    padding: 8,
    radius: 14,
    kickerEn: 'Navbar › Knowledge › Training Quiz',
    kickerId: 'Navbar › Referensi › Kuis Manajer',
    titleEn: 'Train managers by doing.',
    titleId: 'Latih manajer lewat kasus nyata.',
    bodyEn: () =>
      'Now we opened the Knowledge menu. Manager Training Quiz tests how fast you spot hidden root causes and misleading reports — with instant explanations and a saved score.',
    bodyId: () =>
      'Sekarang kami membuka menu Referensi. Kuis Manajer melatih ketajaman Anda menemukan akar masalah tersembunyi & laporan yang tidak sinkron — lengkap dengan penjelasan dan skor tersimpan.',
    exampleEn: 'Great for onboarding new supervisors, shift leads, QA, and plant managers in 5 minutes.',
    exampleId: 'Cocok untuk melatih supervisor baru, leader shift, QA, dan manajer pabrik dalam 5 menit.',
    actionLabelEn: 'Try the Quiz live',
    actionLabelId: 'Uji coba Kuis',
    effect: 'open_quiz',
    pausesTourOnAction: true,
    preferredSide: 'right',
  },
  {
    id: 'knowledge-refs',
    chapter: 'knowledge',
    forceMenu: 'knowledge',
    selectors: ['[data-testid="menu-knowledge-refs"]', '[data-testid="menu-knowledge-dropdown"]'],
    mobileSelectors: ['[data-testid="mobile-menu-dropdown"]', '[data-testid="mobile-menu-trigger"]'],
    padding: 8,
    radius: 14,
    kickerEn: 'Navbar › Knowledge › Reference & Audit',
    kickerId: 'Navbar › Referensi › Kamus & Audit',
    titleEn: 'Look up any word, sensor, or history.',
    titleId: 'Cek arti istilah, sensor, atau riwayat.',
    bodyEn: () =>
      'Never guess an unfamiliar factory term: Data Dictionary explains every sensor & unit; Glossary translates jargon into plain language; Ontology Audit checks data health and restores earlier time snapshots.',
    bodyId: () =>
      'Tidak perlu menebak istilah asing: Kamus Variabel menjelaskan setiap sensor & satuan; Glosarium menerjemahkan istilah pabrik ke bahasa awam; Ontology Audit mengecek kesehatan data & riwayat versi.',
    exampleEn: 'You can even register your own custom machine or KPI inside Ontology Audit.',
    exampleId: 'Anda bahkan dapat mendaftarkan mesin atau KPI baru Anda sendiri di dalam Ontology Audit.',
    actionLabelEn: 'Open Data Dictionary',
    actionLabelId: 'Buka Kamus Variabel',
    effect: 'open_dictionary',
    pausesTourOnAction: true,
    preferredSide: 'right',
  },
  {
    id: 'synthesize-fusion',
    chapter: 'synthesize',
    forceMenu: 'synthesize',
    selectors: ['[data-testid="open-fusion-menu-item"]', '[data-testid="menu-synthesize-dropdown"]'],
    mobileSelectors: ['[data-testid="mobile-menu-dropdown"]', '[data-testid="mobile-menu-trigger"]'],
    padding: 8,
    radius: 14,
    kickerEn: 'Navbar › Synthesize › Fusion Engine',
    kickerId: 'Navbar › Sintesis › Fusion Engine',
    titleEn: 'Catch conflicting reports automatically.',
    titleId: 'Temukan laporan bentrok otomatis.',
    bodyEn: ({ scenarioCount }) =>
      `We opened the Synthesize menu. Fusion Engine cross-checks all ${scenarioCount} factory problems together to reveal: where two departments disagree on the same metric, chain-reaction risks, and weak single points.`,
    bodyId: ({ scenarioCount }) =>
      `Kami membuka menu Sintesis. Fusion Engine menggabungkan ${scenarioCount} kasus pabrik sekaligus untuk mengungkap: laporan antar divisi yang saling bertentangan, risiko berantai, dan titik rawan tunggal (SPOF).`,
    exampleEn: 'Assign an owner and track action status directly inside Fusion so findings don’t stay on slides.',
    exampleId: 'Tetapkan penanggung jawab (owner) & status tindak lanjut langsung agar temuan benar-benar selesai.',
    actionLabelEn: 'Try Fusion Engine live',
    actionLabelId: 'Uji coba Fusion Engine',
    effect: 'open_fusion',
    pausesTourOnAction: true,
    preferredSide: 'left',
  },
  {
    id: 'synthesize-ripple',
    chapter: 'synthesize',
    forceMenu: 'synthesize',
    selectors: ['[data-testid="open-ripple-menu-item"]', '[data-testid="menu-synthesize-dropdown"]'],
    mobileSelectors: ['[data-testid="mobile-menu-dropdown"]', '[data-testid="mobile-menu-trigger"]'],
    padding: 8,
    radius: 14,
    kickerEn: 'Navbar › Synthesize › Ripple Simulator',
    kickerId: 'Navbar › Sintesis › Simulator Ripple',
    titleEn: 'Break one machine. See who gets hit.',
    titleId: 'Satu mesin bermasalah. Lihat dampaknya.',
    bodyEn: () =>
      'What-If Ripple Simulator lets you pick any machine or sensor (like RO-02), choose a failure type, and watch which quality checks, stock levels, and customer orders get affected 1–3 steps away.',
    bodyId: () =>
      'Simulator Dampak Ripple membiarkan Anda memilih mesin atau sensor (misalnya RO-02), memilih jenis gangguan, lalu melihat bagian QA, gudang, dan pengiriman mana saja yang ikut terdampak.',
    exampleEn: 'Think of it like dropping a stone in water — it lights up the exact shockwave across the plant.',
    exampleId: 'Seperti melempar batu ke air — ia menyorot gelombang dampak lintas divisi secara visual.',
    actionLabelEn: 'Try Ripple Simulator',
    actionLabelId: 'Uji coba Ripple',
    effect: 'open_ripple',
    pausesTourOnAction: true,
    preferredSide: 'left',
  },
  {
    id: 'synthesize-reports',
    chapter: 'synthesize',
    forceMenu: 'synthesize',
    selectors: ['[data-testid="menu-synthesize-reports"]', '[data-testid="menu-synthesize-dropdown"]'],
    mobileSelectors: ['[data-testid="mobile-menu-dropdown"]', '[data-testid="mobile-menu-trigger"]'],
    padding: 8,
    radius: 14,
    kickerEn: 'Navbar › Synthesize › Brief & Deck',
    kickerId: 'Navbar › Sintesis › Laporan & Presentasi',
    titleEn: 'Ready for the boardroom in one click.',
    titleId: 'Siap rapat direksi sekali klik.',
    bodyEn: () =>
      'Executive Decision Brief builds a clean printable PDF/Markdown summary of your findings. Boardroom Presentation turns those insights into a 6-slide full-screen talk you can present directly.',
    bodyId: () =>
      'Brief Eksekutif otomatis membuat ringkasan PDF/Markdown siap cetak untuk rapat. Mode Presentasi Direksi mengubah temuan utama menjadi 6 slide layar penuh siap dipaparkan.',
    exampleEn: 'You can also press the Presentation icon on the far right of the header anytime.',
    exampleId: 'Anda juga bisa langsung membuka presentasi dari ikon layar di kanan atas header.',
    actionLabelEn: 'Launch Presentation',
    actionLabelId: 'Buka Slide Presentasi',
    effect: 'open_presentation',
    pausesTourOnAction: true,
    preferredSide: 'left',
  },
  {
    id: 'synthesize-analytics',
    chapter: 'synthesize',
    forceMenu: 'synthesize',
    selectors: ['[data-testid="menu-synthesize-analytics"]', '[data-testid="menu-synthesize-dropdown"]'],
    mobileSelectors: ['[data-testid="mobile-menu-dropdown"]', '[data-testid="mobile-menu-trigger"]'],
    padding: 8,
    radius: 14,
    kickerEn: 'Navbar › Synthesize › Deep Tools',
    kickerId: 'Navbar › Sintesis › Alat Lanjutan',
    titleEn: 'Charts, Shortest Path & Side-by-Side Compare.',
    titleId: 'Grafik, Jalur Terpendek & Bandingkan.',
    bodyEn: () =>
      'Variable Charts plots sensor readings over time to spot patterns. Trace Lineage Path finds how two separate items connect. Compare Entities puts two machines or metrics side by side to spot gaps.',
    bodyId: () =>
      'Grafik Variabel membandingkan tren sensor antar waktu. Lacak Jalur Semantik mencari rute terpendek yang menghubungkan dua titik. Bandingkan Entitas menampilkan 2 mesin/KPI berdampingan.',
    exampleEn: 'Tip: Hold Shift while clicking any variable node on the map to add it straight into Variable Charts.',
    exampleId: 'Tips: Tahan Shift saat mengklik variabel di peta untuk langsung memasukkannya ke Grafik Variabel.',
    actionLabelEn: 'Try Variable Charts',
    actionLabelId: 'Buka Grafik Variabel',
    effect: 'open_charts',
    pausesTourOnAction: true,
    preferredSide: 'left',
  },
  {
    id: 'search',
    chapter: 'controls',
    selectors: ['[data-testid="topbar-search-btn"]', '[aria-label="Search graph"]'],
    padding: 10,
    radius: 999,
    kickerEn: 'Quick Search · Press / or ⌘K',
    kickerId: 'Pencarian Cepat · Tekan / atau ⌘K',
    titleEn: 'Ask anything in plain words.',
    titleId: 'Cari apa saja dengan cepat.',
    bodyEn: ({ entityCount }) =>
      `Search all ${entityCount} machines, metrics, owners, and scenarios instantaneously — or type questions like “conflicts” or “path from torque to recall” to light up the route on the map.`,
    bodyId: ({ entityCount }) =>
      `Cari ${entityCount} mesin, KPI, pemilik, atau skenario secara instan — atau ketik pertanyaan seperti “conflicts” atau “path from torque to recall” untuk langsung menyorot jalurnya.`,
    exampleEn: 'Use ↑ ↓ arrow keys to pick a result and press Enter to zoom right to it.',
    exampleId: 'Gunakan panah ↑ ↓ lalu Enter untuk langsung melompat ke hasil yang dipilih.',
    actionLabelEn: 'Try Search now',
    actionLabelId: 'Coba Cari sekarang',
    effect: 'open_search',
    pausesTourOnAction: true,
    preferredSide: 'bottom',
    hotkeyHint: '/',
  },
  {
    id: 'utilities',
    chapter: 'controls',
    selectors: ['[data-testid="topbar-utilities-group"]'],
    padding: 8,
    radius: 999,
    kickerEn: 'Header · Comfort & Help',
    kickerId: 'Header · Tema, Bahasa & Bantuan',
    titleEn: 'Dark mode, EN/ID & replay anytime.',
    titleId: 'Mode gelap, EN/ID & ulangi tur.',
    bodyEn: () =>
      'Toggle Sun/Moon for light or dark theme, switch EN / ID for English or Indonesian labels, tap ? (or press G) anytime to replay this tour, or tap the Keyboard icon to see every shortcut.',
    bodyId: () =>
      'Klik Matahari/Bulan untuk mode terang/gelap, pilih EN / ID untuk bahasa antarmuka, klik ? (atau tombol G) kapan saja untuk mengulang tur ini, atau ikon Keyboard untuk daftar pintasan.',
    exampleEn: 'All choices are automatically saved in your browser so next time it opens just how you like it.',
    exampleId: 'Semua preferensi tersimpan otomatis di browser agar saat dibuka lagi tetap sesuai selera Anda.',
    actionLabelEn: 'Toggle Light / Dark',
    actionLabelId: 'Coba Mode Gelap / Terang',
    effect: 'toggle_dark',
    preferredSide: 'bottom',
    hotkeyHint: 'G',
  },
  {
    id: 'fusion-cta',
    chapter: 'controls',
    selectors: ['[data-testid="topbar-fusion-btn"]', '[data-testid="mobile-menu-trigger"]'],
    padding: 10,
    radius: 999,
    kickerEn: 'Primary Action · Top-Right',
    kickerId: 'Tombol Utama · Kanan Atas',
    titleEn: 'Your one-tap shortcut to truth.',
    titleId: 'Jalan pintas utama ke inti masalah.',
    bodyEn: ({ scenarioCount }) =>
      `Whenever you just want the executive bottom line fast, hit this blue Fusion button. It brings all ${scenarioCount} scenarios, conflicts, and blind spots into one prioritized action list.`,
    bodyId: ({ scenarioCount }) =>
      `Kapan pun Anda ingin langsung melihat kesimpulan terpenting, klik tombol biru Fusion ini. Seluruh ${scenarioCount} kasus, konflik, dan titik rawan diringkas menjadi daftar prioritas.`,
    exampleEn: 'Managers typically open Fusion first before every weekly production review.',
    exampleId: 'Biasanya manajer membuka Fusion pertama kali sebelum rapat evaluasi mingguan.',
    actionLabelEn: 'Open Fusion now',
    actionLabelId: 'Buka Fusion sekarang',
    effect: 'open_fusion',
    pausesTourOnAction: true,
    preferredSide: 'bottom',
  },
  {
    id: 'view-popover',
    chapter: 'controls',
    forceViewSheet: true,
    selectors: ['[data-testid="view-sheet-popover"]', '[data-testid="view-sheet-trigger"]'],
    padding: 10,
    radius: 18,
    kickerEn: 'Bottom Dock › View Menu',
    kickerId: 'Dok Bawah › Menu Tampilan',
    titleEn: 'Change layouts & light up risk heatmaps.',
    titleId: 'Ubah tata letak & nyalakan heatmap.',
    bodyEn: () =>
      'We opened the View menu for you. Switch between Radial, Branch, or Force layouts; focus on one zone (SF / TF / BIZ); paint cards red/amber/green with Alerts, Latency, or SPOF heatmaps; or turn on Focus, Links, Legend, and Zen mode.',
    bodyId: () =>
      'Kami membuka menu Tampilan untuk Anda. Pilih susunan Radial, Branch, atau Force; fokus 1 zona (SF / TF / BIZ); warnai kartu merah/kuning/hijau dengan heatmap Alerts, Latency, atau SPOF; atau aktifkan mode Focus, Links, Legend, dan Zen.',
    exampleEn: 'Red heatmaps automatically roll up from hidden sub-items so you spot trouble even when collapsed.',
    exampleId: 'Warna merah heatmap otomatis dihitung dari semua item di bawahnya, jadi masalah langsung terlihat walau cabang tertutup.',
    actionLabelEn: 'Preview Alerts Heatmap',
    actionLabelId: 'Lihat Heatmap Alerts',
    effect: 'enable_heatmap_alerts',
    preferredSide: 'right',
  },
  {
    id: 'dataflow-layers',
    chapter: 'controls',
    selectors: ['[data-testid="dataflow-toggle-btn"]', '[data-testid="layers-toggle-btn"]'],
    padding: 10,
    radius: 999,
    kickerEn: 'Bottom Dock · Data Flow & Layers',
    kickerId: 'Dok Bawah · Alur Data & Filter Layer',
    titleEn: 'Trace hidden links across departments.',
    titleId: 'Lacak jembatan data lintas divisi.',
    bodyEn: () =>
      'Data Flow (key D) overlays bold animated counts connecting Shop Floor machines straight to Top Floor KPIs and Business claims. Right next to it, Layers lets you filter by department, item type, or keyword.',
    bodyId: () =>
      'Data Flow (tombol D) menampilkan garis beranimasi & jumlah koneksi dari mesin Shop Floor ke KPI Top Floor dan klaim Business. Di sebelahnya, Layers menyaring berdasarkan departemen, jenis data, atau kata kunci.',
    exampleEn: 'Try toggling Data Flow once to see where departments depend on each other without realizing it.',
    exampleId: 'Coba aktifkan Data Flow untuk melihat ketergantungan tersembunyi antar divisi.',
    actionLabelEn: 'Toggle Data Flow now',
    actionLabelId: 'Nyalakan Data Flow',
    effect: 'toggle_dataflow',
    preferredSide: 'top',
    hotkeyHint: 'D',
  },
  {
    id: 'history-zoom',
    chapter: 'controls',
    selectors: ['[data-testid="nav-zoom-capsule"]', '[data-testid="graph-canvas"]'],
    padding: 10,
    radius: 999,
    kickerEn: 'Bottom Dock · Navigate & Zoom',
    kickerId: 'Dok Bawah · Riwayat & Zoom',
    titleEn: 'You’re ready to explore.',
    titleId: 'Anda siap menjelajah.',
    bodyEn: () =>
      'Step back or forward through your visited boxes ([ / ]), zoom in/out (+ / −), or press Fit (key F) to bring the whole map neatly back into view. Drag the canvas to pan, scroll to zoom.',
    bodyId: () =>
      'Kembali atau maju ke kotak yang pernah dibuka ([ / ]), perbesar/perkecil (+ / −), atau tekan Fit (tombol F) agar seluruh peta pas kembali di layar. Geser kanvas untuk bergerak, scroll untuk zoom.',
    exampleEn: 'Hit Done and click any box on the map — or open Explore › Hyper Guide to pick a real factory problem.',
    exampleId: 'Klik Selesai dan mulai klik kotak di peta — atau buka Jelajah › Panduan untuk memilih masalah pabrik nyata.',
    actionLabelEn: 'Fit map to screen',
    actionLabelId: 'Paskan peta ke layar',
    effect: 'fit_view',
    preferredSide: 'top',
    hotkeyHint: 'F',
  },
];

interface TargetRect {
  left: number;
  top: number;
  width: number;
  height: number;
  radius: number;
}

export interface GuidedTourSurfaceState {
  menu: TopBarMenuGroup;
  viewSheet: boolean;
}

interface GuidedTourProps {
  open: boolean;
  startStep?: number;
  pausedStep: number | null;
  scenarioCount: number;
  entityCount: number;
  onSyncSurface: (state: GuidedTourSurfaceState) => void;
  onRunEffect: (effect: TourStepEffect) => void;
  onPauseAtStep: (stepIndex: number) => void;
  onResumeTour: () => void;
  onDismissPaused: () => void;
  onClose: () => void;
}

function measureVisibleTarget(selectors: string[], padding: number, radius: number): TargetRect {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  for (const sel of selectors) {
    const el = document.querySelector<HTMLElement | SVGElement>(sel);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 4 && r.height > 4 && r.right > 0 && r.bottom > 0 && r.left < vw && r.top < vh) {
      const clampedW = Math.min(r.width + padding * 2, vw - 16);
      const clampedH = Math.min(r.height + padding * 2, vh - 16);
      const left = Math.max(8, Math.min(vw - clampedW - 8, r.left - padding));
      const top = Math.max(8, Math.min(vh - clampedH - 8, r.top - padding));
      return {
        left,
        top,
        width: clampedW,
        height: clampedH,
        radius: Math.min(radius, clampedW / 2, clampedH / 2),
      };
    }
  }
  return {
    left: vw / 2 - 140,
    top: vh / 2 - 56,
    width: 280,
    height: 112,
    radius: 20,
  };
}

export const GuidedTour: React.FC<GuidedTourProps> = ({
  open,
  startStep = 0,
  pausedStep,
  scenarioCount,
  entityCount,
  onSyncSurface,
  onRunEffect,
  onPauseAtStep,
  onResumeTour,
  onDismissPaused,
  onClose,
}) => {
  const { lang } = useLanguage();
  const [step, setStep] = useState(startStep);
  const [rect, setRect] = useState<TargetRect | null>(null);
  const [vp, setVp] = useState({ w: 1440, h: 900 });

  useEffect(() => {
    if (open) {
      const clamped = Math.max(0, Math.min(TOUR_STEPS.length - 1, startStep));
      setStep(clamped);
    }
  }, [open, startStep]);

  const cur = TOUR_STEPS[step];

  // Auto-open matching navbar dropdown or View popover so beginners see INSIDE every menu
  useEffect(() => {
    if (!open || !cur) {
      onSyncSurface({ menu: null, viewSheet: false });
      return;
    }
    const isNarrow = window.innerWidth < 768;
    const menu: TopBarMenuGroup = cur.forceMenu
      ? isNarrow
        ? 'mobile'
        : cur.forceMenu
      : null;
    onSyncSurface({
      menu,
      viewSheet: Boolean(cur.forceViewSheet),
    });
  }, [open, cur, onSyncSurface]);

  const syncTarget = useCallback(() => {
    if (!open || !cur) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    setVp({ w, h });
    const selectors = w < 768 && cur.mobileSelectors?.length ? cur.mobileSelectors : cur.selectors;
    setRect(measureVisibleTarget(selectors, cur.padding, cur.radius));
  }, [open, cur]);

  useLayoutEffect(() => {
    if (!open) return;
    syncTarget();
    const raf = requestAnimationFrame(syncTarget);
    const t1 = window.setTimeout(syncTarget, 110);
    const t2 = window.setTimeout(syncTarget, 340);
    window.addEventListener('resize', syncTarget);
    window.addEventListener('scroll', syncTarget, true);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener('resize', syncTarget);
      window.removeEventListener('scroll', syncTarget, true);
    };
  }, [open, step, syncTarget]);

  const finishTour = useCallback(() => {
    onSyncSurface({ menu: null, viewSheet: false });
    onClose();
  }, [onSyncSurface, onClose]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        if (step < TOUR_STEPS.length - 1) setStep((s) => s + 1);
        else finishTour();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setStep((s) => Math.max(0, s - 1));
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        finishTour();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, step, finishTour]);

  const countCtx = useMemo(
    () => ({ scenarioCount, entityCount }),
    [scenarioCount, entityCount]
  );

  // Subtle floating Resume chip when user clicked "Try it live" on a modal/panel feature
  if (!open) {
    if (pausedStep === null) return null;
    const nextIdx = Math.min(TOUR_STEPS.length - 1, pausedStep + 1);
    return (
      <div
        data-testid="tour-resume-bar"
        className="fixed bottom-[84px] sm:bottom-6 left-5 z-[85] flex items-center gap-2 rounded-full bg-[#0A0B0F]/92 px-3.5 py-2 text-[12px] font-medium text-white shadow-[0_14px_38px_rgba(0,0,0,0.36)] ring-1 ring-white/15 backdrop-blur-xl apple-sheet-in"
      >
        <button
          type="button"
          data-testid="tour-resume-btn"
          onClick={onResumeTour}
          className="inline-flex items-center gap-1.5 text-[#64D2FF] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>
            {lang === 'id'
              ? `Lanjut Tur · ${String(nextIdx + 1).padStart(2, '0')}/${TOUR_STEPS.length}`
              : `Resume Tour · ${String(nextIdx + 1).padStart(2, '0')}/${TOUR_STEPS.length}`}
          </span>
        </button>
        <span aria-hidden="true" className="h-3.5 w-px bg-white/18" />
        <button
          type="button"
          aria-label="End paused tour"
          onClick={onDismissPaused}
          className="text-white/55 hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  if (!rect || !cur) return null;

  // Smart collision-free placement for frameless floating editorial text
  const isMobile = vp.w < 640;
  const copyWidth = isMobile ? Math.min(vp.w - 36, 360) : 372;
  const estCopyH = 268;
  const gap = 28;

  const spaceBelow = vp.h - (rect.top + rect.height);
  const spaceAbove = rect.top;
  const spaceRight = vp.w - (rect.left + rect.width);
  const spaceLeft = rect.left;

  let copyLeft = rect.left + rect.width / 2 - copyWidth / 2;
  let copyTop = rect.top + rect.height + gap;

  const fitsRight = !isMobile && spaceRight >= copyWidth + gap + 24;
  const fitsLeft = !isMobile && spaceLeft >= copyWidth + gap + 24;
  const fitsTop = spaceAbove >= estCopyH + gap + 56;
  const fitsBottom = spaceBelow >= estCopyH + gap + 28;

  if (cur.preferredSide === 'right' && fitsRight) {
    copyLeft = rect.left + rect.width + gap + 12;
    copyTop = Math.max(76, rect.top + rect.height / 2 - estCopyH / 2);
  } else if (cur.preferredSide === 'left' && fitsLeft) {
    copyLeft = rect.left - copyWidth - gap - 12;
    copyTop = Math.max(76, rect.top + rect.height / 2 - estCopyH / 2);
  } else if (cur.preferredSide === 'top' && fitsTop) {
    copyTop = rect.top - estCopyH - gap;
    copyLeft = rect.left + rect.width / 2 - copyWidth / 2;
  } else if (cur.preferredSide === 'bottom' && fitsBottom) {
    copyTop = rect.top + rect.height + gap;
    copyLeft =
      rect.left > vp.w * 0.56
        ? rect.left + rect.width - copyWidth
        : rect.left + rect.width / 2 - copyWidth / 2;
  } else if (fitsRight) {
    copyLeft = rect.left + rect.width + gap + 10;
    copyTop = Math.max(76, rect.top + rect.height / 2 - estCopyH / 2);
  } else if (fitsLeft) {
    copyLeft = rect.left - copyWidth - gap - 10;
    copyTop = Math.max(76, rect.top + rect.height / 2 - estCopyH / 2);
  } else if (spaceAbove >= spaceBelow) {
    copyTop = Math.max(66, rect.top - estCopyH - 18);
  } else {
    copyTop = Math.min(vp.h - estCopyH - 96, rect.top + rect.height + 18);
  }

  copyLeft = Math.max(18, Math.min(vp.w - copyWidth - 18, copyLeft));
  copyTop = Math.max(64, Math.min(vp.h - estCopyH - (isMobile ? 92 : 42), copyTop));

  const transitionCss = 'all 420ms cubic-bezier(0.22, 1, 0.36, 1)';
  const isLast = step === TOUR_STEPS.length - 1;

  return (
    <div
      data-testid="frameless-guided-tour"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'id' ? 'Panduan Interaktif' : 'Interactive Guided Tour'}
      className="fixed inset-0 z-[70] select-none"
    >
      {/* Full-screen optical SVG spotlight mask — razor-sharp cutout window */}
      <svg
        width={vp.w}
        height={vp.h}
        viewBox={`0 0 ${vp.w} ${vp.h}`}
        className="fixed inset-0 h-full w-full pointer-events-auto"
        onClick={finishTour}
        aria-hidden="true"
      >
        <defs>
          <mask id="tour-spotlight-mask">
            <rect x="0" y="0" width={vp.w} height={vp.h} fill="white" />
            <rect
              x={rect.left}
              y={rect.top}
              width={rect.width}
              height={rect.height}
              rx={rect.radius}
              ry={rect.radius}
              fill="black"
              style={{ transition: transitionCss }}
            />
          </mask>
        </defs>

        {/* Deep cinema veil everywhere except the live spotlight cutout */}
        <rect
          x="0"
          y="0"
          width={vp.w}
          height={vp.h}
          fill="rgba(5, 6, 10, 0.85)"
          mask="url(#tour-spotlight-mask)"
        />

        {/* Super Highlight outer expanding pulse ring */}
        <rect
          key={`pulse-${step}`}
          x={rect.left - 5}
          y={rect.top - 5}
          width={rect.width + 10}
          height={rect.height + 10}
          rx={rect.radius + 5}
          ry={rect.radius + 5}
          fill="none"
          stroke="#0A84FF"
          strokeWidth="2.2"
          className="tour-spot-pulse"
        />

        {/* Super Highlight crisp double optical bezel */}
        <rect
          x={rect.left - 1}
          y={rect.top - 1}
          width={rect.width + 2}
          height={rect.height + 2}
          rx={rect.radius + 1}
          ry={rect.radius + 1}
          fill="none"
          stroke="#0A84FF"
          strokeWidth="2.6"
          style={{ transition: transitionCss }}
        />
        <rect
          x={rect.left + 1.5}
          y={rect.top + 1.5}
          width={Math.max(0, rect.width - 3)}
          height={Math.max(0, rect.height - 3)}
          rx={Math.max(0, rect.radius - 1.5)}
          ry={Math.max(0, rect.radius - 1.5)}
          fill="none"
          stroke="rgba(255,255,255,0.78)"
          strokeWidth="1"
          style={{ transition: transitionCss }}
        />
      </svg>

      {/* Bottom-left minimal chapter jumper + skip bar (never collides with TopBar, Toolbar, or Fusion CTA) */}
      <div className="fixed bottom-[84px] sm:bottom-[80px] left-5 sm:left-6 z-[72] flex flex-wrap items-center gap-x-4 gap-y-2 text-[11.5px] font-medium">
        <button
          type="button"
          data-testid="tour-skip-btn"
          onClick={finishTour}
          className="inline-flex items-center gap-1.5 text-white/75 hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
          <span>{lang === 'id' ? 'Lewati' : 'Skip tour'}</span>
        </button>

        <span aria-hidden="true" className="hidden md:inline text-white/25">
          |
        </span>

        <div
          role="tablist"
          aria-label="Tour chapters"
          className="hidden md:flex items-center gap-3.5"
        >
          {TOUR_CHAPTERS.map((ch) => {
            const active = cur.chapter === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStep(ch.firstStepIndex)}
                className={`transition-colors cursor-pointer ${
                  active ? 'text-white font-semibold underline underline-offset-4 decoration-[#0A84FF] decoration-2' : 'text-white/45 hover:text-white/85'
                }`}
              >
                {lang === 'id' ? ch.labelId : ch.labelEn}
              </button>
            );
          })}
        </div>
      </div>

      {/* FRAMELESS EDITORIAL CALLOUT — Zero card, zero box, zero border */}
      <div
        key={cur.id}
        style={{ left: copyLeft, top: copyTop, width: copyWidth }}
        className="fixed z-[72] text-white tour-copy-in pointer-events-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Minimal index + exact UI location path */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] font-medium text-white/65 tabular-nums">
          <span className="text-white font-semibold">
            {String(step + 1).padStart(2, '0')} / {String(TOUR_STEPS.length).padStart(2, '0')}
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-[#64D2FF]">{lang === 'id' ? cur.kickerId : cur.kickerEn}</span>
          {cur.hotkeyHint && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-white/85">Key {cur.hotkeyHint}</span>
            </>
          )}
        </div>

        {/* Crisp headline floating directly over the deep scrim */}
        <h3 className="mt-2 text-[clamp(1.28rem,2.1vw,1.62rem)] font-semibold tracking-[-0.028em] leading-[1.12] text-white text-balance drop-shadow-[0_2px_18px_rgba(0,0,0,0.62)]">
          {lang === 'id' ? cur.titleId : cur.titleEn}
        </h3>

        {/* Brutally specific plain-language instruction */}
        <p className="mt-2.5 text-[13.5px] leading-[1.56] text-white/88 max-w-[38ch] drop-shadow-[0_1px_12px_rgba(0,0,0,0.55)]">
          {lang === 'id' ? cur.bodyId(countCtx) : cur.bodyEn(countCtx)}
        </p>

        {/* Zero-knowledge everyday tip / example */}
        <p className="mt-2 text-[12px] leading-[1.5] text-white/62 max-w-[38ch] drop-shadow-[0_1px_10px_rgba(0,0,0,0.5)]">
          {lang === 'id' ? cur.exampleId : cur.exampleEn}
        </p>

        {/* Inline live action + Prev/Next */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <button
            type="button"
            data-testid="tour-run-action-btn"
            onClick={() => {
              onRunEffect(cur.effect);
              if (cur.pausesTourOnAction) {
                onSyncSurface({ menu: null, viewSheet: false });
                onPauseAtStep(step);
              } else {
                window.setTimeout(syncTarget, 220);
              }
            }}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#64D2FF] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <Play className="h-3 w-3 fill-current" />
            <span>{lang === 'id' ? cur.actionLabelId : cur.actionLabelEn}</span>
          </button>

          <div className="flex items-center gap-3 ml-auto">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              aria-label={lang === 'id' ? 'Langkah sebelumnya' : 'Previous step'}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-white/70 hover:text-white disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{lang === 'id' ? 'Kembali' : 'Back'}</span>
            </button>

            <button
              type="button"
              data-testid="tour-next-btn"
              onClick={() => {
                if (!isLast) setStep((s) => s + 1);
                else finishTour();
              }}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-white hover:text-[#64D2FF] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>
                {isLast ? (lang === 'id' ? 'Selesai' : 'Done') : lang === 'id' ? 'Lanjut' : 'Next'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Hairline 17-step progress line (zero pill dots) */}
        <div className="mt-4 flex items-center gap-1">
          {TOUR_STEPS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Jump to step ${idx + 1}`}
              onClick={() => setStep(idx)}
              className={`h-[2px] flex-1 transition-all duration-300 cursor-pointer ${
                idx <= step ? 'bg-white' : 'bg-white/22 hover:bg-white/50'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
