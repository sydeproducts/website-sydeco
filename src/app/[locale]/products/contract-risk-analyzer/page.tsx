"use client";

import { Poppins } from "next/font/google";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle,
  Shield,
  Home,
  ChevronRight,
  Upload,
  FileText,
  AlertTriangle,
  XCircle,
  Download,
  Globe,
  Zap,
  ExternalLink,
  Star,
} from "lucide-react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.6, staggerChildren: 0.15 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const cardVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } },
};

const capabilities = [
  {
    icon: Upload,
    color: "text-blue-500",
    bgColor: "bg-blue-50 dark:bg-blue-900/20",
    title: "Upload Kontrak",
    description:
      "Unggah dokumen kontrak dalam format PDF atau DOCX. Sistem memproses dokumen secara otomatis tanpa konfigurasi manual.",
  },
  {
    icon: Star,
    color: "text-amber-500",
    bgColor: "bg-amber-50 dark:bg-amber-900/20",
    title: "Risk Score Otomatis",
    description:
      "Dapatkan skor risiko keseluruhan kontrak secara otomatis. Skor mencerminkan tingkat risiko hukum berdasarkan analisis mendalam.",
  },
  {
    icon: AlertTriangle,
    color: "text-orange-500",
    bgColor: "bg-orange-50 dark:bg-orange-900/20",
    title: "Klausul Hilang",
    description:
      "Identifikasi klausul penting yang tidak ada dalam kontrak. Sistem mendeteksi elemen wajib yang seharusnya tercantum namun tidak ditemukan.",
  },
  {
    icon: XCircle,
    color: "text-red-500",
    bgColor: "bg-red-50 dark:bg-red-900/20",
    title: "Klausul Berbahaya & Abusif",
    description:
      "Deteksi klausul yang berpotensi merugikan atau tidak adil. AI mengenali pola klausul berbahaya dan abusif yang merugikan salah satu pihak.",
  },
  {
    icon: Download,
    color: "text-green-500",
    bgColor: "bg-green-50 dark:bg-green-900/20",
    title: "Laporan PDF",
    description:
      "Hasilkan laporan analisis lengkap dalam format PDF yang siap digunakan. Laporan mencakup ringkasan risiko, temuan detail, dan rekomendasi.",
  },
  {
    icon: Globe,
    color: "text-purple-500",
    bgColor: "bg-purple-50 dark:bg-purple-900/20",
    title: "Multi-Bahasa",
    description:
      "Mendukung analisis kontrak dalam berbagai bahasa. Sistem dapat memproses dokumen dalam Bahasa Indonesia, Inggris, dan bahasa lainnya.",
  },
];

