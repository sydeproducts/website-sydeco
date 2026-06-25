"use client";

import { useTranslations } from "next-intl";
import { Poppins } from "next/font/google";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Phone, Mail, Calendar, ArrowRight } from "lucide-react";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function CTASection() {
  const t = useTranslations("homeRedesign.cta");

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  };

  return (
    <section id="contact" className="relative py-24 bg-gradient-to-br from-slate-900 via-blue-950 to-gray-900 overflow-hidden">
      {/* Grid Overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h40v40H0V0zm1 1v38h38V1H1z' fill='%23ffffff' fill-rule='evenodd'/%3E%3C/svg%3E")`
        }} />
      </div>

      {/* Decorative Glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[140px] pointer-events-none"></div>

      <div className="container mx-auto px-8 lg:px-16 xl:px-24 relative z-10 text-center max-w-4xl">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="space-y-8"
        >
          <motion.div variants={itemVariants} className="space-y-4">
            <h2 className={`${poppins.className} text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight tracking-tight`}>
              {t("title")}
            </h2>
            <p className="text-gray-300 text-lg max-w-2xl mx-auto leading-relaxed">
              {t("subtitle")}
            </p>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            {/* WhatsApp button */}
            <a
              href="https://sydeco.taplink.id/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto"
            >
              <Button
                size="lg"
                className="w-full sm:w-auto px-8 py-6 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-xl hover:shadow-emerald-950/20 transition-all duration-300 gap-2 text-base"
              >
                <Phone className="w-5 h-5" />
                {t("buttons.whatsapp")}
              </Button>
            </a>

            {/* Email button */}
            <a
              href="mailto:support@sydeco.co.id"
              className="w-full sm:w-auto"
            >
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto px-8 py-6 rounded-full border-white/20 hover:border-white/40 bg-white/5 hover:bg-white/10 text-white font-bold shadow-xl transition-all duration-300 gap-2 text-base"
              >
                <Mail className="w-5 h-5" />
                {t("buttons.email")}
              </Button>
            </a>

            {/* Schedule Demo button */}
            <a
              href="https://sydeco.taplink.id/"
              className="w-full sm:w-auto"
            >
              <Button
                size="lg"
                className="w-full sm:w-auto px-8 py-6 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xl hover:shadow-blue-950/20 transition-all duration-300 gap-2 text-base"
              >
                <Calendar className="w-5 h-5" />
                {t("buttons.schedule")}
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
