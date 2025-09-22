"use client"

import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Poppins } from "next/font/google";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Shield, 
  Lock, 
  Eye, 
  AlertTriangle, 
  Users,
  Server,
  Cloud,
  Smartphone,
  FileText,
  Settings,
  CheckCircle,
  ArrowRight
} from "lucide-react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { useTranslations } from 'next-intl';

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const mainServices = [
  {
    id: 1,
    title: "Network Security",
    description: "Comprehensive network protection with advanced firewall solutions, intrusion detection systems, and network monitoring to safeguard your infrastructure.",
    icon: Shield,
    features: [
      "Next-Generation Firewall (NGFW)",
      "Intrusion Detection & Prevention",
      "Network Segmentation",
      "VPN Solutions",
      "Network Access Control"
    ],
    pricing: "Starting from $2,500/month"
  },
  {
    id: 2,
    title: "Data Encryption & Protection",
    description: "End-to-end encryption solutions protecting sensitive data across all platforms, ensuring compliance with international data protection standards.",
    icon: Lock,
    features: [
      "End-to-End Encryption",
      "Database Encryption",
      "File & Email Encryption",
      "Key Management Systems",
      "Data Loss Prevention (DLP)"
    ],
    pricing: "Starting from $1,800/month"
  },
  {
    id: 3,
    title: "24/7 Threat Monitoring",
    description: "Round-the-clock security operations center with real-time threat detection, analysis, and response to protect against evolving cyber threats.",
    icon: Eye,
    features: [
      "24/7 SOC Monitoring",
      "Real-time Threat Detection",
      "Security Information & Event Management (SIEM)",
      "Threat Intelligence",
      "Automated Response Systems"
    ],
    pricing: "Starting from $3,200/month"
  },
  {
    id: 4,
    title: "Incident Response",
    description: "Rapid incident response and forensic analysis to minimize security breaches, containing threats and ensuring quick recovery.",
    icon: AlertTriangle,
    features: [
      "Emergency Response Team",
      "Digital Forensics",
      "Incident Containment",
      "Recovery Planning",
      "Post-Incident Analysis"
    ],
    pricing: "Starting from $5,000/incident"
  },
  {
    id: 5,
    title: "Security Training & Awareness",
    description: "Comprehensive cybersecurity awareness training programs for organizations to build a security-conscious culture.",
    icon: Users,
    features: [
      "Employee Security Training",
      "Phishing Simulation",
      "Security Awareness Programs",
      "Compliance Training",
      "Executive Security Briefings"
    ],
    pricing: "Starting from $150/employee"
  },
  {
    id: 6,
    title: "Cloud Security",
    description: "Comprehensive cloud security solutions to protect your cloud infrastructure, applications, and data across multiple cloud platforms.",
    icon: Cloud,
    features: [
      "Cloud Security Assessment",
      "Multi-Cloud Protection",
      "Container Security",
      "Cloud Access Security Broker (CASB)",
      "Cloud Compliance Management"
    ],
    pricing: "Starting from $2,000/month"
  }
];

const additionalServices = [
  {
    icon: Server,
    title: "Vulnerability Assessment",
    description: "Comprehensive security assessments to identify and remediate vulnerabilities in your systems."
  },
  {
    icon: Smartphone,
    title: "Mobile Security",
    description: "Protect your mobile devices and applications with advanced mobile security solutions."
  },
  {
    icon: FileText,
    title: "Compliance Management",
    description: "Ensure compliance with industry standards like ISO 27001, GDPR, PCI-DSS, and more."
  },
  {
    icon: Settings,
    title: "Security Consulting",
    description: "Expert cybersecurity consultation to develop comprehensive security strategies for your business."
  }
];

const processSteps = [
  {
    step: "01",
    title: "Security Assessment",
    description: "We conduct a thorough assessment of your current security posture and identify potential vulnerabilities."
  },
  {
    step: "02",
    title: "Strategy Development",
    description: "Our experts develop a customized security strategy tailored to your business needs and risk profile."
  },
  {
    step: "03",
    title: "Implementation",
    description: "We implement the security solutions with minimal disruption to your business operations."
  },
  {
    step: "04",
    title: "Monitoring & Support",
    description: "Continuous monitoring and support to ensure your security measures remain effective against evolving threats."
  }
];

