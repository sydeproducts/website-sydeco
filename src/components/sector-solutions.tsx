"use client";

import { useTranslations } from "next-intl";
import { Poppins } from "next/font/google";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import {
  HeartPulse,
  Landmark,
  Scale,
  Building2,
  GraduationCap,
  Store,
} from "lucide-react";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function SectorSolutions() {
  const t = useTranslations("homeRedesign.sectorSolutions");

  const cards = [
    {
      id: "card1",
      icon: HeartPulse,
      color: "text-rose-500 bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/30",
      gradient: "group-hover:border-rose-500",
    },
    {
      id: "card2",
      icon: Landmark,
      color: "text-amber-500 bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/30",
      gradient: "group-hover:border-amber-500",
    },
    {
      id: "card3",
      icon: Scale,
      color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-900/30",
      gradient: "group-hover:border-indigo-500",
    },
    {
      id: "card4",
      icon: Building2,
      color: "text-blue-500 bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/30",
      gradient: "group-hover:border-blue-500",
    },
    {
      id: "card5",
      icon: GraduationCap,
      color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/30",
      gradient: "group-hover:border-emerald-500",
    },
    {
      id: "card6",
      icon: Store,
      color: "text-violet-500 bg-violet-50 dark:bg-violet-950/20 border-violet-200 dark:border-violet-900/30",
      gradient: "group-hover:border-violet-500",
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  };

  return (
    <section className="py-24 bg-white dark:bg-gray-950 relative overflow-hidden">
      {/* Background patterns */}
      <div className="absolute inset-0 opacity-5 dark:opacity-[0.02] pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Cpath d='M50 50c0-5.523 4.477-10 10-10s10 4.477 10 10-4.477 10-10 10c0 0-10 0-10-10zM10 10c0-5.523 4.477-10 10-10s10 4.477 10 10-4.477 10-10 10c0 0-10 0-10-10z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }} />
      </div>

      <div className="container mx-auto px-8 lg:px-16 xl:px-24 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Badge variant="secondary" className="mb-4 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-none font-semibold">
            {t("title")}
          </Badge>
          <h2 className={`${poppins.className} text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight`}>
            {t("title")}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-4 text-base">
            {t("subtitle")}
          </p>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {cards.map((card) => {
            const Icon = card.icon;
            const title = t(`cards.${card.id}.title`);
            const description = t(`cards.${card.id}.description`);

            return (
              <motion.div key={card.id} variants={itemVariants}>
                <Card className={`p-8 bg-gray-50/50 dark:bg-gray-900/40 backdrop-blur-sm border-gray-100 dark:border-gray-800/60 hover:bg-white dark:hover:bg-gray-900 hover:shadow-2xl transition-all duration-300 group flex flex-col justify-between h-full border-t-4 border-t-transparent ${card.gradient}`}>
                  <div className="space-y-6">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border ${card.color} group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className="w-7 h-7" />
                    </div>
                    <div className="space-y-3">
                      <h3 className={`${poppins.className} text-xl font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors`}>
                        {title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                        {description}
                      </p>
                    </div>
                  </div>
                  <div className="w-10 h-1 bg-blue-500 dark:bg-blue-400 rounded-full mt-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
