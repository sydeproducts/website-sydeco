"use client";

import Link from "next/link";
import { Poppins } from "next/font/google";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { useTranslations } from 'next-intl';

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function CTASection() {
  const t = useTranslations();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6
      }
    }
  };

  const statsVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5
      }
    }
  };

  return (
    <motion.section
      ref={ref}
      className="relative py-20 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 overflow-hidden"
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={containerVariants}
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }} />   
      </div>

      <div className="container mx-auto px-8 lg:px-16 xl:px-24 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div className="space-y-8" variants={itemVariants}>
            <motion.div className="space-y-6" variants={itemVariants}>
              <motion.p
                className="text-blue-500 font-semibold text-lg"
                variants={itemVariants}
              >
                {t('cta.preTitle')}
              </motion.p>
              <motion.p
                className="text-gray-600 dark:text-gray-400 text-lg"
                variants={itemVariants}
              >
                {t('cta.preSubtitle')}
              </motion.p>
              
              <motion.h2
                className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white leading-tight`}
                variants={itemVariants}
              >
                {t('cta.title').split('\n').map((line, index) => (
                  <span key={index}>
                    {line}
                    {index < t('cta.title').split('\n').length - 1 && <br />}
                  </span>
                ))}
              </motion.h2>
              
              <motion.p
                className="text-gray-600 dark:text-gray-400 leading-relaxed max-w-md"
                variants={itemVariants}
              >
                {t('cta.description')}
              </motion.p>
            </motion.div>

            <motion.div variants={itemVariants}>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link href="https://sydeco.taplink.id/">
                <Button
                  size="lg"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300 group"
                >
                  {t('cta.button')}
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Right Content - Worker Images */}
          <div className="relative">
            <div className="grid grid-cols-2 gap-6">
              {/* Left Worker */}
              <div className="relative">
                <div className="aspect-[3/4] bg-gradient-to-br from-blue-100 to-blue-100 dark:from-blue-900/20 dark:to-blue-900/20 rounded-3xl shadow-2xl overflow-hidden">
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="relative">
                      {/* Worker with blue uniform */}
                      <div className="w-28 h-36 bg-gradient-to-b from-blue-600 to-blue-700 rounded-t-full rounded-b-lg flex flex-col items-center justify-end pb-4 shadow-lg">
                        {/* Head */}
                        <div className="w-14 h-14 bg-blue-300 rounded-full mb-3 flex items-center justify-center">
                          <div className="w-10 h-10 bg-white rounded-full opacity-80"></div>
                        </div>
                        {/* Uniform details */}
                        <div className="flex space-x-1 mb-2">
                          <div className="w-2 h-2 bg-blue-200 rounded-full"></div>
                          <div className="w-2 h-2 bg-blue-200 rounded-full"></div>
                        </div>
                      </div>
                      
                      {/* White hard hat */}
                      <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-16 h-10 bg-white rounded-t-full shadow-md border border-gray-200"></div>
                      
                      {/* Tool belt or clipboard */}
                      <div className="absolute -right-3 top-10 w-6 h-8 bg-gray-700 rounded shadow-lg flex items-center justify-center">
                        <div className="w-4 h-6 bg-blue-400 rounded opacity-80"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Worker */}
              <div className="relative mt-8">
                <div className="aspect-[3/4] bg-gradient-to-br from-blue-100 to-red-100 dark:from-blue-900/20 dark:to-red-900/20 rounded-3xl shadow-2xl overflow-hidden">
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="relative">
                      {/* Worker with blue safety vest */}
                      <div className="w-28 h-36 bg-gradient-to-b from-blue-500 to-blue-600 rounded-t-full rounded-b-lg flex flex-col items-center justify-end pb-4 shadow-lg">
                        {/* Head */}
                        <div className="w-14 h-14 bg-blue-200 rounded-full mb-3 flex items-center justify-center">
                          <div className="w-10 h-10 bg-white rounded-full opacity-80"></div>
                        </div>
                        {/* Safety vest details */}
                        <div className="flex space-x-1 mb-2">
                          <div className="w-2 h-2 bg-yellow-300 rounded-full"></div>
                          <div className="w-2 h-2 bg-yellow-300 rounded-full"></div>
                        </div>
                        {/* High-vis stripes */}
                        <div className="w-20 h-1 bg-yellow-300 rounded mb-1"></div>
                      </div>
                      
                      {/* Yellow hard hat */}
                      <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-16 h-10 bg-yellow-400 rounded-t-full shadow-md"></div>
                      
                      {/* Safety equipment */}
                      <div className="absolute -left-3 top-12 w-4 h-6 bg-yellow-500 rounded shadow-lg"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Background decoration */}
            <div className="absolute -z-10 top-8 right-8 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl"></div>
            <div className="absolute -z-10 bottom-8 left-8 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl"></div>
          </div>
        </div>

        {/* Bottom Stats or Features */}
        <motion.div
          className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-center"
          variants={containerVariants}
        >
          {[
            { value: t('cta.stats.monitoring.value'), label: t('cta.stats.monitoring.label'), color: "text-blue-500" },
            { value: t('cta.stats.certification.value'), label: t('cta.stats.certification.label'), color: "text-blue-600" },
            { value: t('cta.stats.detection.value'), label: t('cta.stats.detection.label'), color: "text-green-500" }
          ].map((stat, index) => (
            <motion.div
              key={index}
              className="space-y-2"
              variants={statsVariants}
              custom={index}
              whileHover={{ scale: 1.1, y: -5 }}
            >
              <motion.div
                className={`text-3xl font-bold ${stat.color}`}
                initial={{ scale: 0, rotate: 180 }}
                animate={isInView ? { scale: 1, rotate: 0 } : { scale: 0, rotate: 180 }}
                transition={{ delay: 0.5 + index * 0.2, duration: 0.8, ease: "backOut" }}
              >
                {stat.value}
              </motion.div>
              <motion.div
                className="text-gray-600 dark:text-gray-400 text-sm"
                variants={itemVariants}
              >
                {stat.label}
              </motion.div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
}