export default function ServicesPage() {
  const t = useTranslations();
  const heroRef = useRef(null);
  const mainServicesRef = useRef(null);
  const additionalRef = useRef(null);
  const processRef = useRef(null);
  const ctaRef = useRef(null);

  const heroInView = useInView(heroRef, { once: true, margin: "-100px" });
  const mainServicesInView = useInView(mainServicesRef, { once: true, margin: "-100px" });
  const additionalInView = useInView(additionalRef, { once: true, margin: "-100px" });
  const processInView = useInView(processRef, { once: true, margin: "-100px" });
  const ctaInView = useInView(ctaRef, { once: true, margin: "-100px" });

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

  return (
    <div className="font-sans">
      <Navbar />
      
      {/* Hero Section */}
      <motion.section
        ref={heroRef}
        className="relative pt-32 pb-20 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 overflow-hidden"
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
                <span className="text-blue-500 font-semibold">{t('servicesPage.hero.badge')}</span>
              </Badge>
            </motion.div>
            
            <motion.h1
              className={`${poppins.className} text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight`}
              variants={itemVariants}
            >
              {t('servicesPage.hero.title').split('\n').map((line, index) => (
                <span key={index}>
                  {index === 1 ? (
                    <motion.span
                      className="text-blue-500"
                      initial={{ scale: 1 }}
                      animate={{ scale: [1, 1.02, 1] }}
                      transition={{ duration: 3, repeat: Infinity }}
                    >
                      {line}
                    </motion.span>
                  ) : (
                    line
                  )}
                  {index < t('servicesPage.hero.title').split('\n').length - 1 && <br />}
                </span>
              ))}
            </motion.h1>
            
            <motion.p
              className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl mx-auto"
              variants={itemVariants}
            >
              {t('servicesPage.hero.description')}
            </motion.p>
          </div>
        </div>
      </motion.section>

      {/* Main Services */}
      <motion.section
        ref={mainServicesRef}
        className="py-20 bg-white dark:bg-gray-900"
        initial="hidden"
        animate={mainServicesInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <motion.div className="text-center mb-16" variants={itemVariants}>
            <motion.h2
              className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}
              variants={itemVariants}
            >
              {t('servicesPage.mainServices.title')}
            </motion.h2>
            <motion.p
              className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto"
              variants={itemVariants}
            >
              {t('servicesPage.mainServices.description')}
            </motion.p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-8">
            {mainServices.map((service, index) => {
              const IconComponent = service.icon;
              return (
                <motion.div
                  key={service.id}
                  variants={cardVariants}
                  whileHover={{
                    scale: 1.02,
                    y: -5,
                    transition: { duration: 0.3 }
                  }}
                >
                  <Card className="p-8 hover:shadow-xl transition-all duration-300 group h-full">
                    <div className="flex items-start space-x-4 mb-6">
                      <motion.div
                        className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center group-hover:bg-blue-500/20 transition-all duration-300 flex-shrink-0"
                        whileHover={{ rotate: 360 }}
                        transition={{ duration: 0.6 }}
                      >
                        <IconComponent className="h-8 w-8 text-blue-500" />
                      </motion.div>
                      <div className="flex-1">
                        <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">
                          {service.title}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                          {service.description}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4 mb-6">
                      <h4 className="font-semibold text-gray-900 dark:text-white">{t('servicesPage.mainServices.keyFeatures')}</h4>
                      <ul className="space-y-2">
                        {service.features.map((feature, featureIndex) => (
                          <motion.li
                            key={featureIndex}
                            className="flex items-center space-x-3"
                            initial={{ opacity: 0, x: -20 }}
                            animate={mainServicesInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
                            transition={{ delay: index * 0.1 + featureIndex * 0.05 }}
                          >
                            <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                            <span className="text-gray-600 dark:text-gray-400">{feature}</span>
                          </motion.li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex items-center justify-end pt-6 border-t border-gray-200 dark:border-gray-700">
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Button className="bg-blue-500 hover:bg-blue-600 text-white">
                          {t('servicesPage.mainServices.learnMore')}
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </motion.div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Additional Services */}
      <motion.section
        ref={additionalRef}
        className="py-20 bg-gray-900 dark:bg-black"
        initial="hidden"
        animate={additionalInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <motion.div className="text-center mb-16" variants={itemVariants}>
            <motion.div variants={itemVariants}>
              <Badge variant="secondary" className="w-fit mb-6 bg-blue-500/20 border-blue-500/30">
                <span className="text-blue-400 font-semibold">{t('servicesPage.additionalServices.badge')}</span>
              </Badge>
            </motion.div>
            
            <motion.h2
              className={`${poppins.className} text-4xl lg:text-5xl font-bold text-white mb-6`}
              variants={itemVariants}
            >
              {t('servicesPage.additionalServices.title')}
            </motion.h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {additionalServices.map((service, index) => {
              const IconComponent = service.icon;
              return (
                <motion.div
                  key={index}
                  variants={cardVariants}
                  whileHover={{
                    scale: 1.05,
                    y: -10,
                    transition: { duration: 0.3 }
                  }}
                >
                  <Card className="p-6 bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all duration-300 group text-center">
                    <motion.div
                      className="w-16 h-16 bg-blue-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-500/30 transition-all duration-300"
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.6 }}
                    >
                      <IconComponent className="h-8 w-8 text-blue-400" />
                    </motion.div>
                    <h3 className="text-xl font-semibold text-white mb-3">
                      {service.title}
                    </h3>
                    <p className="text-gray-400 text-sm">
                      {service.description}
                    </p>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Process Section */}
      <motion.section
        ref={processRef}
        className="py-20 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800"
        initial="hidden"
        animate={processInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <motion.div className="text-center mb-16" variants={itemVariants}>
            <motion.div variants={itemVariants}>
              <Badge variant="secondary" className="w-fit mb-6">
                <span className="text-blue-500 font-semibold">{t('servicesPage.process.badge')}</span>
              </Badge>
            </motion.div>
            
            <motion.h2
              className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}
              variants={itemVariants}
            >
              {t('servicesPage.process.title')}
            </motion.h2>
            
            <motion.p
              className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto"
              variants={itemVariants}
            >
              {t('servicesPage.process.description')}
            </motion.p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {processSteps.map((step, index) => (
              <motion.div
                key={index}
                variants={cardVariants}
                whileHover={{
                  scale: 1.05,
                  y: -10,
                  transition: { duration: 0.3 }
                }}
              >
                <Card className="p-6 text-center hover:shadow-lg transition-all duration-300">
                  <motion.div
                    className="w-16 h-16 bg-blue-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold"
                    initial={{ scale: 0, rotate: -180 }}
                    animate={processInView ? { scale: 1, rotate: 0 } : { scale: 0, rotate: -180 }}
                    transition={{ delay: index * 0.2, duration: 0.6 }}
                  >
                    {step.step}
                  </motion.div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                    {step.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {step.description}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* CTA Section */}
      <motion.section
        ref={ctaRef}
        className="py-20 bg-white dark:bg-gray-900"
        initial="hidden"
        animate={ctaInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="text-center max-w-4xl mx-auto">
            <motion.h2
              className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}
              variants={itemVariants}
            >
              {t('servicesPage.cta.title')}
            </motion.h2>
            
            <motion.p
              className="text-xl text-gray-600 dark:text-gray-300 mb-8 leading-relaxed"
              variants={itemVariants}
            >
              {t('servicesPage.cta.description')}
            </motion.p>

            <motion.div
              className="flex flex-col sm:flex-row gap-4 justify-center"
              variants={itemVariants}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button size="lg" className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-6 rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300">
                  {t('servicesPage.cta.freeAssessment')}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  variant="outline"
                  size="lg"
                  className="border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 px-8 py-6 rounded-full text-lg font-semibold transition-all duration-300"
                >
                  {t('servicesPage.cta.contactSales')}
                </Button>
              </motion.div>
            </motion.div>

            <motion.div
              className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 pt-16 border-t border-gray-200 dark:border-gray-700"
              variants={containerVariants}
            >
              {[
                { value: t('servicesPage.cta.stats.monitoring.value'), label: t('servicesPage.cta.stats.monitoring.label'), color: "text-blue-500" },
                { value: t('servicesPage.cta.stats.uptime.value'), label: t('servicesPage.cta.stats.uptime.label'), color: "text-blue-600" },
                { value: t('servicesPage.cta.stats.clients.value'), label: t('servicesPage.cta.stats.clients.label'), color: "text-green-500" }
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  className="text-center"
                  variants={cardVariants}
                  whileHover={{ scale: 1.1, y: -5 }}
                >
                  <motion.div
                    className={`text-3xl font-bold ${stat.color} mb-2`}
                    initial={{ scale: 0, rotate: 180 }}
                    animate={ctaInView ? { scale: 1, rotate: 0 } : { scale: 0, rotate: 180 }}
                    transition={{ delay: index * 0.2, duration: 0.8 }}
                  >
                    {stat.value}
                  </motion.div>
                  <div className="text-gray-600 dark:text-gray-400 text-sm">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </motion.section>

      <Footer />
    </div>
  );
}
