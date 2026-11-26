export type MiniFwLocale = "en" | "fr" | "id";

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

export interface MiniFwCopy {
  badge: string;
  bySydeco: string;
  heroLead: string;
  primaryCta: string;
  secondaryCta: string;
  plateCaption: string;
  stats: { figure: string; caption: string; source: string }[];
  selectorTitle: string;
  selectorLead: string;
  tablistLabel: string;
  featuresHead: string;
  benefitsHead: string;
  contactCta: string;
  productDetailLink: string;
  specsHead: string;
  downloadPresentationPrefix: string;
  allEditionsTitle: string;
  allEditionsLead: string;
  viewDetails: string;
  productPageLink: string;
  sectors: MiniFWSector[];
}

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

const miniFwCopy: Record<MiniFwLocale, MiniFwCopy> = {
  en: {
    badge: "Next-Gen Firewall",
    bySydeco: "by Sydeco",
    heroLead:
      "AI-powered firewalls built for regulated sectors. From hospitals to schools, MiniFW-AI ships with preconfigured security policies, real-time behavioral inspection, and sovereign on-premise protection.",
    primaryCta: "Request a demo",
    secondaryCta: "View all products",
    plateCaption: "6 Sector Editions · Ready-to-Deploy Policy Presets",
    stats: [
      { figure: "6", caption: "SECTORS SUPPORTED", source: "MINIFW-AI" },
      { figure: "99.9%", caption: "DETECTION ACCURACY", source: "MINIFW-AI" },
      { figure: "5 Gbps", caption: "THROUGHPUT", source: "MINIFW-AI" },
      { figure: "< 1 hr", caption: "DEPLOYMENT", source: "MINIFW-AI" },
    ],
    selectorTitle: "Choose your sector",
    selectorLead:
      "MiniFW-AI ships in six sector-tuned editions, each preconfigured with policies tailored to your operational and compliance environment.",
    tablistLabel: "MiniFW-AI sectors",
    featuresHead: "Key capabilities",
    benefitsHead: "Operational benefits",
    contactCta: "Request a demo",
    productDetailLink: "Product datasheet",
    specsHead: "Technical specifications",
    downloadPresentationPrefix: "Download presentation:",
    allEditionsTitle: "All MiniFW-AI editions",
    allEditionsLead:
      "Every MiniFW-AI edition is purpose-built for its sector's network topology and compliance requirements.",
    viewDetails: "Inspect edition",
    productPageLink: "Product page",
    sectors: [
      {
        id: "hospital",
        name: "Hospital",
        slug: "mini-fw-ai-hospital",
        tagline: "Healthcare-Grade Network Security",
        description:
          "Clinical network and connected medical device protection tailored for hospitals.",
        longDescription:
          "MiniFW-AI Hospital secures clinical networks and connected medical devices, combining HIPAA-ready controls with local AI anomaly detection to keep patient records and care workflows uninterrupted.",
        features: [
          "Patient data protection (HIPAA-ready)",
          "Connected medical device segmentation (IoMT)",
          "AI anomaly detection for insider threats",
          "Real-time network telemetry and alerting",
          "Deep Packet Inspection with clinical presets",
          "Encrypted VPN and remote access controls",
          "24/7 SOC integration ready",
          "Guided on-premise deployment",
        ],
        benefits: [
          "Protects patient records from unauthorized access",
          "Detects anomalous behavior on connected medical devices",
          "Supports healthcare regulatory compliance",
          "Enables rapid containment of clinical network incidents",
        ],
        presentationUrl: "/products/MiniFW-AI_Hospitals.pdf",
      },
      {
        id: "financial",
        name: "Financial",
        slug: "mini-fw-ai-financial",
        tagline: "Banking-Grade Protection",
        description:
          "Banking-grade firewall presets for branch networks, ATMs, and back-office systems.",
        longDescription:
          "MiniFW-AI Financial delivers banking-grade protection with templates for branch networks, ATM fleets, and back-office environments, pairing strict compliance controls with AI behavioral detection.",
        features: [
          "Banking compliance templates (OJK, PCI-DSS)",
          "ATM and POS network isolation",
          "AI-assisted transaction anomaly detection",
          "Real-time network telemetry and alerting",
          "Deep Packet Inspection with financial presets",
          "Encrypted VPN and branch tunnel security",
          "24/7 SOC integration ready",
          "Guided on-premise deployment",
        ],
        benefits: [
          "Streamlines financial regulatory compliance",
          "Helps prevent fraud and lateral movement",
          "Protects ATM and digital banking links",
          "Provides full visibility across branch traffic",
        ],
        presentationUrl: "/products/MiniFW-AI_Financial.pdf",
      },
      {
        id: "legal",
        name: "Legal",
        slug: "mini-fw-ai-legal",
        tagline: "Document-Centric Protection",
        description:
          "Confidentiality-first firewalling for law firms, case repositories, and e-discovery.",
        longDescription:
          "MiniFW-AI Legal helps law firms protect privileged client files and e-discovery workflows with policy templates for legal operations and AI monitoring that spots unusual data movement early.",
        features: [
          "Confidential client matter isolation",
          "Policy presets for legal operations",
          "AI detection of anomalous data exfiltration",
          "Real-time network telemetry and alerting",
          "Deep Packet Inspection for e-discovery assets",
          "Encrypted VPN for partner and counsel access",
          "24/7 SOC integration ready",
          "Guided on-premise deployment",
        ],
        benefits: [
          "Preserves attorney-client confidentiality",
          "Detects potential legal data leaks early",
          "Supports data protection compliance audits",
          "Keeps firm operations responsive and secure",
        ],
        presentationUrl: "/products/MiniFW-AI_Legal.pdf",
      },
      {
        id: "government",
        name: "Government",
        slug: "mini-fw-ai-government",
        tagline: "Zero-Trust Government Security",
        description:
          "Zero-trust network segmentation for government offices and sovereign public services.",
        longDescription:
          "MiniFW-AI Government enforces strict network segmentation for public agencies and ministries, applying zero-trust access boundaries while local AI monitors traffic for internal and external threats.",
        features: [
          "Agency and ministry network segmentation",
          "Zero-trust access policies for public records",
          "AI-driven insider threat detection",
          "Real-time network telemetry and alerting",
          "Deep Packet Inspection with public-sector presets",
          "Encrypted site-to-site VPN tunnels",
          "24/7 SOC integration ready",
          "Guided on-premise deployment",
        ],
        benefits: [
          "Safeguards sovereign public-sector records",
          "Delivers full visibility across agency traffic",
          "Supports national cybersecurity compliance",
          "Accelerates containment of insider anomalies",
        ],
        presentationUrl: "/products/MiniFW-AI_Government.pdf",
      },
      {
        id: "school",
        name: "School",
        slug: "mini-fw-ai-school",
        tagline: "Safe Learning Networks",
        description:
          "Education firewall edition with profiles for labs, classrooms, and campus guest Wi-Fi.",
        longDescription:
          "MiniFW-AI School secures learning networks with separate profiles for computer labs, classrooms, and guest Wi-Fi while AI behavioral inspection blocks threats without slowing faculty or students.",
        features: [
          "Safe profiles for labs and classrooms",
          "Content filtering for learning environments",
          "Student and guest Wi-Fi isolation",
          "Real-time network telemetry and alerting",
          "Deep Packet Inspection with campus presets",
          "Encrypted remote access for staff",
          "24/7 SOC integration ready",
          "Guided on-premise deployment",
        ],
        benefits: [
          "Maintains a safe digital learning environment",
          "Blocks inappropriate and malicious traffic automatically",
          "Protects student and faculty records",
          "Simple day-to-day administration for school IT",
        ],
        presentationUrl: "/products/MiniFW-AI_Schools.pdf",
      },
      {
        id: "establishments",
        name: "Establishments",
        slug: "mini-fw-ai-establishments",
        tagline: "Retail, Hotel & Campus Security",
        description:
          "Ready-to-deploy firewall presets for stores, hotels, and multi-site establishments.",
        longDescription:
          "MiniFW-AI Establishments ships with presets for retail, hospitality, and multi-building campuses, pairing Archangel-grade inspection with AI traffic analysis to protect guests and staff without complex setup.",
        features: [
          "Presets for retail, hotels, and campuses",
          "Guest and employee network separation",
          "AI-assisted traffic behavior analysis",
          "Real-time network telemetry and alerting",
          "Deep Packet Inspection with hospitality presets",
          "Encrypted VPN for multi-branch sites",
          "24/7 SOC integration ready",
          "Guided on-premise deployment",
        ],
        benefits: [
          "Secures guest Wi-Fi without manual rule tuning",
          "Detects anomalous traffic across every branch",
          "Rapid rollout without dedicated security staff",
          "Scales from single storefronts to large campuses",
        ],
        presentationUrl: "/products/MiniFW-AI_Establishments.pdf",
      },
    ],
  },
  fr: {
    badge: "Pare-feu Nouvelle Génération",
    bySydeco: "par Sydeco",
    heroLead:
      "Pare-feu assistés par IA conçus pour les secteurs réglementés. Des hôpitaux aux établissements scolaires, MiniFW-AI intègre des politiques préconfigurées et une analyse comportementale en temps réel.",
    primaryCta: "Demander une démo",
    secondaryCta: "Voir tous les produits",
    plateCaption: "6 Éditions Sectorielles · Politiques Prêtes au Déploiement",
    stats: [
      { figure: "6", caption: "SECTEURS COUVERTS", source: "MINIFW-AI" },
      { figure: "99.9%", caption: "PRÉCISION DE DÉTECTION", source: "MINIFW-AI" },
      { figure: "5 Gbps", caption: "DÉBIT", source: "MINIFW-AI" },
      { figure: "< 1 h", caption: "DÉPLOIEMENT", source: "MINIFW-AI" },
    ],
    selectorTitle: "Choisissez votre secteur",
    selectorLead:
      "MiniFW-AI est décliné en six éditions sectorielles dotées de règles adaptées aux contraintes réglementaires de votre organisation.",
    tablistLabel: "Secteurs MiniFW-AI",
    featuresHead: "Capacités clés",
    benefitsHead: "Bénéfices opérationnels",
    contactCta: "Demander une démo",
    productDetailLink: "Fiche technique",
    specsHead: "Spécifications techniques",
    downloadPresentationPrefix: "Télécharger la présentation :",
    allEditionsTitle: "Toutes les éditions MiniFW-AI",
    allEditionsLead:
      "Chaque édition MiniFW-AI est calibrée pour la topologie réseau et les exigences de conformité de son secteur.",
    viewDetails: "Voir l'édition",
    productPageLink: "Page produit",
    sectors: [
      {
        id: "hospital",
        name: "Hospital",
        slug: "mini-fw-ai-hospital",
        tagline: "Sécurité Réseau Hospitalière",
        description:
          "Protection des réseaux cliniques et équipements médicaux connectés pour les hôpitaux.",
        longDescription:
          "MiniFW-AI Hospital protège les réseaux cliniques et dispositifs médicaux connectés grâce à des contrôles prêts pour HIPAA et une détection d'anomalies par IA locale.",
        features: [
          "Protection des données patients (prêt HIPAA)",
          "Segmentation des dispositifs médicaux (IoMT)",
          "Détection IA des menaces internes",
          "Supervision et alertes en temps réel",
          "Inspection approfondie des paquets (DPI)",
          "VPN chiffré et accès distant sécurisé",
          "Compatible SOC 24/7",
          "Déploiement sur site guidé",
        ],
        benefits: [
          "Protège les dossiers patients contre les accès illicites",
          "Détecte les comportements anormaux sur les appareils médicaux",
          "Facilite la conformité réglementaire santé",
          "Accélère le confinement des incidents cliniques",
        ],
        presentationUrl: "/products/MiniFW-AI_Hospitals.pdf",
      },
      {
        id: "financial",
        name: "Financial",
        slug: "mini-fw-ai-financial",
        tagline: "Protection Bancaire",
        description:
          "Politiques bancaires prêtes pour les agences, DAB et systèmes back-office.",
        longDescription:
          "MiniFW-AI Financial fournit une protection de niveau bancaire pour les réseaux d'agences, DAB et back-office, alliant conformité stricte et détection comportementale par IA.",
        features: [
          "Modèles de conformité bancaire (OJK, PCI-DSS)",
          "Isolation des réseaux DAB et TPE",
          "Détection d'anomalies transactionnelles par IA",
          "Supervision et alertes en temps réel",
          "Inspection DPI avec profils financiers",
          "Tunnels VPN inter-agences chiffrés",
          "Compatible SOC 24/7",
          "Déploiement sur site guidé",
        ],
        benefits: [
          "Automatise la conformité réglementaire financière",
          "Prévient la fraude et les déplacements latéraux",
          "Sécurise les liaisons DAB et banque numérique",
          "Visibilité complète sur le trafic des agences",
        ],
        presentationUrl: "/products/MiniFW-AI_Financial.pdf",
      },
      {
        id: "legal",
        name: "Legal",
        slug: "mini-fw-ai-legal",
        tagline: "Protection Centrée Documents",
        description:
          "Pare-feu conçu pour les cabinets d'avocats, dossiers confidentiels et e-discovery.",
        longDescription:
          "MiniFW-AI Legal protège les dossiers clients confidentiels et flux e-discovery avec des politiques juridiques et une IA qui repère rapidement tout transfert suspect.",
        features: [
          "Isolation des dossiers clients confidentiels",
          "Modèles de règles pour opérations juridiques",
          "Détection IA d'exfiltration anormale",
          "Supervision et alertes en temps réel",
          "Inspection DPI pour environnements e-discovery",
          "VPN chiffré pour associés et conseils",
          "Compatible SOC 24/7",
          "Déploiement sur site guidé",
        ],
        benefits: [
          "Préserve le secret professionnel avocat-client",
          "Détecte précocement les fuites documentaires",
          "Soutient les audits de protection des données",
          "Maintient des opérations juridiques fluides",
        ],
        presentationUrl: "/products/MiniFW-AI_Legal.pdf",
      },
      {
        id: "government",
        name: "Government",
        slug: "mini-fw-ai-government",
        tagline: "Sécurité Gouvernementale Zero-Trust",
        description:
          "Segmentation zero-trust pour administrations publiques et services souverains.",
        longDescription:
          "MiniFW-AI Government assure une segmentation stricte pour les ministères et services publics, appliquant des contrôles zero-trust pendant que l'IA surveille le trafic.",
        features: [
          "Segmentation réseau des administrations",
          "Politiques zero-trust pour données publiques",
          "Détection IA des menaces internes",
          "Supervision et alertes en temps réel",
          "Inspection DPI avec profils secteur public",
          "Tunnels VPN inter-sites chiffrés",
          "Compatible SOC 24/7",
          "Déploiement sur site guidé",
        ],
        benefits: [
          "Protège les registres souverains de l'État",
          "Offre une visibilité complète sur les flux internes",
          "Renforce la conformité cybersécurité publique",
          "Accélère la réponse face aux menaces internes",
        ],
        presentationUrl: "/products/MiniFW-AI_Government.pdf",
      },
      {
        id: "school",
        name: "School",
        slug: "mini-fw-ai-school",
        tagline: "Réseaux Éducatifs Sécurisés",
        description:
          "Édition éducation avec profils pour laboratoires, salles de classe et Wi-Fi invité.",
        longDescription:
          "MiniFW-AI School sécurise les réseaux scolaires et universitaires avec des profils pour laboratoires, classes et Wi-Fi invité sans ralentir l'enseignement.",
        features: [
          "Profils sûrs pour laboratoires et classes",
          "Filtrage de contenu pédagogique",
          "Isolation du Wi-Fi étudiants et invités",
          "Supervision et alertes en temps réel",
          "Inspection DPI avec profils campus",
          "Accès distant chiffré pour le personnel",
          "Compatible SOC 24/7",
          "Déploiement sur site guidé",
        ],
        benefits: [
          "Maintient un environnement numérique sûr",
          "Bloque automatiquement les contenus indésirables",
          "Protège les données des élèves et enseignants",
          "Administration simple pour les équipes IT scolaires",
        ],
        presentationUrl: "/products/MiniFW-AI_Schools.pdf",
      },
      {
        id: "establishments",
        name: "Establishments",
        slug: "mini-fw-ai-establishments",
        tagline: "Sécurité Commerce, Hôtellerie & Campus",
        description:
          "Politiques prêtes à l'emploi pour commerces, hôtels et campus multi-sites.",
        longDescription:
          "MiniFW-AI Establishments offre des préréglages pour le commerce, l'hôtellerie et les campus, combinant inspection Archangel et analyse IA pour protéger clients et équipes.",
        features: [
          "Profils pour commerces, hôtels et campus",
          "Séparation des réseaux invités et employés",
          "Analyse comportementale du trafic par IA",
          "Supervision et alertes en temps réel",
          "Inspection DPI avec profils accueil",
          "VPN chiffré pour succursales",
          "Compatible SOC 24/7",
          "Déploiement sur site guidé",
        ],
        benefits: [
          "Sécurise le Wi-Fi invité sans réglage complexe",
          "Détecte les anomalies sur l'ensemble des sites",
          "Déploiement rapide sans équipe sécurité dédiée",
          "Évolue de la boutique au grand campus",
        ],
        presentationUrl: "/products/MiniFW-AI_Establishments.pdf",
      },
    ],
  },
  id: {
    badge: "Next-Gen Firewall",
    bySydeco: "oleh Sydeco",
    heroLead:
      "Solusi firewall bertenaga AI yang dirancang khusus untuk sektor teregulasi. Dari rumah sakit hingga sekolah, MiniFW-AI hadir dengan kebijakan siap pakai, analisis perilaku real-time, dan proteksi on-premise.",
    primaryCta: "Minta demo",
    secondaryCta: "Lihat semua produk",
    plateCaption: "6 Edisi Sektor · Preset Kebijakan Siap Pakai",
    stats: [
      { figure: "6", caption: "SEKTOR DIDUKUNG", source: "MINIFW-AI" },
      { figure: "99.9%", caption: "AKURASI DETEKSI", source: "MINIFW-AI" },
      { figure: "5 Gbps", caption: "THROUGHPUT", source: "MINIFW-AI" },
      { figure: "< 1 jam", caption: "DEPLOYMENT", source: "MINIFW-AI" },
    ],
    selectorTitle: "Pilih sektor Anda",
    selectorLead:
      "MiniFW-AI tersedia dalam enam edisi khusus sektor dengan kebijakan keamanan yang telah disesuaikan dengan kebutuhan industri Anda.",
    tablistLabel: "Sektor MiniFW-AI",
    featuresHead: "Fitur utama",
    benefitsHead: "Manfaat operasional",
    contactCta: "Minta demo",
    productDetailLink: "Detail produk",
    specsHead: "Spesifikasi teknis",
    downloadPresentationPrefix: "Unduh presentasi:",
    allEditionsTitle: "Semua edisi MiniFW-AI",
    allEditionsLead:
      "Setiap edisi MiniFW-AI dirancang khusus untuk topologi jaringan dan kepatuhan sektornya.",
    viewDetails: "Lihat detail",
    productPageLink: "Halaman produk",
    sectors: [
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
        id: "school",
        name: "School",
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
    ],
  },
};

export function getMiniFwCopy(locale: string): MiniFwCopy {
  if (locale === "fr" || locale === "id") return miniFwCopy[locale];
  return miniFwCopy.en;
}
