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
  ShieldAlert,
  Cpu,
  FileCheck2,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Home,
  Lock,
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
  ArrowUpRight,
  MessageSquare,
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
                {isId ? "dalam persiapan" : "in preparation"}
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
                  {isId ? "RISKIPSO · SOC-AI-SOAR BERDAULAT" : "RISKIPSO · SOVEREIGN SOC-AI-SOAR"}
                </Badge>
                <Badge
                  variant="outline"
                  className="px-3 py-1 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700/60 text-xs font-medium"
                >
                  <Clock className="w-3 h-3 mr-1 text-amber-600 dark:text-amber-400" />
                  {isId ? "Dalam Persiapan (In Preparation)" : "In Preparation"}
                </Badge>
              </div>

              {/* Main Headline */}
              <h1
                className={`${poppins.className} text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-950 dark:text-white leading-[1.12] tracking-tight`}
              >
                {isId
                  ? "Tempatkan kendali manusia di pusat respons keamanan."
                  : "Put human control at the center of security response."}
              </h1>

              {/* Subtitle / Body */}
              <p className="text-lg sm:text-xl text-gray-700 dark:text-gray-300 leading-relaxed max-w-2xl">
                {isId
                  ? "RISKIPSO dikembangkan untuk membantu tim keamanan meninjau peristiwa, menerapkan kebijakan yang jelas, mengoordinasikan respons terbatas, dan memeriksa bukti yang dapat ditelusuri—dengan AI sebagai masukan pendukung."
                  : "RISKIPSO is being developed to help security teams review events, apply explicit policies, coordinate bounded responses, and inspect traceable evidence—with AI as an advisory input."}
              </p>

              {/* Development Status Notice Card */}
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-sm text-amber-900 dark:text-amber-200 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">
                    {isId ? "Catatan Status Pengembangan: " : "Development Status Notice: "}
                  </span>
                  {isId
                    ? "Cakupan demonstrasi terkontrol; penerimaan produk secara menyeluruh masih terbuka. Informasi di halaman ini memaparkan arah perancangan produk."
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
                    {isId ? "Diskusikan Kebutuhan Anda" : "Discuss your requirements"}
                  </Button>
                </a>
                <a href="#workflow" className="inline-flex">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto rounded-full border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-800 dark:text-gray-200 font-semibold px-6"
                  >
                    {isId ? "Lihat Alur Kerja" : "Explore the workflow"}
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
                        : "Controlled Security Response with Advisory AI"}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 pt-1 leading-relaxed">
                      {isId
                        ? "Didukung oleh mesin inferensi Sydeco LightML untuk observasi model berintegritas tinggi."
                        : "Powered by Sydeco LightML inference engine for high-integrity advisory signals."}
                    </p>
                  </div>

                  {/* Key Guardrails Pill Grid */}
                  <div className="grid grid-cols-2 gap-2 mt-6 w-full pt-4 border-t border-gray-100 dark:border-gray-800 text-left">
                    <div className="p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50 text-xs">
                      <span className="text-gray-400 block text-[10px] uppercase font-bold">Authority</span>
                      <span className="font-semibold text-gray-800 dark:text-gray-200">Human Approval</span>
                    </div>
                    <div className="p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50 text-xs">
                      <span className="text-gray-400 block text-[10px] uppercase font-bold">AI Role</span>
                      <span className="font-semibold text-gray-800 dark:text-gray-200">Advisory LightML</span>
                    </div>
                    <div className="p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50 text-xs">
                      <span className="text-gray-400 block text-[10px] uppercase font-bold">Scope</span>
                      <span className="font-semibold text-gray-800 dark:text-gray-200">Bounded & Reversible</span>
                    </div>
                    <div className="p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50 text-xs">
                      <span className="text-gray-400 block text-[10px] uppercase font-bold">Evidence</span>
                      <span className="font-semibold text-gray-800 dark:text-gray-200">Cryptographic Hash</span>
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
              {isId ? "Tantangan Utama & Prinsip Solusi" : "The Core Problem & Approach"}
            </Badge>
            <h2 className={`${poppins.className} text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white`}>
              {isId
                ? "Menjembatani Kesenjangan Antara Peringatan dan Tindakan Tanggap Terotorisasi"
                : "Bridging the Gap Between Alert Arrival and Authorized Response"}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-base leading-relaxed">
              {isId
                ? "Banyak sistem otomasi keamanan bertindak seperti 'kotak hitam' yang dapat mengeksekusi remediasi berbahaya tanpa kontrol yang dapat dipertanggungjawabkan. RISKIPSO dibangun di atas prinsip kendali ketat manusia dan akuntabilitas kebijakan."
                : "Traditional SOAR automation often introduces risks of runaway actions or opaque black-box scripts. RISKIPSO enforces explicit policy, strict separation of roles, and human-in-the-loop verification."}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-6 bg-slate-50 dark:bg-slate-800/60 border-gray-200/80 dark:border-gray-700/80 rounded-2xl space-y-4">
              <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h3 className={`${poppins.className} text-lg font-bold text-gray-900 dark:text-white`}>
                {isId ? "Risiko Otomasi 'Kotak Hitam'" : "The Risk of Black-Box Automation"}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                {isId
                  ? "Tindakan otomatis tanpa verifikasi manusia sering kali memutus layanan kritis atau memblokir pengguna sah akibat kesalahan klasifikasi."
                  : "Automated scripts firing without verified authorization can sever critical operations or lock out legitimate users based on flawed models."}
              </p>
            </Card>

            <Card className="p-6 bg-slate-50 dark:bg-slate-800/60 border-gray-200/80 dark:border-gray-700/80 rounded-2xl space-y-4">
              <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Scale className="w-6 h-6" />
              </div>
              <h3 className={`${poppins.className} text-lg font-bold text-gray-900 dark:text-white`}>
                {isId ? "Kebijakan Eksplisit & Terikat" : "Explicit & Versioned Policies"}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                {isId
                  ? "Setiap proposal tindakan respons harus terikat pada target spesifik dan kebijakan yang memiliki versi resmi, sehingga dapat diuji sebelum dieksekusi."
                  : "Every proposed containment action must bind to an explicit, versioned policy contract ensuring predictable and auditable boundaries."}
              </p>
            </Card>

            <Card className="p-6 bg-slate-50 dark:bg-slate-800/60 border-gray-200/80 dark:border-gray-700/80 rounded-2xl space-y-4">
              <div className="w-12 h-12 rounded-xl bg-teal-100 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                <UserCheck className="w-6 h-6" />
              </div>
              <h3 className={`${poppins.className} text-lg font-bold text-gray-900 dark:text-white`}>
                {isId ? "Kekuasaan Mutlak Pengawas Manusia" : "Human Authority as Core Truth"}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                {isId
                  ? "Model AI LightML hanya memberi masukan observasi analitis. Persetujuan manusia terpisah mutlak diperlukan sebelum tindakan apa pun dilakukan."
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
              {isId ? "Alur Kerja 6 Tahap" : "The Six-Stage Workflow"}
            </Badge>
            <h2 className={`${poppins.className} text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white`}>
              {isId
                ? "Alur Kerja Respons Terkendali (Controlled Response Workflow)"
                : "Controlled Security Response Workflow"}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-base leading-relaxed">
              {isId
                ? "Ilustrasi alur kerja dari penerimaan peristiwa hingga pencatatan bukti forensik, di mana kendali manusia tetap berada di pusat proses."
                : "Step-by-step conceptual lifecycle from telemetry ingest to tamper-evident evidence capture—with human checkpoints throughout."}
            </p>
            <div className="inline-block pt-1">
              <span className="text-xs px-3 py-1 rounded-full bg-slate-200/70 dark:bg-slate-800 text-gray-600 dark:text-gray-400 font-medium">
                {isId
                  ? "Label: Konsep alur kerja produk — bukan tampilan status operasional langsung"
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
              {isId ? "Kemampuan Utama Produk" : "Core Capabilities"}
            </Badge>
            <h2 className={`${poppins.className} text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white`}>
              {isId
                ? "Tujuh Pilar Respons Keamanan Terkendali"
                : "Seven Pillars of Controlled Security Response"}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-base leading-relaxed">
              {isId
                ? "RISKIPSO sedang dikembangkan berdasarkan kapabilitas respons keamanan terkendali berikut ini:"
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
                            {isId ? "Manfaat bagi Pengguna: " : "Customer Value: "}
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
              {isId ? "Skenario Evaluasi & Batasan Klaim" : "Evaluation Scenarios & Boundaries"}
            </Badge>
            <h2 className={`${poppins.className} text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white`}>
              {isId
                ? "Skenario Demonstrasi Terkontrol"
                : "Controlled Evaluation Scenarios"}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-base leading-relaxed">
              {isId
                ? "RISKIPSO diuji pada skenario evaluasi terisolasi untuk membuktikan arsitektur sebelum peluncuran operasional."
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
                {isId ? "Komitmen Keterbukaan & Batasan Klaim Publik" : "Integrity Notice & Boundaries of Claims"}
              </h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              {isId
                ? "Sesuai dengan prinsip etika dan tata kelola teknologi PT SYDECO, kami secara transparan menyatakan bahwa RISKIPSO saat ini berada pada tahap persiapan. Kami tidak mengiklankan tindakan remediasi otonom tanpa izin, kendali endpoint sewenang-wenang (arbitrary endpoint control), kompatibilitas SIEM universal tanpa kualifikasi, ataupun jaminan sertifikasi kepatuhan instan. Setiap klaim kapabilitas operasional didasarkan pada bukti teknis yang dapat dipertanggungjawabkan."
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
                {isId ? "Kedaulatan Digital & Kontrol Lokal" : "Digital Sovereignty & Local Control"}
              </Badge>
              <h2 className={`${poppins.className} text-3xl sm:text-4xl font-extrabold leading-tight`}>
                {isId
                  ? "Dirancang Khusus untuk Alur Kerja Keamanan Terkendali Lokal"
                  : "Designed for Locally Controlled Security Workflows"}
              </h2>
              <p className="text-blue-100/80 text-base leading-relaxed max-w-2xl">
                {isId
                  ? "Mendukung kedaulatan digital Indonesia dengan kapabilitas instalasi on-premise dan infrastruktur berdaulat, meminimalkan ketergantungan pada pemrosesan cloud pihak ketiga yang tidak terverifikasi."
                  : "Engineered to support sovereign cybersecurity requirements with locally verifiable controls, reinforcing digital resilience and reducing unverified third-party cloud exposures."}
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col gap-3">
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm text-sm">
                <span className="font-bold text-cyan-300 block">✓ Sovereign SOC-AI-SOAR</span>
                <span className="text-xs text-gray-300">Engineered with domestic technology ownership</span>
              </div>
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm text-sm">
                <span className="font-bold text-teal-300 block">✓ Advisory LightML</span>
                <span className="text-xs text-gray-300">Fast, local ML inference without data leakage</span>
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
              {isId ? "Pertanyaan Umum" : "Frequently Asked Questions"}
            </Badge>
            <h2 className={`${poppins.className} text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white`}>
              {isId ? "Pertanyaan Seputar RISKIPSO" : "Everything You Need to Know"}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-base">
              {isId
                ? "Jawaban langsung mengenai status ketersediaan, wewenang AI, dan integrasi sistem."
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

