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
} from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { useLocale } from "next-intl";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function RiskipsoProductPage() {
  const locale = useLocale();
  const isId = locale === "id";
  const isFr = locale === "fr";
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Workflow visual steps (5 steps)
  const workflowSteps = isId
    ? [
        {
          num: "01",
          title: "Peristiwa Keamanan",
          desc: "Telemetri dan alert dari SIEM atau sistem Anda diterima.",
          icon: Activity,
          color: "text-blue-500 bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900/50",
        },
        {
          num: "02",
          title: "Analisis Berbantuan AI",
          desc: "AI lokal menyaring noise dan menyusun rekomendasi tindakan.",
          icon: Sparkles,
          color: "text-purple-500 bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-900/50",
        },
        {
          num: "03",
          title: "Otorisasi Manusia",
          desc: "Operator berwenang memvalidasi dan menyetujui respons.",
          icon: UserCheck,
          color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900/50",
        },
        {
          num: "04",
          title: "Respons Terkendali",
          desc: "Tindakan mitigasi dijalankan tepat sasaran dan aman.",
          icon: ShieldCheck,
          color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/50",
        },
        {
          num: "05",
          title: "Hasil Terekam",
          desc: "Setiap langkah dan bukti dicatat untuk audit kepatuhan.",
          icon: FileCheck2,
          color: "text-teal-500 bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-900/50",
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
        },
        {
          num: "02",
          title: "Analyse Assistée par l'IA",
          desc: "Une IA locale filtre le bruit et propose des mesures adaptées.",
          icon: Sparkles,
          color: "text-purple-500 bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-900/50",
        },
        {
          num: "03",
          title: "Autorisation Humaine",
          desc: "Un opérateur habilité valide et approuve l'intervention.",
          icon: UserCheck,
          color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900/50",
        },
        {
          num: "04",
          title: "Réponse Contrôlée",
          desc: "Exécution ciblée et sécurisée du confinement de la menace.",
          icon: ShieldCheck,
          color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/50",
        },
        {
          num: "05",
          title: "Résultat Enregistré",
          desc: "Traçabilité cryptographique et journal d'audit complet.",
          icon: FileCheck2,
          color: "text-teal-500 bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-900/50",
        },
      ]
    : [
        {
          num: "01",
          title: "Security Event",
          desc: "Telemetry and alerts received from your existing SIEM or logs.",
          icon: Activity,
          color: "text-blue-500 bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900/50",
        },
        {
          num: "02",
          title: "AI-Assisted Analysis",
          desc: "Local machine learning contextualizes the threat and suggests options.",
          icon: Sparkles,
          color: "text-purple-500 bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-900/50",
        },
        {
          num: "03",
          title: "Human Authorization",
          desc: "An authorized operator explicitly reviews and signs off on the response.",
          icon: UserCheck,
          color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900/50",
        },
        {
          num: "04",
          title: "Controlled Response",
          desc: "Safe, targeted containment executed strictly within defined boundaries.",
          icon: ShieldCheck,
          color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/50",
        },
        {
          num: "05",
          title: "Recorded Outcome",
          desc: "Cryptographically verifiable records preserved for compliance and audit.",
          icon: FileCheck2,
          color: "text-teal-500 bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-900/50",
        },
      ];

  // 3 Benefit Cards
  const benefits = isId
    ? [
        {
          title: "Pemahaman Peringatan yang Lebih Jelas",
          subtitle: "Pangkas kebisingan data",
          desc: "Saring ribuan peringatan keamanan dan ubah telemetri kompleks menjadi konteks insiden yang siap ditindaklanjuti dengan bantuan AI lokal—tanpa mengirim data sensitif Anda ke cloud eksternal.",
          icon: Activity,
          color: "from-blue-600 to-indigo-600",
          lightBg: "bg-blue-50/70 dark:bg-blue-950/30",
        },
        {
          title: "Kendali Mutlak Atas Setiap Tindakan",
          subtitle: "Otorisasi manusia terjamin",
          desc: "AI bertindak sebagai penasihat, namun kendali tetap di tangan Anda. Tidak ada tindakan isolasi jaringan atau penghentian sistem yang dapat berjalan tanpa persetujuan eksplisit dari tim berwenang.",
          icon: UserCheck,
          color: "from-indigo-600 to-purple-600",
          lightBg: "bg-indigo-50/70 dark:bg-indigo-950/30",
        },
        {
          title: "Keputusan & Hasil yang Dapat Dilacak",
          subtitle: "Jejak bukti siap audit",
          desc: "Setiap evaluasi ancaman, tanda tangan persetujuan operator, dan hasil respons tersimpan dalam catatan integritas kriptografis yang tak dapat diubah, memudahkan audit kepatuhan regulasi.",
          icon: FileCheck2,
          color: "from-emerald-600 to-teal-600",
          lightBg: "bg-emerald-50/70 dark:bg-emerald-950/30",
        },
      ]
    : isFr
    ? [
        {
          title: "Compréhension Claire des Alertes",
          subtitle: "Réduisez la fatigue d'alerte",
          desc: "Filtrez le bruit et transformez la télémétrie complexe en contexte immédiatement exploitable grâce à une IA locale—sans jamais transférer vos données sensibles vers un cloud tiers.",
          icon: Activity,
          color: "from-blue-600 to-indigo-600",
          lightBg: "bg-blue-50/70 dark:bg-blue-950/30",
        },
        {
          title: "Contrôle Total sur les Réponses",
          subtitle: "Autorisation humaine garantie",
          desc: "L'IA conseille, mais vous décidez. Aucune action de confinement ou d'atténuation ne peut être exécutée sans l'approbation explicite et vérifiée de vos équipes autorisées.",
          icon: UserCheck,
          color: "from-indigo-600 to-purple-600",
          lightBg: "bg-indigo-50/70 dark:bg-indigo-950/30",
        },
        {
          title: "Décisions & Résultats Traçables",
          subtitle: "Preuves infalsifiables pour l'audit",
          desc: "Chaque analyse d'incident, validation d'opérateur et résultat de réponse est consigné dans un journal d'intégrité cryptographique, facilitant grandement la conformité réglementaire.",
          icon: FileCheck2,
          color: "from-emerald-600 to-teal-600",
          lightBg: "bg-emerald-50/70 dark:bg-emerald-950/30",
        },
      ]
    : [
        {
          title: "Better Understanding of Alerts",
          subtitle: "Cut through alert noise",
          desc: "Filter through high-volume alerts and turn complex telemetry into clear, actionable context with local AI assistance—without sending sensitive log data outside your infrastructure.",
          icon: Activity,
          color: "from-blue-600 to-indigo-600",
          lightBg: "bg-blue-50/70 dark:bg-blue-950/30",
        },
        {
          title: "Control Over Every Response",
          subtitle: "Guaranteed human authorization",
          desc: "AI acts as an advisor, but people make the call. No containment, isolation, or mitigation action can execute without explicit, role-based approval from your authorized team.",
          icon: UserCheck,
          color: "from-indigo-600 to-purple-600",
          lightBg: "bg-indigo-50/70 dark:bg-indigo-950/30",
        },
        {
          title: "Traceable Decisions & Outcomes",
          subtitle: "Audit-ready evidence records",
          desc: "Every threat evaluation, operator sign-off, and response outcome is sealed with tamper-evident integrity logs, giving security leaders and auditors clear, indisputable records.",
          icon: FileCheck2,
          color: "from-emerald-600 to-teal-600",
          lightBg: "bg-emerald-50/70 dark:bg-emerald-950/30",
        },
      ];

  // 3 FAQ Items
  const faqs = isId
    ? [
        {
          q: "Bagaimana status ketersediaan RISKIPSO saat ini?",
          a: "RISKIPSO saat ini berstatus dalam persiapan aktif (in preparation). Kami sedang menjalankan demonstrasi alur kerja respons terkendali dan pengujian mesin AI lokal bersama organisasi mitra terpilih sebelum ketersediaan komersial penuh.",
        },
        {
          q: "Di mana RISKIPSO diinstal dan ke mana data dikirim?",
          a: "RISKIPSO dirancang untuk instalasi on-premise dan infrastruktur berdaulat lokal Anda. Seluruh data log, analisis peristiwa, dan inferensi AI berjalan sepenuhnya di lingkungan internal organisasi Anda tanpa ketergantungan pada cloud pihak ketiga.",
        },
        {
          q: "Peralatan keamanan dan SIEM apa saja yang didukung?",
          a: "Arsitektur RISKIPSO dibangun untuk menerima format syslog standar dan telemetri keamanan, dengan adapter tahap awal disiapkan untuk Wazuh dan agen pemantauan endpoint standar. Integrasi tambahan disesuaikan dengan kebutuhan enterprise Anda.",
        },
      ]
    : isFr
    ? [
        {
          q: "Quelle est la disponibilité actuelle de RISKIPSO ?",
          a: "RISKIPSO est actuellement en phase de préparation active (in preparation). Nous menons des démonstrations contrôlées de ses flux de réponse et de son moteur d'IA local avec des organisations partenaires avant sa mise sur le marché général.",
        },
        {
          q: "Où RISKIPSO est-il déployé et où vont les données ?",
          a: "RISKIPSO est conçu pour un déploiement sur site (on-premise) ou sur votre infrastructure souveraine privée. Tous les journaux d'événements et calculs d'IA restent strictement sous votre contrôle exclusif, sans fuite de données vers des tiers.",
        },
        {
          q: "Quels outils de sécurité et SIEM sont pris en charge ?",
          a: "L'architecture est compatible avec les flux syslog standardisés et la télémétrie de sécurité, avec des connecteurs initiaux préparés pour Wazuh et les agents d'infrastructure standard. D'autres intégrations sont configurables selon vos besoins.",
        },
      ]
    : [
        {
          q: "What is RISKIPSO's current availability?",
          a: "RISKIPSO is currently in active preparation (in preparation). We are conducting controlled demonstrations of its core response workflows and local AI engine with selected partner organizations ahead of general commercial availability.",
        },
        {
          q: "Where is RISKIPSO deployed and where does data go?",
          a: "RISKIPSO is engineered for on-premise deployment and sovereign private infrastructure. All telemetry, event analysis, and AI inferences remain strictly within your organizational boundary, eliminating external cloud dependency.",
        },
        {
          q: "Which security tools and SIEMs are supported?",
          a: "The architecture is designed to ingest standard syslog and security telemetry, with initial adapters prepared for Wazuh and standard endpoint monitors. Additional enterprise connectors are tailored to your operational environment.",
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

      {/* 1. TOP HERO: What is RISKIPSO, Benefit, Status & Contact */}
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

              <h1
                className={`${poppins.className} text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-950 dark:text-white tracking-tight leading-[1.15]`}
              >
                {isId
                  ? "Respons Insiden Cepat dengan Kendali Manusia yang Terjamin"
                  : isFr
                  ? "Réponse aux Incidents avec Contrôle Humain Garanti"
                  : "Incident Response with Guaranteed Human Control"}
              </h1>

              <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                {isId
                  ? "RISKIPSO memadukan analisis keamanan berbantuan AI dengan otorisasi manusia yang ketat, membantu tim SecOps Anda bertindak cepat dan tepat tanpa pernah kehilangan kendali. Seluruh pemrosesan berjalan di infrastruktur lokal Anda dengan setiap tindakan yang tercatat secara transparan."
                  : isFr
                  ? "RISKIPSO associe l'analyse de sécurité assistée par l'IA à une autorisation humaine rigoureuse, permettant à votre équipe de réagir vite et bien sans jamais perdre le contrôle. Traitez vos alertes au sein de votre infrastructure avec une traçabilité totale."
                  : "RISKIPSO combines AI-assisted security analysis with strict human authorization, helping your security team act with speed and confidence without losing control. Process security events within your own infrastructure while keeping every action transparent and auditable."}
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

      {/* 2. THE PROBLEM: Why alert fatigue & uncontrolled AI break down */}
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

      {/* 3. HOW IT WORKS: Clear 5-Step Visual Flow */}
      <section id="how-it-works" className="py-20 bg-white dark:bg-gray-950">
        <div className="container mx-auto px-6 sm:px-12 lg:px-20 max-w-6xl">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <Badge
              variant="secondary"
              className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-semibold uppercase tracking-wider"
            >
              {isId ? "Alur Operasional" : isFr ? "Fonctionnement" : "How It Works"}
            </Badge>
            <h2 className={`${poppins.className} text-3xl sm:text-4xl font-extrabold text-gray-950 dark:text-white tracking-tight`}>
              {isId
                ? "Dari Peringatan Hingga Hasil Terverifikasi"
                : isFr
                ? "De l'Alerte au Résultat Vérifié"
                : "From Detection to Verified Resolution"}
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
                      <span>
                        {idx === 0
                          ? isId ? "Deteksi" : isFr ? "Détection" : "Ingestion"
                          : idx === 1
                          ? isId ? "Analisis" : isFr ? "Analyse" : "Reasoning"
                          : idx === 2
                          ? isId ? "Otorisasi" : isFr ? "Validation" : "Sign-off"
                          : idx === 3
                          ? isId ? "Eksekusi" : isFr ? "Action" : "Action"
                          : isId ? "Audit" : isFr ? "Preuve" : "Audit"}
                      </span>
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
                ? "Dirancang untuk Membantu Tim Keamanan Bekerja Lebih Tenang"
                : isFr
                ? "Conçu pour Donner aux Équipes de Sécurité une Confiance Absolue"
                : "Built to Give Security Teams Confidence and Control"}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
              {isId
                ? "Tiga keunggulan utama yang menjawab kelemahan sistem SOAR tradisional dan ketergantungan cloud."
                : isFr
                ? "Trois avantages concrets qui répondent aux limites des outils SOAR classiques et des clouds externes."
                : "Three distinct advantages that eliminate the risks of blind automation and third-party data leakage."}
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

      {/* 5. PRODUCT PREVIEW: One readable UI card with clear explanation */}
      <section className="py-20 bg-white dark:bg-gray-950">
        <div className="container mx-auto px-6 sm:px-12 lg:px-20 max-w-6xl">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            {/* Left Explanation */}
            <div className="lg:col-span-5 space-y-6">
              <Badge
                variant="secondary"
                className="bg-cyan-100 dark:bg-cyan-900/40 text-cyan-800 dark:text-cyan-300 text-xs font-semibold uppercase tracking-wider"
              >
                {isId ? "Pratinjau Antarmuka" : isFr ? "Aperçu de la Console" : "Product Preview"}
              </Badge>
              <h2 className={`${poppins.className} text-3xl sm:text-4xl font-extrabold text-gray-950 dark:text-white tracking-tight`}>
                {isId
                  ? "Satu Tampilan Jelas untuk Triage, Evaluasi AI, dan Otorisasi"
                  : isFr
                  ? "Une Interface Claire pour le Triage, l'Analyse IA et la Validation"
                  : "A Single Screen for Triage, AI Advisory, and Authorization"}
              </h2>
              <p className="text-gray-600 dark:text-gray-300 text-base leading-relaxed">
                {isId
                  ? "Konsol operator RISKIPSO menyatukan telemetri insiden, rekomendasi AI penasihat, dan otorisasi manusia ke dalam alur yang intuitif. Operator dapat meninjau target insiden secara detail sebelum menandatangani persetujuan mitigasi. Seluruh inferensi AI berjalan secara lokal di server organisasi Anda."
                  : isFr
                  ? "La console opérateur RISKIPSO réunit la télémétrie, les conseils de l'IA et l'autorisation humaine dans un flux de travail transparent. Les analystes évaluent la cible avec précision avant de valider toute mesure. Tous les calculs d'IA s'exécutent localement sur vos serveurs."
                  : "The RISKIPSO operator console provides a clear, unified interface where security teams review AI-analyzed incidents, verify proposed remediation policies, and grant dual-role authorization before any action takes place. All event correlation and machine learning inference run locally on your servers, ensuring complete operational privacy."}
              </p>
            </div>

            {/* Right UI Preview Image */}
            <div className="lg:col-span-7 flex justify-center">
              <div className="relative w-full rounded-2xl overflow-hidden shadow-2xl border border-gray-200 dark:border-gray-800 bg-[#0c1017]">
                <Image
                  src="/products/RISKIPSO HOME.png"
                  alt="RISKIPSO Operator Console"
                  width={1896}
                  height={1033}
                  className="w-full h-auto object-contain rounded-2xl"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. QUESTIONS & CONTACT: 3 FAQ Answers + Contact Button */}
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
                ? "Informasi penting mengenai ketersediaan, model instalasi, dan integrasi RISKIPSO."
                : isFr
                ? "Informations clés sur la disponibilité, le déploiement et l'intégration de RISKIPSO."
                : "Essential information regarding availability, deployment, and integrations."}
            </p>
          </div>

          {/* 3 FAQ Accordion */}
          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={index}
                  className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden transition-all duration-200 shadow-sm"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full p-6 text-left flex items-center justify-between gap-4 hover:bg-gray-50 dark:hover:bg-gray-850 transition-colors"
                  >
                    <span className={`${poppins.className} text-base sm:text-lg font-bold text-gray-900 dark:text-white`}>
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-gray-500 transition-transform duration-200 shrink-0 ${
                        isOpen ? "rotate-180 text-blue-600" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 pt-1 text-sm text-gray-600 dark:text-gray-300 leading-relaxed border-t border-gray-100 dark:border-gray-800">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
