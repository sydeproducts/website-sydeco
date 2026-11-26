export interface MiniFWSector {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  longDescription: string;
  features: string[];
  benefits: string[];
  presentationUrl: string;
}

export const miniFwStats = [
  { figure: "6", caption: "SEKTOR DIDUKUNG", source: "MINIFW-AI" },
  { figure: "99.9%", caption: "AKURASI DETEKSI", source: "MINIFW-AI" },
  { figure: "5 Gbps", caption: "THROUGHPUT", source: "MINIFW-AI" },
  { figure: "< 1 Jam", caption: "DEPLOYMENT", source: "MINIFW-AI" },
];

export const miniFwSpecs = [
  { label: "Throughput", value: "5 Gbps" },
  { label: "Concurrent Sessions", value: "250,000" },
  { label: "VPN Tunnels", value: "1,000" },
  { label: "Form Factor", value: "Desktop / 1U" },
  { label: "High Availability", value: "Active/Passive" },
  { label: "AI Engine", value: "Integrated" },
  { label: "Monitoring", value: "Real-time" },
  { label: "Support", value: "24/7 SOC Ready" },
];

export const miniFwSectors: MiniFWSector[] = [
  {
    id: "hospital",
    name: "Hospital",
    slug: "mini-fw-ai-hospital",
    tagline: "Healthcare-Grade Network Security",
    description:
      "Proteksi jaringan klinis dan perangkat medis terhubung dengan MiniFW-AI edisi rumah sakit.",
    longDescription:
      "MiniFW-AI Hospital melindungi jaringan klinis dan perangkat yang terhubung, menggabungkan kontrol siap-HIPAA dengan deteksi anomali berbasis AI untuk menjaga data pasien dan alur kerja rumah sakit tetap aman.",
    features: [
      "Perlindungan data pasien (HIPAA-ready)",
      "Segmentasi jaringan perangkat medis (IoMT)",
      "Deteksi anomali AI untuk ancaman internal",
      "Pemantauan jaringan real-time dengan peringatan",
      "Deep Packet Inspection dengan preset sektor",
      "VPN dan keamanan akses jarak jauh",
      "Pusat Operasi Keamanan 24/7",
      "Deployment mudah dengan setup terpandu",
    ],
    benefits: [
      "Melindungi data pasien dari akses tidak sah",
      "Deteksi ancaman pada perangkat medis terhubung",
      "Kepatuhan regulasi kesehatan otomatis",
      "Pemulihan cepat dari insiden keamanan",
    ],
    presentationUrl: "/products/MiniFW-AI_Hospitals.pdf",
  },
  {
    id: "financial",
    name: "Financial",
    slug: "mini-fw-ai-financial",
    tagline: "Banking-Grade Protection",
    description:
      "Perlindungan tingkat perbankan dengan template untuk jaringan cabang, ATM, dan sistem back-office.",
    longDescription:
      "MiniFW-AI Financial menghadirkan perlindungan setingkat bank dengan template untuk jaringan cabang, ATM, dan sistem back-office, memadukan kontrol kepatuhan ketat dengan deteksi anomali berbasis AI untuk respons insiden lebih cepat.",
    features: [
      "Template kepatuhan perbankan (OJK, PCI-DSS)",
      "Perlindungan jaringan ATM dan POS",
      "Deteksi anomali transaksi berbasis AI",
      "Pemantauan jaringan real-time dengan peringatan",
      "Deep Packet Inspection dengan preset keuangan",
      "VPN dan keamanan akses jarak jauh",
      "Pusat Operasi Keamanan 24/7",
      "Deployment mudah dengan setup terpandu",
    ],
    benefits: [
      "Kepatuhan regulasi keuangan otomatis",
      "Mencegah penipuan dan serangan siber finansial",
      "Melindungi transaksi ATM dan digital banking",
      "Visibilitas penuh atas lalu lintas jaringan cabang",
    ],
    presentationUrl: "/products/MiniFW-AI_Financial.pdf",
  },
  {
    id: "legal",
    name: "Legal",
    slug: "mini-fw-ai-legal",
    tagline: "Document-Centric Protection",
    description:
      "Firewall untuk firma hukum dengan perlindungan berpusat pada dokumen dan pemantauan kepatuhan AI.",
    longDescription:
      "MiniFW-AI Legal membantu firma melindungi materi rahasia dan alur kerja e-discovery dengan template kebijakan untuk operasi hukum dan AI yang mendeteksi pergerakan data mencurigakan sejak dini.",
    features: [
      "Perlindungan dokumen rahasia klien",
      "Template kebijakan operasional hukum",
      "Deteksi AI atas pergerakan data mencurigakan",
      "Pemantauan jaringan real-time dengan peringatan",
      "Deep Packet Inspection untuk aset e-discovery",
      "VPN dan keamanan akses jarak jauh",
      "Pusat Operasi Keamanan 24/7",
      "Deployment mudah dengan setup terpandu",
    ],
    benefits: [
      "Kerahasiaan dokumen klien terjaga",
      "Deteksi dini kebocoran data hukum",
      "Kepatuhan regulasi perlindungan data",
      "Operasional firma yang aman dan efisien",
    ],
    presentationUrl: "/products/MiniFW-AI_Legal.pdf",
  },
  {
    id: "government",
    name: "Government",
    slug: "mini-fw-ai-government",
    tagline: "Zero-Trust Government Security",
    description:
      "Segmentasi aman untuk kantor dan layanan pemerintah dengan kontrol akses ketat berbasis zero-trust.",
    longDescription:
      "MiniFW-AI Government menyediakan segmentasi aman untuk kantor dan layanan pemerintah, menerapkan kontrol akses ketat sementara AI memantau pola lalu lintas untuk mendeteksi ancaman internal dan eksternal secara real-time.",
    features: [
      "Segmentasi jaringan instansi pemerintah",
      "Kebijakan zero-trust untuk akses data negara",
      "Deteksi ancaman internal berbasis AI",
      "Pemantauan jaringan real-time dengan peringatan",
      "Deep Packet Inspection dengan preset pemerintah",
      "VPN dan keamanan akses jarak jauh",
      "Pusat Operasi Keamanan 24/7",
      "Deployment mudah dengan setup terpandu",
    ],
    benefits: [
      "Perlindungan data negara dari serangan siber",
      "Visibilitas penuh atas aktivitas jaringan instansi",
      "Kepatuhan regulasi keamanan siber pemerintah",
      "Respons cepat terhadap ancaman insider",
    ],
    presentationUrl: "/products/MiniFW-AI_Government.pdf",
  },
  {
    id: "schools",
    name: "Schools",
    slug: "mini-fw-ai-school",
    tagline: "Safe Learning Networks",
    description:
      "Firewall edisi pendidikan untuk sekolah dan universitas dengan kebijakan aman ruang kelas dan analisis perilaku AI.",
    longDescription:
      "MiniFW-AI School mengamankan jaringan pembelajaran dengan profil untuk lab, ruang kelas, dan Wi-Fi tamu, sementara AI memantau perilaku lalu lintas untuk memblokir ancaman tanpa memperlambat guru atau siswa.",
    features: [
      "Kebijakan jaringan aman untuk lab & kelas",
      "Pemfilteran konten untuk lingkungan belajar",
      "Pemisahan jaringan tamu (Wi-Fi siswa)",
      "Pemantauan jaringan real-time dengan peringatan",
      "Deep Packet Inspection dengan preset sekolah",
      "VPN dan keamanan akses jarak jauh",
      "Pusat Operasi Keamanan 24/7",
      "Deployment mudah dengan setup terpandu",
    ],
    benefits: [
      "Lingkungan belajar digital yang aman",
      "Pemblokiran konten tidak pantas secara otomatis",
      "Melindungi data siswa dan staf pengajar",
      "Mudah dikelola oleh tim IT sekolah",
    ],
    presentationUrl: "/products/MiniFW-AI_Schools.pdf",
  },
  {
    id: "establishments",
    name: "Establishments",
    slug: "mini-fw-ai-establishments",
    tagline: "Retail, Hotel & Campus Security",
    description:
      "MiniFW-AI untuk toko, hotel, dan kampus dengan preset siap-pakai dan deteksi ancaman AI.",
    longDescription:
      "MiniFW-AI Establishments hadir dengan preset untuk lingkungan ritel, perhotelan, dan kampus, menggabungkan firewall setingkat Archangel dengan analisis perilaku lalu lintas berbasis AI untuk menjaga tamu dan staf tetap aman tanpa setup yang rumit.",
    features: [
      "Preset firewall untuk ritel, hotel & kampus",
      "Perlindungan jaringan tamu dan karyawan",
      "Analisis perilaku lalu lintas berbasis AI",
      "Pemantauan jaringan real-time dengan peringatan",
      "Deep Packet Inspection dengan preset sektor",
      "VPN dan keamanan akses jarak jauh",
      "Pusat Operasi Keamanan 24/7",
      "Deployment mudah dengan setup terpandu",
    ],
    benefits: [
      "Proteksi jaringan tamu tanpa konfigurasi rumit",
      "Deteksi ancaman AI untuk semua jenis establishments",
      "Setup cepat tanpa tim IT khusus",
      "Skalabilitas untuk toko kecil hingga kampus besar",
    ],
    presentationUrl: "/products/MiniFW-AI_Establishments.pdf",
  },
];
