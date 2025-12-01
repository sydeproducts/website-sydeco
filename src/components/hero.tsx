"use client";

import { Poppins } from "next/font/google";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { AnimatedCTAButton } from "@/components/dynamic-cta-button";
import { getCTAConfig, ctaCombinations } from "@/data/cta-config";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});


export default function Hero() {
  const t = useTranslations();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [showUnderConstruction, setShowUnderConstruction] = useState(false);
  const [currentSpecialSlide, setCurrentSpecialSlide] = useState(0);
  const [isSpecialAutoPlaying, setIsSpecialAutoPlaying] = useState(true);

  const specialBannerMessage = t('specialPrice.banner.message');
  const specialBannerCta = t('specialPrice.banner.cta');

  const specialSlides = [
    {
      id: "school",
      title: t('specialPrice.slides.school.title'),
      subtitle: t('specialPrice.slides.school.subtitle'),
      badge: t('specialPrice.slides.school.badge'),
      description: t('specialPrice.slides.school.description'),
      image: "/School.png",
      alt: t('specialPrice.slides.school.alt')
    },
    {
      id: "company",
      title: t('specialPrice.slides.company.title'),
      subtitle: t('specialPrice.slides.company.subtitle'),
      badge: t('specialPrice.slides.company.badge'),
      description: t('specialPrice.slides.company.description'),
      image: "/Company.png",
      alt: t('specialPrice.slides.company.alt')
    }
  ];

  const heroSlides = [
    {
      id: 1,
      title: t('hero.slides.ai.title'),
      subtitle: t('hero.slides.ai.subtitle'),
      tagline: t('hero.slides.ai.tagline'),
      description: t('hero.slides.ai.description'),
      image: "/artificial-intelligence.jpeg",
      features: t('hero.slides.ai.features'),
      currentStep: "01",
      stepTitle: t('hero.slides.ai.stepTitle'),
      totalSteps: "04"
    },
    {
      id: 2,
      title: t('hero.slides.securing.title'),
      subtitle: t('hero.slides.securing.subtitle'),
      tagline: t('hero.slides.securing.tagline'),
      description: t('hero.slides.securing.description'),
      image: "/securing-tomorrow.png",
      features: t('hero.slides.securing.features'),
      currentStep: "02",
      stepTitle: t('hero.slides.securing.stepTitle'),
      totalSteps: "04"
    },
    {
      id: 3,
      title: t('hero.slides.protecting.title'),
      subtitle: t('hero.slides.protecting.subtitle'),
      tagline: t('hero.slides.protecting.tagline'),
      description: t('hero.slides.protecting.description'),
      image: "/protecting-assets.png",
      features: t('hero.slides.protecting.features'),
      currentStep: "03",
      stepTitle: t('hero.slides.protecting.stepTitle'),
      totalSteps: "04"
    },
    {
      id: 4,
      title: t('hero.slides.defending.title'),
      subtitle: t('hero.slides.defending.subtitle'),
      tagline: t('hero.slides.defending.tagline'),
      description: t('hero.slides.defending.description'),
      image: "/defending-excellence.png",
      features: t('hero.slides.defending.features'),
      currentStep: "04",
      stepTitle: t('hero.slides.defending.stepTitle'),
      totalSteps: "04"
    }
  ];

  // Auto-play carousel
  useEffect(() => {
    if (!isAutoPlaying) return;
    
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, heroSlides.length]);

  useEffect(() => {
    if (!isSpecialAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentSpecialSlide((prev) => (prev + 1) % specialSlides.length);
    }, 6000);

    return () => clearInterval(interval);
  }, [isSpecialAutoPlaying, specialSlides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const nextSpecialSlide = () => {
    setCurrentSpecialSlide((prev) => (prev + 1) % specialSlides.length);
  };

  const prevSpecialSlide = () => {
    setCurrentSpecialSlide((prev) => (prev - 1 + specialSlides.length) % specialSlides.length);
  };

  const currentSlideData = heroSlides[currentSlide];
  const specialSlideData = specialSlides[currentSpecialSlide];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.8,
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 }
    }
  };

  const slideVariants = {
    enter: { opacity: 0, x: 100 },
    center: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -100 }
  };

  return (
    <>

      {/* Special Price Section */}
      <motion.section
        className="relative min-h-screen flex items-center bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 overflow-hidden"
        onMouseEnter={() => setIsSpecialAutoPlaying(false)}
        onMouseLeave={() => setIsSpecialAutoPlaying(true)}
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <div className="container mx-auto w-full px-8 lg:px-16 xl:px-24 py-12 lg:py-20">
          <div className="flex justify-center mb-10">
            <div className="flex flex-col sm:flex-row items-center gap-3 px-6 py-3 rounded-full bg-gradient-to-r from-blue-900 to-blue-700 text-white shadow-lg">
              <span className={`${poppins.className} text-sm font-semibold tracking-wide uppercase`}>{specialBannerMessage}</span>
              <Link
                href="/products"
                className="inline-flex items-center px-4 py-2 text-sm font-semibold text-blue-900 bg-white rounded-full shadow transition-colors duration-200 hover:bg-blue-50"
              >
                {specialBannerCta}
              </Link>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div className="space-y-6 text-center lg:text-left" variants={itemVariants}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={`special-heading-${specialSlideData.id}`}
                  className="space-y-5"
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                >
                  {specialSlideData.badge && (
                    <Badge variant="secondary" className="w-fit mx-auto lg:mx-0 bg-white/70 text-blue-700 dark:bg-gray-800/70 dark:text-blue-300">
                      <span className="font-semibold tracking-wide uppercase">{specialSlideData.badge}</span>
                    </Badge>
                  )}
                  <h2 className={`${poppins.className} text-3xl lg:text-5xl font-bold leading-tight`}>
                    <span className="text-gray-900 dark:text-white">{specialSlideData.title}</span>
                    <br />
                    <span className="text-blue-600 dark:text-blue-400">{specialSlideData.subtitle}</span>
                  </h2>
                  {specialSlideData.description && (
                    <p className="text-gray-700 dark:text-gray-300 text-lg">{specialSlideData.description}</p>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="flex items-center justify-center lg:justify-start gap-4">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={prevSpecialSlide}
                  className="bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm hover:bg-white/40 dark:hover:bg-gray-800/40 text-gray-700 dark:text-gray-300"
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={nextSpecialSlide}
                  className="bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm hover:bg-white/40 dark:hover:bg-gray-800/40 text-gray-700 dark:text-gray-300"
                >
                  <ChevronRight className="h-5 w-5" />
                </Button>
                <div className="flex items-center gap-3">
                  {specialSlides.map((slide, index) => (
                    <button
                      key={slide.id}
                      onClick={() => setCurrentSpecialSlide(index)}
                      className={`h-2 rounded-full transition-all duration-300 ${index === currentSpecialSlide ? 'bg-blue-600 dark:bg-blue-400 w-8' : 'bg-blue-200 dark:bg-blue-900/50 w-4'}`}
                    >
                      <span className="sr-only">{slide.subtitle}</span>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>

            <motion.div className="relative" variants={itemVariants}>
              <motion.div
                whileHover={{ scale: 1.02, rotate: 1 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="relative overflow-hidden p-0 rounded-3xl shadow-2xl bg-white/10 backdrop-blur-sm border border-white/20">
                  <div className="relative aspect-[4/3]">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`special-image-${specialSlideData.id}`}
                        className="w-full h-full relative"
                        initial={{ opacity: 0, scale: 1.05 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.5, ease: "easeInOut" }}
                      >
                        <Image
                          src={specialSlideData.image}
                          alt={specialSlideData.alt}
                          fill
                          className="object-contain"
                        />
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </Card>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Hero Section */}
      <motion.section 
        className="relative min-h-screen flex items-center bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 overflow-hidden"
        onMouseEnter={() => setIsAutoPlaying(false)}
        onMouseLeave={() => setIsAutoPlaying(true)}
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }} />   
      </div>

      <div className="container mx-auto px-8 lg:px-16 xl:px-24 py-20 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div className="space-y-8" variants={itemVariants}>
            {/* Badge */}
            <motion.div variants={itemVariants}>
              <Badge variant="secondary" className="w-fit">
                <span className="text-blue-500 font-semibold">{t('hero.security')}</span>
              </Badge>
            </motion.div>

            {/* Main Heading */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide}
                className="space-y-2"
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.5, ease: "easeInOut" }}
              >
                <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
                  <span className={`${poppins.className} text-gray-900 dark:text-white`}>{currentSlideData.title}</span>
                  <br />
                  <span className={`${poppins.className} text-gray-400 dark:text-gray-500`}>{currentSlideData.subtitle}</span>
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-300 font-medium">
                  {currentSlideData.tagline}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Description */}
            <AnimatePresence mode="wait">
              <motion.p
                key={`desc-${currentSlide}`}
                className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed max-w-md"
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.5, ease: "easeInOut", delay: 0.1 }}
              >
                {currentSlideData.description}
              </motion.p>
            </AnimatePresence>

            {/* Dynamic CTA Buttons */}
            <motion.div variants={itemVariants} className="space-y-4">
              {ctaCombinations[`heroSlide${currentSlide + 1}` as keyof typeof ctaCombinations]?.map((buttonType, index) => {
                const config = getCTAConfig('hero', buttonType, t);
                return (
                  <AnimatedCTAButton
                    key={`${currentSlide}-${buttonType}-${index}`}
                    text={config.text}
                    url={config.url}
                    type={config.type}
                    variant={config.variant}
                    size={config.size}
                  />
                );
              })}
            </motion.div>
          </motion.div>

          {/* Right Content */}
          <motion.div
            className="relative"
            variants={itemVariants}
          >
            {/* Main Image Card */}
            <motion.div
              whileHover={{ scale: 1.02, rotate: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="relative overflow-hidden p-0 rounded-3xl shadow-2xl bg-white/10 backdrop-blur-sm border border-white/20">
                <div className="aspect-[4/3] relative">
                  {/* Main Image */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`image-${currentSlide}`}
                      className="w-full h-full relative"
                      initial={{ opacity: 0, scale: 1.1 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.5, ease: "easeInOut" }}
                    >
                      <Image
                        src={currentSlideData.image}
                        alt={`${currentSlideData.title} ${currentSlideData.subtitle}`}
                        fill
                        className="object-cover"
                        onError={(e) => {
                          // Fallback to placeholder if image fails to load
                          const target = e.currentTarget as HTMLImageElement;
                          target.style.display = 'none';
                          const fallback = target.nextElementSibling as HTMLElement;
                          if (fallback) {
                            fallback.style.display = 'flex';
                          }
                        }}
                      />
                      {/* Fallback placeholder */}
                      <div className="w-full h-full bg-gradient-to-br from-blue-100 to-blue-100 dark:from-blue-900/20 dark:to-blue-900/20 flex items-center justify-center absolute inset-0" style={{ display: 'none' }}>
                        <div className="text-center space-y-4 p-8">
                          {/* Cybersecurity Illustration */}
                          <div className="flex justify-center space-x-4 mb-6">
                            <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center">
                              <div className="w-8 h-8 bg-white rounded-full opacity-80"></div>
                            </div>
                            <div className="w-16 h-16 bg-green-400 rounded-full flex items-center justify-center">
                              <div className="w-8 h-8 bg-white rounded-full opacity-80"></div>
                            </div>
                          </div>

                          {/* Security Shield/Device Mockup */}
                          <div className="w-24 h-16 bg-gray-800 rounded-lg mx-auto flex items-center justify-center">
                            <div className="w-20 h-12 bg-blue-500 rounded opacity-80"></div>
                          </div>

                          <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                            {currentSlideData.tagline}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
              </div>
              </Card>
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom Navigation */}
        <motion.div
          className="flex items-center justify-between mt-16"
          variants={itemVariants}
        >
          {/* Process Steps */}
          <div className="flex items-center space-x-8">
            {heroSlides.map((_, index) => (
              <motion.button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`flex items-center space-x-3 transition-all duration-300 ${
                  index === currentSlide 
                    ? 'text-gray-900 dark:text-white' 
                    : 'text-gray-400 dark:text-gray-600 hover:text-gray-600 dark:hover:text-gray-400'
                }`}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className={`text-2xl font-bold ${
                  index === currentSlide ? 'text-blue-600' : ''
                }`}>
                  0{index + 1}
                </span>
                <AnimatePresence>
                  {index === currentSlide && (
                    <motion.span
                      className="text-sm font-medium"
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: "auto" }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      {currentSlideData.stepTitle}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            ))}
          </div>

          {/* Learn More Button */}
          <AnimatedCTAButton
            text={t('hero.learnMore')}
            url="/about"
            type="internal"
            variant="outline"
            size="md"
            className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-gray-200 dark:border-gray-700 hover:bg-white/80 dark:hover:bg-gray-800/80"
          />
        </motion.div>

        {/* Carousel Controls */}
        <motion.div
          className="absolute right-8 top-1/2 transform -translate-y-1/2 flex flex-col space-y-4"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1, duration: 0.5 }}
        >
          <motion.div
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Button
              variant="ghost"
              size="icon"
              onClick={prevSlide}
              className="bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm hover:bg-white/40 dark:hover:bg-gray-800/40 text-gray-700 dark:text-gray-300"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Button
              variant="ghost"
              size="icon"
              onClick={nextSlide}
              className="bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm hover:bg-white/40 dark:hover:bg-gray-800/40 text-gray-700 dark:text-gray-300"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </motion.div>
        </motion.div>

        {/* Slide Indicators */}
        <motion.div
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.5 }}
        >
          {heroSlides.map((_, index) => (
            <motion.button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentSlide 
                  ? 'bg-blue-600 scale-125' 
                  : 'bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500'
              }`}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.8 }}
            />
          ))}
        </motion.div>
      </div>
      {/* Under Construction Modal */}
      {showUnderConstruction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowUnderConstruction(false)} />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative z-10 w-full max-w-md mx-auto bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 p-6"
          >
            <div className="space-y-3 text-center">
              <h3 className={`${poppins.className} text-2xl font-bold text-gray-900 dark:text-white`}>Under Construction</h3>
              <p className="text-gray-600 dark:text-gray-300">This feature is currently under development. Please check back soon.</p>
              <div className="pt-2">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={() => setShowUnderConstruction(false)}>
                  OK
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
      </motion.section>

      <section className="bg-white dark:bg-gray-950">
        <div className="container mx-auto px-8 lg:px-16 xl:px-24 py-12 space-y-4">
          <h2 className={`${poppins.className} text-lg sm:text-xl md:text-2xl font-semibold text-center text-gray-700 dark:text-gray-300`}>
            We fully align our development and security practices with ISO 27001 principles, including risk assessment, access control, logging, and data protection.
          </h2>
          <br />
          <h2 className={`${poppins.className} text-lg sm:text-xl md:text-2xl font-semibold text-center text-gray-700 dark:text-gray-300`}>
            We are currently building our internal Information Security Management System (ISMS) toward future certification once scale and budget permit.
          </h2>
        </div>
      </section>
    </>
  );
}
