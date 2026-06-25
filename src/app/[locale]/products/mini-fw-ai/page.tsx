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
  Building2,
  Landmark,
  Scale,
  GraduationCap,
  HospitalIcon,
  Store,
  FileText,
  ExternalLink,
} from "lucide-react";
import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

interface Sector {
  id: string;
  name: string;
  slug: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  tagline: string;
  description: string;
  longDescription: string;
  features: string[];
  benefits: string[];
  presentationUrl: string;
}

const sectors: Sector[] = [
  {
    id: "hospital",
    name: "Hospital",
    slug: "mini-fw-ai-hospital",
    icon: HospitalIcon,
    color: "text-red-500",
    bgColor: "from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20",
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
    icon: Landmark,
    color: "text-blue-600",
    bgColor:
      "from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20",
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
    icon: Scale,
    color: "text-amber-600",
    bgColor:
      "from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20",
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
    icon: Building2,
    color: "text-emerald-600",
    bgColor:
      "from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20",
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
    icon: GraduationCap,
    color: "text-purple-600",
    bgColor:
      "from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20",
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
    icon: Store,
    color: "text-orange-500",
    bgColor:
      "from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20",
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

export default function MiniFWAIPage() {
  const t = useTranslations();
  const [activeSector, setActiveSector] = useState<string>("hospital");

  const heroRef = useRef(null);
  const sectorsRef = useRef(null);
  const presentationRef = useRef(null);
  const ctaRef = useRef(null);

  const heroInView = useInView(heroRef, { once: true, margin: "-100px" });
  const sectorsInView = useInView(sectorsRef, { once: true, margin: "-100px" });
  const presentationInView = useInView(presentationRef, {
    once: true,
    margin: "-100px",
  });
  const ctaInView = useInView(ctaRef, { once: true, margin: "-100px" });

  const currentSector = sectors.find((s) => s.id === activeSector)!;
  const SectorIcon = currentSector.icon;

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
              MiniFW-AI®
            </span>
          </nav>
        </div>
      </div>

      {/* Hero Section */}
      <motion.section
        ref={heroRef}
        className="pb-16 bg-gray-50 dark:bg-gray-900"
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
                className="mb-4 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
              >
                <Shield className="h-3 w-3 mr-1" /> Next-Gen Firewall
              </Badge>
              <motion.h1
                className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight`}
                variants={itemVariants}
              >
                MiniFW-AI®
              </motion.h1>
              <motion.p
                className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed mb-6"
                variants={itemVariants}
              >
                Solusi firewall bertenaga AI yang dirancang khusus untuk setiap
                sektor industri. Dari rumah sakit hingga sekolah, MiniFW-AI
                hadir dengan kebijakan yang sudah dikonfigurasi, analisis
                perilaku real-time, dan perlindungan mendalam tanpa konfigurasi
                yang rumit.
              </motion.p>
              <motion.div
                className="flex flex-wrap gap-3"
                variants={itemVariants}
              >
                <Button
                  asChild
                  className="bg-blue-500 hover:bg-blue-600 text-white rounded-full px-6"
                >
                  <a
                    href="https://sydeco.taplink.id/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Minta Demo
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </a>
                </Button>
                <Button
                  variant="outline"
                  asChild
                  className="rounded-full px-6"
                >
                  <Link href="/products">Lihat Semua Produk</Link>
                </Button>
              </motion.div>
            </motion.div>

            {/* Stats */}
            <motion.div
              className="grid grid-cols-2 gap-4"
              variants={containerVariants}
            >
              {[
                {
                  label: "Sektor Didukung",
                  value: "6",
                  color: "text-blue-500",
                },
                {
                  label: "Akurasi Deteksi",
                  value: "99.9%",
                  color: "text-green-500",
                },
                {
                  label: "Throughput",
                  value: "5 Gbps",
                  color: "text-blue-600",
                },
                {
                  label: "Deployment",
                  value: "< 1 Jam",
                  color: "text-purple-500",
                },
              ].map((stat, i) => (
                <motion.div key={i} variants={cardVariants}>
                  <Card className="p-6 text-center hover:shadow-lg transition-all duration-300">
                    <div
                      className={`text-3xl font-bold ${stat.color} mb-1 ${poppins.className}`}
                    >
                      {stat.value}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {stat.label}
                    </div>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Sector Navigation + Detail */}
      <motion.section
        ref={sectorsRef}
        className="py-16 bg-white dark:bg-gray-900"
        initial="hidden"
        animate={sectorsInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <motion.div className="text-center mb-12" variants={itemVariants}>
            <h2
              className={`${poppins.className} text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4`}
            >
              Pilih Sektor Anda
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              MiniFW-AI tersedia dalam 6 edisi khusus sektor. Setiap edisi hadir
              dengan kebijakan keamanan yang sudah dikonfigurasi sesuai
              kebutuhan industri Anda.
            </p>
          </motion.div>

          {/* Sector Tabs */}
          <motion.div
            className="flex flex-wrap justify-center gap-3 mb-12"
            variants={itemVariants}
          >
            {sectors.map((sector) => {
              const Icon = sector.icon;
              const isActive = activeSector === sector.id;
              return (
                <motion.button
                  key={sector.id}
                  onClick={() => setActiveSector(sector.id)}
                  className={`flex items-center gap-2 px-5 py-3 rounded-full text-sm font-medium transition-all duration-300 border ${isActive
                    ? "bg-blue-500 text-white border-blue-500 shadow-lg shadow-blue-200 dark:shadow-blue-900/30"
                    : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700 hover:border-blue-300 hover:text-blue-600"
                    }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Icon className="h-4 w-4" />
                  {sector.name}
                </motion.button>
              );
            })}
          </motion.div>

          {/* Active Sector Detail */}
          <motion.div
            key={activeSector}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div
              className={`rounded-2xl bg-gradient-to-br ${currentSector.bgColor} p-8 lg:p-12`}
            >
              <div className="grid lg:grid-cols-2 gap-10">
                {/* Left: Info */}
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-white dark:bg-gray-800 flex items-center justify-center shadow-md">
                      <SectorIcon
                        className={`h-6 w-6 ${currentSector.color}`}
                      />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        MiniFW-AI
                      </p>
                      <h3
                        className={`${poppins.className} text-2xl font-bold text-gray-900 dark:text-white`}
                      >
                        {currentSector.name}
                      </h3>
                    </div>
                  </div>

                  <p className="text-gray-700 dark:text-gray-300 mb-6 leading-relaxed">
                    {currentSector.longDescription}
                  </p>

                  {/* Features */}
                  <div className="mb-6">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm uppercase tracking-wider">
                      Fitur Utama
                    </h4>
                    <div className="grid grid-cols-1 gap-2">
                      {currentSector.features.map((feature, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                          <span className="text-sm text-gray-700 dark:text-gray-300">
                            {feature}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Benefits */}
                  <div className="mb-8">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm uppercase tracking-wider">
                      Manfaat
                    </h4>
                    <div className="grid grid-cols-1 gap-2">
                      {currentSector.benefits.map((benefit, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <Shield className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
                          <span className="text-sm text-gray-700 dark:text-gray-300">
                            {benefit}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Button
                      asChild
                      className="bg-blue-500 hover:bg-blue-600 text-white rounded-full"
                    >
                      <a
                        href="https://sydeco.taplink.id/"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Hubungi Kami
                        <ExternalLink className="ml-2 h-4 w-4" />
                      </a>
                    </Button>
                    <Button
                      variant="outline"
                      asChild
                      className="rounded-full bg-white/70 dark:bg-gray-800/70"
                    >
                      <Link href={`/products/${currentSector.slug}`}>
                        Detail Produk
                        <ChevronRight className="ml-1 h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </div>

                {/* Right: Specifications */}
                <div>
                  <Card className="p-6 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
                    <h4
                      className={`${poppins.className} font-bold text-gray-900 dark:text-white mb-6 text-lg`}
                    >
                      Spesifikasi Teknis
                    </h4>
                    <div className="space-y-3">
                      {[
                        { label: "Throughput", value: "5 Gbps" },
                        { label: "Concurrent Sessions", value: "250,000" },
                        { label: "VPN Tunnels", value: "1,000" },
                        { label: "Form Factor", value: "Desktop / 1U" },
                        { label: "High Availability", value: "Active/Passive" },
                        { label: "AI Engine", value: "Integrated" },
                        { label: "Monitoring", value: "Real-time" },
                        { label: "Support", value: "24/7 SOC Ready" },
                      ].map((spec, i) => (
                        <div
                          key={i}
                          className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700 last:border-b-0"
                        >
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {spec.label}
                          </span>
                          <span className="text-sm text-gray-600 dark:text-gray-400 font-mono">
                            {spec.value}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-700">
                      <a
                        href={currentSector.presentationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-blue-500 hover:text-blue-600 font-medium transition-colors"
                      >
                        <FileText className="h-4 w-4" />
                        Unduh Presentasi {currentSector.name}
                      </a>
                    </div>
                  </Card>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* All Sectors Grid */}
      <motion.section
        className="py-16 bg-white dark:bg-gray-900"
        initial="hidden"
        animate={sectorsInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <motion.div className="text-center mb-12" variants={itemVariants}>
            <h2
              className={`${poppins.className} text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4`}
            >
              Semua Edisi MiniFW-AI
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Setiap edisi MiniFW-AI dirancang khusus untuk memenuhi kebutuhan
              unik setiap sektor industri.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sectors.map((sector, index) => {
              const Icon = sector.icon;
              return (
                <motion.div
                  key={sector.id}
                  variants={cardVariants}
                  whileHover={{ scale: 1.02, y: -5 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card
                    className="p-6 hover:shadow-xl transition-all duration-300 h-full cursor-pointer"
                    onClick={() => {
                      setActiveSector(sector.id);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  >
                    <div
                      className={`w-12 h-12 rounded-xl bg-gradient-to-br ${sector.bgColor} flex items-center justify-center mb-4`}
                    >
                      <Icon className={`h-6 w-6 ${sector.color}`} />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                      MiniFW-AI {sector.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
                      {sector.description}
                    </p>
                    <div className="flex gap-2 flex-wrap">
                      <Button
                        size="sm"
                        className="bg-blue-500 hover:bg-blue-600 text-white rounded-full text-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveSector(sector.id);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        Lihat Detail
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        asChild
                        className="rounded-full text-xs"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Link href={`/products/${sector.slug}`}>
                          Halaman Produk
                        </Link>
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* CTA Section */}
      <motion.section
        ref={ctaRef}
        className="py-20 bg-gradient-to-br from-blue-500 to-red-600"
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
              Siap Melindungi Jaringan Anda?
            </motion.h2>
            <motion.p
              className="text-xl text-blue-100 mb-8 leading-relaxed"
              variants={itemVariants}
            >
              Hubungi tim Sydeco dan dapatkan rekomendasi edisi MiniFW-AI yang
              tepat untuk sektor dan kebutuhan organisasi Anda.
            </motion.p>
            <motion.div
              className="flex flex-col sm:flex-row gap-4 justify-center"
              variants={itemVariants}
            >
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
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
                    Hubungi Kami Sekarang
                    <ExternalLink className="ml-2 h-5 w-5" />
                  </a>
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  size="lg"
                  asChild
                  className="bg-white text-blue-500 hover:bg-gray-50 px-8 py-6 rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300"
                >
                  <Link href="/products">Lihat Semua Produk</Link>
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      <Footer />
    </div>
  );
}
