"use client";

import { Poppins } from "next/font/google";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { 
  Shield,
  Lock,
  Eye,
  AlertTriangle, 
  Users,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { useState, useEffect } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { useRef } from "react";
import { useTranslations } from 'next-intl';

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});


export default function Services() {
  const t = useTranslations();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLargeScreen, setIsLargeScreen] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const services = [
    {
      id: 1,
      title: t('servicesSection.services.networkSecurity.title'),
      description: t('servicesSection.services.networkSecurity.description'),
      icon: Shield,
    },
    {
      id: 2,
      title: t('servicesSection.services.dataEncryption.title'),
      description: t('servicesSection.services.dataEncryption.description'),
      icon: Lock,
    },
    {
      id: 3,
      title: t('servicesSection.services.threatMonitoring.title'),
      description: t('servicesSection.services.threatMonitoring.description'),
      icon: Eye,
    },
    {
      id: 4,
      title: t('servicesSection.services.incidentResponse.title'),
      description: t('servicesSection.services.incidentResponse.description'),
      icon: AlertTriangle,
    },
    {
      id: 5,
      title: t('servicesSection.services.securityTraining.title'),
      description: t('servicesSection.services.securityTraining.description'),
      icon: Users,
    },
  ];
  
  useEffect(() => {
    const checkScreenSize = () => {
      setIsLargeScreen(window.innerWidth >= 1024);
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Auto-play carousel
  useEffect(() => {
    if (!isAutoPlaying || !isLargeScreen) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => {
        const next = (prev + 1) % Math.ceil(services.length / 4);
        // Reset to beginning for smooth infinite loop
        if (next === 0) {
          setTimeout(() => setCurrentIndex(0), 500);
          return Math.ceil(services.length / 4);
        }
        return next;
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, isLargeScreen, services.length]);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % Math.ceil(services.length / 4));
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + Math.ceil(services.length / 4)) % Math.ceil(services.length / 4));
  };

  // Create infinite loop by duplicating services
  const createInfiniteServices = () => {
    const infiniteServices = [];

    // Add services multiple times for smooth infinite loop
    for (let i = 0; i < 3; i++) {
      infiniteServices.push(...services);
    }

    return infiniteServices;
  };

  const infiniteServices = createInfiniteServices();
  const itemsPerSlide = isLargeScreen ? 4 : 4;
  const totalSlides = Math.ceil(services.length / itemsPerSlide);

  // Calculate visible services with proper infinite loop
  const getVisibleServices = () => {
    if (!isLargeScreen) {
      return services.slice(0, 4);
    }

    const startIndex = totalSlides + currentIndex;
    return infiniteServices.slice(startIndex * itemsPerSlide, (startIndex + 1) * itemsPerSlide);
  };

  const visibleServices = getVisibleServices();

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
      transition: {
        duration: 0.6
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.5
      }
    }
  };

  return (
    <motion.section
      ref={ref}
      className="relative py-20 bg-gray-900 dark:bg-black overflow-hidden"
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={containerVariants}
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }} />   
      </div>

      <div className="container mx-auto px-8 lg:px-16 xl:px-24 relative z-10">
        {/* Header Section */}
        <motion.div className="mb-16" variants={itemVariants}>
          <motion.div variants={itemVariants}>
            <Badge variant="secondary" className="w-fit mb-6 bg-blue-500/20 border-blue-500/30">
              <span className="text-blue-400 font-semibold">{t('servicesSection.badge')}</span>
            </Badge>
          </motion.div>
          
          <motion.h2
            className={`${poppins.className} text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight max-w-2xl`}
            variants={itemVariants}
          >
            {t('servicesSection.title').split('\n').map((line, index) => (
              <span key={index}>
                {line}
                {index < t('servicesSection.title').split('\n').length - 1 && <br />}
              </span>
            ))}
          </motion.h2>
        </motion.div>

        {/* Services Grid */}
        <motion.div
          className="relative"
          variants={itemVariants}
          onMouseEnter={() => setIsAutoPlaying(false)}
          onMouseLeave={() => setIsAutoPlaying(true)}
        >
          {/* Navigation Arrows */}
          <motion.button
            onClick={prevSlide}
            className="absolute -left-4 top-1/2 transform -translate-y-1/2 z-10 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white p-3 rounded-full transition-all duration-300 hidden lg:flex"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <ChevronLeft className="h-6 w-6" />
          </motion.button>
          
          <motion.button
            onClick={nextSlide}
            className="absolute -right-4 top-1/2 transform -translate-y-1/2 z-10 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white p-3 rounded-full transition-all duration-300 hidden lg:flex"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <ChevronRight className="h-6 w-6" />
          </motion.button>

          {/* Services Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <AnimatePresence mode="wait">
              {visibleServices.map((service, index) => {
                const IconComponent = service.icon;
                return (
                  <motion.div
                    key={`${service.id}-${currentIndex}-${index}`}
                    variants={cardVariants}
                    custom={index}
                    initial={{ opacity: 0, y: 30, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -30, scale: 0.95 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    whileHover={{
                      scale: 1.05,
                      rotateY: 5,
                      transition: { duration: 0.3 }
                    }}
                  >
                    <Card className="p-8 bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all duration-300 group h-full">
                      <div className="space-y-6">
                        {/* Icon */}
                        <motion.div
                          className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center group-hover:bg-blue-500/20 transition-all duration-300"
                          whileHover={{ rotate: 360 }}
                          transition={{ duration: 0.6 }}
                        >
                          <IconComponent className="h-8 w-8 text-white group-hover:text-blue-400 transition-all duration-300" />
                        </motion.div>

                        {/* Content */}
                        <div className="space-y-3">
                          <h3 className="text-xl font-semibold text-white group-hover:text-blue-400 transition-colors duration-300">
                            {service.title}
                          </h3>
                          <p className="text-gray-400 text-sm leading-relaxed">
                            {service.description}
                          </p>
                        </div>

                        {/* Hover indicator */}
                        <div className="w-12 h-1 bg-blue-500 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0"></div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Mobile: Show 5th service in second row */}
          {services.length > 4 && !isLargeScreen && (
            <div className="mt-8 flex justify-center">
              <div className="w-full max-w-sm">
                {(() => {
                  const FifthServiceIcon = services[4].icon;
                  return (
                    <Card className="p-8 bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all duration-300 group">
                      <div className="space-y-6">
                        {/* Icon */}
                        <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center group-hover:bg-blue-500/20 transition-all duration-300 mx-auto">
                          <FifthServiceIcon className="h-8 w-8 text-white group-hover:text-blue-400 transition-all duration-300" />
                        </div>
                        
                        {/* Content */}
                        <div className="space-y-3 text-center">
                          <h3 className="text-xl font-semibold text-white group-hover:text-blue-400 transition-colors duration-300">
                            {services[4].title}
                          </h3>
                          <p className="text-gray-400 text-sm leading-relaxed">
                            {services[4].description}
                          </p>
                        </div>
                        
                        {/* Hover indicator */}
                        <div className="w-12 h-1 bg-blue-500 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 mx-auto"></div>
                      </div>
                    </Card>
                  );
                })()}
              </div>
            </div>
          )}
        </motion.div>

        {/* Slide Indicators for Desktop */}
        {isLargeScreen && Math.ceil(services.length / 4) > 1 && (
          <div className="flex justify-center mt-12 space-x-2">
            {Array.from({ length: Math.ceil(services.length / 4) }).map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  index === currentIndex 
                  ? 'bg-blue-500 scale-125' 
                    : 'bg-white/30 hover:bg-white/50'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </motion.section>
  );
}
