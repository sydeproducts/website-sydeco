"use client";

import { Poppins } from "next/font/google";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  ShieldCheck,
  RotateCcw,
  Activity,
  Terminal,
  HelpCircle,
  Eye,
  Layers,
  Sparkles,
  UserCheck,
  FileSearch,
  Scale,
  AlertCircle,
  Clock,
  MessageSquare,
  Home,
  ChevronRight,
  Lock,
  FileCheck2,
} from "lucide-react";
import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.6, staggerChildren: 0.12 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function RiskipsoProductPage() {
  const locale = useLocale();
  const t = useTranslations();
  const isId = locale === "id";
  const isFr = locale === "fr";
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const heroRef = useRef(null);
  const problemRef = useRef(null);
  const workflowRef = useRef(null);
  const featuresRef = useRef(null);
  const scenariosRef = useRef(null);
  const boundariesRef = useRef(null);
  const faqRef = useRef(null);

  const heroInView = useInView(heroRef, { once: true, margin: "-100px" });
  const problemInView = useInView(problemRef, { once: true, margin: "-100px" });
  const workflowInView = useInView(workflowRef, { once: true, margin: "-100px" });
  const featuresInView = useInView(featuresRef, { once: true, margin: "-100px" });
  const scenariosInView = useInView(scenariosRef, { once: true, margin: "-100px" });
  const boundariesInView = useInView(boundariesRef, { once: true, margin: "-100px" });
  const faqInView = useInView(faqRef, { once: true, margin: "-100px" });

  // 6-Step Workflow Data
  const workflowSteps = isId
    ? [
        {
          step: "01",
          title: "Terima Peristiwa",
          subtitle: "Receive Supported Event",
          desc: "Peristiwa keamanan dari adapter yang didukung dimasukkan ke dalam alur kerja peninjauan terstruktur.",
          icon: Activity,
          color: "border-blue-500/40 text-blue-500 bg-blue-50 dark:bg-blue-950/30",
        },
        {
          step: "02",
          title: "Evaluasi Kebijakan & Target",
          subtitle: "Evaluate Policy & Target",
          desc: "Menghubungkan setiap usulan tindakan dengan target spesifik dan kebijakan respons berversi eksplisit.",
          icon: Scale,
          color: "border-indigo-500/40 text-indigo-500 bg-indigo-50 dark:bg-indigo-950/30",
        },
        {
          step: "03",
          title: "Peninjauan Manusia Independen",
          subtitle: "Independent Human Review",
          desc: "Memisahkan pemohon dan pemberi persetujuan respons di bawah identitas berwenang yang berbeda.",
          callout: "AI masukan tidak dapat menyetujui atau mengeksekusi respons.",
          icon: UserCheck,
          color: "border-blue-500/40 text-blue-500 bg-blue-50 dark:bg-blue-950/30",
        },
        {
          step: "04",
          title: "Tindakan Terbatas & Terisolasi",
          subtitle: "Bounded Approved Action",
          desc: "Eksekusi tindakan respons terikat dalam batas izin yang ketat tanpa eskalasi otonom.",
          icon: ShieldCheck,
          color: "border-emerald-500/40 text-emerald-500 bg-emerald-50 dark:bg-emerald-950/30",
        },
        {
          step: "05",
          title: "Pantau Pemulihan",
          subtitle: "Observe Recovery",
          desc: "Memastikan proses dapat dikembalikan atau dipulihkan dalam demonstrasi terisolasi secara terpisah.",
          icon: RotateCcw,
          color: "border-teal-500/40 text-teal-500 bg-teal-50 dark:bg-teal-950/30",
        },
        {
          step: "06",
          title: "Periksa Bukti & Rekaman",
          subtitle: "Inspect Traceable Evidence",
          desc: "Mencatat setiap tahapan keputusan, versi bukti, dan verifikasi integritas kriptografis yang transparan.",
          icon: FileCheck2,
          color: "border-purple-500/40 text-purple-500 bg-purple-50 dark:bg-purple-950/30",
        },
      ]
    : isFr
    ? [
        {
          step: "01",
          title: "Réception des Événements Pris en Charge",
          subtitle: "Receive Supported Event",
          desc: "Intégrez les événements de sécurité et la télémétrie pris en charge dans un flux d'examen structuré.",
          icon: Activity,
          color: "border-blue-500/40 text-blue-500 bg-blue-50 dark:bg-blue-950/30",
        },
        {
          step: "02",
          title: "Évaluation des Politiques & Cibles",
          subtitle: "Evaluate Policy & Target",
          desc: "Liez chaque proposition de réponse à une cible explicite et à une politique de réponse versionnée.",
          icon: Scale,
          color: "border-indigo-500/40 text-indigo-500 bg-indigo-50 dark:bg-indigo-950/30",
        },
        {
          step: "03",
          title: "Examen Humain Indépendant",
          subtitle: "Independent Human Review",
          desc: "Maintenez les demandes de réponse et leur approbation sous des identités autorisées distinctes avant toute action sensible.",
          callout: "L'avis de l'IA ne peut ni approuver ni exécuter une réponse.",
          icon: UserCheck,
          color: "border-blue-500/40 text-blue-500 bg-blue-50 dark:bg-blue-950/30",
        },
        {
          step: "04",
          title: "Action Approuvée & Délimitée",
          subtitle: "Bounded Approved Action",
          desc: "Exécutez des mesures de confinement strictement approuvées et cadrées dans des paramètres isolés.",
          icon: ShieldCheck,
          color: "border-emerald-500/40 text-emerald-500 bg-emerald-50 dark:bg-emerald-950/30",
        },
        {
          step: "05",
          title: "Observation de la Restauration",
          subtitle: "Observe Recovery",
          desc: "Démontrez l'action et le rétablissement comme des résultats vérifiables distincts dans un environnement isolé.",
          icon: RotateCcw,
          color: "border-teal-500/40 text-teal-500 bg-teal-50 dark:bg-teal-950/30",
        },
        {
          step: "06",
          title: "Inspection des Preuves Traçables",
          subtitle: "Inspect Traceable Evidence",
          desc: "Inspectez les étapes du flux de travail, les versions des preuves et les vérifications d'intégrité cryptographique.",
          icon: FileCheck2,
          color: "border-purple-500/40 text-purple-500 bg-purple-50 dark:bg-purple-950/30",
        },
      ]
    : [
        {
          step: "01",
          title: "Receive Supported Event",
          subtitle: "Event Ingestion & Normalization",
          desc: "Bring supported security events and telemetry into a structured review workflow.",
          icon: Activity,
          color: "border-blue-500/40 text-blue-500 bg-blue-50 dark:bg-blue-950/30",
        },
        {
          step: "02",
          title: "Evaluate Policy & Target",
          subtitle: "Explicit Scope Binding",
          desc: "Connect each response proposal to an explicit target and a versioned response policy.",
          icon: Scale,
          color: "border-indigo-500/40 text-indigo-500 bg-indigo-50 dark:bg-indigo-950/30",
        },
        {
          step: "03",
          title: "Independent Human Review",
          subtitle: "Dual-Identity Approval",
          desc: "Keep response requests and approval under separate authorized identities before any sensitive action.",
          callout: "AI advice cannot approve or execute a response.",
          icon: UserCheck,
          color: "border-blue-500/40 text-blue-500 bg-blue-50 dark:bg-blue-950/30",
        },
        {
          step: "04",
          title: "Bounded Approved Action",
          subtitle: "Constrained Execution",
          desc: "Execute strictly approved and scoped containment within isolated parameters.",
          icon: ShieldCheck,
          color: "border-emerald-500/40 text-emerald-500 bg-emerald-50 dark:bg-emerald-950/30",
        },
        {
          step: "05",
          title: "Observe Recovery",
          subtitle: "Verified Restoration",
          desc: "Demonstrate action and recovery as separate verifiable outcomes in an isolated environment.",
          icon: RotateCcw,
          color: "border-teal-500/40 text-teal-500 bg-teal-50 dark:bg-teal-950/30",
        },
        {
          step: "06",
          title: "Inspect Traceable Evidence",
          subtitle: "Immutable Audit Trail",
          desc: "Inspect recorded workflow stages, evidence versions, and cryptographic integrity checks.",
          icon: FileCheck2,
          color: "border-purple-500/40 text-purple-500 bg-purple-50 dark:bg-purple-950/30",
        },
      ];

  // 7 Feature Cards Grouped
  const featureGroups = isId
    ? [
        {
          groupTitle: "Pemeriksaan & Tata Kelola (Review & Governance)",
          cards: [
            {
              title: "Validasi Peristiwa Keamanan",
              subtitle: "Validated Security Events",
              desc: "Membawa peristiwa keamanan dari adapter yang didukung ke dalam alur kerja peninjauan terstruktur agar informasi insiden selalu konsisten.",
              value: "Membantu tim keamanan menganalisis informasi peristiwa secara konsisten tanpa noise berlebih.",
              icon: Activity,
              badge: "Telemetry",
            },
            {
              title: "Respons Berpanduan Kebijakan",
              subtitle: "Policy-Guided Response",
              desc: "Menghubungkan setiap usulan tindakan dengan target eksplisit dan kebijakan respons berversi, sehingga alasan dan batasan tindakan dapat diaudit.",
              value: "Membuat alasan dan cakupan tindakan tanggap insiden selalu dapat diinspeksi secara transparan.",
              icon: Scale,
              badge: "Policy Engine",
            },
            {
              title: "Peninjauan Manusia Independen",
              subtitle: "Independent Human Review",
              desc: "Memisahkan identitas pengaju tindakan dan pemberi otorisasi persetujuan di bawah kredensial resmi terpisah sebelum tindakan sensitif dijalankan.",
              value: "Mendukung keputusan yang akuntabel dan mencegah tindakan sembrono atau eksekusi sepihak.",
              icon: UserCheck,
              badge: "Governance",
            },
          ],
        },
        {
          groupTitle: "Eksekusi Terkendali & AI Pendukung (Response & Advisory AI)",
          cards: [
            {
              title: "Tindakan & Pemulihan Terbatas",
              subtitle: "Bounded Action & Recovery",
              desc: "Mengevaluasi respons terkontrol dan dapat dibatalkan (reversible) pada proses Linux yang terisolasi untuk menguji pemulihan tanpa dampak sistem.",
              value: "Menjamin tindakan respons tidak merusak kesinambungan operasional infrastruktur kritis.",
              icon: RotateCcw,
              badge: "Isolation",
            },
            {
              title: "AI Penasihat via LightML",
              subtitle: "Advisory AI through LightML",
              desc: "Menambahkan masukan observasi model AI LightML ke proses peninjauan, sementara wewenang kebijakan dan persetujuan tetap di tangan manusia.",
              value: "Memberikan rekomendasi analitis cerdas tanpa risiko halusinasi atau eksekusi AI otonom.",
              icon: Sparkles,
              badge: "Advisory LightML",
            },
          ],
        },
        {
          groupTitle: "Integritas Bukti & Visibilitas (Evidence & Visibility)",
          cards: [
            {
              title: "Bukti yang Dapat Ditelusuri",
              subtitle: "Traceable Evidence",
              desc: "Merekam tahapan alur kerja, versi artefak bukti, dan pemeriksaan integritas hash kriptografis untuk memudahkan pelacakan investigasi.",
              value: "Mempermudah auditor dan investigator mengikuti alur keputusan dari awal peristiwa hingga hasil akhir.",
              icon: FileCheck2,
              badge: "Audit Proof",
            },
            {
              title: "Visibilitas Operator Terpadu",
              subtitle: "Operator Visibility Console",
              desc: "Menyediakan pratinjau konsol read-only untuk memantau insiden, tahapan respons, rekaman bukti, dan status kesehatan model secara terorganisir.",
              value: "Memberikan pandangan terstruktur kepada analis SOC tanpa membuka celah eksekusi tak terotorisasi.",
              icon: Terminal,
              badge: "Read-Only Preview",
            },
          ],
        },
      ]
    : isFr
    ? [
        {
          groupTitle: "Examen & Gouvernance (Review & Governance)",
          cards: [
            {
              title: "Événements de Sécurité Validés",
              subtitle: "Validated Security Events",
              desc: "Intégrez les événements de sécurité pris en charge dans un flux d'examen structuré pour une évaluation cohérente des incidents.",
              value: "Aide les équipes de sécurité à examiner des informations d'événements cohérentes et normalisées sans bruit d'alerte.",
              icon: Activity,
              badge: "Télémétrie",
            },
            {
              title: "Réponse Guidée par les Politiques",
              subtitle: "Policy-Guided Response",
              desc: "Liez chaque proposition à une cible explicite et à une politique de réponse versionnée, rendant la justification et le périmètre autorisés inspectables.",
              value: "Rend la raison et le périmètre autorisé de toute action de réponse clairs et auditables.",
              icon: Scale,
              badge: "Moteur de Politiques",
            },
            {
              title: "Examen Humain Indépendant",
              subtitle: "Independent Human Review",
              desc: "Maintenez les demandes de réponse et leur approbation sous des identités autorisées distinctes avant toute action de confinement sensible.",
              value: "Renforce la responsabilité et prévient les remédiations non autorisées, accidentelles ou incontrôlées.",
              icon: UserCheck,
              badge: "Gouvernance",
            },
          ],
        },
        {
          groupTitle: "Action Délimitée & IA Consultative (Response & Advisory AI)",
          cards: [
            {
              title: "Action & Restauration Délimitées",
              subtitle: "Bounded Action & Recovery",
              desc: "Explorez une réponse contrôlée et réversible dans une démonstration Linux isolée, illustrant le confinement et la restauration comme deux résultats distincts.",
              value: "Démontre un contrôle opérationnel sûr et réversible sans risquer la disponibilité du parc.",
              icon: RotateCcw,
              badge: "Isolation",
            },
            {
              title: "IA Consultative via LightML",
              subtitle: "Advisory AI through LightML",
              desc: "Ajoutez des observations du modèle au processus d'examen tandis que la politique et l'approbation humaine conservent l'autorité d'exécution absolue.",
              value: "Enrichit la prise de décision humaine avec des signaux de détection rapides sans céder le contrôle opérationnel.",
              icon: Sparkles,
              badge: "LightML Consultatif",
            },
          ],
        },
        {
          groupTitle: "Preuves & Visibilité (Evidence & Visibility)",
          cards: [
            {
              title: "Preuves Traçables",
              subtitle: "Traceable Evidence",
              desc: "Inspectez les étapes enregistrées du flux de travail, les versions de preuves et les vérifications d'intégrité cryptographique tout au long du cycle de vie.",
              value: "Aide les examinateurs internes et les auditeurs légaux à retracer les décisions et les résultats avec certitude.",
              icon: FileCheck2,
              badge: "Preuve d'Audit",
            },
            {
              title: "Console de Visibilité pour Opérateur",
              subtitle: "Operator Visibility Console",
              desc: "Explorez les incidents, les étapes de réponse, les preuves et l'état des modèles dans un aperçu d'ingénierie organisé en lecture seule.",
              value: "Offre aux opérateurs une visibilité claire sur le triage actif sans exposer de points d'exécution arbitraires.",
              icon: Terminal,
              badge: "Aperçu Lecture Seule",
            },
          ],
        },
      ]
    : [
        {
          groupTitle: "Review & Governance",
          cards: [
            {
              title: "Validated Security Events",
              subtitle: "Structured Telemetry",
              desc: "Bring supported security events into a structured review workflow for consistent incident assessment across teams.",
              value: "Helps security teams inspect consistent, normalized event information without alert noise.",
              icon: Activity,
              badge: "Telemetry",
            },
            {
              title: "Policy-Guided Response",
              subtitle: "Explicit Boundaries",
              desc: "Connect each proposal to an explicit target and versioned response policy, making the rationale and permitted scope inspectable.",
              value: "Makes the reason and permitted scope of any response action clear and auditable.",
              icon: Scale,
              badge: "Policy Engine",
            },
            {
              title: "Independent Human Review",
              subtitle: "Segregation of Duties",
              desc: "Keep response requests and approval under separate authorized identities before any sensitive containment action occurs.",
              value: "Enforces accountability and prevents unauthorized, accidental, or runaway remediation.",
              icon: UserCheck,
              badge: "Governance",
            },
          ],
        },
        {
          groupTitle: "Bounded Action & Advisory AI",
          cards: [
            {
              title: "Bounded Action & Recovery",
              subtitle: "Reversible Containment",
              desc: "Explore controlled, reversible response in an isolated Linux demonstration, showing containment and restoration as distinct outcomes.",
              value: "Demonstrates safe, reversible operational control without risking fleet availability.",
              icon: RotateCcw,
              badge: "Isolation",
            },
            {
              title: "Advisory AI through LightML",
              subtitle: "Non-Autonomous Machine Learning",
              desc: "Add model observations to the review process while policy and human approval retain absolute execution authority.",
              value: "Enriches human decision-making with high-speed pattern signals without relinquishing operational control.",
              icon: Sparkles,
              badge: "Advisory LightML",
            },
          ],
        },
        {
          groupTitle: "Evidence & Visibility",
          cards: [
            {
              title: "Traceable Evidence",
              subtitle: "Verifiable Ledger",
              desc: "Inspect recorded workflow stages, evidence versions, and cryptographic integrity checks across the full lifecycle.",
              value: "Helps internal reviewers and forensic auditors trace decisions and recorded results with certainty.",
              icon: FileCheck2,
              badge: "Audit Proof",
            },
            {
              title: "Operator Visibility Console",
              subtitle: "Read-Only Observability",
              desc: "Explore incidents, response stages, evidence, and model health in an organized, read-only engineering preview.",
              value: "Provides operators with clean visibility into active triage without exposing arbitrary action endpoints.",
              icon: Terminal,
              badge: "Read-Only Preview",
            },
          ],
        },
      ];

  // 3 Evaluation Use Cases
  const evaluationScenarios = isId
    ? [
        {
          tag: "Skenario Evaluasi 1",
          title: "Peninjauan SOC (SOC Review)",
          desc: "Menelusuri peringatan keamanan dari evaluasi kebijakan otomatis hingga proses persetujuan verifikator manusia independen.",
          highlight: "Menunjukkan pemisahan peran antara pendeteksi dan pengambil keputusan.",
          icon: Eye,
        },
        {
          tag: "Skenario Evaluasi 2",
          title: "Evaluasi Respons Terkendali (Controlled Response)",
          desc: "Mengamati tindakan penghentian sementara dan pemulihan kembali proses Linux uji coba yang terisolasi secara aman.",
          highlight: "Membuktikan pemulihan (recovery) sebagai luaran penting yang terverifikasi.",
          icon: RotateCcw,
        },
        {
          tag: "Skenario Evaluasi 3",
          title: "Audit Bukti Rekaman (Evidence Review)",
          desc: "Memeriksa tahapan log alur kerja dan arsip bukti dengan verifikasi hash integritas untuk kebutuhan audit internal.",
          highlight: "Menghubungkan keputusan operator dengan rekaman forensik yang tidak dapat diubah.",
          icon: FileSearch,
        },
      ]
    : isFr
    ? [
        {
          tag: "Scénario d'Évaluation 1",
          title: "Flux d'Examen SOC (SOC Review)",
          desc: "Suivez une alerte prise en charge depuis l'évaluation initiale de la politique jusqu'à l'examen par un opérateur indépendant secondaire.",
          highlight: "Démontre une stricte séparation des tâches entre la détection d'alerte et la validation d'action.",
          icon: Eye,
        },
        {
          tag: "Scénario d'Évaluation 2",
          title: "Évaluation de Réponse Contrôlée (Controlled Response)",
          desc: "Observez une action de pause délimitée et une restauration vérifiée sur un processus de test Linux jetable et dédié.",
          highlight: "Valide le confinement réversible et la restauration comme des étapes distinctes et observables.",
          icon: RotateCcw,
        },
        {
          tag: "Scénario d'Évaluation 3",
          title: "Examen des Preuves & Audit (Evidence Review)",
          desc: "Inspectez les jalons du flux de travail et les enregistrements versionnés pour auditer la justification et les résultats des décisions.",
          highlight: "Associe les décisions humaines et les résultats système à des preuves cryptographiquement vérifiées.",
          icon: FileSearch,
        },
      ]
    : [
        {
          tag: "Evaluation Scenario 1",
          title: "SOC Review Workflow",
          desc: "Follow a supported alert from initial policy evaluation through secondary independent operator review.",
          highlight: "Demonstrates strict separation of duties between alert discovery and action sign-off.",
          icon: Eye,
        },
        {
          tag: "Evaluation Scenario 2",
          title: "Controlled Response Evaluation",
          desc: "Observe a bounded pause action and verified restoration on an owned disposable Linux test process.",
          highlight: "Validates reversible containment and recovery as distinct, observable stages.",
          icon: RotateCcw,
        },
        {
          tag: "Evaluation Scenario 3",
          title: "Evidence & Audit Review",
          desc: "Inspect workflow milestones and versioned records to audit decision rationale and outcomes.",
          highlight: "Ties human decisions and system outcomes into cryptographically verified evidence.",
          icon: FileSearch,
        },
      ];

  // FAQs
  const faqs = isId
    ? [
        {
          q: "Apakah RISKIPSO sudah tersedia secara komersial saat ini?",
          a: "RISKIPSO saat ini berstatus 'Dalam Persiapan' (in preparation). Tahap saat ini mencakup demonstrasi terkontrol dan evaluasi arsitektur. Anda dapat menghubungi tim PT SYDECO untuk mendiskusikan kebutuhan teknis organisasi Anda dan lingkup evaluasi yang sedang berjalan.",
        },
        {
          q: "Apakah kecerdasan buatan (AI) dapat mengeksekusi tindakan respons secara otomatis?",
          a: "Tidak. Dalam arsitektur RISKIPSO, mesin Sydeco LightML hanya berfungsi sebagai input observasi dan rekomendasi penasihat (advisory). Model AI tidak memiliki wewenang untuk menyetujui ataupun mengeksekusi tindakan respons secara mandiri. Otoritas penuh tetap berada pada persetujuan manusia independen dan kebijakan yang ditentukan secara eksplisit.",
        },
        {
          q: "Apakah RISKIPSO mendukung integrasi dengan Wazuh?",
          a: "Pekerjaan persiapan adapter dan integrasi terkait Wazuh sudah tersedia di tahap pengembangan; pengiriman live end-to-end akan dikualifikasikan secara khusus sesuai dengan lingkungan target yang akan diimplementasikan.",
        },
        {
          q: "Apakah RISKIPSO memberikan jaminan kepatuhan regulasi tertentu?",
          a: "Tidak ada sertifikasi kepatuhan ataupun jaminan regulasi otomatis yang diklaim pada tahap ini. RISKIPSO dirancang untuk mendukung tata kelola internal organisasi Anda dengan menyediakan catatan alur kerja yang terstruktur dan bukti yang dapat diverifikasi secara transparan.",
        },
      ]
    : isFr
    ? [
        {
          q: "RISKIPSO est-il disponible dès maintenant ?",
          a: "RISKIPSO est actuellement 'en préparation'. La phase actuelle de développement comprend des démonstrations contrôlées et des évaluations architecturales. Nous vous invitons à contacter l'équipe de PT SYDECO pour discuter de vos exigences opérationnelles et du périmètre d'évaluation actuel.",
        },
        {
          q: "L'IA peut-elle prendre des mesures de réponse de manière autonome ?",
          a: "Non. Dans l'architecture RISKIPSO, le moteur Sydeco LightML fonctionne strictement comme un modèle consultatif fournissant des observations. Le modèle d'IA ne dispose d'aucune autorité pour approuver ou exécuter des réponses. L'autorité d'exécution absolue reste détenue par des politiques versionnées explicites et des examinateurs humains autorisés.",
        },
        {
          q: "S'intègre-t-il avec Wazuh ?",
          a: "Des travaux de préparation d'adaptateurs et d'intégration liés à Wazuh existent au stade de développement ; l'ingestion et la transmission d'événements de bout en bout en direct sont qualifiées spécifiquement selon l'environnement cible du client.",
        },
        {
          q: "RISKIPSO garantit-il une certification de conformité réglementaire ?",
          a: "Aucune garantie de conformité réglementaire ni certification externe clé en main n'est revendiquée. RISKIPSO fournit des enregistrements structurés et des preuves vérifiables pour soutenir les processus d'audit interne et de gouvernance souveraine de votre organisation.",
        },
      ]
    : [
        {
          q: "Is RISKIPSO available right now?",
          a: "RISKIPSO is currently 'in preparation.' The current development phase encompasses controlled demonstrations and architectural evaluation. We invite you to contact PT SYDECO to discuss your operational requirements and the current evaluation scope.",
        },
        {
          q: "Can the AI take response actions autonomously?",
          a: "No. In the RISKIPSO architecture, Sydeco LightML functions strictly as an advisory model providing observations. The AI model does not possess authority to approve or execute responses. Absolute execution authority remains with explicit, versioned policies and authorized human reviewers.",
        },
        {
          q: "Does it integrate with Wazuh?",
          a: "Wazuh-related adapter and integration preparation work exists; live end-to-end event ingestion and delivery remain separately qualified for the specific customer target environment.",
        },
        {
          q: "Does RISKIPSO guarantee compliance certification?",
          a: "No regulatory compliance guarantee or external certification is claimed. RISKIPSO provides structured records and verifiable evidence to assist your organization's internal auditing and sovereign governance workflows.",
        },
      ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-gray-800 dark:text-gray-200">
      <Navbar />

      {/* Breadcrumb Navigation */}
      <div className="pt-32 sm:pt-36 pb-4 bg-white dark:bg-slate-900 border-b border-gray-100 dark:border-gray-800">
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <nav className="flex items-center space-x-2 text-sm">
            <Link
              href="/"
              className="text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center"
            >
              <Home className="h-4 w-4 mr-1" />
              {t("navigation.home")}
            </Link>
            <ChevronRight className="h-4 w-4 text-gray-400" />
            <Link
              href="/products"
              className="text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              {t("navigation.products")}
            </Link>
            <ChevronRight className="h-4 w-4 text-gray-400" />
            <span className="text-gray-900 dark:text-white font-semibold flex items-center gap-2">
              RISKIPSO
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/40">
                {isId ? "dalam persiapan" : isFr ? "en préparation" : "in preparation"}
              </span>
            </span>
          </nav>
        </div>
      </div>

      {/* Hero Section */}
      <motion.section
        ref={heroRef}
        className="relative pt-12 pb-24 overflow-hidden bg-gradient-to-b from-white via-blue-50/20 to-slate-50 dark:from-slate-900 dark:via-blue-950/10 dark:to-slate-950"
        initial="hidden"
        animate={heroInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        {/* Glow ambient background */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-cyan-500/10 via-blue-500/10 to-indigo-500/10 rounded-full blur-[140px] pointer-events-none" />

        <div className="container mx-auto px-8 lg:px-16 xl:px-24 relative z-10">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <motion.div variants={itemVariants} className="lg:col-span-7 space-y-6">
              {/* Eyebrow & Badges */}
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge
                  variant="secondary"
                  className="px-3.5 py-1 bg-blue-100/80 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200/60 font-semibold uppercase tracking-wider text-xs"
                >
                  <Shield className="w-3.5 h-3.5 mr-1.5 text-blue-600 dark:text-blue-400" />
                  {isId ? "RISKIPSO · SOC-AI-SOAR BERDAULAT" : isFr ? "RISKIPSO · SOC-AI-SOAR SOUVERAIN" : "RISKIPSO · SOVEREIGN SOC-AI-SOAR"}
                </Badge>
                <Badge
                  variant="outline"
                  className="px-3 py-1 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700/60 text-xs font-medium"
                >
                  <Clock className="w-3 h-3 mr-1 text-amber-600 dark:text-amber-400" />
                  {isId ? "Dalam Persiapan (In Preparation)" : isFr ? "En Préparation (In Preparation)" : "In Preparation"}
                </Badge>
              </div>

              {/* Main Headline */}
              <h1
                className={`${poppins.className} text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-950 dark:text-white leading-[1.12] tracking-tight`}
              >
                {isId
                  ? "Tempatkan kendali manusia di pusat respons keamanan."
                  : isFr
                  ? "Placez le contrôle humain au cœur de la réponse de sécurité."
                  : "Put human control at the center of security response."}
              </h1>

              {/* Subtitle / Body */}
              <p className="text-lg sm:text-xl text-gray-700 dark:text-gray-300 leading-relaxed max-w-2xl">
                {isId
                  ? "RISKIPSO dikembangkan untuk membantu tim keamanan meninjau peristiwa, menerapkan kebijakan yang jelas, mengoordinasikan respons terbatas, dan memeriksa bukti yang dapat ditelusuri—dengan AI sebagai masukan pendukung."
                  : isFr
                  ? "RISKIPSO est développé pour aider les équipes de sécurité à examiner les événements, appliquer des politiques explicites, coordonner des réponses délimitées et inspecter des preuves traçables—avec l'IA comme apport consultatif."
                  : "RISKIPSO is being developed to help security teams review events, apply explicit policies, coordinate bounded responses, and inspect traceable evidence—with AI as an advisory input."}
              </p>

              {/* Development Status Notice Card */}
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-sm text-amber-900 dark:text-amber-200 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">
                    {isId ? "Catatan Status Pengembangan: " : isFr ? "Avis sur l'état de développement : " : "Development Status Notice: "}
                  </span>
                  {isId
                    ? "Cakupan demonstrasi terkontrol; penerimaan produk secara menyeluruh masih terbuka. Informasi di halaman ini memaparkan arah perancangan produk."
                    : isFr
                    ? "Périmètre de démonstration contrôlé ; l'acceptation globale du produit reste ouverte. Cette page décrit l'architecture visée et le périmètre de développement."
                    : "Controlled demonstration scope; full product acceptance remains open. This page describes intended product architecture and development scope."}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
                <a
                  href="https://sydeco.taplink.id/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex"
                >
                  <Button
                    size="lg"
                    className="w-full sm:w-auto rounded-full bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-lg hover:shadow-blue-500/25 px-8 transition-all"
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    {isId ? "Diskusikan Kebutuhan Anda" : isFr ? "Discutez de vos besoins" : "Discuss your requirements"}
                  </Button>
                </a>
                <a href="#workflow" className="inline-flex">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto rounded-full border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-800 dark:text-gray-200 font-semibold px-6"
                  >
                    {isId ? "Lihat Alur Kerja" : isFr ? "Explorer le flux de travail" : "Explore the workflow"}
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </a>
              </div>
            </motion.div>

            {/* Right Visual / Logo Card */}
            <motion.div variants={itemVariants} className="lg:col-span-5">
              <div className="relative group">
                {/* Glow ring */}
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-500 rounded-3xl blur-xl opacity-30 group-hover:opacity-50 transition duration-700" />

                <Card className="relative p-8 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-gray-200/80 dark:border-gray-800 rounded-3xl shadow-2xl flex flex-col items-center text-center">
                  {/* Status ribbon */}
                  <div className="absolute top-5 right-5">
                    <span className="text-[11px] font-semibold tracking-wide uppercase px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200/50 dark:border-blue-800/40">
                      SOC-AI-SOAR
                    </span>
                  </div>

                  {/* Logo Display */}
                  <div className="w-full max-w-[280px] h-[220px] relative flex items-center justify-center my-4 p-4 rounded-2xl bg-gradient-to-b from-gray-50/50 to-white/80 dark:from-slate-800/40 dark:to-slate-900/40 border border-gray-100 dark:border-gray-800">
                    <Image
                      src="/products/riskipso-logo.png"
                      alt="RISKIPSO Logo"
                      width={260}
                      height={200}
                      className="object-contain drop-shadow-md transition-transform duration-500 group-hover:scale-105"
                      priority
                    />
                  </div>

                  {/* Product Signature */}
                  <div className="space-y-2 mt-2 w-full">
                    <h3 className={`${poppins.className} text-xl font-bold text-gray-900 dark:text-white`}>
                      RISKIPSO™
                    </h3>
                    <p className="text-xs uppercase tracking-wider font-semibold text-blue-600 dark:text-blue-400">
                      {isId
                        ? "Respons Keamanan Terkendali dengan AI Penasihat"
                        : isFr
                        ? "Réponse de sécurité contrôlée avec IA consultative"
                        : "Controlled Security Response with Advisory AI"}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 pt-1 leading-relaxed">
                      {isId
                        ? "Didukung oleh mesin inferensi Sydeco LightML untuk observasi model berintegritas tinggi."
                        : isFr
                        ? "Propulsé par le moteur d'inférence Sydeco LightML pour des signaux de modèle à haute intégrité."
                        : "Powered by Sydeco LightML inference engine for high-integrity advisory signals."}
                    </p>
                  </div>

                  {/* Key Guardrails Pill Grid */}
                  <div className="grid grid-cols-2 gap-2 mt-6 w-full pt-4 border-t border-gray-100 dark:border-gray-800 text-left">
                    <div className="p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50 text-xs">
                      <span className="text-gray-400 block text-[10px] uppercase font-bold">Authority</span>
                      <span className="font-semibold text-gray-800 dark:text-gray-200">
                        {isId ? "Persetujuan Manusia" : isFr ? "Approbation Humaine" : "Human Approval"}
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50 text-xs">
                      <span className="text-gray-400 block text-[10px] uppercase font-bold">AI Role</span>
                      <span className="font-semibold text-gray-800 dark:text-gray-200">
                        {isId ? "LightML Penasihat" : isFr ? "LightML Consultatif" : "Advisory LightML"}
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50 text-xs">
                      <span className="text-gray-400 block text-[10px] uppercase font-bold">Scope</span>
                      <span className="font-semibold text-gray-800 dark:text-gray-200">
                        {isId ? "Terbatas & Reversibel" : isFr ? "Délimité & Réversible" : "Bounded & Reversible"}
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50 text-xs">
                      <span className="text-gray-400 block text-[10px] uppercase font-bold">Evidence</span>
                      <span className="font-semibold text-gray-800 dark:text-gray-200">
                        {isId ? "Hash Kriptografis" : isFr ? "Hachage Cryptographique" : "Cryptographic Hash"}
                      </span>
                    </div>
                  </div>
                </Card>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* The Problem / Differentiation Section */}
      <motion.section
        ref={problemRef}
        className="py-20 bg-white dark:bg-slate-900 border-y border-gray-200/60 dark:border-gray-800 relative"
        initial="hidden"
        animate={problemInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
            <Badge
              variant="secondary"
              className="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-semibold uppercase text-xs"
            >
              {isId ? "Tantangan Utama & Prinsip Solusi" : isFr ? "Défis Clés & Approche" : "The Core Problem & Approach"}
            </Badge>
            <h2 className={`${poppins.className} text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white`}>
              {isId
                ? "Menjembatani Kesenjangan Antara Peringatan dan Tindakan Tanggap Terotorisasi"
                : isFr
                ? "Combler le fossé entre l'alerte et la réponse autorisée"
                : "Bridging the Gap Between Alert Arrival and Authorized Response"}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-base leading-relaxed">
              {isId
                ? "Banyak sistem otomasi keamanan bertindak seperti 'kotak hitam' yang dapat mengeksekusi remediasi berbahaya tanpa kontrol yang dapat dipertanggungjawabkan. RISKIPSO dibangun di atas prinsip kendali ketat manusia dan akuntabilitas kebijakan."
                : isFr
                ? "Les automatisations SOAR traditionnelles risquent souvent d'exécuter des actions imprévues ou des scripts opaques. RISKIPSO impose des politiques explicites, une séparation stricte des rôles et une vérification humaine au cœur du processus."
                : "Traditional SOAR automation often introduces risks of runaway actions or opaque black-box scripts. RISKIPSO enforces explicit policy, strict separation of roles, and human-in-the-loop verification."}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-6 bg-slate-50 dark:bg-slate-800/60 border-gray-200/80 dark:border-gray-700/80 rounded-2xl space-y-4">
              <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h3 className={`${poppins.className} text-lg font-bold text-gray-900 dark:text-white`}>
                {isId ? "Risiko Otomasi 'Kotak Hitam'" : isFr ? "Le Risque de l'Automatisation Opaque" : "The Risk of Black-Box Automation"}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                {isId
                  ? "Tindakan otomatis tanpa verifikasi manusia sering kali memutus layanan kritis atau memblokir pengguna sah akibat kesalahan klasifikasi."
                  : isFr
                  ? "Des scripts automatisés sans vérification humaine peuvent interrompre des opérations critiques ou bloquer des utilisateurs légitimes sur la base de modèles imprécis."
                  : "Automated scripts firing without verified authorization can sever critical operations or lock out legitimate users based on flawed models."}
              </p>
            </Card>

            <Card className="p-6 bg-slate-50 dark:bg-slate-800/60 border-gray-200/80 dark:border-gray-700/80 rounded-2xl space-y-4">
              <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Scale className="w-6 h-6" />
              </div>
              <h3 className={`${poppins.className} text-lg font-bold text-gray-900 dark:text-white`}>
                {isId ? "Kebijakan Eksplisit & Terikat" : isFr ? "Politiques Explicites & Versionnées" : "Explicit & Versioned Policies"}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                {isId
                  ? "Setiap proposal tindakan respons harus terikat pada target spesifik dan kebijakan yang memiliki versi resmi, sehingga dapat diuji sebelum dieksekusi."
                  : isFr
                  ? "Chaque action de confinement proposée doit être liée à une politique explicite et versionnée garantissant des limites prévisibles et auditables."
                  : "Every proposed containment action must bind to an explicit, versioned policy contract ensuring predictable and auditable boundaries."}
              </p>
            </Card>

            <Card className="p-6 bg-slate-50 dark:bg-slate-800/60 border-gray-200/80 dark:border-gray-700/80 rounded-2xl space-y-4">
              <div className="w-12 h-12 rounded-xl bg-teal-100 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                <UserCheck className="w-6 h-6" />
              </div>
              <h3 className={`${poppins.className} text-lg font-bold text-gray-900 dark:text-white`}>
                {isId ? "Kekuasaan Mutlak Pengawas Manusia" : isFr ? "L'Autorité Humaine au Centre" : "Human Authority as Core Truth"}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                {isId
                  ? "Model AI LightML hanya memberi masukan observasi analitis. Persetujuan manusia terpisah mutlak diperlukan sebelum tindakan apa pun dilakukan."
                  : isFr
                  ? "Les observations de l'IA agissent strictement comme des apports consultatifs. Un opérateur humain autorisé doit valider et approuver indépendamment chaque action sensible."
                  : "AI observations act strictly as advisory inputs. An authorized human operator must validate and authorize sensitive actions independently."}
              </p>
            </Card>
          </div>
        </div>
      </motion.section>

      {/* 6-Step Workflow Section */}
      <motion.section
        id="workflow"
        ref={workflowRef}
        className="py-24 bg-slate-50 dark:bg-slate-950 relative overflow-hidden"
        initial="hidden"
        animate={workflowInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-20">
            <Badge
              variant="secondary"
              className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-semibold uppercase text-xs"
            >
              {isId ? "Alur Kerja 6 Tahap" : isFr ? "Flux de Travail en 6 Étapes" : "The Six-Stage Workflow"}
            </Badge>
            <h2 className={`${poppins.className} text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white`}>
              {isId
                ? "Alur Kerja Respons Terkendali (Controlled Response Workflow)"
                : isFr
                ? "Flux de Travail de Réponse Contrôlée"
                : "Controlled Security Response Workflow"}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-base leading-relaxed">
              {isId
                ? "Ilustrasi alur kerja dari penerimaan peristiwa hingga pencatatan bukti forensik, di mana kendali manusia tetap berada di pusat proses."
                : isFr
                ? "Cycle conceptuel étape par étape, de l'ingestion de télémétrie à la capture de preuves inviolables—avec des points de contrôle humains continus."
                : "Step-by-step conceptual lifecycle from telemetry ingest to tamper-evident evidence capture—with human checkpoints throughout."}
            </p>
            <div className="inline-block pt-1">
              <span className="text-xs px-3 py-1 rounded-full bg-slate-200/70 dark:bg-slate-800 text-gray-600 dark:text-gray-400 font-medium">
                {isId
                  ? "Label: Konsep alur kerja produk — bukan tampilan status operasional langsung"
                  : isFr
                  ? "Concept de flux de travail produit — pas un affichage de statut opérationnel en direct"
                  : "Product workflow concept — not a live operational status display"}
              </span>
            </div>
          </div>

          {/* Workflow Cards Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workflowSteps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <Card
                  key={idx}
                  className="p-6 rounded-2xl relative flex flex-col justify-between transition-all duration-300 hover:shadow-xl bg-white dark:bg-slate-900 border-gray-200/80 dark:border-gray-800"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-black text-gray-300 dark:text-gray-700 font-mono">
                        {step.step}
                      </span>
                      <div className={`p-2.5 rounded-xl border ${step.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>

                    <div>
                      <h3 className={`${poppins.className} text-lg font-bold text-gray-900 dark:text-white`}>
                        {step.title}
                      </h3>
                      <p className="text-xs font-semibold uppercase text-blue-600 dark:text-blue-400 mt-0.5 tracking-wider">
                        {step.subtitle}
                      </p>
                    </div>

                    <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>

                  {step.callout && (
                    <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 text-xs font-medium text-gray-600 dark:text-gray-400 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 flex-shrink-0 text-blue-600 dark:text-blue-400" />
                      <span>{step.callout}</span>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* 7 Feature Highlights Section */}
      <motion.section
        ref={featuresRef}
        className="py-24 bg-white dark:bg-slate-900 border-y border-gray-200/60 dark:border-gray-800 relative"
        initial="hidden"
        animate={featuresInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-20">
            <Badge
              variant="secondary"
              className="bg-cyan-100 dark:bg-cyan-900/30 text-cyan-800 dark:text-cyan-300 font-semibold uppercase text-xs"
            >
              {isId ? "Kemampuan Utama Produk" : isFr ? "Capacités Principales" : "Core Capabilities"}
            </Badge>
            <h2 className={`${poppins.className} text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white`}>
              {isId
                ? "Tujuh Pilar Respons Keamanan Terkendali"
                : isFr
                ? "Sept Piliers d'une Réponse de Sécurité Contrôlée"
                : "Seven Pillars of Controlled Security Response"}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-base leading-relaxed">
              {isId
                ? "RISKIPSO sedang dikembangkan berdasarkan kapabilitas respons keamanan terkendali berikut ini:"
                : isFr
                ? "RISKIPSO est développé autour des capacités de réponse de sécurité contrôlée suivantes :"
                : "RISKIPSO is being developed around the following controlled security-response capabilities:"}
            </p>
          </div>

          <div className="space-y-16">
            {featureGroups.map((group, gIdx) => (
              <div key={gIdx} className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="h-6 w-1 bg-gradient-to-b from-blue-600 to-cyan-500 rounded-full" />
                  <h3 className={`${poppins.className} text-xl font-bold text-gray-900 dark:text-white`}>
                    {group.groupTitle}
                  </h3>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {group.cards.map((card, cIdx) => {
                    const Icon = card.icon;
                    return (
                      <Card
                        key={cIdx}
                        className="p-6 bg-slate-50 dark:bg-slate-800/50 border-gray-200/70 dark:border-gray-800 rounded-2xl flex flex-col justify-between hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-300"
                      >
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                              <Icon className="w-5 h-5" />
                            </div>
                            <span className="text-[11px] font-semibold uppercase px-2.5 py-0.5 rounded-full bg-gray-200/70 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                              {card.badge}
                            </span>
                          </div>

                          <div>
                            <h4 className={`${poppins.className} text-base font-bold text-gray-900 dark:text-white`}>
                              {card.title}
                            </h4>
                            <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                              {card.subtitle}
                            </p>
                          </div>

                          <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                            {card.desc}
                          </p>
                        </div>

                        <div className="mt-6 pt-4 border-t border-gray-200/60 dark:border-gray-700/60 text-xs text-gray-500 dark:text-gray-400">
                          <span className="font-semibold text-gray-700 dark:text-gray-300">
                            {isId ? "Manfaat bagi Pengguna: " : isFr ? "Valeur Client : " : "Customer Value: "}
                          </span>
                          {card.value}
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Evaluation Scenarios & Claim Boundaries Section */}
      <motion.section
        ref={scenariosRef}
        className="py-24 bg-white dark:bg-slate-900 border-y border-gray-200/60 dark:border-gray-800"
        initial="hidden"
        animate={scenariosInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
            <Badge
              variant="secondary"
              className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300 font-semibold uppercase text-xs"
            >
              {isId ? "Skenario Evaluasi & Batasan Klaim" : isFr ? "Scénarios d'Évaluation & Limites" : "Evaluation Scenarios & Boundaries"}
            </Badge>
            <h2 className={`${poppins.className} text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white`}>
              {isId
                ? "Skenario Demonstrasi Terkontrol"
                : isFr
                ? "Scénarios d'Évaluation Contrôlés"
                : "Controlled Evaluation Scenarios"}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-base leading-relaxed">
              {isId
                ? "RISKIPSO diuji pada skenario evaluasi terisolasi untuk membuktikan arsitektur sebelum peluncuran operasional."
                : isFr
                ? "RISKIPSO est évalué dans des scénarios strictement isolés pour étayer les concepts d'architecture sans surestimer les capacités."
                : "RISKIPSO is evaluated within strictly isolated scenarios to substantiate design concepts without overstating capabilities."}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {evaluationScenarios.map((scen, idx) => {
              const Icon = scen.icon;
              return (
                <Card
                  key={idx}
                  className="p-6 bg-slate-50 dark:bg-slate-800/50 border-gray-200/70 dark:border-gray-800 rounded-2xl flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">
                        {scen.tag}
                      </span>
                      <Icon className="w-5 h-5 text-gray-400" />
                    </div>
                    <h3 className={`${poppins.className} text-lg font-bold text-gray-900 dark:text-white`}>
                      {scen.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                      {scen.desc}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-gray-200/60 dark:border-gray-700/60 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    ✓ {scen.highlight}
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Explicit Claim Boundaries (Commitment to Integrity) */}
          <div
            ref={boundariesRef}
            className="p-8 rounded-3xl bg-slate-100/80 dark:bg-slate-800/60 border border-gray-200 dark:border-gray-700 space-y-4"
          >
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              <h3 className={`${poppins.className} text-xl font-bold text-gray-900 dark:text-white`}>
                {isId ? "Komitmen Keterbukaan & Batasan Klaim Publik" : isFr ? "Engagement de Transparence & Limites des Revendications" : "Integrity Notice & Boundaries of Claims"}
              </h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              {isId
                ? "Sesuai dengan prinsip etika dan tata kelola teknologi PT SYDECO, kami secara transparan menyatakan bahwa RISKIPSO saat ini berada pada tahap persiapan. Kami tidak mengiklankan tindakan remediasi otonom tanpa izin, kendali endpoint sewenang-wenang (arbitrary endpoint control), kompatibilitas SIEM universal tanpa kualifikasi, ataupun jaminan sertifikasi kepatuhan instan. Setiap klaim kapabilitas operasional didasarkan pada bukti teknis yang dapat dipertanggungjawabkan."
                : isFr
                ? "Conformément aux principes de gouvernance technologique de PT SYDECO, nous déclarons de manière transparente que RISKIPSO est en cours de développement. Nous excluons expressément toute allégation de remédiation autonome non approuvée, de contrôle d'endpoint arbitraire, de compatibilité SIEM universelle non qualifiée ou de garantie de conformité clé en main. Les déploiements et intégrations sont qualifiés spécifiquement pour chaque infrastructure cliente."
                : "In alignment with PT SYDECO's technological governance principles, we clearly disclose that RISKIPSO is in active development. We explicitly withhold claims of autonomous unapproved remediation, arbitrary endpoint control, universal unverified SIEM compatibility, or turnkey certified compliance guarantees. Deployment parameters and operational integration are qualified per specific customer infrastructure."}
            </p>
          </div>
        </div>
      </motion.section>

      {/* Deployment & Sovereign Stance Section */}
      <section className="py-20 bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 text-white relative overflow-hidden">
        <div className="container mx-auto px-8 lg:px-16 xl:px-24 relative z-10">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <Badge className="bg-blue-500/20 text-blue-300 border-blue-400/30 uppercase text-xs">
                {isId ? "Kedaulatan Digital & Kontrol Lokal" : isFr ? "Souveraineté Numérique & Contrôle Local" : "Digital Sovereignty & Local Control"}
              </Badge>
              <h2 className={`${poppins.className} text-3xl sm:text-4xl font-extrabold leading-tight`}>
                {isId
                  ? "Dirancang Khusus untuk Alur Kerja Keamanan Terkendali Lokal"
                  : isFr
                  ? "Conçu pour des Flux de Sécurité Contrôlés Localement"
                  : "Designed for Locally Controlled Security Workflows"}
              </h2>
              <p className="text-blue-100/80 text-base leading-relaxed max-w-2xl">
                {isId
                  ? "Mendukung kedaulatan digital Indonesia dengan kapabilitas instalasi on-premise dan infrastruktur berdaulat, meminimalkan ketergantungan pada pemrosesan cloud pihak ketiga yang tidak terverifikasi."
                  : isFr
                  ? "Conçu pour soutenir les exigences de cybersécurité souveraines avec des contrôles vérifiables localement, renforçant la résilience numérique et réduisant les dépendances aux clouds étrangers non vérifiés."
                  : "Engineered to support sovereign cybersecurity requirements with locally verifiable controls, reinforcing digital resilience and reducing unverified third-party cloud exposures."}
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col gap-3">
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm text-sm">
                <span className="font-bold text-cyan-300 block">
                  {isId ? "✓ SOC-AI-SOAR Berdaulat" : isFr ? "✓ SOC-AI-SOAR Souverain" : "✓ Sovereign SOC-AI-SOAR"}
                </span>
                <span className="text-xs text-gray-300">
                  {isId ? "Dibangun dengan kepemilikan teknologi domestik" : isFr ? "Conçu avec une maîtrise technologique souveraine" : "Engineered with domestic technology ownership"}
                </span>
              </div>
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm text-sm">
                <span className="font-bold text-teal-300 block">
                  {isId ? "✓ LightML Penasihat" : isFr ? "✓ LightML Consultatif" : "✓ Advisory LightML"}
                </span>
                <span className="text-xs text-gray-300">
                  {isId ? "Inferensi ML lokal berkecepatan tinggi tanpa kebocoran data" : isFr ? "Inférence ML locale rapide sans fuite de données" : "Fast, local ML inference without data leakage"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <motion.section
        ref={faqRef}
        className="py-24 bg-slate-50 dark:bg-slate-950"
        initial="hidden"
        animate={faqInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24 max-w-4xl">
          <div className="text-center space-y-4 mb-16">
            <Badge
              variant="secondary"
              className="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-semibold uppercase text-xs"
            >
              {isId ? "Pertanyaan Umum" : isFr ? "Foire Aux Questions" : "Frequently Asked Questions"}
            </Badge>
            <h2 className={`${poppins.className} text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white`}>
              {isId ? "Pertanyaan Seputar RISKIPSO" : isFr ? "Questions Fréquentes sur RISKIPSO" : "Everything You Need to Know"}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-base">
              {isId
                ? "Jawaban langsung mengenai status ketersediaan, wewenang AI, dan integrasi sistem."
                : isFr
                ? "Réponses claires concernant la disponibilité du produit, les limites de l'IA et l'évaluation."
                : "Straightforward answers regarding product availability, AI boundaries, and evaluation."}
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, i) => {
              const isOpen = activeFaq === i;
              return (
                <Card
                  key={i}
                  className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-slate-900 overflow-hidden transition-all duration-200"
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : i)}
                    className="w-full p-6 text-left flex items-center justify-between gap-4 font-semibold text-gray-900 dark:text-white"
                  >
                    <span className="text-base sm:text-lg flex items-center gap-3">
                      <HelpCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                      {faq.q}
                    </span>
                    <ChevronRight
                      className={`w-5 h-5 text-gray-400 transition-transform duration-200 flex-shrink-0 ${
                        isOpen ? "rotate-90 text-blue-600" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-6 pt-2 text-sm text-gray-600 dark:text-gray-300 leading-relaxed border-t border-gray-100 dark:border-gray-800/80">
                      {faq.a}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      </motion.section>

      <Footer />
    </div>
  );
}
