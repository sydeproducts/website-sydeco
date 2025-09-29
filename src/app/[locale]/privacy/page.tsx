"use client";

import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Shield, Lock, Eye, UserCheck, Cookie, Settings, RefreshCw, Mail } from "lucide-react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { useTranslations } from 'next-intl';

export default function PrivacyPage() {
  const t = useTranslations();
  const heroRef = useRef(null);
  const sectionsRef = useRef(null);

  const heroInView = useInView(heroRef, { once: true, margin: "-100px" });
  const sectionsInView = useInView(sectionsRef, { once: true, margin: "-100px" });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.5 }
    }
  };

  const sections = [
    {
      key: 'informationCollection',
      icon: Eye,
      color: 'blue'
    },
    {
      key: 'informationUsage',
      icon: Settings,
      color: 'green'
    },
    {
      key: 'dataProtection',
      icon: Shield,
      color: 'purple'
    },
    {
      key: 'dataSharing',
      icon: UserCheck,
      color: 'orange'
    },
    {
      key: 'cookies',
      icon: Cookie,
      color: 'yellow'
    },
    {
      key: 'userRights',
      icon: Lock,
      color: 'red'
    },
    {
      key: 'updates',
      icon: RefreshCw,
      color: 'indigo'
    },
    {
      key: 'contact',
      icon: Mail,
      color: 'pink'
    }
  ];

  return (
    <div className="font-sans">
      <Navbar />
      
      {/* Hero Section */}
      <motion.section
        ref={heroRef}
        className="relative pt-32 pb-20 bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-900 dark:to-blue-900/20 overflow-hidden"
        initial="hidden"
        animate={heroInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }} />
        </div>

        <div className="container mx-auto px-8 lg:px-16 xl:px-24 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div variants={itemVariants}>
              <Badge variant="secondary" className="w-fit mb-6">
                <span className="text-blue-500 font-semibold">{t('privacyPage.hero.badge')}</span>
              </Badge>
            </motion.div>
            
            <motion.h1
              className="text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight"
              variants={itemVariants}
            >
              {t('privacyPage.hero.title').split('\n').map((line, index) => (
                <span key={index}>
                  {line}
                  {index < t('privacyPage.hero.title').split('\n').length - 1 && <br />}
                </span>
              ))}
            </motion.h1>
            
            <motion.p
              className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl mx-auto"
              variants={itemVariants}
            >
              {t('privacyPage.hero.description')}
            </motion.p>
          </div>
        </div>
      </motion.section>

      {/* Privacy Policy Sections */}
      <motion.section
        ref={sectionsRef}
        className="py-20 bg-white dark:bg-gray-900"
        initial="hidden"
        animate={sectionsInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="grid gap-8 max-w-4xl mx-auto">
            {sections.map((section, index) => {
              const IconComponent = section.icon;
              const colorClasses = {
                blue: 'text-blue-500 bg-blue-500/10',
                green: 'text-green-500 bg-green-500/10',
                purple: 'text-purple-500 bg-purple-500/10',
                orange: 'text-orange-500 bg-orange-500/10',
                yellow: 'text-yellow-500 bg-yellow-500/10',
                red: 'text-red-500 bg-red-500/10',
                indigo: 'text-indigo-500 bg-indigo-500/10',
                pink: 'text-pink-500 bg-pink-500/10'
              };

              return (
                <motion.div
                  key={section.key}
                  variants={cardVariants}
                  whileHover={{ scale: 1.02, y: -5 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card className="p-8 hover:shadow-xl transition-all duration-300 group">
                    <div className="flex items-start space-x-6">
                      <motion.div
                        className={`flex-shrink-0 w-16 h-16 rounded-2xl flex items-center justify-center ${colorClasses[section.color as keyof typeof colorClasses]}`}
                        whileHover={{ rotate: 360 }}
                        transition={{ duration: 0.6 }}
                      >
                        <IconComponent className="h-8 w-8" />
                      </motion.div>
                      
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 group-hover:text-blue-500 transition-colors duration-300">
                          {t(`privacyPage.sections.${section.key}.title`)}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg">
                          {t(`privacyPage.sections.${section.key}.content`)}
                        </p>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Last Updated Notice */}
      <motion.section
        className="py-16 bg-gray-50 dark:bg-gray-800"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <motion.div
            className="text-center"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <p className="text-gray-500 dark:text-gray-400">
              Terakhir diperbarui: {new Date().toLocaleDateString('id-ID', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </motion.div>
        </div>
      </motion.section>

      <Footer />
    </div>
  );
}
