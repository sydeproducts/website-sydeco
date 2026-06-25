"use client";

import { useTranslations } from "next-intl";
import { Poppins } from "next/font/google";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { CloudOff, HardDrive, ShieldCheck, Heart } from "lucide-react";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function WhySydeco() {
  const t = useTranslations("homeRedesign.whySydeco");

  const propositions = [
    {
      id: "prop1",
      icon: Heart,
      color: "text-red-500 bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900/30",
      description: "Developed and engineered natively by local Indonesian cybersecurity experts to power digital resilience.",
    },
    {
      id: "prop2",
      icon: CloudOff,
      color: "text-amber-500 bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/30",
      description: "Keeps data isolated from external jurisdictions or international cloud services, ensuring absolute safety.",
    },
    {
      id: "prop3",
      icon: HardDrive,
      color: "text-blue-500 bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/30",
      description: "Direct deployments within your secure physical environment to maintain total control of the hardware infrastructure.",
    },
    {
      id: "prop4",
      icon: ShieldCheck,
      color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/30",
      description: "Securing national interests and protecting public trust with indigenous security capabilities.",
    },
  ];

  return (
    <section className="py-24 bg-white dark:bg-gray-950 relative overflow-hidden">
      {/* Background shape */}
      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none"></div>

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

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {propositions.map((prop, index) => {
            const Icon = prop.icon;
            const title = t(`propositions.${prop.id}`);

            return (
              <motion.div
                key={prop.id}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
              >
                <Card className="p-8 h-full flex flex-col justify-between items-center text-center bg-gray-50/50 dark:bg-gray-900/30 border-gray-100 dark:border-gray-800/80 hover:bg-white dark:hover:bg-gray-900 hover:shadow-2xl transition-all duration-300 group">
                  <div className="space-y-6 flex flex-col items-center">
                    {/* Icon container */}
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center border ${prop.color} group-hover:rotate-12 transition-transform duration-300`}>
                      <Icon className="w-8 h-8" />
                    </div>

                    <h3 className={`${poppins.className} text-lg font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors`}>
                      {title}
                    </h3>
                    
                    <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                      {prop.description}
                    </p>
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
