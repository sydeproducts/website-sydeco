export const craStats = [
  { figure: "80%", caption: "HEMAT WAKTU REVIEW", source: "CONTRACT RISK ANALYZER" },
  { figure: "< 5 min", caption: "ANALISIS LENGKAP", source: "CONTRACT RISK ANALYZER" },
  { figure: "Multi", caption: "DUKUNGAN BAHASA", source: "CONTRACT RISK ANALYZER" },
];

export const craFindings = [
  { type: "Klausul Hilang", count: "3", verdict: "flagged" as const },
  { type: "Klausul Berbahaya", count: "2", verdict: "blocked" as const },
  { type: "Klausul Aman", count: "18", verdict: "pass" as const },
];

export const craCapabilities = [
  {
    num: "01",
    title: "Upload Kontrak",
    description:
      "Unggah dokumen kontrak dalam format PDF atau DOCX. Sistem memproses dokumen secara otomatis tanpa konfigurasi manual.",
  },
  {
    num: "02",
    title: "Risk Score Otomatis",
    description:
      "Dapatkan skor risiko keseluruhan kontrak secara otomatis. Skor mencerminkan tingkat risiko hukum berdasarkan analisis mendalam.",
  },
  {
    num: "03",
    title: "Klausul Hilang",
    description:
      "Identifikasi klausul penting yang tidak ada dalam kontrak. Sistem mendeteksi elemen wajib yang seharusnya tercantum namun tidak ditemukan.",
  },
  {
    num: "04",
    title: "Klausul Berbahaya & Abusif",
    description:
      "Deteksi klausul yang berpotensi merugikan atau tidak adil. AI mengenali pola klausul berbahaya dan abusif yang merugikan salah satu pihak.",
  },
  {
    num: "05",
    title: "Laporan PDF",
    description:
      "Hasilkan laporan analisis lengkap dalam format PDF yang siap digunakan. Laporan mencakup ringkasan risiko, temuan detail, dan rekomendasi.",
  },
  {
    num: "06",
    title: "Multi-Bahasa",
    description:
      "Mendukung analisis kontrak dalam berbagai bahasa. Sistem dapat memproses dokumen dalam Bahasa Indonesia, Inggris, dan bahasa lainnya.",
  },
];

export const craUseCases = [
  {
    sector: "Firma Hukum",
    description:
      "Review kontrak klien lebih cepat dengan deteksi klausul bermasalah secara otomatis.",
  },
  {
    sector: "Tim Pengadaan",
    description:
      "Validasi kontrak vendor dan supplier sebelum penandatanganan untuk meminimalisir risiko.",
  },
  {
    sector: "Manajemen Risiko",
    description:
      "Pemantauan portofolio kontrak perusahaan untuk identifikasi paparan risiko secara proaktif.",
  },
  {
    sector: "Pemerintahan",
    description:
      "Analisis kontrak pengadaan publik dengan standar kepatuhan regulasi yang ketat.",
  },
];

export const craPricingPlans = [
  {
    name: "Starter",
    price: "Rp 250.000",
    period: "/ bulan",
    description:
      "Ideal untuk individu dan tim kecil yang mulai menggunakan analisis kontrak berbasis AI.",
    features: [
      "Hingga 10 kontrak/bulan",
      "Risk Score otomatis",
      "Deteksi klausul hilang",
      "Deteksi klausul berbahaya",
      "Laporan PDF standar",
      "Dukungan Bahasa Indonesia & Inggris",
    ],
    highlight: false,
    badge: null,
    cta: "Mulai Sekarang",
  },
  {
    name: "Professional",
    price: "Rp 500.000",
    period: "/ bulan",
    description:
      "Untuk firma hukum, tim pengadaan, dan organisasi yang membutuhkan analisis kontrak intensif.",
    features: [
      "Kontrak tidak terbatas",
      "Risk Score otomatis",
      "Deteksi semua jenis klausul bermasalah",
      "Laporan PDF premium + detail",
      "Analisis yurisdiksi & regulasi",
      "Dukungan multi-bahasa penuh",
      "Batch processing (review massal)",
      "Prioritas dukungan teknis",
    ],
    highlight: true,
    badge: "Paling Populer",
    cta: "Pilih Professional",
  },
];

export const craSpecs = [
  { label: "Format Input", value: "PDF, DOCX" },
  { label: "Format Output", value: "Laporan PDF" },
  { label: "Bahasa Didukung", value: "Multi-Bahasa" },
  { label: "Mode Pemrosesan", value: "Online & Offline" },
  { label: "Risk Scoring", value: "Otomatis (AI)" },
  { label: "Deployment", value: "On-Prem / Cloud" },
  { label: "Analisis Batch", value: "Didukung (Paket Pro)" },
  { label: "Keamanan Data", value: "Enkripsi End-to-End" },
];