const pricingPlans = [
  {
    name: "Starter",
    price: "Rp 250.000",
    period: "/ bulan",
    description: "Ideal untuk individu dan tim kecil yang mulai menggunakan analisis kontrak berbasis AI.",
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
    description: "Untuk firma hukum, tim pengadaan, dan organisasi yang membutuhkan analisis kontrak intensif.",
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

const useCases = [
  {
    sector: "Firma Hukum",
    icon: Shield,
    description: "Review kontrak klien lebih cepat dengan deteksi klausul bermasalah secara otomatis.",
  },
  {
    sector: "Tim Pengadaan",
    icon: FileText,
    description: "Validasi kontrak vendor dan supplier sebelum penandatanganan untuk meminimalisir risiko.",
  },
  {
    sector: "Manajemen Risiko",
    icon: AlertTriangle,
    description: "Pemantauan portofolio kontrak perusahaan untuk identifikasi paparan risiko secara proaktif.",
  },
  {
    sector: "Pemerintahan",
    icon: Globe,
    description: "Analisis kontrak pengadaan publik dengan standar kepatuhan regulasi yang ketat.",
  },
];

export default function ContractRiskAnalyzerPage() {
  const t = useTranslations();

  const heroRef = useRef(null);
  const capabilitiesRef = useRef(null);
  const pricingRef = useRef(null);
  const useCasesRef = useRef(null);
  const ctaRef = useRef(null);

  const heroInView = useInView(heroRef, { once: true, margin: "-100px" });
  const capabilitiesInView = useInView(capabilitiesRef, {
    once: true,
    margin: "-100px",
  });
  const pricingInView = useInView(pricingRef, { once: true, margin: "-100px" });
  const useCasesInView = useInView(useCasesRef, {
    once: true,
    margin: "-100px",
  });
  const ctaInView = useInView(ctaRef, { once: true, margin: "-100px" });

  return (
    <div className="font-sans">
      <Navbar />

      {/* Breadcrumb */}
      <div className="pt-32 pb-4 bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <nav className="flex items-center space-x-2 text-sm">
            <Link
              href="/"
              className="flex items-center text-gray-500 hover:text-blue-500 transition-colors"
            >
              <Home className="h-4 w-4 mr-1" />
              {t("productDetail.breadcrumb.home")}
            </Link>
            <ChevronRight className="h-4 w-4 text-gray-400" />
            <Link
              href="/products"
              className="text-gray-500 hover:text-blue-500 transition-colors"
            >
              {t("productDetail.breadcrumb.products")}
            </Link>
            <ChevronRight className="h-4 w-4 text-gray-400" />
            <span className="text-gray-900 dark:text-white font-medium">
              Contract Risk Analyzer
            </span>
          </nav>
        </div>
      </div>

      {/* Hero Section */}
      <motion.section
        ref={heroRef}
        className="pb-20 bg-gray-50 dark:bg-gray-900"
        initial="hidden"
        animate={heroInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Product Info */}
            <motion.div variants={itemVariants}>
              <Badge
                variant="secondary"
                className="mb-4 bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300"
              >
                <FileText className="h-3 w-3 mr-1" /> Legal AI
              </Badge>
              <motion.h1
                className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight`}
                variants={itemVariants}
              >
                Contract Risk{" "}
                <span className="text-blue-500">Analyzer</span>
              </motion.h1>
              <motion.p
                className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed mb-8"
                variants={itemVariants}
              >
                Analisis kontrak berbasis AI yang mendeteksi klausul berbahaya,
                abusif, dan yang hilang — memberikan skor risiko komprehensif
                dan laporan PDF profesional dalam hitungan menit.
              </motion.p>

              {/* Prominent Sales/Pricing Box */}
              <motion.div
                className="mb-8 p-5 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/40 dark:to-purple-950/40 border border-blue-200 dark:border-blue-800 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg"
                variants={itemVariants}
              >
                <div>
                  <h4 className="text-sm font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                    First Contract Review
                  </h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                    Mulai analisis kontrak hukum Anda sekarang
                  </p>
                </div>
                <div className="text-center sm:text-right">
                  <span className={`${poppins.className} text-2xl font-extrabold text-purple-600 dark:text-purple-400`}>
                    Rp 250.000 – Rp 500.000
                  </span>
                </div>
              </motion.div>

              {/* Quick stats */}
              <motion.div
                className="grid grid-cols-3 gap-4 mb-8"
                variants={itemVariants}
              >
                {[
                  { value: "80%", label: "Hemat Waktu Review" },
                  { value: "< 5 min", label: "Analisis Lengkap" },
                  { value: "Multi", label: "Dukungan Bahasa" },
                ].map((stat, i) => (
                  <div key={i} className="text-center">
                    <div
                      className={`${poppins.className} text-2xl font-bold text-blue-500`}
                    >
                      {stat.value}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </motion.div>

              <motion.div
                className="flex flex-wrap gap-3"
                variants={itemVariants}
              >
                <Button
                  asChild
                  size="lg"
                  className="bg-blue-500 hover:bg-blue-600 text-white rounded-full px-8"
                >
                  <a
                    href="https://sydeco.taplink.id/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Coba Sekarang
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </a>
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  asChild
                  className="rounded-full px-8"
                >
                  <a href="#pricing">Lihat Harga</a>
                </Button>
              </motion.div>
            </motion.div>

            {/* Visual Card */}
            <motion.div className="flex justify-center" variants={itemVariants}>
              <div className="relative w-full max-w-md">
                <Card className="p-8 shadow-2xl border-0 bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                      <FileText className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="text-xs text-blue-200 uppercase tracking-wider">
                        Analisis Aktif
                      </p>
                      <p className="font-semibold">Kontrak Pengadaan 2025</p>
                    </div>
                  </div>

                  {/* Simulated Risk Score */}
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-blue-200">Risk Score</span>
                      <span className="text-2xl font-bold">72/100</span>
                    </div>
                    <div className="w-full bg-white/20 rounded-full h-2">
                      <motion.div
                        className="bg-amber-400 h-2 rounded-full"
                        initial={{ width: 0 }}
                        animate={heroInView ? { width: "72%" } : { width: 0 }}
                        transition={{ duration: 1.5, delay: 0.5 }}
                      />
                    </div>
                    <p className="text-xs text-blue-200 mt-1">
                      Risiko Sedang — Review Disarankan
                    </p>
                  </div>

                  {/* Simulated findings */}
                  <div className="space-y-3">
                    {[
                      {
                        type: "Klausul Hilang",
                        count: 3,
                        color: "bg-orange-400",
                        icon: AlertTriangle,
                      },
                      {
                        type: "Klausul Berbahaya",
                        count: 2,
                        color: "bg-red-400",
                        icon: XCircle,
                      },
                      {
                        type: "Klausul Aman",
                        count: 18,
                        color: "bg-green-400",
                        icon: CheckCircle,
                      },
                    ].map((item, i) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={i}
                          className="flex items-center justify-between bg-white/10 rounded-lg px-4 py-2"
                        >
                          <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4 text-white/80" />
                            <span className="text-sm">{item.type}</span>
                          </div>
                          <span
                            className={`text-xs font-bold px-2 py-0.5 rounded-full ${item.color} text-white`}
                          >
                            {item.count}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-6 flex items-center gap-2 text-xs text-blue-200">
                    <Zap className="h-3 w-3" />
                    Selesai dianalisis dalam 3 menit 24 detik
                  </div>
                </Card>

                {/* Decorative floating badge */}
                <motion.div
                  className="absolute -top-4 -right-4 bg-green-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg"
                  animate={{ y: [0, -5, 0] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                >
                  ✓ Laporan PDF Siap
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Capabilities Section */}
      <motion.section
        ref={capabilitiesRef}
        className="py-20 bg-white dark:bg-gray-900"
        initial="hidden"
        animate={capabilitiesInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <motion.div className="text-center mb-16" variants={itemVariants}>
            <h2
              className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}
            >
              Kemampuan Utama
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Contract Risk Analyzer dilengkapi dengan 6 kemampuan analisis
              utama yang bekerja bersama-sama untuk memberikan gambaran risiko
              kontrak yang komprehensif.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {capabilities.map((cap, index) => {
              const Icon = cap.icon;
              return (
                <motion.div
                  key={index}
                  variants={cardVariants}
                  whileHover={{ scale: 1.02, y: -5 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card className="p-6 hover:shadow-xl transition-all duration-300 h-full">
                    <div
                      className={`w-12 h-12 rounded-xl ${cap.bgColor} flex items-center justify-center mb-4`}
                    >
                      <Icon className={`h-6 w-6 ${cap.color}`} />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
                      {cap.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                      {cap.description}
                    </p>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Use Cases */}
      <motion.section
        ref={useCasesRef}
        className="py-20 bg-gray-50 dark:bg-gray-800"
        initial="hidden"
        animate={useCasesInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <motion.div className="text-center mb-16" variants={itemVariants}>
            <h2
              className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}
            >
              Siapa yang Menggunakan?
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Contract Risk Analyzer dirancang untuk para profesional yang
              bekerja dengan kontrak secara reguler.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {useCases.map((uc, index) => {
              const Icon = uc.icon;
              return (
                <motion.div
                  key={index}
                  variants={cardVariants}
                  whileHover={{ scale: 1.03, y: -5 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card className="p-6 text-center hover:shadow-xl transition-all duration-300 h-full">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 flex items-center justify-center mx-auto mb-4">
                      <Icon className="h-7 w-7 text-blue-500" />
                    </div>
                    <h3 className="font-bold text-gray-900 dark:text-white mb-3">
                      {uc.sector}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                      {uc.description}
                    </p>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Pricing Section */}
      <motion.section
        id="pricing"
        ref={pricingRef}
        className="py-20 bg-white dark:bg-gray-900"
        initial="hidden"
        animate={pricingInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <motion.div className="text-center mb-16" variants={itemVariants}>
            <Badge
              variant="secondary"
              className="mb-4 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
            >
              Harga Transparan
            </Badge>
            <h2
              className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}
            >
              Harga & Paket
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Mulai dari{" "}
              <span className="font-bold text-blue-500">Rp 250.000</span> hingga{" "}
              <span className="font-bold text-blue-600">Rp 500.000</span> per
              bulan. Pilih paket yang sesuai dengan kebutuhan Anda.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {pricingPlans.map((plan, index) => (
              <motion.div
                key={index}
                variants={cardVariants}
                whileHover={{ scale: 1.02, y: -5 }}
                transition={{ duration: 0.3 }}
              >
                <Card
                  className={`p-8 h-full transition-all duration-300 relative ${
                    plan.highlight
                      ? "border-2 border-blue-500 shadow-2xl shadow-blue-100 dark:shadow-blue-900/20"
                      : "hover:shadow-xl"
                  }`}
                >
                  {plan.badge && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                      <Badge className="bg-blue-500 text-white px-4 py-1 text-sm font-semibold">
                        {plan.badge}
                      </Badge>
                    </div>
                  )}

                  <div className="mb-6">
                    <h3
                      className={`${poppins.className} text-xl font-bold text-gray-900 dark:text-white mb-2`}
                    >
                      {plan.name}
                    </h3>
                    <div className="flex items-baseline gap-1 mb-3">
                      <span
                        className={`${poppins.className} text-4xl font-bold ${
                          plan.highlight ? "text-blue-500" : "text-gray-900 dark:text-white"
                        }`}
                      >
                        {plan.price}
                      </span>
                      <span className="text-gray-500 dark:text-gray-400 text-sm">
                        {plan.period}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                      {plan.description}
                    </p>
                  </div>

                  <div className="space-y-3 mb-8 flex-grow">
                    {plan.features.map((feature, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {feature}
                        </span>
                      </div>
                    ))}
                  </div>

                  <Button
                    asChild
                    size="lg"
                    className={`w-full rounded-full font-semibold ${
                      plan.highlight
                        ? "bg-blue-500 hover:bg-blue-600 text-white shadow-lg shadow-blue-200"
                        : "border border-gray-300 bg-white text-gray-900 hover:bg-gray-50 dark:bg-gray-800 dark:text-white dark:border-gray-700 dark:hover:bg-gray-700"
                    }`}
                  >
                    <a
                      href="https://sydeco.taplink.id/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {plan.cta}
                      <ExternalLink className="ml-2 h-4 w-4" />
                    </a>
                  </Button>
                </Card>
              </motion.div>
            ))}
          </div>

          <motion.div
            className="text-center mt-10"
            variants={itemVariants}
          >
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Butuh volume lebih besar atau deployment on-premises?{" "}
              <a
                href="https://sydeco.taplink.id/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 hover:text-blue-600 font-semibold"
              >
                Hubungi tim sales kami →
              </a>
            </p>
          </motion.div>
        </div>
      </motion.section>

      {/* Specifications */}
      <motion.section
        className="py-20 bg-gray-50 dark:bg-gray-800"
        initial="hidden"
        animate={pricingInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <motion.div
            className="max-w-4xl mx-auto text-center mb-12"
            variants={itemVariants}
          >
            <h2
              className={`${poppins.className} text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4`}
            >
              Spesifikasi Teknis
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              Detail teknis Contract Risk Analyzer.
            </p>
          </motion.div>

          <motion.div variants={cardVariants} className="max-w-4xl mx-auto">
            <Card className="p-8">
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  { key: "Format Input", value: "PDF, DOCX" },
                  { key: "Format Output", value: "Laporan PDF" },
                  { key: "Bahasa Didukung", value: "Multi-Bahasa" },
                  { key: "Mode Pemrosesan", value: "Online & Offline" },
                  { key: "Risk Scoring", value: "Otomatis (AI)" },
                  { key: "Deployment", value: "On-Prem / Cloud" },
                  { key: "Analisis Batch", value: "Didukung (Paket Pro)" },
                  { key: "Keamanan Data", value: "Enkripsi End-to-End" },
                ].map(({ key, value }, i) => (
                  <motion.div
                    key={i}
                    className="flex justify-between items-center py-3 border-b border-gray-100 dark:border-gray-700 last:border-b-0"
                    initial={{ opacity: 0, y: 20 }}
                    animate={pricingInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                    transition={{ delay: i * 0.07 }}
                  >
                    <span className="font-medium text-gray-900 dark:text-white text-sm">
                      {key}
                    </span>
                    <span className="text-gray-600 dark:text-gray-400 text-sm font-mono">
                      {value}
                    </span>
                  </motion.div>
                ))}
              </div>
            </Card>
          </motion.div>
        </div>
      </motion.section>

      {/* CTA Section */}
      <motion.section
        ref={ctaRef}
        className="py-20 bg-gradient-to-br from-blue-500 to-purple-600"
        initial="hidden"
        animate={ctaInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="text-center max-w-4xl mx-auto">
            <motion.h2
              className={`${poppins.className} text-4xl lg:text-5xl font-bold text-white mb-6`}
              variants={itemVariants}
            >
              Mulai Analisis Kontrak Anda
            </motion.h2>
            <motion.p
              className="text-xl text-blue-100 mb-8 leading-relaxed"
              variants={itemVariants}
            >
              Lindungi organisasi Anda dari risiko kontrak yang tidak terlihat.
              Hubungi tim Sydeco dan mulai uji coba Contract Risk Analyzer
              sekarang.
            </motion.p>
            <motion.div
              className="flex flex-col sm:flex-row gap-4 justify-center"
              variants={itemVariants}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  size="lg"
                  asChild
                  className="bg-white text-blue-500 hover:bg-gray-50 px-8 py-6 rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300"
                >
                  <a
                    href="https://sydeco.taplink.id/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Hubungi Kami
                    <ExternalLink className="ml-2 h-5 w-5" />
                  </a>
                </Button>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  size="lg"
                  variant="outline"
                  asChild
                  className="border-white text-white hover:bg-white hover:text-blue-500 px-8 py-6 rounded-full text-lg font-semibold transition-all duration-300"
                >
                  <Link href="/products">Lihat Semua Produk</Link>
                </Button>
              </motion.div>
            </motion.div>

            <motion.div
              className="mt-12 pt-8 border-t border-white/20"
              variants={itemVariants}
            >
              <p className="text-blue-100 text-sm">
                Butuh bantuan memilih paket yang tepat?{" "}
                <span className="text-white font-semibold">
                  Tim ahli kami siap membantu
                </span>{" "}
                dengan konsultasi gratis.
              </p>
            </motion.div>
          </div>
        </div>
      </motion.section>

      <Footer />
    </div>
  );
}
