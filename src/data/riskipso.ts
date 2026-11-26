export type RiskipsoLocale = "en" | "fr" | "id";

export interface RiskipsoCopy {
  breadcrumb: { home: string; products: string; status: string };
  hero: {
    status: string;
    title: string;
    lead: string;
    primaryCta: string;
    secondaryCta: string;
    plateTagline: string;
    specs: [string, string];
  };
  problem: {
    title: string;
    body: string;
    meta: string;
  };
  workflow: {
    title: string;
    lead: string;
    steps: { num: string; title: string; desc: string; tag: string }[];
  };
  benefits: {
    title: string;
    lead: string;
    items: { title: string; subtitle: string; desc: string }[];
  };
  preview: {
    title: string;
    lead: string;
    noticeTitle: string;
    noticeBody: string;
  };
  faq: {
    title: string;
    lead: string;
    items: { q: string; a: string }[];
    cta: string;
  };
}

export const riskipsoCopy: Record<RiskipsoLocale, RiskipsoCopy> = {
  en: {
    breadcrumb: { home: "Home", products: "Products", status: "in preparation" },
    hero: {
      status: "RISKIPSO · In Preparation",
      title: "AI-Assisted Incident Response. Human Decisions.",
      lead: "RISKIPSO helps security teams evaluate incidents with local AI guidance while reserving all response decisions for authorized operators. Kept on-premise, your security data and response workflows remain under your direct control.",
      primaryCta: "Discuss with SYDECO",
      secondaryCta: "How It Works",
      plateTagline: "Sovereign Incident Response Platform",
      specs: ["Authoritative Human Sign-Off", "Private On-Premise Deployment"],
    },
    problem: {
      title: "An Alert Alone Does Not Tell Your Team What to Do",
      body: "Security teams are overwhelmed by high-volume alerts that lack clear operational context. An alert alone does not tell a team what immediate steps to take, who holds the authority to approve an action, or how to verify that a response was effective without disrupting business operations. Fully autonomous AI introduces unacceptable operational risk, while purely manual workflows are simply too slow.",
      meta: "THE CORE PROBLEM",
    },
    workflow: {
      title: "From Security Alert to Controlled Response",
      lead: "A disciplined 5-step workflow ensuring authoritative human oversight at every critical step.",
      steps: [
        {
          num: "01",
          title: "Security Event",
          desc: "Telemetry and alerts received from your existing SIEM or logs.",
          tag: "Ingestion",
        },
        {
          num: "02",
          title: "AI-Assisted Analysis",
          desc: "Local machine learning contextualizes the threat and suggests options—never acts alone.",
          tag: "Reasoning",
        },
        {
          num: "03",
          title: "Human Authorization",
          desc: "An authorized operator explicitly reviews and signs off on the response.",
          tag: "Sign-off",
        },
        {
          num: "04",
          title: "Controlled Response",
          desc: "Authorized responses executed strictly within defined operational limits.",
          tag: "Action",
        },
        {
          num: "05",
          title: "Verification & Evidence",
          desc: "The team verifies the operational outcome and preserves a cryptographically verifiable log of the action.",
          tag: "Verification",
        },
      ],
    },
    benefits: {
      title: "Built to Give Security Teams Confidence and Control",
      lead: "Designed to help maintain control over security responses and protect sensitive data within your environment.",
      items: [
        {
          title: "Clearer Review of Security Events",
          subtitle: "Structured event context",
          desc: "Helps operators review structured event information and contextual security telemetry with local AI assistance—without sending sensitive log data outside your infrastructure.",
        },
        {
          title: "Control Over Every Response",
          subtitle: "Human authorization",
          desc: "AI acts as an advisor, but operators make the call. No containment, isolation, or system change can execute without explicit approval from authorized personnel.",
        },
        {
          title: "Traceable Decisions & Outcomes",
          subtitle: "Auditable record keeping",
          desc: "Maintains traceable records of decisions, actions, and outcomes with tamper-evident integrity logs to support security governance and audit reviews.",
        },
      ],
    },
    preview: {
      title: "Incident Triage and Workflow Visibility",
      lead: "This read-only demonstration workspace illustrates how security teams inspect incoming alerts, evaluate local AI advisory suggestions, and monitor required dual-role authorizations before response actions proceed. All event correlation and machine learning inferences are executed on-premise within your own infrastructure, avoiding unverified third-party cloud data transmission.",
      noticeTitle: "Read-Only Demonstration Workspace",
      noticeBody:
        "This console display is a workflow demonstration utilizing synthetic incident data to illustrate response coordination and evidence preservation. Live interactive approval actions are reserved for authenticated production environments.",
    },
    faq: {
      title: "Frequently Asked Questions",
      lead: "Clear details regarding RISKIPSO availability, deployment scope, and supported integrations.",
      items: [
        {
          q: "What is RISKIPSO's current availability?",
          a: "RISKIPSO is currently in active preparation and architectural evaluation (in preparation). We are conducting controlled demonstrations of its core response workflows and local AI engine with selected partner organizations ahead of commercial release. Contact the PT SYDECO team to discuss your operational requirements and schedule an architectural review.",
        },
        {
          q: "Where is RISKIPSO deployed and where does data go?",
          a: "RISKIPSO is engineered for on-premise deployment and private sovereign infrastructure. Event telemetry, log parsing, and machine learning inferences remain strictly within your organizational boundary, avoiding unverified third-party cloud data transmission.",
        },
        {
          q: "Which security tools and SIEMs are supported?",
          a: "The architecture is designed to ingest standard syslog and security telemetry, with initial adapters prepared for Wazuh and standard endpoint monitoring agents. Custom connectors can be qualified and configured for specific enterprise environments upon consultation.",
        },
      ],
      cta: "Contact the SYDECO Team for More Information",
    },
  },
  fr: {
    breadcrumb: { home: "Accueil", products: "Produits", status: "en préparation" },
    hero: {
      status: "RISKIPSO · En Préparation",
      title: "Réponse aux Incidents Assistée par l'IA. Décisions Humaines.",
      lead: "RISKIPSO aide les équipes de sécurité à évaluer les incidents grâce à une IA locale tout en réservant chaque décision de réponse aux opérateurs habilités. Déployé sur site, vos données de sécurité et vos flux restent sous votre contrôle direct.",
      primaryCta: "Échanger avec SYDECO",
      secondaryCta: "Comment ça marche",
      plateTagline: "Plateforme de Réponse Souveraine",
      specs: ["Autorisation Humaine Dédiée", "Déploiement Sur Site Privé"],
    },
    problem: {
      title: "Une Alerte Seule ne Suffit pas pour Agir avec Sérénité",
      body: "Les alertes de sécurité s'accumulent sans donner le contexte nécessaire pour trancher. Une alerte seule n'indique pas quelles mesures immédiates prendre, qui a le pouvoir de les valider, ni comment vérifier l'efficacité d'une réponse sans paralyser l'activité. L'automatisation aveugle est trop risquée, tandis que les approches entièrement manuelles sont trop lentes.",
      meta: "LE PROBLÈME",
    },
    workflow: {
      title: "De l'Alerte de Sécurité à la Réponse Contrôlée",
      lead: "Un flux en 5 étapes garantissant une maîtrise humaine absolue à chaque étape critique.",
      steps: [
        {
          num: "01",
          title: "Événement de Sécurité",
          desc: "Réception de la télémétrie et des alertes de votre SIEM.",
          tag: "Détection",
        },
        {
          num: "02",
          title: "Analyse Assistée par l'IA",
          desc: "Une IA locale analyse la menace et suggère des options adaptées.",
          tag: "Analyse",
        },
        {
          num: "03",
          title: "Autorisation Humaine",
          desc: "Un opérateur habilité valide et approuve formellement la réponse.",
          tag: "Validation",
        },
        {
          num: "04",
          title: "Réponse Contrôlée",
          desc: "Actions autorisées exécutées strictement dans des limites opérationnelles définies.",
          tag: "Action",
        },
        {
          num: "05",
          title: "Vérification & Preuves",
          desc: "L'équipe vérifie le résultat opérationnel et conserve un journal cryptographique vérifiable.",
          tag: "Vérification",
        },
      ],
    },
    benefits: {
      title: "Conçu pour Donner aux Équipes de Sécurité une Confiance Éclairée",
      lead: "Conçu pour vous aider à garder le contrôle des réponses de sécurité et protéger vos données sensibles.",
      items: [
        {
          title: "Examen Plus Clair des Événements",
          subtitle: "Contexte d'événement structuré",
          desc: "Aide les opérateurs à examiner les informations d'événements et la télémétrie de sécurité avec l'assistance d'une IA locale—sans transférer de données sensibles hors de votre infrastructure.",
        },
        {
          title: "Contrôle Total sur les Réponses",
          subtitle: "Autorisation humaine",
          desc: "L'IA conseille, mais les opérateurs décident. Aucune action de confinement ou de modification système ne peut s'exécuter sans l'approbation du personnel habilité.",
        },
        {
          title: "Décisions & Résultats Traçables",
          subtitle: "Registres auditables",
          desc: "Conserve des registres traçables des décisions, actions et résultats avec des journaux d'intégrité pour faciliter la gouvernance de sécurité et les audits.",
        },
      ],
    },
    preview: {
      title: "Visibilité du Triage et des Flux d'Incidents",
      lead: "Cet espace de démonstration en lecture seule illustre la façon dont les équipes de sécurité examinent les alertes, évaluent les conseils de l'IA locale et surveillent les autorisations à double rôle requises avant toute intervention. Les calculs d'IA et analyses s'exécutent sur site au sein de votre infrastructure, évitant toute fuite vers des tiers non vérifiés.",
      noticeTitle: "Espace de Démonstration en Lecture Seule",
      noticeBody:
        "Cet affichage est une simulation de flux utilisant des données d'incidents synthétiques pour illustrer la coordination de réponse et la traçabilité des preuves. Les actions interactives directes sont réservées aux environnements de production authentifiés.",
    },
    faq: {
      title: "Questions Fréquemment Posées",
      lead: "Explications transparentes sur la disponibilité, le déploiement et les intégrations de RISKIPSO.",
      items: [
        {
          q: "Quelle est la disponibilité actuelle de RISKIPSO ?",
          a: "RISKIPSO est actuellement en phase de préparation active et d'évaluation d'architecture (in preparation). Nous menons des démonstrations contrôlées de ses flux de réponse et de son moteur d'IA local avec des organisations partenaires avant sa commercialisation générale. Vous pouvez contacter l'équipe de PT SYDECO pour échanger sur vos exigences opérationnelles.",
        },
        {
          q: "Où RISKIPSO est-il déployé et où vont les données ?",
          a: "RISKIPSO est conçu pour un déploiement sur site (on-premise) ou sur infrastructure privée souveraine. La télémétrie, le traitement des journaux et les calculs d'apprentissage automatique restent strictement au sein de votre périmètre organisationnel, sans transfert vers des clouds tiers.",
        },
        {
          q: "Quels outils de sécurité et SIEM sont pris en charge ?",
          a: "L'architecture est compatible avec les flux syslog standardisés et la télémétrie de sécurité, avec des adaptateurs préparés pour Wazuh et les agents d'infrastructure standard. Des connecteurs spécifiques peuvent être qualifiés sur mesure pour votre environnement d'entreprise.",
        },
      ],
      cta: "Contacter l'Équipe SYDECO pour Plus d'Informations",
    },
  },
  id: {
    breadcrumb: { home: "Beranda", products: "Produk", status: "dalam persiapan" },
    hero: {
      status: "RISKIPSO · Dalam Persiapan",
      title: "Respons Insiden Berbantuan AI. Keputusan di Tangan Manusia.",
      lead: "RISKIPSO membantu tim keamanan mengevaluasi insiden dengan panduan AI lokal sementara seluruh keputusan respons tetap berada di tangan personel berwenang. Berjalan on-premise, data keamanan dan alur kerja Anda tetap di bawah kendali langsung.",
      primaryCta: "Diskusikan dengan Tim SYDECO",
      secondaryCta: "Pelajari Cara Kerja",
      plateTagline: "Platform Respons Keamanan Berdaulat",
      specs: ["Otorisasi Manusia Mandiri", "Instalasi On-Premise Lokal"],
    },
    problem: {
      title: "Peringatan Saja Tidak Cukup untuk Menentukan Respons yang Tepat",
      body: "Peringatan keamanan seringkali datang bertubi-tubi tanpa konteks yang jelas. Sebuah alert tidak otomatis memberi tahu tindakan apa yang harus segera diambil, siapa personel yang berhak menyetujuinya, atau bagaimana memverifikasi bahwa respons tersebut efektif tanpa merusak operasional bisnis. Otomatisasi AI penuh berisiko salah langkah, sementara proses manual yang lambat membuka celah bagi peretas.",
      meta: "TANTANGAN UTAMA",
    },
    workflow: {
      title: "Dari Peringatan Keamanan ke Respons Terkendali",
      lead: "Alur kerja 5 tahap terstruktur yang menjaga manusia tetap memegang kendali penuh di setiap langkah.",
      steps: [
        {
          num: "01",
          title: "Peristiwa Keamanan",
          desc: "Telemetri dan alert dari SIEM atau sistem Anda diterima.",
          tag: "Deteksi",
        },
        {
          num: "02",
          title: "Analisis Berbantuan AI",
          desc: "AI lokal menyaring data dan menyusun usulan opsi tindakan penanganan.",
          tag: "Analisis",
        },
        {
          num: "03",
          title: "Otorisasi Manusia",
          desc: "Operator berwenang meninjau dan menyetujui respons secara eksplisit.",
          tag: "Otorisasi",
        },
        {
          num: "04",
          title: "Respons Terkendali",
          desc: "Tindakan terotorisasi dijalankan secara ketat dalam batasan operasional yang ditentukan.",
          tag: "Eksekusi",
        },
        {
          num: "05",
          title: "Verifikasi & Bukti",
          desc: "Tim memverifikasi hasil tindakan dan menyimpan rekaman log integritas yang dapat dibuktikan.",
          tag: "Verifikasi",
        },
      ],
    },
    benefits: {
      title: "Dirancang untuk Membantu Tim Keamanan Bekerja Lebih Terkendali",
      lead: "Dirancang untuk membantu menjaga kendali atas respons keamanan dan melindungi data sensitif di lingkungan Anda.",
      items: [
        {
          title: "Peninjauan Peristiwa Keamanan Lebih Jelas",
          subtitle: "Konteks peristiwa terstruktur",
          desc: "Membantu operator meninjau informasi peristiwa dan telemetri keamanan terstruktur dengan bantuan AI lokal—tanpa mengirim data log sensitif ke luar infrastruktur Anda.",
        },
        {
          title: "Kendali Penuh Atas Setiap Tindakan",
          subtitle: "Otorisasi manusia",
          desc: "AI bertindak sebagai penasihat, namun operator yang mengambil keputusan. Tidak ada tindakan isolasi atau perubahan sistem yang dapat berjalan tanpa persetujuan personel berwenang.",
        },
        {
          title: "Keputusan & Hasil yang Dapat Dilacak",
          subtitle: "Pencatatan siap audit",
          desc: "Menyimpan catatan keputusan, tindakan, dan hasil yang dapat dilacak dengan log integritas untuk mendukung tata kelola keamanan dan tinjauan audit.",
        },
      ],
    },
    preview: {
      title: "Visibilitas Triage Insiden & Alur Kerja Terstruktur",
      lead: "Ruang kerja demonstrasi read-only ini mengilustrasikan bagaimana tim keamanan memeriksa peringatan yang masuk, mengevaluasi saran AI penasihat lokal, dan melacak otorisasi peran ganda (dual-role) yang diperlukan sebelum tindakan respons dijalankan. Seluruh korelasi peristiwa dan inferensi machine learning dijalankan secara on-premise di infrastruktur Anda sendiri untuk menghindari transmisi data ke cloud eksternal yang tidak terverifikasi.",
      noticeTitle: "Ruang Kerja Demonstrasi Read-Only",
      noticeBody:
        "Tampilan konsol ini merupakan simulasi alur kerja menggunakan data insiden sintetis untuk mendemonstrasikan koordinasi respons dan pencatatan bukti. Tindakan persetujuan interaktif langsung diperuntukkan bagi lingkungan produksi terautentikasi.",
    },
    faq: {
      title: "Pertanyaan yang Sering Diajukan",
      lead: "Penjelasan transparan mengenai ketersediaan, model instalasi, dan integrasi teknis RISKIPSO.",
      items: [
        {
          q: "Bagaimana status ketersediaan RISKIPSO saat ini?",
          a: "RISKIPSO saat ini berstatus dalam persiapan aktif dan evaluasi arsitektur (in preparation). Kami sedang menjalankan demonstrasi alur kerja respons terkendali dan pengujian mesin AI lokal bersama organisasi mitra terpilih sebelum rilis komersial penuh. Anda dapat menghubungi tim PT SYDECO untuk mendiskusikan kebutuhan teknis organisasi Anda dan jadwal evaluasi arsitektur.",
        },
        {
          q: "Di mana RISKIPSO diinstal dan ke mana data dikirim?",
          a: "RISKIPSO dirancang untuk instalasi on-premise dan infrastruktur berdaulat privat Anda. Seluruh pengolahan log, korelasi peristiwa, dan inferensi machine learning tetap berada di dalam batas organisasi Anda sendiri, menghindari transmisi data ke layanan cloud eksternal yang tidak terverifikasi.",
        },
        {
          q: "Peralatan keamanan dan SIEM apa saja yang didukung?",
          a: "Arsitektur RISKIPSO dibangun untuk menerima format syslog standar dan telemetri keamanan, dengan adapter tahap awal disiapkan untuk Wazuh dan agen pemantauan endpoint standar. Konektor tambahan dapat dikualifikasikan secara khusus sesuai dengan lingkungan target yang akan diimplementasikan.",
        },
      ],
      cta: "Hubungi Tim SYDECO untuk Informasi Lebih Lanjut",
    },
  },
};

export function getRiskipsoCopy(locale: string): RiskipsoCopy {
  if (locale === "id" || locale === "fr") return riskipsoCopy[locale];
  return riskipsoCopy.en;
}
