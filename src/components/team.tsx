"use client";

import { Poppins } from "next/font/google";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { useTranslations } from 'next-intl';

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});


export default function Team() {
  const t = useTranslations();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  const teamMembers = [
    {
      id: 1,
      name: t('team.members.johnAnderson.name'),
      role: t('team.members.johnAnderson.role'),
      image: "/api/placeholder/80/80",
    },
    {
      id: 2,
      name: t('team.members.sarahWilson.name'),
      role: t('team.members.sarahWilson.role'),
      image: "/api/placeholder/80/80",
    },
    {
      id: 3,
      name: t('team.members.michaelChen.name'),
      role: t('team.members.michaelChen.role'),
      image: "/api/placeholder/80/80",
    },
    {
      id: 4,
      name: t('team.members.emmaRodriguez.name'),
      role: t('team.members.emmaRodriguez.role'),
      image: "/api/placeholder/80/80",
    },
  ];

  const statistics = [
    {
      value: t('team.stats.uptime.value'),
      label: t('team.stats.uptime.label'),
      color: "text-orange-500",
    },
    {
      value: t('team.stats.monitoring.value'),
      label: t('team.stats.monitoring.label'),
      color: "text-blue-600",
    },
  ];

  const y = useTransform(scrollYProgress, [0, 1], [100, -100]);
  const opacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0, 1, 1, 0]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.15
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

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.8, rotateY: -15 },
    visible: {
      opacity: 1,
      scale: 1,
      rotateY: 0,
      transition: {
        duration: 0.6
      }
    }
  };

  const statsVariants = {
    hidden: { opacity: 0, scale: 0.5 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.8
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
        {/* Header Section */}
        <motion.div className="text-center mb-16" variants={itemVariants}>
          <motion.div variants={itemVariants}>
            <Badge variant="secondary" className="w-fit mb-6">
              <span className="text-orange-500 font-semibold">{t('team.badge')}</span>
            </Badge>
          </motion.div>
          
          <motion.h2
            className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight`}
            variants={itemVariants}
          >
            Trusted cybersecurity partner for over{" "}
            <motion.span
              className="text-orange-500"
              initial={{ scale: 1 }}
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              {t('team.years')} years
            </motion.span>
            <br />
            <span className="text-gray-400 dark:text-gray-500">of security excellence</span>
          </motion.h2>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <div className="space-y-12">
            {/* Team Member Profiles */}
            <motion.div
              className="grid grid-cols-2 gap-6"
              variants={containerVariants}
            >
              {teamMembers.map((member, index) => (
                <motion.div
                  key={member.id}
                  variants={cardVariants}
                  custom={index}
                  whileHover={{
                    scale: 1.05,
                    y: -10,
                    transition: { duration: 0.3 }
                  }}
                >
                  <Card className="p-6 bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all duration-300 group">
                    <div className="flex flex-col items-center text-center space-y-4">
                      <div className="relative">
                        <motion.div
                          className="w-20 h-20 rounded-full overflow-hidden bg-gradient-to-br from-orange-400 to-blue-500 p-1"
                          whileHover={{ rotate: 360 }}
                          transition={{ duration: 0.8 }}
                        >
                          <div className="w-full h-full rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                            <div className="w-12 h-12 bg-gray-400 dark:bg-gray-600 rounded-full opacity-60"></div>
                          </div>
                        </motion.div>
                        <motion.div
                          className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white dark:border-gray-800"
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        ></motion.div>
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
                          {member.name}
                        </h4>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          {member.role}
                        </p>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </motion.div>

            {/* Description */}
            <div className="space-y-6">
              <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
                {t('team.description1')}
              </p>
              
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {t('team.description2')}
              </p>

              {/* Statistics */}
              <motion.div
                className="grid grid-cols-2 gap-8 pt-8"
                variants={containerVariants}
              >
                {statistics.map((stat, index) => (
                  <motion.div
                    key={index}
                    className="text-center lg:text-left"
                    variants={statsVariants}
                    custom={index}
                    whileHover={{ scale: 1.1 }}
                  >
                    <motion.div
                      className={`text-4xl lg:text-5xl font-bold ${stat.color} mb-2`}
                      initial={{ scale: 0, rotate: -180 }}
                      animate={isInView ? { scale: 1, rotate: 0 } : { scale: 0, rotate: -180 }}
                      transition={{ delay: 0.5 + index * 0.2, duration: 0.8, ease: "backOut" }}
                    >
                      {stat.value}
                    </motion.div>
                    <motion.div
                      className="text-sm text-gray-600 dark:text-gray-400 leading-tight"
                      variants={itemVariants}
                    >
                      {stat.label}
                    </motion.div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>

          {/* Right Content - Worker Image */}
          <motion.div
            className="relative"
            style={{ y, opacity }}
          >
            <motion.div
              whileHover={{ scale: 1.02, rotateY: 5 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="relative overflow-hidden rounded-3xl shadow-2xl bg-white/10 backdrop-blur-sm border border-white/20">
              <div className="aspect-[3/4] relative">
                {/* Main Worker Image */}
                <div className="w-full h-full bg-gradient-to-br from-orange-100 to-blue-100 dark:from-orange-900/20 dark:to-blue-900/20 flex items-center justify-center">
                  <div className="text-center space-y-6 p-8">
                    {/* Worker Illustration */}
                    <div className="flex justify-center mb-8">
                      <div className="relative">
                        {/* Worker figure with safety vest */}
                        <div className="w-32 h-40 bg-gradient-to-b from-orange-500 to-orange-600 rounded-t-full rounded-b-lg flex flex-col items-center justify-end pb-4 shadow-lg">
                          {/* Head */}
                          <div className="w-12 h-12 bg-orange-300 rounded-full mb-2 flex items-center justify-center">
                            <div className="w-8 h-8 bg-white rounded-full opacity-80"></div>
                          </div>
                          {/* Safety vest details */}
                          <div className="flex space-x-1 mb-2">
                            <div className="w-2 h-2 bg-yellow-300 rounded-full"></div>
                            <div className="w-2 h-2 bg-yellow-300 rounded-full"></div>
                          </div>
                          {/* High-vis stripes */}
                          <div className="w-24 h-1 bg-yellow-300 rounded mb-1"></div>
                          <div className="w-20 h-1 bg-yellow-300 rounded"></div>
                        </div>
                        
                        {/* Hard hat */}
                        <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-14 h-8 bg-yellow-400 rounded-t-full shadow-md"></div>
                        
                        {/* Clipboard/tablet */}
                        <div className="absolute -right-4 top-8 w-8 h-10 bg-gray-800 rounded shadow-lg flex items-center justify-center">
                          <div className="w-6 h-8 bg-blue-500 rounded opacity-80"></div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                          {t('team.securityExcellence')}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                          {t('team.securityApproach')}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quality Badge */}
                  <motion.div
                    className="absolute top-6 right-6 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg"
                    initial={{ opacity: 0, scale: 0, rotate: -45 }}
                    animate={isInView ? { opacity: 1, scale: 1, rotate: 0 } : { opacity: 0, scale: 0, rotate: -45 }}
                    transition={{ delay: 0.8, duration: 0.6, ease: "backOut" }}
                    whileHover={{ scale: 1.1, rotate: 5 }}
                  >
                  <div className="flex items-center space-x-2">
                      <motion.div
                        className="w-3 h-3 bg-green-500 rounded-full"
                        animate={{ scale: [1, 1.3, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      ></motion.div>
                    <span className="text-xs font-semibold text-gray-900 dark:text-white">
                        {t('team.qualityBadge')}
                    </span>
                  </div>
                  </motion.div>

                {/* Safety Record Badge */}
                  <motion.div
                    className="absolute bottom-6 left-6 bg-orange-500/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg"
                    initial={{ opacity: 0, x: -50, rotate: 45 }}
                    animate={isInView ? { opacity: 1, x: 0, rotate: 0 } : { opacity: 0, x: -50, rotate: 45 }}
                    transition={{ delay: 1, duration: 0.6, ease: "backOut" }}
                    whileHover={{ scale: 1.1, rotate: -5 }}
                  >
                  <div className="text-center">
                      <motion.div
                        className="text-lg font-bold text-white"
                        initial={{ scale: 0 }}
                        animate={isInView ? { scale: 1 } : { scale: 0 }}
                        transition={{ delay: 1.2, duration: 0.8, ease: [0.68, -0.55, 0.265, 1.55] }}
                      >
                        {t('team.years')}+
                      </motion.div>
                      <div className="text-xs text-orange-100">{t('team.experienceBadge')}</div>
                  </div>
                  </motion.div>
              </div>
            </Card>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}
