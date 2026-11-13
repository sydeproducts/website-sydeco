"use client";

import { Poppins } from "next/font/google";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Shield, Cpu, Key, Eye, FileText, ArrowRight, ShieldAlert } from "lucide-react";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function Hero() {
  const t = useTranslations("homeRedesign.hero");
  const [activeTab, setActiveTab] = useState(0);
  const [autoplay, setAutoplay] = useState(true);

  const products = [
    {
      id: 0,
      name: t("products.archangel"),
      icon: Shield,
      color: "from-blue-600 to-indigo-600",
      bgLight: "bg-blue-50 dark:bg-blue-950/20",
      textCol: "text-blue-500",
      description: "Network Security Platform - High-grade hardware and software protection for enterprise networks.",
    },
    {
      id: 1,
      name: t("products.minifw"),
      icon: Cpu,
      color: "from-emerald-600 to-teal-600",
      bgLight: "bg-emerald-50 dark:bg-emerald-950/20",
      textCol: "text-emerald-500",
      description: "Sector-Based AI Protection - Custom defense tailored for schools, hospitals, legal offices, and SMEs.",
    },
    {
      id: 2,
      name: t("products.ritapi_adv"),
      icon: Key,
      color: "from-amber-600 to-orange-600",
      bgLight: "bg-amber-50 dark:bg-amber-950/20",
      textCol: "text-amber-500",
      description: "API Security Platform - Comprehensive shielding and auditing for your enterprise endpoints and user access.",
    },
    {
      id: 3,
      name: t("products.ritapi_vsentinel"),
      icon: Eye,
      color: "from-red-600 to-rose-600",
      bgLight: "bg-red-50 dark:bg-red-950/20",
      textCol: "text-red-500",
      description: "Illegal Gambling Detection - Automated tracking, identification, and filtering of unauthorized cyber-activities.",
    },
    {
      id: 4,
      name: t("products.contract_analyzer"),
      icon: FileText,
      color: "from-violet-600 to-purple-600",
      bgLight: "bg-violet-50 dark:bg-violet-950/20",
      textCol: "text-violet-500",
      description: "AI Legal Intelligence - Automated document risk assessment and contract vulnerability identification.",
    },
    {
      id: 5,
      name: t("products.riskipso"),
      badge: t("products.in_preparation"),
      icon: ShieldAlert,
      color: "from-cyan-600 to-teal-600",
      bgLight: "bg-cyan-50 dark:bg-cyan-950/20",
      textCol: "text-cyan-500",
      description: "RISKIPSO is a sovereign SOC-AI-SOAR platform designed to accelerate incident response with precision and authoritative human oversight in preparation.",
    },
  ];

  useEffect(() => {
    if (!autoplay) return;
    const interval = setInterval(() => {
      setActiveTab((prev) => (prev + 1) % products.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [autoplay, products.length]);

  return (
    <section className="relative min-h-screen flex items-center bg-gradient-to-br from-gray-50 via-slate-50 to-blue-50 dark:from-gray-950 dark:via-slate-900 dark:to-gray-950 pt-28 pb-16 overflow-hidden">
      {/* Abstract Background Shapes */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-40 dark:opacity-20">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-400 rounded-full blur-[120px]"></div>
        <div className="absolute top-1/2 -left-40 w-80 h-80 bg-indigo-400 rounded-full blur-[100px]"></div>
      </div>

      <div className="container mx-auto px-8 lg:px-16 xl:px-24 relative z-10">
        <div className="grid lg:grid-cols-12 gap-12 items-center">

          {/* Left Text Column */}
          <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
            <div className="space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100/75 dark:bg-blue-900/30 border border-blue-200/50 dark:border-blue-800/30 text-blue-700 dark:text-blue-300 text-xs font-semibold uppercase tracking-wider"
              >
                <Shield className="w-3.5 h-3.5 animate-pulse" />
                PT SYDECO INDONESIA
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className={`${poppins.className} text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.1] text-gray-950 dark:text-white tracking-tight`}
              >
                {t("title")}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-lg sm:text-xl text-gray-700 dark:text-gray-300 font-normal leading-relaxed max-w-2xl"
              >
                {t("subtitle")}
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="text-sm text-gray-500 dark:text-gray-400 font-medium"
              >
                {t("sub_products")}
              </motion.p>
            </div>

            {/* Buttons Area */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
            >
              <Link href="/products" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto rounded-full bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300">
                  {t("buttons.viewProducts")}
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
              </Link>

              <a href="https://sydeco.taplink.id/" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full sm:w-auto rounded-full border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-800 dark:text-gray-200 font-semibold shadow-sm">
                  {t("buttons.requestDemo")}
                </Button>
              </a>

              <a href="https://sydeco.taplink.id/" target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto">
                <Button size="lg" variant="ghost" className="w-full sm:w-auto rounded-full text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 font-semibold">
                  {t("buttons.contactUs")}
                </Button>
              </a>
            </motion.div>
          </div>

          {/* Right Showcase Column */}
          <div className="lg:col-span-5 relative" onMouseEnter={() => setAutoplay(false)} onMouseLeave={() => setAutoplay(true)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="space-y-4"
            >
              {/* Product Buttons Selector List */}
              <div className="grid grid-cols-1 gap-2.5">
                {products.map((prod) => {
                  const Icon = prod.icon;
                  const isActive = activeTab === prod.id;

                  return (
                    <button
                      key={prod.id}
                      onClick={() => setActiveTab(prod.id)}
                      className={`w-full text-left p-4 rounded-2xl transition-all duration-300 border flex items-center gap-4 ${isActive
                        ? `bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 shadow-lg translate-x-2`
                        : "bg-white/40 dark:bg-gray-950/20 border-white/20 dark:border-gray-950/20 hover:bg-white/80 dark:hover:bg-gray-900/50"
                        }`}
                    >
                      <div className={`p-2.5 rounded-xl bg-gradient-to-br ${prod.color} text-white shadow-sm`}>
                        <Icon className="w-5 h-5" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-gray-900 dark:text-white text-base">
                            {prod.name}
                          </span>
                          {"badge" in prod && prod.badge && (
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800/40 whitespace-nowrap">
                              {prod.badge}
                            </span>
                          )}
                        </div>
                        <AnimatePresence initial={false}>
                          {isActive && (
                            <motion.p
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.25 }}
                              className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed"
                            >
                              {prod.description}
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Autoplay progress bar */}
              <div className="w-full bg-gray-200 dark:bg-gray-800 h-1.5 rounded-full overflow-hidden">
                <motion.div
                  key={activeTab}
                  initial={{ width: "0%" }}
                  animate={{ width: autoplay ? "100%" : "0%" }}
                  transition={{ duration: autoplay ? 4.5 : 0, ease: "linear" }}
                  className="bg-blue-600 h-full rounded-full"
                ></motion.div>
              </div>

            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
