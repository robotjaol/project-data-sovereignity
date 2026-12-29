export type GlossaryCategory =
  | 'Struktur Platform'
  | 'Graf & Ontologi'
  | 'Produksi & Air'
  | 'Otomasi & Sensor'
  | 'Kualitas & Kepatuhan'
  | 'Kinerja & Statistik'
  | 'Keuangan & Bisnis'
  | 'Tata Kelola Data';

export interface GlossaryEntry {
  id: string;
  term: string;
  englishOrCode: string;
  category: GlossaryCategory;
  level: 'Dasar' | 'Menengah' | 'Teknis';
  simpleDefinition: string;
  factoryAnalogy: string;
  whyItMatters: string;
  relatedNodeId?: string;
  relatedNodeLabel?: string;
}

export const GLOSSARY_CATEGORIES: GlossaryCategory[] = [
  'Struktur Platform',
  'Graf & Ontologi',
  'Produksi & Air',
  'Otomasi & Sensor',
  'Kualitas & Kepatuhan',
  'Kinerja & Statistik',
  'Keuangan & Bisnis',
  'Tata Kelola Data',
];

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  // ── 1. Struktur Platform ──
  {
    id: 'GLO-01',
    term: 'FACTORY (Titik Pusat)',
    englishOrCode: 'ROOT-FACTORY',
    category: 'Struktur Platform',
    level: 'Dasar',
    simpleDefinition:
      'Satu titik awal peta yang mewakili seluruh perusahaan air minum kemasan (PT AQUAVERA NUSANTARA). Dari titik ini, semua bagian perusahaan bercabang ke luar.',
    factoryAnalogy:
      'Bayangkan sebuah peta gedung besar: FACTORY adalah gerbang utamanya. Saat diklik, terbuka tiga sayap besar tempat semua mesin, kantor, dan pelanggan berada.',
    whyItMatters:
      'Memastikan semua orang melihat perusahaan sebagai satu sistem yang saling terhubung, bukan kotak-kotak departemen yang terpisah.',
    relatedNodeId: 'ROOT-FACTORY',
    relatedNodeLabel: 'FACTORY',
  },
  {
    id: 'GLO-02',
    term: 'Shop Floor Division',
    englishOrCode: 'ZONE-SHOP-FLOOR · Lantai Pabrik',
    category: 'Struktur Platform',
    level: 'Dasar',
    simpleDefinition:
      'Area operasional tempat air diolah, botol dibuat, diisi, ditutup, dikemas, dan dipelihara. Semua mesin fisik, sensor, dan operator produksi tinggal di cabang ini.',
    factoryAnalogy:
      'Ibarat dapur restoran: di sinilah bahan mentah diolah langsung menjadi makanan siap saji menggunakan kompor, oven, dan pengukur suhu.',
    whyItMatters:
      'Jika kualitas atau kecepatan di lantai pabrik terganggu, stok habis dan biaya langsung naik.',
    relatedNodeId: 'ZONE-SHOP-FLOOR',
    relatedNodeLabel: 'Shop Floor',
  },
  {
    id: 'GLO-03',
    term: 'Top Floor',
    englishOrCode: 'ZONE-TOP-FLOOR · Manajemen & Tata Kelola',
    category: 'Struktur Platform',
    level: 'Dasar',
    simpleDefinition:
      'Area kantor dan manajemen yang mengatur uang, karyawan, pembelian bahan, regulasi, audit, keamanan data, dan keputusan investasi besar.',
    factoryAnalogy:
      'Ibarat ruang manajer restoran yang menghitung uang masuk, menyusun jadwal karyawan, mengurus izin BPOM, dan memutuskan kapan membeli oven baru.',
    whyItMatters:
      'Menghubungkan keputusan di ruang rapat dengan kondisi nyata di lantai pabrik agar keputusan tidak asal tebak.',
    relatedNodeId: 'ZONE-TOP-FLOOR',
    relatedNodeLabel: 'Top Floor',
  },
  {
    id: 'GLO-04',
    term: 'Business',
    englishOrCode: 'ZONE-BUSINESS · Pasar & Ekosistem',
    category: 'Struktur Platform',
    level: 'Dasar',
    simpleDefinition:
      'Area yang berhadapan dengan dunia luar: produk yang dijual, pelanggan, toko/distributor, pengiriman, pemasok bahan baku, keluhan konsumen, dan risiko bisnis.',
    factoryAnalogy:
      'Ibarat area kasir, layanan pelanggan, dan kurir yang mengantar pesanan ke rumah pelanggan serta menerima komplain jika botol bocor.',
    whyItMatters:
      'Menunjukkan bagaimana gangguan kecil di pabrik bisa berubah menjadi komplain pelanggan atau penarikan produk.',
    relatedNodeId: 'ZONE-BUSINESS',
    relatedNodeLabel: 'Business',
  },
  {
    id: 'GLO-05',
    term: 'Guide (100)',
    englishOrCode: 'Hyper Guide Tour · 100 Pertanyaan Manajemen',
    category: 'Struktur Platform',
    level: 'Dasar',
    simpleDefinition:
      'Panduan interaktif berisi 100 pertanyaan nyata yang sering diajukan manajer, ditampilkan sebagai alur kotak kiri-ke-kanan yang menjelaskan sebab hingga akibat.',
    factoryAnalogy:
      'Seperti peta petunjuk langkah demi langkah: "Kalau filter air mulai mampet, data apa yang berubah, siapa yang terdampak, dan apa keputusannya?"',
    whyItMatters:
      'Membantu pemula maupun pimpinan memahami masalah lintas departemen dalam hitungan detik tanpa menghafal ratusan kotak.',
    relatedNodeId: 'SC-001',
    relatedNodeLabel: 'Skenario SC-001',
  },
  {
    id: 'GLO-06',
    term: 'Dictionary',
    englishOrCode: 'Data Dictionary & Unit Intelligence',
    category: 'Struktur Platform',
    level: 'Dasar',
    simpleDefinition:
      'Kamus teknis berisi 84 variabel angka yang diukur perusahaan, lengkap dengan satuan (bar, liter, rupiah), rumus, dan apakah satuannya bisa dibandingkan.',
    factoryAnalogy:
      'Seperti daftar resep yang menegaskan "pakai sendok makan atau gram?" agar tidak ada yang mencampur angka liter dengan kilogram.',
    whyItMatters:
      'Mencegah kesalahan fatal akibat membandingkan dua grafik yang satuannya berbeda.',
    relatedNodeId: 'IV-WT-RAWFLOW',
    relatedNodeLabel: 'Variabel Aliran Air',
  },
  {
    id: 'GLO-07',
    term: 'Ontology (Konsol Tata Kelola)',
    englishOrCode: 'Ontology & Integrity Console',
    category: 'Struktur Platform',
    level: 'Menengah',
    simpleDefinition:
      'Pusat pemeriksaan kesehatan peta pengetahuan. Menampilkan aturan hubungan antar kotak, versi waktu (2024–2026), konflik data, dan tempat mendaftarkan entitas baru.',
    factoryAnalogy:
      'Seperti inspektor bangunan yang mengecek apakah semua pintu terhubung, tidak ada kabel menggantung, dan denah sesuai kondisi terbaru.',
    whyItMatters:
      'Menjamin peta data tetap rapi, konsisten, dan bisa diaudit.',
    relatedNodeId: 'DS-GOV-AUD',
    relatedNodeLabel: 'Dataset Audit Data',
  },

  // ── 2. Graf & Ontologi ──
  {
    id: 'GLO-08',
    term: 'Node (Titik / Entitas)',
    englishOrCode: 'Graph Node · Entity',
    category: 'Graf & Ontologi',
    level: 'Dasar',
    simpleDefinition:
      'Setiap lingkaran atau kotak di dalam peta. Satu node bisa berupa satu mesin, satu departemen, satu sensor, satu dokumen, satu produk, atau satu risiko.',
    factoryAnalogy:
      'Seperti satu kartu nama di papan tulis besar. Di dalamnya tertulis siapa dia, tugasnya apa, dan datanya dari mana.',
    whyItMatters:
      'Memecah perusahaan yang rumit menjadi unit-unit jelas yang mudah diklik dan ditelusuri.',
    relatedNodeId: 'M-RO-02',
    relatedNodeLabel: 'Mesin RO-02',
  },
  {
    id: 'GLO-09',
    term: 'Edge (Garis Hubungan)',
    englishOrCode: 'Graph Edge · Relationship',
    category: 'Graf & Ontologi',
    level: 'Dasar',
    simpleDefinition:
      'Garis yang menghubungkan dua titik di peta. Setiap garis punya arti khusus (bukan sekadar hiasan), misalnya "mengalirkan air ke" atau "mengirim data ke".',
    factoryAnalogy:
      'Seperti pipa air atau kabel listrik di antara dua ruangan: tanpa garis, kita tidak tahu siapa memengaruhi siapa.',
    whyItMatters:
      'Saat terjadi masalah, kita tinggal mengikuti garisnya untuk menemukan akar penyebab dan dampaknya.',
  },
  {
    id: 'GLO-10',
    term: 'Data Lineage (Silsilah Data)',
    englishOrCode: 'data_lineage',
    category: 'Graf & Ontologi',
    level: 'Menengah',
    simpleDefinition:
      'Jejak asal-usul sebuah angka dari titik lahirnya (misal sensor mesin atau kertas catatan) hingga muncul di laporan manajemen.',
    factoryAnalogy:
      'Seperti menelusuri segelas air minum dari keran, lewat pipa filter, ke tangki, sampai ke sumur mata air aslinya.',
    whyItMatters:
      'Kalau angka laporan keuangan atau kualitas terlihat aneh, kita bisa mengecek apakah sumber datanya yang salah atau rumusnya.',
    relatedNodeId: 'CAN-FIL-VOL',
    relatedNodeLabel: 'Data Kanonik Volume',
  },
  {
    id: 'GLO-11',
    term: 'Hierarchical Containment',
    englishOrCode: 'hierarchical_containment',
    category: 'Graf & Ontologi',
    level: 'Menengah',
    simpleDefinition:
      'Hubungan "bagian dari" antara induk dan anak. Misalnya, pabrik berisi divisi, divisi berisi mesin, mesin berisi sensor.',
    factoryAnalogy:
      'Seperti folder di komputer: di dalam folder "Pabrik" ada folder "Air", dan di dalamnya lagi ada file "Filter RO-02".',
    whyItMatters:
      'Membuat peta bisa dibuka perlahan lapis demi lapis sehingga tidak langsung membingungkan.',
  },
  {
    id: 'GLO-12',
    term: 'Provenance (Asal-Usul & Bukti)',
    englishOrCode: 'Source Provenance',
    category: 'Graf & Ontologi',
    level: 'Menengah',
    simpleDefinition:
      'Catatan tentang dari sistem mana suatu informasi diambil, apakah data itu nyata dari alat, hasil hitungan, aturan referensi, atau masih simulasi.',
    factoryAnalogy:
      'Seperti label sumber berita: apakah ini hasil pengukuran langsung, perkiraan, atau contoh latihan?',
    whyItMatters:
      'Mencegah orang salah mengira angka simulasi sebagai laporan keuangan nyata.',
    relatedNodeId: 'DS-RO-TEL',
    relatedNodeLabel: 'Dataset Telemetri RO',
  },
  {
    id: 'GLO-13',
    term: 'Entity Resolution (Resolusi Konflik)',
    englishOrCode: 'Entity Resolution Ledger',
    category: 'Graf & Ontologi',
    level: 'Teknis',
    simpleDefinition:
      'Proses menyamakan catatan yang terlihat berbeda atau bentrok padahal sebenarnya membicarakan barang, mesin, atau kejadian yang sama.',
    factoryAnalogy:
      'Seperti saat mesin menulis jam "14:00" tetapi jam tangan operator mencatat "14:07". Kita perlu memastikan keduanya merujuk ke kejadian yang sama.',
    whyItMatters:
      'Tanpa ini, laporan antar departemen sering berselisih dan saling menyalahkan.',
    relatedNodeId: 'CONF-FIL-CLOCK',
    relatedNodeLabel: 'Konflik Jam Filling',
  },
  {
    id: 'GLO-14',
    term: 'Temporal Snapshot',
    englishOrCode: 'SNAP-2024 · SNAP-2025 · SNAP-2026',
    category: 'Graf & Ontologi',
    level: 'Menengah',
    simpleDefinition:
      'Fitur "mesin waktu" untuk melihat bentuk peta pabrik pada tahun sebelumnya (misal 2024) tanpa mengubah data tahun sekarang (2026).',
    factoryAnalogy:
      'Seperti membandingkan foto album keluarga tahun 2024 dan 2026 untuk melihat mesin mana yang sudah diganti.',
    whyItMatters:
      'Penting untuk audit sejarah dan memahami kapan suatu perubahan mulai memengaruhi performa.',
    relatedNodeId: 'M-RO-02',
    relatedNodeLabel: 'RO-02 (Punya Riwayat)',
  },
  {
    id: 'GLO-15',
    term: 'Subgraph Isolation',
    englishOrCode: 'Isolate Neighborhood',
    category: 'Graf & Ontologi',
    level: 'Dasar',
    simpleDefinition:
      'Mode fokus yang menyembunyikan ratusan titik lain agar layar hanya menampilkan titik yang dipilih beserta tetangga terdekatnya.',
    factoryAnalogy:
      'Seperti menyorot satu bagian ruangan dengan senter saat lampu utama dimatikan agar mata tidak pusing.',
    whyItMatters:
      'Memudahkan analisis masalah spesifik tanpa gangguan visual.',
  },

  // ── 3. Produksi & Air ──
  {
    id: 'GLO-16',
    term: 'AMDK',
    englishOrCode: 'Air Minum Dalam Kemasan',
    category: 'Produksi & Air',
    level: 'Dasar',
    simpleDefinition:
      'Industri pengolahan air baku yang dimurnikan, diuji aman untuk diminum, lalu dikemas ke dalam botol plastik kecil/sedang, gelas, atau galon 19 liter.',
    factoryAnalogy:
      'Contoh sehari-hari adalah botol air mineral yang kita beli di minimarket atau galon isi ulang resmi di rumah.',
    whyItMatters:
      'Produk ini langsung diminum manusia, sehingga standar kebersihan dan keamanannya sangat ketat.',
    relatedNodeId: 'DOM-WATER',
    relatedNodeLabel: 'Domain Pengolahan Air',
  },
  {
    id: 'GLO-17',
    term: 'RO (Reverse Osmosis)',
    englishOrCode: 'M-RO-01 / M-RO-02',
    category: 'Produksi & Air',
    level: 'Menengah',
    simpleDefinition:
      'Teknologi penyaringan air bertekanan tinggi menggunakan membran super halus yang menahan mineral berlebih, kotoran mikroskopis, dan kuman.',
    factoryAnalogy:
      'Bayangkan saringan teh yang lubangnya jutaan kali lebih kecil dari rambut: hanya air bersih yang bisa lewat, sisanya dibuang sebagai air reject.',
    whyItMatters:
      'Jika membran RO mulai mampet (fouling), listrik naik, air terbuang makin banyak, dan produksi bisa melambat.',
    relatedNodeId: 'M-RO-02',
    relatedNodeLabel: 'Mesin RO-02',
  },
  {
    id: 'GLO-18',
    term: 'ΔP (Delta P / Selisih Tekanan)',
    englishOrCode: 'Differential Pressure · bar',
    category: 'Produksi & Air',
    level: 'Menengah',
    simpleDefinition:
      'Perbedaan tekanan air sebelum masuk filter dan sesudah keluar filter. Makin besar selisihnya, makin tersumbat filter tersebut.',
    factoryAnalogy:
      'Seperti meniup sedotan: kalau sedotan bersih terasa ringan (ΔP kecil), kalau tersumbat ampas terasa berat sekali (ΔP tinggi).',
    whyItMatters:
      'Indikator paling awal untuk menjadwalkan pencucian membran sebelum mesin rusak atau berhenti mendadak.',
    relatedNodeId: 'VAR-RO2-DP',
    relatedNodeLabel: 'Variabel ΔP RO-02',
  },
  {
    id: 'GLO-19',
    term: 'Recovery Rate (Rasio Air Bersih)',
    englishOrCode: 'RO Recovery %',
    category: 'Produksi & Air',
    level: 'Menengah',
    simpleDefinition:
      'Persentase air baku yang berhasil menjadi air bersih layak minum dibanding total air yang masuk ke mesin RO.',
    factoryAnalogy:
      'Dari 100 liter air masuk, jika 75 liter jadi air minum dan 25 liter jadi air buangan/cuci, maka recovery rate-nya 75%.',
    whyItMatters:
      'Jika angka ini turun, pabrik membuang lebih banyak air dan biaya energi per botol ikut membengkak.',
    relatedNodeId: 'VAR-RO2-REC',
    relatedNodeLabel: 'Variabel Recovery RO-02',
  },
  {
    id: 'GLO-20',
    term: 'UV & Ozone (Ozonisasi)',
    englishOrCode: 'M-UVOZ-01',
    category: 'Produksi & Air',
    level: 'Menengah',
    simpleDefinition:
      'Tahap sterilisasi akhir tanpa panas berlebih: sinar UV melumpuhkan kuman, sedangkan gas ozon dalam takaran aman menjaga air tetap steril di dalam botol.',
    factoryAnalogy:
      'Seperti menjemur handuk di bawah sinar matahari terik untuk membunuh kuman, namun dilakukan di dalam pipa tertutup secara terkontrol.',
    whyItMatters:
      'Ozon terlalu rendah berisiko memicu bakteri; terlalu tinggi bisa memengaruhi rasa dan standar BPOM.',
    relatedNodeId: 'M-UVOZ-01',
    relatedNodeLabel: 'Unit UV / Ozone-01',
  },
  {
    id: 'GLO-21',
    term: 'Blow Molding (SBM) & Preform',
    englishOrCode: 'M-BLW-01 · Stretch Blow Molding',
    category: 'Produksi & Air',
    level: 'Menengah',
    simpleDefinition:
      'Proses membuat botol plastik di dalam pabrik: "preform" (tabung plastik mungil mirip tabung reaksi) dipanaskan lalu ditiup angin bertekanan tinggi hingga berbentuk botol.',
    factoryAnalogy:
      'Seperti meniup balon kaca kecil yang hangat di dalam cetakan besi hingga melebar pas mengikuti bentuk cetakan botol.',
    whyItMatters:
      'Jika ketebalan dinding botol tidak merata, botol bisa penyok saat ditumpuk di truk.',
    relatedNodeId: 'M-BLW-01',
    relatedNodeLabel: 'Mesin SBM-01',
  },
  {
    id: 'GLO-22',
    term: 'Filling & Capping',
    englishOrCode: 'M-FIL-01 · M-CAP-01',
    category: 'Produksi & Air',
    level: 'Dasar',
    simpleDefinition:
      'Tahap mengisi botol kosong dengan air murni di ruang bersih (cleanroom), lalu langsung memasang dan memutar tutup botol secara rapat.',
    factoryAnalogy:
      'Seperti mengisi botol minum di ruang bebas debu lalu mengencangkan tutupnya dengan alat pemutar otomatis.',
    whyItMatters:
      'Tutup yang terlalu longgar menyebabkan kebocoran/kontaminasi; terlalu kencang membuat konsumen susah membuka.',
    relatedNodeId: 'M-FIL-01',
    relatedNodeLabel: 'Mesin Filling FIL-01',
  },
  {
    id: 'GLO-23',
    term: 'CIP (Clean-in-Place)',
    englishOrCode: 'DS-CIP-LOG',
    category: 'Produksi & Air',
    level: 'Menengah',
    simpleDefinition:
      'Sistem pencucian pipa dan tangki dari dalam secara otomatis menggunakan sirkulasi air dan cairan pembersih khusus tanpa perlu membongkar mesin.',
    factoryAnalogy:
      'Seperti mesin cuci piring otomatis yang menyemprot bagian dalam pipa dan membilasnya hingga benar-benar bersih.',
    whyItMatters:
      'Wajib dilakukan berkala agar tidak ada kerak atau kuman tersembunyi di dalam pipa air minum.',
    relatedNodeId: 'DS-CIP-LOG',
    relatedNodeLabel: 'Log Pencucian CIP',
  },
  {
    id: 'GLO-24',
    term: 'Galon 19L (Returnable)',
    englishOrCode: 'DOM-GALLON · M-GLW-01',
    category: 'Produksi & Air',
    level: 'Dasar',
    simpleDefinition:
      'Lini khusus untuk galon pakai ulang: galon kosong dari pelanggan dijemput kembali, diperiksa kerusakan/baunya, dicuci luar-dalam, diisi ulang, lalu dikirim lagi.',
    factoryAnalogy:
      'Seperti botol kaca soda zaman dulu yang dikembalikan ke toko agar dicuci bersih di pabrik dan diisi ulang berkali-kali.',
    whyItMatters:
      'Butuh pengelolaan logistik balik (reverse logistics) agar stok galon kosong tidak sampai kurang.',
    relatedNodeId: 'M-GLW-01',
    relatedNodeLabel: 'Mesin Cuci Galon',
  },
  {
    id: 'GLO-25',
    term: 'Utilitas & Compressed Air',
    englishOrCode: 'SUB-AIR · SUB-PWR-COOL',
    category: 'Produksi & Air',
    level: 'Menengah',
    simpleDefinition:
      'Sistem pendukung pabrik seperti listrik, pendingin ruangan bersih (HVAC), dan udara bertekanan tinggi untuk meniup botol PET.',
    factoryAnalogy:
      'Seperti listrik, AC, dan pompa air di sebuah rumah: bukan produk yang dijual, tapi rumah tidak bisa berfungsi tanpanya.',
    whyItMatters:
      'Udara bertekanan yang bocor meski kecil sangat boros listrik selama 24 jam penuh.',
    relatedNodeId: 'SUB-AIR',
    relatedNodeLabel: 'Compressed Air Systems',
  },
  {
    id: 'GLO-26',
    term: 'WWTP (Pengolahan Air Limbah)',
    englishOrCode: 'SUB-WWTP',
    category: 'Produksi & Air',
    level: 'Menengah',
    simpleDefinition:
      'Unit yang menetralkan dan mengolah air bekas pencucian mesin/CIP serta sisa air RO agar aman saat dibuang ke lingkungan atau dipakai ulang untuk menyiram/toilet.',
    factoryAnalogy:
      'Seperti saringan penetral sabun dan kotoran sebelum air dialirkan kembali ke sungai agar tidak mencemari ikan dan tanaman.',
    whyItMatters:
      'Syarat hukum lingkungan (KLHK) dan tanggung jawab keberlanjutan perusahaan.',
    relatedNodeId: 'SUB-WWTP',
    relatedNodeLabel: 'Unit WWTP',
  },

  // ── 4. Otomasi & Sensor ──
  {
    id: 'GLO-27',
    term: 'PLC (Otak Mesin)',
    englishOrCode: 'Programmable Logic Controller · PLC-WT-01',
    category: 'Otomasi & Sensor',
    level: 'Teknis',
    simpleDefinition:
      'Komputer industri tangguh yang mengendalikan katup, pompa, dan motor mesin secara otomatis dalam hitungan milidetik.',
    factoryAnalogy:
      'Seperti refleks tubuh manusia: saat sensor mendeteksi tangki penuh, PLC langsung menutup keran tanpa menunggu perintah manusia.',
    whyItMatters:
      'Harus sangat aman dan tidak boleh sering di-restart karena bisa menghentikan seluruh lini pabrik.',
    relatedNodeId: 'PLC-WT-01',
    relatedNodeLabel: 'PLC-WT-01',
  },
  {
    id: 'GLO-28',
    term: 'SCADA (Ruang Kendali)',
    englishOrCode: 'Supervisory Control and Data Acquisition',
    category: 'Otomasi & Sensor',
    level: 'Menengah',
    simpleDefinition:
      'Layar pemantauan di ruang kontrol yang menampilkan kondisi seluruh mesin, level tangki, tekanan pipa, dan alarm peringatan secara langsung.',
    factoryAnalogy:
      'Seperti dashboard kokpit pesawat tempat pilot melihat kecepatan, bahan bakar, dan lampu peringatan dalam satu layar.',
    whyItMatters:
      'Membantu operator melihat masalah lebih dini sebelum mesin berhenti.',
  },
  {
    id: 'GLO-29',
    term: 'Historian (Mesin Perekam Waktu)',
    englishOrCode: 'OT Time-Series Historian',
    category: 'Otomasi & Sensor',
    level: 'Teknis',
    simpleDefinition:
      'Basis data khusus yang merekam ribuan angka sensor setiap detik selama bertahun-tahun agar bisa diputar ulang seperti grafik sejarah.',
    factoryAnalogy:
      'Seperti kotak hitam (black box) atau kamera CCTV angka yang mencatat setiap kenaikan tekanan dan suhu sepanjang waktu.',
    whyItMatters:
      'Tanpa Historian, tim teknis tidak bisa menyelidiki apa yang terjadi 5 menit sebelum mesin rusak.',
  },
  {
    id: 'GLO-30',
    term: 'Control Tag (Alamat Sensor)',
    englishOrCode: 'TAG-RO02-DP',
    category: 'Otomasi & Sensor',
    level: 'Teknis',
    simpleDefinition:
      'Kode unik untuk satu sinyal sensor tertentu di dalam mesin/PLC, misalnya sinyal tekanan masuk filter RO nomor 2.',
    factoryAnalogy:
      'Seperti nomor kamar di hotel: jika lampu nomor 204 berkedip, teknisi langsung tahu persis kamar mana yang harus dicek.',
    whyItMatters:
      'Menghubungkan alat fisik di pabrik dengan grafik dan analisis komputer.',
    relatedNodeId: 'TAG-RO02-DP',
    relatedNodeLabel: 'TAG-RO02-DP',
  },
  {
    id: 'GLO-31',
    term: 'Sensor / Instrumen',
    englishOrCode: 'INST-DP-RO02',
    category: 'Otomasi & Sensor',
    level: 'Dasar',
    simpleDefinition:
      'Alat ukur fisik yang dipasang di pipa atau mesin untuk membaca tekanan, suhu, laju aliran air, pH, atau kekeruhan.',
    factoryAnalogy:
      'Seperti termometer dan spidometer di motor: memberi tahu angka nyata yang sedang terjadi di dalam mesin.',
    whyItMatters:
      'Jika sensor belum dikalibrasi (akurasi melenceng), semua laporan dan alarm di atasnya ikut salah.',
    relatedNodeId: 'INST-DP-RO02',
    relatedNodeLabel: 'Sensor DPT-RO02',
  },
  {
    id: 'GLO-32',
    term: 'DMZ / Zone 3.5 & IEC 62443',
    englishOrCode: 'ZONE-DMZ-35 · Keamanan IT/OT',
    category: 'Otomasi & Sensor',
    level: 'Teknis',
    simpleDefinition:
      'Zona penyangga keamanan (seperti gerbang pemeriksaan ganda) yang memisahkan jaringan internet/kantor (IT) dari jaringan pengendali mesin pabrik (OT) sesuai standar IEC 62443.',
    factoryAnalogy:
      'Seperti pos satpam dan ruang tunggu tamu: orang luar tidak boleh langsung masuk ke ruang kendali listrik tanpa pemeriksaan ketat.',
    whyItMatters:
      'Mencegah serangan siber atau virus dari email kantor masuk dan mematikan mesin produksi.',
    relatedNodeId: 'ZONE-DMZ-35',
    relatedNodeLabel: 'Zone DMZ 3.5',
  },
  {
    id: 'GLO-33',
    term: 'MES (Sistem Eksekusi Pabrik)',
    englishOrCode: 'Manufacturing Execution System · TOOL-MES-FIL',
    category: 'Otomasi & Sensor',
    level: 'Menengah',
    simpleDefinition:
      'Perangkat lunak penghubung antara jadwal produksi dari kantor dan aktivitas nyata mesin di lantai pabrik (berapa botol jadi, berapa rusak, siapa operatornya).',
    factoryAnalogy:
      'Seperti mandor digital yang mencatat hasil kerja tiap shift detik demi detik.',
    whyItMatters:
      'Mengurangi kesalahan catat tangan di kertas dan mempercepat laporan hasil produksi.',
    relatedNodeId: 'TOOL-MES-FIL',
    relatedNodeLabel: 'TOOL-MES-FIL',
  },

  // ── 5. Kualitas & Kepatuhan ──
  {
    id: 'GLO-34',
    term: 'LIMS (Sistem Lab Kualitas)',
    englishOrCode: 'DS-LIMS-RES',
    category: 'Kualitas & Kepatuhan',
    level: 'Menengah',
    simpleDefinition:
      'Aplikasi khusus laboratorium untuk mencatat hasil uji air (pH, rasa, bakteri, mineral, kadar ozon) serta menentukan apakah suatu batch boleh dijual atau ditahan.',
    factoryAnalogy:
      'Seperti sistem rekam medis rumah sakit, tetapi pasiennya adalah setiap batch botol air minum.',
    whyItMatters:
      'Tanpa status "lulus uji" dari lab, produk tidak boleh keluar dari gudang.',
    relatedNodeId: 'DS-LIMS-RES',
    relatedNodeLabel: 'Dataset Hasil Lab',
  },
  {
    id: 'GLO-35',
    term: 'BPOM & Permenperin',
    englishOrCode: 'REG-BPOM · REG-PERMENPERIN',
    category: 'Kualitas & Kepatuhan',
    level: 'Dasar',
    simpleDefinition:
      'Aturan resmi pemerintah Indonesia (Badan Pengawas Obat dan Makanan serta Kementerian Perindustrian/SNI) yang wajib dipenuhi agar air minum aman dan legal diedarkan.',
    factoryAnalogy:
      'Seperti SIM dan uji kelayakan kendaraan: tanpa izin ini, mobil tidak boleh turun ke jalan raya.',
    whyItMatters:
      'Pelanggaran dapat memicu denda besar, pencabutan izin edar, atau penarikan produk.',
    relatedNodeId: 'REG-BPOM',
    relatedNodeLabel: 'Regulasi BPOM',
  },
  {
    id: 'GLO-36',
    term: 'UU PDP (Perlindungan Data Pribadi)',
    englishOrCode: 'REG-UU-PDP · POL-PDP-CUST',
    category: 'Kualitas & Kepatuhan',
    level: 'Dasar',
    simpleDefinition:
      'Undang-Undang Indonesia yang melarang perusahaan menyebarkan data pribadi (nama, nomor HP, alamat pelanggan atau gaji karyawan) sembarangan.',
    factoryAnalogy:
      'Seperti mengunci map identitas pribadi di brankas: tim pabrik hanya boleh melihat "botol batch X bocor", bukan nomor HP pribadi pelapornya.',
    whyItMatters:
      'Melindungi privasi konsumen & karyawan sekaligus menghindari sanksi hukum.',
    relatedNodeId: 'REG-UU-PDP',
    relatedNodeLabel: 'Regulasi UU PDP',
  },
  {
    id: 'GLO-37',
    term: 'Traceability & Recall (Penelusuran)',
    englishOrCode: 'RISK-RECALL',
    category: 'Kualitas & Kepatuhan',
    level: 'Dasar',
    simpleDefinition:
      'Kemampuan melacak perjalanan satu botol mundur ke palet, shift, mesin, hingga bahan baku asalnya. Recall adalah penarikan produk bermasalah dari pasar.',
    factoryAnalogy:
      'Seperti resi paket yang super lengkap: jika satu pelanggan komplain tutup rusak, pabrik tahu tepat 200 palet mana saja yang dibuat jam yang sama.',
    whyItMatters:
      'Penelusuran cepat membuat pabrik cukup menarik batch tertentu saja, bukan seluruh stok nasional.',
    relatedNodeId: 'RISK-RECALL',
    relatedNodeLabel: 'Risiko Recall',
  },
  {
    id: 'GLO-38',
    term: 'Cap Torque (Kekencangan Tutup)',
    englishOrCode: 'VAR-CAP-TORQUE · N·cm / lbf·in',
    category: 'Kualitas & Kepatuhan',
    level: 'Menengah',
    simpleDefinition:
      'Ukuran seberapa kuat gaya putar yang dibutuhkan untuk membuka atau menutup tutup botol plastik.',
    factoryAnalogy:
      'Seperti memutar tutup toples: kalau terlalu kendor air rembes di kardus, kalau terlalu keras pembeli kesusahan membukanya.',
    whyItMatters:
      'Salah satu penyebab paling umum kebocoran dan keluhan pelanggan saat pengiriman.',
    relatedNodeId: 'VAR-CAP-TORQUE',
    relatedNodeLabel: 'Variabel Torque Tutup',
  },
  {
    id: 'GLO-39',
    term: 'IQC & QA Hold (Karantina)',
    englishOrCode: 'Incoming QC · Quarantine Lock',
    category: 'Kualitas & Kepatuhan',
    level: 'Menengah',
    simpleDefinition:
      'IQC adalah pemeriksaan bahan yang baru datang dari pemasok (misal tutup atau botol preform). QA Hold adalah kunci status agar barang belum boleh dipakai atau dijual sebelum lolos uji.',
    factoryAnalogy:
      'Seperti petugas keamanan yang memeriksa barang kiriman di gerbang dan menahannya di ruang tunggu sebelum boleh masuk rumah.',
    whyItMatters:
      'Mencegah bahan cacat telanjur dipakai untuk memproduksi puluhan ribu botol.',
    relatedNodeId: 'DEPT-WH',
    relatedNodeLabel: 'Gudang & Karantina',
  },

  // ── 6. Kinerja & Statistik ──
  {
    id: 'GLO-40',
    term: 'OEE (Efektivitas Mesin)',
    englishOrCode: 'Overall Equipment Effectiveness · KPI-OEE',
    category: 'Kinerja & Statistik',
    level: 'Menengah',
    simpleDefinition:
      'Nilai rapor efisiensi mesin (0–100%) yang menggabungkan tiga hal: apakah mesin menyala tepat waktu, seberapa cepat berjalan, dan berapa persen botol yang mulus tanpa cacat.',
    factoryAnalogy:
      'Jika mobil taksi beroperasi 8 jam tapi 2 jam mogok, sering pelan karena macet, dan sempat salah jalan, maka OEE-nya turun drastis.',
    whyItMatters:
      'Membantu manajemen meningkatkan hasil produksi tanpa harus langsung membeli mesin baru.',
    relatedNodeId: 'KPI-OEE',
    relatedNodeLabel: 'KPI OEE',
  },
  {
    id: 'GLO-41',
    term: 'Microstop (Berhenti Sejenak)',
    englishOrCode: 'DS-MICROSTOP',
    category: 'Kinerja & Statistik',
    level: 'Menengah',
    simpleDefinition:
      'Gangguan super singkat (misal 15–60 detik) seperti botol jatuh atau label nyangkut yang sering tidak dicatat sebagai kerusakan besar, padahal terjadi puluhan kali sehari.',
    factoryAnalogy:
      'Seperti lampu merah 30 detik yang muncul 40 kali di jalan: masing-masing sebentar, tapi totalnya menyita waktu setengah jam.',
    whyItMatters:
      'Sering menjadi "pencuri" terbesar efisiensi pabrik yang tidak disadari laporan harian.',
    relatedNodeId: 'DS-MICROSTOP',
    relatedNodeLabel: 'Dataset Microstop',
  },
  {
    id: 'GLO-42',
    term: 'KPI (Indikator Kinerja Utama)',
    englishOrCode: 'Key Performance Indicator',
    category: 'Kinerja & Statistik',
    level: 'Dasar',
    simpleDefinition:
      'Angka ukuran penting untuk menilai apakah suatu tujuan perusahaan tercapai atau meleset, misalnya biaya per 1.000 botol atau ketepatan kirim.',
    factoryAnalogy:
      'Seperti nilai rapor utama siswa yang langsung menunjukkan apakah target semester sudah terpenuhi.',
    whyItMatters:
      'Memusatkan perhatian seluruh tim pada angka yang paling menentukan keberhasilan bisnis.',
    relatedNodeId: 'KPI-DQ-SCORE',
    relatedNodeLabel: 'KPI Skor Kualitas Data',
  },
  {
    id: 'GLO-43',
    term: 'Korelasi Pearson (r)',
    englishOrCode: 'Angka -1 sampai +1',
    category: 'Kinerja & Statistik',
    level: 'Teknis',
    simpleDefinition:
      'Angka yang menunjukkan apakah dua hal cenderung bergerak bersamaan. Dekat +1 berarti sama-sama naik; dekat -1 berarti satu naik satu turun; dekat 0 berarti tidak berkaitan.',
    factoryAnalogy:
      'Saat filter RO makin mampet (ΔP naik), hasil air bersih biasanya turun: hubungannya berlawanan kuat (mendekati -1).',
    whyItMatters:
      'Ingat: bergerak bersama belum tentu selalu sebab-akibat langsung, jadi tetap perlu bukti teknis.',
    relatedNodeId: 'VAR-RO2-DP',
    relatedNodeLabel: 'Contoh Korelasi ΔP',
  },
  {
    id: 'GLO-44',
    term: 'OTIF (Tepat Waktu & Lengkap)',
    englishOrCode: 'On-Time In-Full',
    category: 'Kinerja & Statistik',
    level: 'Menengah',
    simpleDefinition:
      'Ukuran seberapa sering pengiriman ke pelanggan tiba tepat pada jadwal yang dijanjikan DAN dengan jumlah botol/kardus yang lengkap.',
    factoryAnalogy:
      'Pesan 10 dus air untuk datang jam 09.00: kalau datang jam 09.00 tapi cuma 8 dus, berarti belum OTIF.',
    whyItMatters:
      'Toko modern/minimarket bisa mengenakan denda jika pengiriman sering terlambat atau kurang.',
    relatedNodeId: 'DEPT-LOG',
    relatedNodeLabel: 'Logistik & Armada',
  },
  {
    id: 'GLO-45',
    term: 'Water Balance Ratio',
    englishOrCode: 'KPI-WATER-RATIO · L/L',
    category: 'Kinerja & Statistik',
    level: 'Menengah',
    simpleDefinition:
      'Perbandingan total liter air baku yang dipakai pabrik untuk menghasilkan 1 liter air minum siap jual.',
    factoryAnalogy:
      'Jika butuh 1,35 liter air sumber untuk membuat 1 liter air dalam botol, maka selisih 0,35 liternya dipakai untuk cuci, bilas, dan buangan RO.',
    whyItMatters:
      'Makin dekat ke 1,0 artinya pabrik makin hemat air dan ramah lingkungan.',
    relatedNodeId: 'KPI-WATER-RATIO',
    relatedNodeLabel: 'KPI Water Ratio',
  },

  // ── 7. Keuangan & Bisnis ──
  {
    id: 'GLO-46',
    term: 'COGS / HPP (Harga Pokok Produksi)',
    englishOrCode: 'Cost of Goods Sold · DS-FIN-COST',
    category: 'Keuangan & Bisnis',
    level: 'Dasar',
    simpleDefinition:
      'Total biaya langsung yang habis dipakai untuk membuat produk: air, listrik, botol plastik, tutup, label, kardus, upah operator, dan perawatan mesin.',
    factoryAnalogy:
      'Saat jualan es teh Rp5.000, jika biaya teh, gula, es, gelas, dan sedotan Rp3.000, maka Rp3.000 itulah HPP-nya.',
    whyItMatters:
      'Jika HPP naik diam-diam karena boros listrik atau botol rusak, laba perusahaan bisa hilang meski penjualan ramai.',
    relatedNodeId: 'DS-FIN-COST',
    relatedNodeLabel: 'Dataset Biaya Produksi',
  },
  {
    id: 'GLO-47',
    term: 'Gross Margin (Margin Kotor)',
    englishOrCode: 'GM %',
    category: 'Keuangan & Bisnis',
    level: 'Dasar',
    simpleDefinition:
      'Sisa persentase pendapatan setelah dikurangi biaya langsung pembuatan produk (HPP). Uang inilah yang dipakai membayar biaya kantor, pajak, dan menjadi keuntungan.',
    factoryAnalogy:
      'Jual Rp10.000, modal langsung Rp7.000, sisa Rp3.000 — artinya gross margin Anda 30%.',
    whyItMatters:
      'Menjadi penentu apakah suatu ukuran botol atau galon benar-benar menguntungkan untuk diproduksi.',
    relatedNodeId: 'DEPT-FIN',
    relatedNodeLabel: 'Keuangan & Biaya',
  },
  {
    id: 'GLO-48',
    term: 'Cost per 1,000 Botol',
    englishOrCode: 'KPI-COST-1K · IDR / 1k',
    category: 'Keuangan & Bisnis',
    level: 'Menengah',
    simpleDefinition:
      'Biaya total untuk menghasilkan setiap seribu unit botol/kemasan. Dipakai agar biaya produksi mudah dibandingkan antar bulan dan antar lini mesin.',
    factoryAnalogy:
      'Alih-alih bingung menghitung biaya 0,3 rupiah tambahan per botol, pabrik mengukurnya per 1.000 botol agar selisihnya jelas.',
    whyItMatters:
      'Memudahkan evaluasi langsung antara pemborosan listrik/scrap dengan keuntungan perusahaan.',
    relatedNodeId: 'KPI-COST-1K',
    relatedNodeLabel: 'KPI Biaya/1k Botol',
  },
  {
    id: 'GLO-49',
    term: 'ERP, General Ledger & CapEx',
    englishOrCode: 'TOOL-ERP-FICO · TXN-GL-COST · DEC-EXEC-CAPEX',
    category: 'Keuangan & Bisnis',
    level: 'Menengah',
    simpleDefinition:
      'ERP adalah aplikasi utama pencatatan bisnis (beli, jual, stok, uang). General Ledger adalah buku besar akuntansi. CapEx adalah belanja modal besar untuk aset jangka panjang seperti mesin baru.',
    factoryAnalogy:
      'ERP adalah buku kas & inventaris pusat; CapEx itu seperti memutuskan membeli mobil baru (investasi bertahun-tahun), bukan uang bensin harian.',
    whyItMatters:
      'Catatan: pada platform konseptual ini, angka keuangan masih simulasi edukatif dan belum terhubung ke sistem ERP asli.',
    relatedNodeId: 'DEC-EXEC-CAPEX',
    relatedNodeLabel: 'Keputusan CapEx',
  },
  {
    id: 'GLO-50',
    term: 'SKU & FEFO / FIFO',
    englishOrCode: 'Stock Keeping Unit · First Expired First Out',
    category: 'Keuangan & Bisnis',
    level: 'Dasar',
    simpleDefinition:
      'SKU adalah kode unik untuk tiap jenis & ukuran produk (misal botol 600ml dus isi 24 vs galon 19L). FEFO artinya barang yang paling dekat masa kedaluwarsa harus keluar gudang lebih dulu.',
    factoryAnalogy:
      'Seperti menaruh susu baru di rak belakang minimarket supaya susu yang lebih lama di depan terjual duluan dan tidak basi.',
    whyItMatters:
      'Mencegah penumpukan barang kedaluwarsa di gudang dan salah kirim ukuran produk.',
    relatedNodeId: 'DEPT-WH',
    relatedNodeLabel: 'Gudang & Kontrol Stok',
  },

  // ── 8. Tata Kelola Data ──
  {
    id: 'GLO-51',
    term: 'Data Sovereignty (Kedaulatan Data)',
    englishOrCode: 'DEPT-DATA · POL-OT-DATA',
    category: 'Tata Kelola Data',
    level: 'Menengah',
    simpleDefinition:
      'Hak dan kendali penuh perusahaan atas datanya sendiri: di mana data disimpan, siapa boleh melihat, bagaimana kualitasnya dijaga, dan tidak bergantung membabi-buta pada vendor luar.',
    factoryAnalogy:
      'Seperti memiliki kunci brankas resep keluarga sendiri: Anda boleh mengizinkan koki tertentu melihatnya, tapi Anda tetap pemegang kendali utamanya.',
    whyItMatters:
      'Data operasional adalah aset strategis; tanpa kedaulatan, pabrik kehilangan kemampuan mengambil keputusan mandiri.',
    relatedNodeId: 'DEPT-DATA',
    relatedNodeLabel: 'Data & Sovereignty',
  },
  {
    id: 'GLO-52',
    term: 'Data Owner & Data Steward',
    englishOrCode: 'OWN-PLANT · STW-DATA-ENG',
    category: 'Tata Kelola Data',
    level: 'Menengah',
    simpleDefinition:
      'Data Owner adalah pimpinan bisnis yang bertanggung jawab penuh atas keputusan & akses sebuah data. Data Steward adalah petugas teknis yang menjaga kerapian, kamus, dan kualitas harian data tersebut.',
    factoryAnalogy:
      'Data Owner seperti Kepala Perpustakaan (penentu aturan pinjam), sedangkan Data Steward seperti Pustakawan (yang merapikan rak dan kode buku setiap hari).',
    whyItMatters:
      'Mencegah kondisi "semua orang memakai data, tapi tidak ada yang merasa bertanggung jawab saat datanya rusak".',
    relatedNodeId: 'OWN-PLANT',
    relatedNodeLabel: 'Data Owner Pabrik',
  },
  {
    id: 'GLO-53',
    term: 'Messy Data vs Canonical Data',
    englishOrCode: 'RAW-FIL-PAPERLOG → CAN-FIL-VOL',
    category: 'Tata Kelola Data',
    level: 'Dasar',
    simpleDefinition:
      'Messy data adalah data mentah yang masih berantakan (catatan kertas, file Excel manual, jam tidak sinkron). Canonical data adalah versi bersih, terstandar, dan sudah siap dipakai bersama.',
    factoryAnalogy:
      'Messy data seperti coretan nota belanja di saku; canonical data seperti tabel pembukuan rapi yang sudah dicek totalnya.',
    whyItMatters:
      'Platform ini sengaja memperlihatkan data berantakan agar manajemen paham masalah asli di lapangan sebelum membuat dashboard.',
    relatedNodeId: 'RAW-FIL-PAPERLOG',
    relatedNodeLabel: 'Contoh Kertas Log Mentah',
  },
  {
    id: 'GLO-54',
    term: 'Data Quality Score & Internal Audit',
    englishOrCode: 'KPI-DQ-SCORE · DEPT-AUDIT',
    category: 'Tata Kelola Data',
    level: 'Menengah',
    simpleDefinition:
      'Data Quality Score adalah nilai kesehatan data (lengkap, tepat waktu, valid, tidak dobel). Internal Audit adalah tim independen yang memeriksa apakah aturan keuangan, keamanan, dan data benar-benar dipatuhi.',
    factoryAnalogy:
      'Seperti pemeriksaan kesehatan tahunan + pemeriksa independen yang memastikan tim tidak menilai dirinya sendiri dengan curang.',
    whyItMatters:
      'Dashboard yang cantik tetapi memakai data buruk justru menyesatkan keputusan pimpinan.',
    relatedNodeId: 'DEPT-AUDIT',
    relatedNodeLabel: 'Internal Audit',
  },
];
