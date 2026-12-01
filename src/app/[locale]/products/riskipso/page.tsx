"use client";

import { Poppins } from "next/font/google";
import localFont from "next/font/local";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ShieldCheck,
  Activity,
  Sparkles,
  UserCheck,
  FileCheck2,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Clock,
  Lock,
  Server,
  CheckCircle2,
  MessageSquare,
  Home,
  HelpCircle,
} from "lucide-react";
import { useState } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import ProductCtaSection from "@/components/product-cta-section";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = localFont({
  src: "../../../../fonts/Inter-latin.woff2",
  weight: "400 600",
  style: "normal",
  display: "swap",
  variable: "--font-inter",
});

const jetbrainsMono = localFont({
  src: "../../../../fonts/JetBrainsMono-latin.woff2",
  weight: "400 500",
  style: "normal",
  display: "swap",
  variable: "--font-jetbrains-mono",
});

export default function RiskipsoProductPage() {
  const locale = useLocale();
  const isId = locale === "id";
  const isFr = locale === "fr";
  const [openFaqs, setOpenFaqs] = useState<number[]>([0, 1, 2]);
  const [isFullySigned, setIsFullySigned] = useState(false);
  const [copiedHash, setCopiedHash] = useState(false);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 2000);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 2000);
    }
  };

  const toggleFaq = (index: number) => {
    setOpenFaqs((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  // 5-Step Workflow: "From Security Alert to Controlled Response"
  const workflowSteps = isId
    ? [
        {
          num: "01",
          title: "Peristiwa Keamanan",
          desc: "Telemetri dan alert dari SIEM atau sistem Anda diterima.",
          icon: Activity,
          color: "text-blue-500 bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900/50",
          tag: "Deteksi",
        },
        {
          num: "02",
          title: "Analisis Berbantuan AI",
          desc: "AI lokal menyaring data dan menyusun usulan opsi tindakan penanganan.",
          icon: Sparkles,
          color: "text-purple-500 bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-900/50",
          tag: "Analisis",
        },
        {
          num: "03",
          title: "Otorisasi Manusia",
          desc: "Operator berwenang meninjau dan menyetujui respons secara eksplisit.",
          icon: UserCheck,
          color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900/50",
          tag: "Otorisasi",
        },
        {
          num: "04",
          title: "Respons Terkendali",
          desc: "Tindakan terotorisasi dijalankan secara ketat dalam batasan operasional yang ditentukan.",
          icon: ShieldCheck,
          color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/50",
          tag: "Eksekusi",
        },
        {
          num: "05",
          title: "Verifikasi & Bukti",
          desc: "Tim memverifikasi hasil tindakan dan menyimpan rekaman log integritas yang dapat dibuktikan.",
          icon: FileCheck2,
          color: "text-teal-500 bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-900/50",
          tag: "Verifikasi",
        },
      ]
    : isFr
    ? [
        {
          num: "01",
          title: "Événement de Sécurité",
          desc: "Réception de la télémétrie et des alertes de votre SIEM.",
          icon: Activity,
          color: "text-blue-500 bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900/50",
          tag: "Détection",
        },
        {
          num: "02",
          title: "Analyse Assistée par l'IA",
          desc: "Une IA locale analyse la menace et suggère des options adaptées.",
          icon: Sparkles,
          color: "text-purple-500 bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-900/50",
          tag: "Analyse",
        },
        {
          num: "03",
          title: "Autorisation Humaine",
          desc: "Un opérateur habilité valide et approuve formellement la réponse.",
          icon: UserCheck,
          color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900/50",
          tag: "Validation",
        },
        {
          num: "04",
          title: "Réponse Contrôlée",
          desc: "Actions autorisées exécutées strictement dans des limites opérationnelles définies.",
          icon: ShieldCheck,
          color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/50",
          tag: "Action",
        },
        {
          num: "05",
          title: "Vérification & Preuves",
          desc: "L'équipe vérifie le résultat opérationnel et conserve un journal cryptographique vérifiable.",
          icon: FileCheck2,
          color: "text-teal-500 bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-900/50",
          tag: "Vérification",
        },
      ]
    : [
        {
          num: "01",
          title: "Security Event",
          desc: "Telemetry and alerts received from your existing SIEM or logs.",
          icon: Activity,
          color: "text-blue-500 bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900/50",
          tag: "Ingestion",
        },
        {
          num: "02",
          title: "AI-Assisted Analysis",
          desc: "Local machine learning contextualizes the threat and suggests options—never acts alone.",
          icon: Sparkles,
          color: "text-purple-500 bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-900/50",
          tag: "Reasoning",
        },
        {
          num: "03",
          title: "Human Authorization",
          desc: "An authorized operator explicitly reviews and signs off on the response.",
          icon: UserCheck,
          color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900/50",
          tag: "Sign-off",
        },
        {
          num: "04",
          title: "Controlled Response",
          desc: "Authorized responses executed strictly within defined operational limits.",
          icon: ShieldCheck,
          color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/50",
          tag: "Action",
        },
        {
          num: "05",
          title: "Verification & Evidence",
          desc: "The team verifies the operational outcome and preserves a cryptographically verifiable log of the action.",
          icon: FileCheck2,
          color: "text-teal-500 bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-900/50",
          tag: "Verification",
        },
      ];

  // 3 Benefit Cards
  const benefits = isId
    ? [
        {
          title: "Peninjauan Peristiwa Keamanan Lebih Jelas",
          subtitle: "Konteks peristiwa terstruktur",
          desc: "Membantu operator meninjau informasi peristiwa dan telemetri keamanan terstruktur dengan bantuan AI lokal—tanpa mengirim data log sensitif ke luar infrastruktur Anda.",
          icon: Activity,
        },
        {
          title: "Kendali Penuh Atas Setiap Tindakan",
          subtitle: "Otorisasi manusia",
          desc: "AI bertindak sebagai penasihat, namun operator yang mengambil keputusan. Tidak ada tindakan isolasi atau perubahan sistem yang dapat berjalan tanpa persetujuan personel berwenang.",
          icon: UserCheck,
        },
        {
          title: "Keputusan & Hasil yang Dapat Dilacak",
          subtitle: "Pencatatan siap audit",
          desc: "Menyimpan catatan keputusan, tindakan, dan hasil yang dapat dilacak dengan log integritas untuk mendukung tata kelola keamanan dan tinjauan audit.",
          icon: FileCheck2,
        },
      ]
    : isFr
    ? [
        {
          title: "Examen Plus Clair des Événements",
          subtitle: "Contexte d'événement structuré",
          desc: "Aide les opérateurs à examiner les informations d'événements et la télémétrie de sécurité avec l'assistance d'une IA locale—sans transférer de données sensibles hors de votre infrastructure.",
          icon: Activity,
        },
        {
          title: "Contrôle Total sur les Réponses",
          subtitle: "Autorisation humaine",
          desc: "L'IA conseille, mais les opérateurs décident. Aucune action de confinement ou de modification système ne peut s'exécuter sans l'approbation du personnel habilité.",
          icon: UserCheck,
        },
        {
          title: "Décisions & Résultats Traçables",
          subtitle: "Registres auditables",
          desc: "Conserve des registres traçables des décisions, actions et résultats avec des journaux d'intégrité pour faciliter la gouvernance de sécurité et les audits.",
          icon: FileCheck2,
        },
      ]
    : [
        {
          title: "Clearer Review of Security Events",
          subtitle: "Structured event context",
          desc: "Helps operators review structured event information and contextual security telemetry with local AI assistance—without sending sensitive log data outside your infrastructure.",
          icon: Activity,
        },
        {
          title: "Control Over Every Response",
          subtitle: "Human authorization",
          desc: "AI acts as an advisor, but operators make the call. No containment, isolation, or system change can execute without explicit approval from authorized personnel.",
          icon: UserCheck,
        },
        {
          title: "Traceable Decisions & Outcomes",
          subtitle: "Auditable record keeping",
          desc: "Maintains traceable records of decisions, actions, and outcomes with tamper-evident integrity logs to support security governance and audit reviews.",
          icon: FileCheck2,
        },
      ];

  // 3 FAQ Items with clear, expanded answers
  const faqs = isId
    ? [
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
      ]
    : isFr
    ? [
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
      ]
    : [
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
      ];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 selection:bg-blue-500 selection:text-white">
      <Navbar />

      {/* Breadcrumb Navigation */}
      <nav
        aria-label="Breadcrumb"
        className="pt-32 sm:pt-36 pb-4 bg-gradient-to-b from-slate-50 to-white dark:from-gray-950 dark:to-gray-900 border-b border-gray-100 dark:border-gray-800"
      >
        <div className="container mx-auto px-6 sm:px-12 lg:px-20 max-w-6xl">
          <ol className="flex items-center gap-2 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            <li className="flex items-center gap-1.5">
              <Link
                href="/"
                className="flex items-center gap-1 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                <Home className="w-3.5 h-3.5" />
                <span>{isId ? "Beranda" : isFr ? "Accueil" : "Home"}</span>
              </Link>
            </li>
            <li>
              <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            </li>
            <li>
              <Link
                href="/products"
                className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                {isId ? "Produk" : isFr ? "Produits" : "Products"}
              </Link>
            </li>
            <li>
              <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            </li>
            <li className="flex items-center gap-2 font-medium text-gray-900 dark:text-white">
              <span>RISKIPSO</span>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/40">
                {isId ? "dalam persiapan" : isFr ? "en préparation" : "in preparation"}
              </span>
            </li>
          </ol>
        </div>
      </nav>

      {/* 1. TOP HERO: What RISKIPSO Does, Who Controls It, How to Contact */}
      <section className="relative pt-12 pb-16 lg:py-20 bg-gradient-to-b from-white via-blue-50/20 to-white dark:from-gray-900 dark:via-gray-900/60 dark:to-gray-950 overflow-hidden">
        <div className="container mx-auto px-6 sm:px-12 lg:px-20 max-w-6xl relative z-10">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            {/* Left Headline & Pitch */}
            <div className="lg:col-span-8 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/40 text-amber-800 dark:text-amber-300 text-xs font-semibold">
                <Clock className="w-3.5 h-3.5" />
                <span>
                  RISKIPSO &bull;{" "}
                  {isId ? "Dalam Persiapan" : isFr ? "En Préparation" : "In Preparation"}
                </span>
              </div>

              {/* Recommendation 1: AI-Assisted Incident Response. Human Decisions. */}
              <h1
                className={`${poppins.className} text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-950 dark:text-white tracking-tight leading-[1.15]`}
              >
                {isId
                  ? "Respons Insiden Berbantuan AI. Keputusan di Tangan Manusia."
                  : isFr
                  ? "Réponse aux Incidents Assistée par l'IA. Décisions Humaines."
                  : "AI-Assisted Incident Response. Human Decisions."}
              </h1>

              {/* Concise introductory paragraph */}
              <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                {isId
                  ? "RISKIPSO membantu tim keamanan mengevaluasi insiden dengan panduan AI lokal sementara seluruh keputusan respons tetap berada di tangan personel berwenang. Berjalan on-premise, data keamanan dan alur kerja Anda tetap di bawah kendali langsung."
                  : isFr
                  ? "RISKIPSO aide les équipes de sécurité à évaluer les incidents grâce à une IA locale tout en réservant chaque décision de réponse aux opérateurs habilités. Déployé sur site, vos données de sécurité et vos flux restent sous votre contrôle direct."
                  : "RISKIPSO helps security teams evaluate incidents with local AI guidance while reserving all response decisions for authorized operators. Kept on-premise, your security data and response workflows remain under your direct control."}
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <a
                  href="https://sydeco.taplink.id/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto"
                >
                  <Button
                    size="lg"
                    className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold px-7 rounded-xl shadow-lg shadow-blue-500/20"
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    {isId
                      ? "Diskusikan dengan Tim SYDECO"
                      : isFr
                      ? "Échanger avec SYDECO"
                      : "Discuss with SYDECO"}
                  </Button>
                </a>
                <a href="#how-it-works" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto rounded-xl font-medium border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    <span>{isId ? "Pelajari Cara Kerja" : isFr ? "Comment ça marche" : "How It Works"}</span>
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </a>
              </div>
            </div>

            {/* Right Product Identity */}
            <div className="lg:col-span-4 flex justify-center">
              <div className="relative p-8 rounded-3xl bg-gradient-to-br from-blue-500/10 via-indigo-500/5 to-cyan-500/10 border border-blue-200/50 dark:border-blue-800/40 backdrop-blur-sm max-w-sm w-full text-center space-y-4 shadow-xl shadow-blue-500/5">
                <div className="relative w-36 h-36 mx-auto">
                  <Image
                    src="/products/riskipso-logo.png"
                    alt="RISKIPSO Logo"
                    fill
                    sizes="144px"
                    className="object-contain drop-shadow-md"
                    priority
                  />
                </div>
                <div>
                  <h3 className={`${poppins.className} text-xl font-bold text-gray-900 dark:text-white`}>
                    RISKIPSO
                  </h3>
                  <p className="text-xs uppercase font-semibold text-blue-600 dark:text-blue-400 tracking-wider mt-1">
                    {isId ? "Platform Respons Keamanan Berdaulat" : isFr ? "Plateforme de Réponse Souveraine" : "Sovereign Incident Response Platform"}
                  </p>
                </div>
                <div className="pt-2 border-t border-gray-200/60 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-400 space-y-1">
                  <p className="flex items-center justify-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-blue-500" />
                    <span>{isId ? "Otorisasi Manusia Mandiri" : isFr ? "Autorisation Humaine Dédiée" : "Authoritative Human Sign-Off"}</span>
                  </p>
                  <p className="flex items-center justify-center gap-1.5">
                    <Server className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{isId ? "Instalasi On-Premise Lokal" : isFr ? "Déploiement Sur Site Privé" : "Private On-Premise Deployment"}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THE PROBLEM */}
      <section className="py-14 bg-slate-50 dark:bg-gray-900/60 border-y border-gray-100 dark:border-gray-800">
        <div className="container mx-auto px-6 sm:px-12 max-w-5xl text-center space-y-4">
          <Badge
            variant="outline"
            className="uppercase tracking-wider text-xs font-semibold text-gray-600 dark:text-gray-400 border-gray-300 dark:border-gray-700"
          >
            {isId ? "Tantangan Utama" : isFr ? "Le Problème" : "The Core Problem"}
          </Badge>
          <h2 className={`${poppins.className} text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight`}>
            {isId ? (
              "Peringatan Saja Tidak Cukup untuk Menentukan Respons yang Tepat"
            ) : isFr ? (
              "Une Alerte Seule ne Suffit pas pour Agir avec Sérénité"
            ) : (
              <span className="md:whitespace-nowrap">
                An Alert Alone Does Not Tell Your Team What to&nbsp;Do
              </span>
            )}
          </h2>
          <p className="text-gray-700 dark:text-gray-300 text-base sm:text-lg leading-relaxed max-w-4xl mx-auto">
            {isId
              ? "Peringatan keamanan seringkali datang bertubi-tubi tanpa konteks yang jelas. Sebuah alert tidak otomatis memberi tahu tindakan apa yang harus segera diambil, siapa personel yang berhak menyetujuinya, atau bagaimana memverifikasi bahwa respons tersebut efektif tanpa merusak operasional bisnis. Otomatisasi AI penuh berisiko salah langkah, sementara proses manual yang lambat membuka celah bagi peretas."
              : isFr
              ? "Les alertes de sécurité s'accumulent sans donner le contexte nécessaire pour trancher. Une alerte seule n'indique pas quelles mesures immédiates prendre, qui a le pouvoir de les valider, ni comment vérifier l'efficacité d'une réponse sans paralyser l'activité. L'automatisation aveugle est trop risquée, tandis que les approches entièrement manuelles sont trop lentes."
              : "Security teams are overwhelmed by high-volume alerts that lack clear operational context. An alert alone does not tell a team what immediate steps to take, who holds the authority to approve an action, or how to verify that a response was effective without disrupting business operations. Fully autonomous AI introduces unacceptable operational risk, while purely manual workflows are simply too slow."}
          </p>
        </div>
      </section>

      {/* 3. HOW IT WORKS: "From Security Alert to Controlled Response" */}
      <section id="how-it-works" className="py-20 bg-white dark:bg-gray-950">
        <div className="container mx-auto px-6 sm:px-12 lg:px-20 max-w-6xl">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <Badge
              variant="secondary"
              className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-semibold uppercase tracking-wider"
            >
              {isId ? "Alur Operasional" : isFr ? "Fonctionnement" : "How It Works"}
            </Badge>
            {/* Heading updated per recommendation: From Security Alert to Controlled Response */}
            <h2 className={`${poppins.className} text-3xl sm:text-4xl font-extrabold text-gray-950 dark:text-white tracking-tight`}>
              {isId
                ? "Dari Peringatan Keamanan ke Respons Terkendali"
                : isFr
                ? "De l'Alerte de Sécurité à la Réponse Contrôlée"
                : "From Security Alert to Controlled Response"}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
              {isId
                ? "Alur kerja 5 tahap terstruktur yang menjaga manusia tetap memegang kendali penuh di setiap langkah."
                : isFr
                ? "Un flux en 5 étapes garantissant une maîtrise humaine absolue à chaque étape critique."
                : "A disciplined 5-step workflow ensuring authoritative human oversight at every critical step."}
            </p>
          </div>

          {/* Visual Step-by-Step Chain */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
            {workflowSteps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div key={idx} className="relative group">
                  <Card className="h-full p-5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl flex flex-col justify-between hover:shadow-lg hover:border-blue-400 dark:hover:border-blue-600 transition-all duration-300">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold tracking-wider text-gray-400 dark:text-gray-500">
                          {step.num}
                        </span>
                        <div className={`p-2 rounded-xl border ${step.color}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                      </div>
                      <h3 className={`${poppins.className} text-base font-bold text-gray-900 dark:text-white`}>
                        {step.title}
                      </h3>
                      <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                        {step.desc}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800/80 flex items-center gap-1.5 text-[11px] font-medium text-blue-600 dark:text-blue-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{step.tag}</span>
                    </div>
                  </Card>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. MAIN BENEFITS: 3 Cards */}
      <section className="py-20 bg-slate-50/70 dark:bg-gray-900/40 border-y border-gray-100 dark:border-gray-800">
        <div className="container mx-auto px-6 sm:px-12 lg:px-20 max-w-6xl">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <Badge
              variant="secondary"
              className="bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-xs font-semibold uppercase tracking-wider"
            >
              {isId ? "Manfaat Utama" : isFr ? "Bénéfices Clés" : "Core Benefits"}
            </Badge>
            <h2 className={`${poppins.className} text-3xl sm:text-4xl font-extrabold text-gray-950 dark:text-white tracking-tight`}>
              {isId
                ? "Dirancang untuk Membantu Tim Keamanan Bekerja Lebih Terkendali"
                : isFr
                ? "Conçu pour Donner aux Équipes de Sécurité une Confiance Éclairée"
                : "Built to Give Security Teams Confidence and Control"}
            </h2>
            {/* Subtitle updated per recommendation: maintain control over responses and protect sensitive data */}
            <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
              {isId
                ? "Dirancang untuk membantu menjaga kendali atas respons keamanan dan melindungi data sensitif di lingkungan Anda."
                : isFr
                ? "Conçu pour vous aider à garder le contrôle des réponses de sécurité et protéger vos données sensibles."
                : "Designed to help maintain control over security responses and protect sensitive data within your environment."}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <Card
                  key={index}
                  className="p-8 rounded-3xl bg-white dark:bg-gray-900 border border-gray-200/80 dark:border-gray-800 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
                >
                  <div className="space-y-5">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform duration-300">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xs uppercase font-bold text-blue-600 dark:text-blue-400 tracking-wider">
                        {benefit.subtitle}
                      </p>
                      <h3 className={`${poppins.className} text-xl font-bold text-gray-950 dark:text-white mt-1 leading-snug`}>
                        {benefit.title}
                      </h3>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                      {benefit.desc}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. PRODUCT PREVIEW: Clearly labelled demonstration with synthetic data */}
      <section className="py-20 bg-slate-50/70 dark:bg-gray-950 border-y border-gray-200/80 dark:border-gray-800/80">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
            <Badge
              variant="secondary"
              className="bg-cyan-100 dark:bg-cyan-900/40 text-cyan-800 dark:text-cyan-300 text-xs font-semibold uppercase tracking-wider"
            >
              {isId ? "Pratinjau Antarmuka" : isFr ? "Aperçu de la Console" : "Product Preview"}
            </Badge>
            <h2 className={`${poppins.className} text-3xl sm:text-4xl font-extrabold text-gray-950 dark:text-white tracking-tight`}>
              {isId
                ? "Visibilitas Triage Insiden & Alur Kerja Terstruktur"
                : isFr
                ? "Visibilité du Triage et des Flux d'Incidents"
                : "Incident Triage and Workflow Visibility"}
            </h2>
            <p className="text-gray-600 dark:text-gray-300 text-base leading-relaxed">
              {isId
                ? "Ruang kerja demonstrasi read-only ini mengilustrasikan bagaimana tim keamanan memeriksa peringatan yang masuk, mengevaluasi saran AI penasihat lokal, dan melacak otorisasi peran ganda (dual-role) yang diperlukan sebelum tindakan respons dijalankan. Seluruh korelasi peristiwa dan inferensi machine learning dijalankan secara on-premise di infrastruktur Anda sendiri untuk menghindari transmisi data ke cloud eksternal yang tidak terverifikasi."
                : isFr
                ? "Cet espace de démonstration en lecture seule illustre la façon dont les équipes de sécurité examinent les alertes, évaluent les conseils de l'IA locale et surveillent les autorisations à double rôle requises avant toute intervention. Les calculs d'IA et analyses s'exécutent sur site au sein de votre infrastructure, évitant toute fuite vers des tiers non vérifiés."
                : "This read-only demonstration workspace illustrates how security teams inspect incoming alerts, evaluate local AI advisory suggestions, and monitor required dual-role authorizations before response actions proceed. All event correlation and machine learning inferences are executed on-premise within your own infrastructure, avoiding unverified third-party cloud data transmission."}
            </p>
          </div>

          {/* Triage Demonstration Container */}
          <div className={`max-w-4xl mx-auto ${inter.className}`}>
            {/* Preview Controls (Outside main card) */}
            <div className="flex items-center justify-end mb-4">
              <button
                type="button"
                onClick={() => setIsFullySigned(!isFullySigned)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors shadow-sm cursor-pointer"
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isFullySigned ? "bg-emerald-500" : "bg-amber-500"}`}></span>
                <span>{isFullySigned ? "Reset to 1/2 Signed" : "Simulate 2/2 Sign-off"}</span>
              </button>
            </div>

            {/* Main Container */}
            <main className="bg-white dark:bg-[#111113] border border-zinc-200/90 dark:border-zinc-800 rounded-xl shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
              {/* Top Header Bar */}
              <header className="px-5 py-3.5 border-b border-zinc-200/80 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
                <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
                  <span className="text-zinc-500 dark:text-zinc-400 font-medium">riskipso</span>
                  <span className="text-zinc-300 dark:text-zinc-700">/</span>
                  <span className="text-zinc-500 dark:text-zinc-400 font-medium">triage</span>
                  <span className="text-zinc-300 dark:text-zinc-700">/</span>
                  <span className={`${jetbrainsMono.className} text-[13px] font-medium text-zinc-950 dark:text-zinc-100 whitespace-nowrap`}>
                    INC-2026-0428
                  </span>
                </nav>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium tracking-wide uppercase whitespace-nowrap bg-amber-50 text-amber-700 border border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/50">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                    Demo &middot; Synthetic Data
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium tracking-wide uppercase whitespace-nowrap bg-zinc-100 text-zinc-600 border border-zinc-200/80 dark:bg-zinc-900 dark:text-zinc-400 dark:border-zinc-800">
                    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                    </svg>
                    Read-Only
                  </span>
                </div>
              </header>

              {/* Metadata Strip */}
              <section className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-zinc-200/80 dark:divide-zinc-800 border-b border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/30">
                <div className="px-5 py-3.5">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">Target Host</div>
                  <div className={`${jetbrainsMono.className} text-[13px] font-medium text-zinc-900 dark:text-zinc-100`}>lab-host-01</div>
                </div>

                <div className="px-5 py-3.5">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">Source EDR</div>
                  <div className={`${jetbrainsMono.className} text-[13px] font-medium text-zinc-900 dark:text-zinc-100`}>Wazuh-Agent #01</div>
                </div>

                <div className="px-5 py-3.5">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">Workflow State</div>
                  <div className={`inline-flex items-center gap-1.5 text-[13px] font-medium whitespace-nowrap ${isFullySigned ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"}`}>
                    {isFullySigned ? (
                      <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                    ) : (
                      <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                      </svg>
                    )}
                    <span>{isFullySigned ? "APPROVED (Awaiting Execution)" : "PENDING_APPROVAL"}</span>
                  </div>
                </div>

                <div className="px-5 py-3.5">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">Integrity Seal</div>
                  <button
                    type="button"
                    onClick={() => handleCopy("sha256:8f2a9c41e0b3d712c9f4a182d3e07b6c4a91f20e8d5c3b1a7f90e2d4c8a1b5c3")}
                    className={`group inline-flex items-center gap-1.5 ${jetbrainsMono.className} text-[13px] font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 transition-colors cursor-pointer`}
                  >
                    <span>sha256:8f2a...b5c3</span>
                    <svg className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100 transition-opacity" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>
                    </svg>
                  </button>
                </div>
              </section>

              {/* Main Two-Column Content */}
              <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Left Column: LightML Advisory Context */}
                <section className="flex flex-col justify-between border border-zinc-200/90 dark:border-zinc-800 rounded-lg p-5 bg-white dark:bg-[#141417]">
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>
                        </svg>
                        <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-zinc-950 dark:text-zinc-100">LightML Advisory Context</h3>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[11px] font-medium uppercase tracking-wider whitespace-nowrap bg-zinc-100 text-zinc-600 border border-zinc-200/80 dark:bg-zinc-900 dark:text-zinc-400 dark:border-zinc-800">
                        Advisory Only
                      </span>
                    </div>

                    {/* Observed Telemetry & Model Inference */}
                    <div className="rounded-md bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800/80 p-3.5 mb-4">
                      <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2.5">
                        Observed Telemetry &middot; LightML V2
                      </div>
                      <dl className="space-y-2 text-[13px]">
                        <div className="grid grid-cols-[80px_1fr] gap-2 items-baseline">
                          <dt className="text-zinc-500 dark:text-zinc-400">Process</dt>
                          <dd className={`${jetbrainsMono.className} text-[12.5px] text-zinc-900 dark:text-zinc-100 break-all`}>
                            /usr/bin/python3 <span className="text-zinc-500 dark:text-zinc-400">(PID 4182)</span>
                          </dd>
                        </div>
                        <div className="grid grid-cols-[80px_1fr] gap-2 items-baseline">
                          <dt className="text-zinc-500 dark:text-zinc-400">Kernel Feat</dt>
                          <dd className={`${jetbrainsMono.className} text-[12px] text-zinc-900 dark:text-zinc-100`}>
                            12 /proc metrics &middot; anomaly_score: 0.912
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {/* Deterministic Policy Engine Disposition */}
                    <div className="mb-4">
                      <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                        Deterministic Policy Directive (POL-V1.4)
                      </div>
                      <p className="text-[13px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                        Reversible process pause via <span className={`${jetbrainsMono.className} text-[12px] font-medium text-zinc-900 dark:text-zinc-100 bg-zinc-100 dark:bg-zinc-800/80 px-1.5 py-0.5 rounded`}>pidfd_send_signal(SIGSTOP)</span> on PID 4182.
                      </p>
                      <div className="mt-2 flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400 bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/50 px-2.5 py-1 rounded">
                        <Clock className="w-3 h-3 shrink-0" />
                        <span className="text-[11px] font-medium">Restorative Guard: 30s lease arms on execution</span>
                      </div>
                    </div>
                  </div>

                  {/* Footer Meta */}
                  <div className="pt-3 border-t border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                      <span>Anomaly Score</span>
                      <span className={`${jetbrainsMono.className} font-medium tabular-nums text-zinc-900 dark:text-zinc-100`}>0.912</span>
                    </div>
                    <span className={`inline-flex items-center gap-1.5 ${jetbrainsMono.className} text-[11.5px] font-medium text-rose-600 dark:text-rose-400 whitespace-nowrap`}>
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                      Auto-Exec: Disabled
                    </span>
                  </div>
                </section>

                {/* Right Column: Two-Person Authorization */}
                <section className="flex flex-col justify-between border border-zinc-200/90 dark:border-zinc-800 rounded-lg p-5 bg-white dark:bg-[#141417]">
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                        </svg>
                        <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-zinc-950 dark:text-zinc-100">Two-Person Authorization</h3>
                      </div>
                      <span className={`px-2 py-0.5 rounded ${jetbrainsMono.className} text-[11px] font-medium tabular-nums whitespace-nowrap ${isFullySigned ? "bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/50" : "bg-amber-50 text-amber-700 border border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/50"}`}>
                        {isFullySigned ? "2 / 2 Signed" : "1 / 2 Signed"}
                      </span>
                    </div>

                    {/* Steps */}
                    <div className="space-y-2.5 mb-5">
                      {/* Step 1 */}
                      <div className="rounded-md border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 px-3.5 py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-0.5">1. Proposal Submitted</div>
                          <div className={`${jetbrainsMono.className} text-[12.5px] font-medium text-zinc-900 dark:text-zinc-100 truncate`}>
                            secops-analyst-04 <span className="text-zinc-500 dark:text-zinc-400 font-normal">(UID 1000)</span>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11.5px] font-medium whitespace-nowrap bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/50">
                          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12"/>
                          </svg>
                          Signed
                        </span>
                      </div>

                      {/* Step 2 */}
                      <div className={`rounded-md px-3.5 py-3 flex items-center justify-between gap-3 transition-colors ${isFullySigned ? "border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50" : "border border-amber-300/90 dark:border-amber-800/70 bg-amber-50/30 dark:bg-amber-950/15"}`}>
                        <div className="min-w-0">
                          <div className={`text-[11px] font-medium uppercase tracking-wider mb-0.5 ${isFullySigned ? "text-zinc-500 dark:text-zinc-400" : "text-amber-700 dark:text-amber-400"}`}>
                            {isFullySigned ? "2. Secondary Review Approved" : "2. Awaiting Secondary Review"}
                          </div>
                          <div className={`${jetbrainsMono.className} text-[12.5px] font-medium text-zinc-900 dark:text-zinc-100 truncate`}>
                            SecOps Duty Lead <span className="text-zinc-500 dark:text-zinc-400 font-normal">(UID 1001)</span>
                          </div>
                        </div>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11.5px] font-medium whitespace-nowrap ${isFullySigned ? "bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/50" : "bg-amber-50 text-amber-700 border border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/50"}`}>
                          {isFullySigned ? (
                            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12"/>
                            </svg>
                          ) : (
                            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                            </svg>
                          )}
                          <span>{isFullySigned ? "Signed" : "Pending"}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Policy Enforced Footer */}
                  <div className="pt-3.5 border-t border-zinc-200/80 dark:border-zinc-800">
                    <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                      <span className="font-medium text-zinc-800 dark:text-zinc-200">Policy Enforced: </span>
                      {isFullySigned
                        ? "Dual-authorization satisfied. SIGSTOP pause authorized; 30s restoration guard arms on execution."
                        : "Kernel UID separation required (UID 1000 ≠ UID 1001 via SO_PEERCRED). Action blocked until secondary approval."}
                    </p>
                  </div>
                </section>
              </div>

              {/* Bottom Audit Bar */}
              <footer className="px-5 py-3 border-t border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-950/40 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="inline-flex items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    Audit Record
                  </span>
                  <span className="text-zinc-300 dark:text-zinc-700">&middot;</span>
                  <button
                    type="button"
                    onClick={() => handleCopy("sha256:49c0e1b7a2f8d490c1e3b5a7f902d4c6e8a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4")}
                    className={`group inline-flex items-center gap-1 ${jetbrainsMono.className} text-[12px] text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors truncate cursor-pointer`}
                  >
                    <span>sha256:49c0...b3c4</span>
                    <svg className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100 transition-opacity" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>
                    </svg>
                  </button>
                </div>
                <div className="text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                  Local Sovereign Host &middot; Zero External Transmission
                </div>
              </footer>
            </main>

            {/* Read-Only Demonstration Workspace Notice */}
            <div className="mt-5 p-4 rounded-xl bg-white dark:bg-[#111113] border border-zinc-200/90 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-400 space-y-1.5 shadow-sm">
              <div className="flex items-center gap-2 font-semibold text-zinc-900 dark:text-zinc-200">
                <ShieldCheck className="w-4 h-4 text-blue-500" />
                <span>
                  {isId
                    ? "Ruang Kerja Demonstrasi Read-Only"
                    : isFr
                    ? "Espace de Démonstration en Lecture Seule"
                    : "Read-Only Demonstration Workspace"}
                </span>
              </div>
              <p className="leading-relaxed">
                {isId
                  ? "Tampilan konsol ini merupakan simulasi alur kerja menggunakan data insiden sintetis untuk mendemonstrasikan koordinasi respons dan pencatatan bukti. Tindakan persetujuan interaktif langsung diperuntukkan bagi lingkungan produksi terautentikasi."
                  : isFr
                  ? "Cet affichage est une simulation de flux utilisant des données d'incidents synthétiques pour illustrer la coordination de réponse et la traçabilité des preuves. Les actions interactives directes sont réservées aux environnements de production authentifiés."
                  : "This console display is a workflow demonstration utilizing synthetic incident data to illustrate response coordination and evidence preservation. Live interactive approval actions are reserved for authenticated production environments."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Toast Notification */}
      <div
        className={`fixed bottom-5 right-5 z-50 pointer-events-none transition-all duration-200 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium px-3.5 py-2 rounded-lg shadow-lg ${
          copiedHash ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
        }`}
      >
        SHA-256 hash copied to clipboard
      </div>

      {/* 6. QUESTIONS & CONTACT: Clear FAQ with Accessible Answers */}
      <section className="py-20 bg-slate-50 dark:bg-gray-900/60 border-t border-gray-100 dark:border-gray-800">
        <div className="container mx-auto px-6 sm:px-12 lg:px-20 max-w-4xl space-y-12">
          {/* Section Header */}
          <div className="text-center space-y-3">
            <Badge
              variant="secondary"
              className="bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-xs font-semibold uppercase tracking-wider"
            >
              {isId ? "Tanya Jawab" : isFr ? "Questions Fréquentes" : "Questions & Answers"}
            </Badge>
            <h2 className={`${poppins.className} text-3xl sm:text-4xl font-extrabold text-gray-950 dark:text-white tracking-tight`}>
              {isId
                ? "Pertanyaan yang Sering Diajukan"
                : isFr
                ? "Questions Fréquemment Posées"
                : "Frequently Asked Questions"}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
              {isId
                ? "Penjelasan transparan mengenai ketersediaan, model instalasi, dan integrasi teknis RISKIPSO."
                : isFr
                ? "Explications transparentes sur la disponibilité, le déploiement et les intégrations de RISKIPSO."
                : "Clear details regarding RISKIPSO availability, deployment scope, and supported integrations."}
            </p>
          </div>

          {/* 3 FAQ Structured Cards with Answers Always Clearly Visible */}
          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = openFaqs.includes(index);
              return (
                <div
                  key={index}
                  className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden shadow-sm transition-all duration-200"
                >
                  <button
                    onClick={() => toggleFaq(index)}
                    aria-expanded={isOpen}
                    className="w-full p-6 text-left flex items-start justify-between gap-4 hover:bg-gray-50/80 dark:hover:bg-gray-850 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <HelpCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                      <span className={`${poppins.className} text-base sm:text-lg font-bold text-gray-900 dark:text-white`}>
                        {faq.q}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-gray-400 transition-transform duration-200 shrink-0 mt-1 ${
                        isOpen ? "rotate-180 text-blue-600" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 pt-1 text-sm sm:text-base text-gray-600 dark:text-gray-300 leading-relaxed border-t border-gray-100 dark:border-gray-800/80 pl-14">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Direct Contact Action Button */}
          <div className="pt-4 text-center">
            <a
              href="https://sydeco.taplink.id/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block"
            >
              <Button
                size="lg"
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-xl shadow-lg shadow-blue-500/20"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                {isId
                  ? "Hubungi Tim SYDECO untuk Informasi Lebih Lanjut"
                  : isFr
                  ? "Contacter l'Équipe SYDECO pour Plus d'Informations"
                  : "Contact the SYDECO Team for More Information"}
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* 7. CALL TO ACTION: Early access for RISKIPSO */}
      {/*
        RISKIPSO is in controlled evaluation, not general availability. The copy
        below must not imply otherwise: no "thousands of organizations", no plain
        "Buy Now". The purchase flow is still exercised (placeholder price), but it
        is framed as reserving early access, which is what the FAQ above promises.
      */}
      <ProductCtaSection
        slug="riskipso"
        productName="RISKIPSO"
        planCode="monthly"
        title={
          isId
            ? "Ajukan Akses Evaluasi Awal"
            : isFr
            ? "Demander un Accès Anticipé"
            : "Request Early Access"
        }
        description={
          isId
            ? "RISKIPSO sedang dalam evaluasi terkendali bersama organisasi mitra terpilih. Reservasi akses awal untuk organisasi Anda dan tim kami akan menjadwalkan tinjauan arsitektur."
            : isFr
            ? "RISKIPSO est en évaluation contrôlée avec des organisations partenaires sélectionnées. Réservez un accès anticipé pour votre organisation et notre équipe planifiera une revue d'architecture."
            : "RISKIPSO is in controlled evaluation with selected partner organizations. Reserve early access for your organization and our team will schedule an architectural review."
        }
        buyLabel={
          isId
            ? "Reservasi Akses Awal"
            : isFr
            ? "Réserver l'Accès Anticipé"
            : "Reserve Early Access"
        }
        gradient="from-blue-500 to-red-600"
        helpText={
          <>
            {isId
              ? "Butuh bantuan memilih paket yang tepat?"
              : isFr
              ? "Besoin d'aide pour choisir la formule adaptée ?"
              : "Need help choosing the right plan?"}{" "}
            <span className="text-white font-semibold">
              {isId
                ? "Tim ahli kami siap membantu"
                : isFr
                ? "Nos experts sont là pour vous aider"
                : "Contact our experts"}
            </span>{" "}
            {isId
              ? "dengan konsultasi gratis."
              : isFr
              ? "pour une consultation personnalisée."
              : "for a personalized consultation."}
          </>
        }
      />

      <Footer />
    </div>
  );
}
