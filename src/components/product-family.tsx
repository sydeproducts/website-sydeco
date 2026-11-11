"use client";

import { useTranslations } from "next-intl";
import { Poppins } from "next/font/google";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { motion } from "framer-motion";
import { ShieldAlert, Server, Network, Eye, FileSpreadsheet, ArrowUpRight, ShieldCheck } from "lucide-react";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function ProductFamily() {
  const t = useTranslations("homeRedesign.productFamily");

  const productCards = [
    {
      id: "archangel",
      icon: Network,
      color: "from-blue-500/20 to-indigo-500/20 text-blue-600 dark:text-blue-400 border-blue-200/50",
      accent: "bg-blue-600",
      link: "/products/archangel",
    },
    {
      id: "minifw",
      icon: Server,
      color: "from-emerald-500/20 to-teal-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-200/50",
      accent: "bg-emerald-600",
      link: "/products",
    },
    {
      id: "ritapi_adv",
      icon: ShieldAlert,
      color: "from-amber-500/20 to-orange-500/20 text-amber-600 dark:text-amber-400 border-amber-200/50",
      accent: "bg-amber-600",
      link: "/products/ritapi",
    },
    {
      id: "ritapi_vsentinel",
      icon: Eye,
      color: "from-red-500/20 to-rose-500/20 text-red-600 dark:text-red-400 border-red-200/50",
      accent: "bg-red-600",
      link: "/products/ritapi-v-sentinel",
    },
    {
      id: "contract_analyzer",
      icon: FileSpreadsheet,
      color: "from-violet-500/20 to-purple-500/20 text-violet-600 dark:text-violet-400 border-violet-200/50",
      accent: "bg-violet-600",
      link: "/products/legal-doc-verifier",
    },
    {
      id: "riskipso",
      icon: ShieldCheck,
      color: "from-cyan-500/20 to-teal-500/20 text-cyan-600 dark:text-cyan-400 border-cyan-200/50",
      accent: "bg-cyan-600",
      link: "/products/riskipso",
      badge: "(in preparation)",
      inPreparation: true,
    },
  ];

  return (
    <section className="py-24 bg-gradient-to-b from-gray-50 to-white dark:from-slate-900 dark:to-gray-950 relative overflow-hidden">
      {/* Glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="container mx-auto px-8 lg:px-16 xl:px-24 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <Badge variant="secondary" className="mb-4 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border-none font-semibold">
            {t("title")}
          </Badge>
          <h2 className={`${poppins.className} text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight`}>
            {t("title")}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-4 text-base">
            {t("subtitle")}
          </p>
        </div>

        {/* Dynamic Product Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-6 gap-6">
          {productCards.map((prod, index) => {
            const Icon = prod.icon;
            const name = t(`products.${prod.id}.name`);
            const tagline = t(`products.${prod.id}.tagline`);

            return (
              <motion.div
                key={prod.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                whileHover={{ y: -8 }}
              >
                <Card className="relative overflow-hidden h-full flex flex-col justify-between p-6 bg-white dark:bg-gray-900/60 border-gray-100 dark:border-gray-800/80 hover:shadow-xl transition-all duration-300 group">
                  <div className="space-y-6">
                    {/* Top gradient highlight */}
                    <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${prod.color}`}></div>

                    {/* Icon */}
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br ${prod.color} border border-white/25`}>
                      <Icon className="w-6 h-6" />
                    </div>

                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className={`${poppins.className} text-lg font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors`}>
                          {name}
                        </h3>
                        {"badge" in prod && prod.badge && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800/40 whitespace-nowrap">
                            {prod.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                        {tagline}
                      </p>
                    </div>
                  </div>

                  <div className="pt-6 mt-auto">
                    {"inPreparation" in prod && prod.inPreparation ? (
                      <Link href={prod.link} className="block w-full">
                        <Button variant="outline" size="sm" className="w-full flex items-center justify-between text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-900/50 hover:bg-blue-50/50 dark:hover:bg-blue-950/20 px-3 rounded-lg font-medium">
                          <span>Explore RISKIPSO</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </Button>
                      </Link>
                    ) : (
                      <Link href={prod.link}>
                        <Button variant="ghost" size="sm" className="w-full flex items-center justify-between text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-950/20 px-3 rounded-lg">
                          <span>Details</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </Button>
                      </Link>
                    )}
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
