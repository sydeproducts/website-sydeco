"use client"

import Image from "next/image";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Poppins } from "next/font/google";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Shield, Users, Target, CheckCircle, Globe, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, useInView } from "framer-motion";
import React, { useRef, useState } from "react";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const boardMembers = [
  {
    id: 1,
    name: "Patrick HOUYOUX, LL.M.",
    role: "President - Director & Major Shareholder",
    image: "/person/patrick-haouyux.png",
  },
  {
    id: 2,
    name: "Rizal Hendra Wardana",
    role: "Managing Director and shareholder",
    image: "/person/rizal-hendra-wardana.jpg",
  },
  {
    id: 3,
    name: "Sydney Guy Patrick HOUYOUX",
    role: "Deputy Director",
    image: "/person/sydney-guy.png",
  },
  {
    id: 4,
    name: "Arya Khoirul Hammam",
    role: "Shareholder",
    image: "/person/arya-khoirul-hammam.png",
  },
  {
    id: 5,
    name: "Prof. Dr. Ir. Ali Agus, DAA., DEA., IPU., ASEAN. ENG",
    role: "Commissioner and shareholder",
    image: "/person/ali-agus.png",
  },
];

const achievements = [
  {
    image: "/defending-excellence.png",
    title: "PT SYDECO has signed an MOU with",
    description: "UGM (Gadjah Mada University) Faculty of Animal Science and AMIKOM Yogyakarta University established a center of excellence for research on artificial intelligence and its applications in IT security on November 10, 2016 and UGM (Gadjah Mada University) Faculty of Engineering, December 23, 2019"
  },
  {
    image: "/protecting-assets.png",
    title: "Ministry of Industry Recognition",
    description: "The Ministry of Industry of the Republic of Indonesia invited PT Sydeco to present SSP (Secure System of Payment) at the event, recognizing our innovative payment security solutions."
  },
  {
    image: "/protecting-assets.png",
    title: "Ministry of Research and Technology Recognition",
    description: "The Ministry of Research and Technology of the Republic of Indonesia invited PT Sydeco to present SSP (Secure System of Payment) at the event, recognizing our innovative payment security solutions."
  },
  {
    image: "/securing-tomorrow.png",
    title: "500+ Clients Protected",
    description: "Successfully secured enterprises across various industries, from small businesses to large corporations, providing tailored cybersecurity solutions."
  },
  {
    image: "/defending-excellence.png",
    title: "Regional Coverage",
    description: "Serving clients across Southeast Asia with comprehensive 24/7 support and localized expertise in cybersecurity challenges."
  },
  {
    image: "/protecting-assets.png",
    title: "Award-Winning Solutions",
    description: "Recognized for innovative cybersecurity products and services that set new industry standards for protection and reliability."
  },
  {
    image: "/securing-tomorrow.png",
    title: "Expert Team",
    description: "Led by industry veterans with decades of combined experience in cybersecurity, ensuring cutting-edge solutions for evolving threats."
  }
];

const milestones = [
  {
    year: "2013",
    title: "Company Founded",
    description: "PT. Sydeco established in Yogyakarta 20 December 2013, focus on IT security"
  },
  {
    year: "2016",
    title: "SSP",
    description: "To protect all mobile transaction against cyber attacks and hackers' activity"
  },
  {
    year: "2017",
    title: "SST",
    description: "Post quantum encryption system without key"
  },
  {
    year: "2018",
    title: "Archangel",
    description: "Next Generation Firewall With Antivirus, Artificial Intelligence and VPN server"
  },
  {
    year: "2019",
    title: "Sydecloud",
    description: "No third party. Your personal home private cloud.You share your data with whom you want in total security."
  },
  {
    year: "2021",
    title: "SP-One",
    description: "The Ultimate protection of Source Codes and Program"
  },
  {
    year: "2021",
    title: "SydeChat",
    description: "Profesional messenger E2E ZERO TRUST"
  },
  {
    year: "2025",
    title: "SecMonitor",
    description: "Security Monitoring and Reporting of all activities in your network"
  },
  {
    year: "2025",
    title: "RitAPI",
    description: "Comprehensive Web Application Firewall"
  }
];

export default function AboutPage() {
  const heroRef = useRef(null);
  const missionRef = useRef(null);
  const timelineRef = useRef(null);
  const teamRef = useRef(null);
  const valuesRef = useRef(null);

  // Slider state for achievements
  const [currentSlide, setCurrentSlide] = useState(0);
  const [itemsToShow, setItemsToShow] = useState(3);

  // Update items to show based on screen size
  React.useEffect(() => {
    const updateItemsToShow = () => {
      const newItemsToShow = window.innerWidth < 640 ? 1 : window.innerWidth < 1024 ? 2 : 3;
      setItemsToShow(newItemsToShow);
      // Reset current slide if it's beyond the new max
      setCurrentSlide(0);
    };

    updateItemsToShow();
    window.addEventListener('resize', updateItemsToShow);
    return () => window.removeEventListener('resize', updateItemsToShow);
  }, []);

  // Keyboard navigation
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        prevSlide();
      } else if (event.key === 'ArrowRight') {
        nextSlide();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const maxSlide = Math.max(0, achievements.length - itemsToShow);

  const heroInView = useInView(heroRef, { once: true, margin: "-100px" });
  const missionInView = useInView(missionRef, { once: true, margin: "-100px" });
  const timelineInView = useInView(timelineRef, { once: true, margin: "-100px" });
  const teamInView = useInView(teamRef, { once: true, margin: "-100px" });
  const valuesInView = useInView(valuesRef, { once: true, margin: "-100px" });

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
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.5 }
    }
  };

  // Slider navigation functions
  const nextSlide = () => {
    setCurrentSlide((prev) => (prev >= maxSlide ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev <= 0 ? maxSlide : prev - 1));
  };

  // Touch/swipe support
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => setTouchEnd(e.targetTouches[0].clientX);

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      nextSlide();
    } else if (isRightSwipe) {
      prevSlide();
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
                <span className="text-orange-500 font-semibold">About PT. Sydeco</span>
              </Badge>
            </motion.div>
            
            <motion.h1
              className={`${poppins.className} text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight`}
              variants={itemVariants}
            >
              Trusted Cybersecurity Partner
              <br />
              <motion.span
                className="text-orange-500"
                initial={{ scale: 1 }}
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              >
                Since 2013
              </motion.span>
            </motion.h1>
            
            <motion.p
              className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl mx-auto"
              variants={itemVariants}
            >
              We are dedicated to protecting businesses from evolving cyber threats through comprehensive security solutions, expert consultation, and cutting-edge technology.
            </motion.p>
          </div>
        </div>
      </motion.section>

      {/* Mission & Vision */}
      <motion.section
        ref={missionRef}
        className="py-20 bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800"
        initial="hidden"
        animate={missionInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          <motion.div className="text-center mb-16" variants={itemVariants}>
            <motion.div variants={itemVariants}>
              <Badge variant="secondary" className="w-fit mb-6">
                <span className="text-orange-500 font-semibold">Our Purpose</span>
              </Badge>
            </motion.div>

            <motion.h2
              className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}
              variants={itemVariants}
            >
              Mission & Vision
            </motion.h2>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
            {/* Mission Card */}
            <motion.div
              variants={cardVariants}
              whileHover={{
                scale: 1.02,
                y: -10,
                transition: { duration: 0.3 }
              }}
            >
              <Card className="relative p-8 h-full overflow-hidden group hover:shadow-2xl transition-all duration-500 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/10 border-orange-200 dark:border-orange-800/30">
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute inset-0" style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23f97316' fill-opacity='0.3'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
                  }} />
                </div>

                {/* Mission Icon */}
                <motion.div
                  className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-orange-600 transition-all duration-300"
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                >
                  <Target className="h-8 w-8 text-white" />
                </motion.div>

                <div className="relative z-10">
                  <motion.h3
                    className={`${poppins.className} text-2xl font-bold text-gray-900 dark:text-white mb-4`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={missionInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                    transition={{ delay: 0.3 }}
                  >
                    Our Mission
                  </motion.h3>

                  <motion.div
                    className="space-y-4"
                    initial={{ opacity: 0 }}
                    animate={missionInView ? { opacity: 1 } : { opacity: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed font-medium">
                      To provide innovative and robust cybersecurity solutions that safeguard organizations against evolving digital threats, ensuring data integrity, privacy, and peace of mind.
                    </p>

                    {/* Company Info */}
                    <div className="pt-4 border-t border-orange-200 dark:border-orange-700/50">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-lg font-bold text-orange-600 dark:text-orange-400">PT. SYDECO</p>
                          <p className="text-sm text-orange-500 dark:text-orange-300">www.syde.co</p>
                        </div>
                        <motion.div
                          className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center"
                          animate={{ rotate: [0, 360] }}
                          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                        >
                          <Shield className="h-6 w-6 text-orange-500" />
                        </motion.div>
                      </div>
                    </div>
                  </motion.div>
                </div>

                {/* Decorative Elements */}
                <motion.div
                  className="absolute top-4 right-4 w-20 h-20 bg-orange-200/50 dark:bg-orange-800/30 rounded-full opacity-30"
                  animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }}
                  transition={{ duration: 8, repeat: Infinity }}
                />
                <motion.div
                  className="absolute bottom-4 left-4 w-12 h-12 bg-orange-300/50 dark:bg-orange-700/30 rounded-full opacity-30"
                  animate={{ scale: [1.2, 1, 1.2], rotate: [360, 180, 0] }}
                  transition={{ duration: 6, repeat: Infinity }}
                />
              </Card>
            </motion.div>

            {/* Vision Card */}
            <motion.div
              variants={cardVariants}
              whileHover={{
                scale: 1.02,
                y: -10,
                transition: { duration: 0.3 }
              }}
            >
              <Card className="relative p-8 h-full overflow-hidden group hover:shadow-2xl transition-all duration-500 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/10 border-blue-200 dark:border-blue-800/30">
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute inset-0" style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%233b82f6' fill-opacity='0.3'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
                  }} />
                </div>

                {/* Vision Icon */}
                <motion.div
                  className="w-16 h-16 bg-blue-500 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-600 transition-all duration-300"
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                >
                  <Globe className="h-8 w-8 text-white" />
                </motion.div>

                <div className="relative z-10">
                  <motion.h3
                    className={`${poppins.className} text-2xl font-bold text-gray-900 dark:text-white mb-4`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={missionInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                    transition={{ delay: 0.4 }}
                  >
                    Our Vision
                  </motion.h3>

                  <motion.div
                    className="space-y-4"
                    initial={{ opacity: 0 }}
                    animate={missionInView ? { opacity: 1 } : { opacity: 0 }}
                    transition={{ delay: 0.6 }}
                  >
                    <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed font-medium">
                      To be a global leader in cybersecurity, empowering businesses to thrive in a secure digital ecosystem while fostering trust and resilience in the digital age.
                    </p>

                    {/* Key Points */}
                    <div className="pt-4 border-t border-blue-200 dark:border-blue-700/50">
                      <div className="space-y-2">
                        {[
                          "Global Leadership",
                          "Business Empowerment",
                          "Digital Trust",
                          "Future Resilience"
                        ].map((point, index) => (
                          <motion.div
                            key={index}
                            className="flex items-center space-x-2"
                            initial={{ opacity: 0, x: -20 }}
                            animate={missionInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
                            transition={{ delay: 0.7 + index * 0.1 }}
                          >
                            <CheckCircle className="h-4 w-4 text-blue-500 flex-shrink-0" />
                            <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">{point}</span>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </div>

                {/* Decorative Elements */}
                <motion.div
                  className="absolute top-4 right-4 w-20 h-20 bg-blue-200/50 dark:bg-blue-800/30 rounded-full opacity-30"
                  animate={{ scale: [1, 1.2, 1], rotate: [0, -180, -360] }}
                  transition={{ duration: 10, repeat: Infinity }}
                />
                <motion.div
                  className="absolute bottom-4 left-4 w-12 h-12 bg-blue-300/50 dark:bg-blue-700/30 rounded-full opacity-30"
                  animate={{ scale: [1.2, 1, 1.2], rotate: [-360, -180, 0] }}
                  transition={{ duration: 8, repeat: Infinity }}
                />
              </Card>
            </motion.div>
          </div>

          {/* Achievements Section - Slider */}
          <motion.div
            className="mt-20 pt-16 border-t border-gray-200 dark:border-gray-700"
            variants={containerVariants}
          >
            <motion.div className="text-center mb-12" variants={itemVariants}>
              <h3 className={`${poppins.className} text-3xl font-bold text-gray-900 dark:text-white mb-4`}>
                Our Achievements
              </h3>
              <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                Proven track record of excellence in cybersecurity solutions and client satisfaction
              </p>
            </motion.div>

            {/* Slider Container */}
            <div className="relative">
              {/* Navigation Buttons */}
              <motion.button
                onClick={prevSlide}
                className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center group hover:bg-orange-50 dark:hover:bg-orange-900/20"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600 dark:text-gray-400 group-hover:text-orange-500" />
              </motion.button>

              <motion.button
                onClick={nextSlide}
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center group hover:bg-orange-50 dark:hover:bg-orange-900/20"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600 dark:text-gray-400 group-hover:text-orange-500" />
              </motion.button>

              {/* Slider Content */}
              <div className="overflow-hidden px-8 sm:px-12 lg:px-16">
                <motion.div
                  className="flex transition-transform duration-500 ease-in-out"
                  style={{
                    transform: `translateX(-${currentSlide * (100 / itemsToShow)}%)`,
                    gap: itemsToShow === 1 ? '0px' : itemsToShow === 2 ? '16px' : '24px'
                  }}
                  onTouchStart={onTouchStart}
                  onTouchMove={onTouchMove}
                  onTouchEnd={onTouchEnd}
                >
                  {achievements.map((achievement, index) => (
                    <motion.div
                      key={index}
                      className="flex-shrink-0"
                      style={{
                        width: itemsToShow === 1
                          ? '100%'
                          : itemsToShow === 2
                            ? 'calc(50% - 8px)'
                            : 'calc(33.333% - 16px)'
                      }}
                      variants={cardVariants}
                      whileHover={{
                        scale: 1.02,
                        y: -5,
                        transition: { duration: 0.3 }
                      }}
                    >
                      <Card className="p-3 sm:p-4 lg:p-6 hover:shadow-xl transition-all duration-300 group h-full mx-1">
                        {/* Achievement Image */}
                        <div className="relative mb-4 sm:mb-6 overflow-hidden rounded-xl">
                          <Image
                            src={achievement.image}
                            alt={achievement.title}
                            width={400}
                            height={240}
                            className="w-full h-36 sm:h-48 object-cover transition-transform duration-300 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        </div>

                        {/* Achievement Content */}
                        <div className="space-y-2 sm:space-y-3">
                          <h4 className={`${poppins.className} text-lg sm:text-xl font-bold text-gray-900 dark:text-white group-hover:text-orange-500 transition-colors duration-300`}>
                            {achievement.title}
                          </h4>
                          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                            {itemsToShow === 1 && achievement.description.length > 150
                              ? `${achievement.description.substring(0, 150)}...`
                              : achievement.description}
                          </p>
                        </div>

                        {/* Decorative Element */}
                        <motion.div
                          className="absolute top-3 sm:top-4 right-3 sm:right-4 w-6 h-6 sm:w-8 sm:h-8 bg-orange-500/20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                        />
                      </Card>
                    </motion.div>
                  ))}
                </motion.div>
              </div>

              {/* Slider Indicators */}
              <div className="flex justify-center mt-6 sm:mt-8 space-x-2">
                {Array.from({ length: maxSlide + 1 }).map((_, index) => (
                  <motion.button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full transition-all duration-300 ${currentSlide === index
                      ? 'bg-orange-500 w-6 sm:w-8'
                      : 'bg-gray-300 dark:bg-gray-600 hover:bg-orange-300 dark:hover:bg-orange-700'
                      }`}
                    whileHover={{ scale: 1.2 }}
                    whileTap={{ scale: 0.9 }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* Company Timeline */}
      <motion.section
        ref={timelineRef}
        className="py-20 bg-gray-900 dark:bg-black"
        initial="hidden"
        animate={timelineInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <motion.div className="text-center mb-16" variants={itemVariants}>
            <motion.div variants={itemVariants}>
              <Badge variant="secondary" className="w-fit mb-6 bg-orange-500/20 border-orange-500/30">
                <span className="text-orange-400 font-semibold">Our Journey</span>
              </Badge>
            </motion.div>
            
            <motion.h2
              className={`${poppins.className} text-4xl lg:text-5xl font-bold text-white mb-6`}
              variants={itemVariants}
            >
              12 Years of Security Excellence
            </motion.h2>
          </motion.div>

          <div className="relative">
            {/* Timeline line */}
            <motion.div
              className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-gradient-to-b from-orange-500 to-blue-600 hidden lg:block"
              initial={{ scaleY: 0 }}
              animate={timelineInView ? { scaleY: 1 } : { scaleY: 0 }}
              transition={{ duration: 1.5, delay: 0.5 }}
              style={{ originY: 0 }}
            ></motion.div>
            
            <div className="space-y-12">
              {milestones.map((milestone, index) => (
                <motion.div
                  key={index}
                  className={`flex items-center ${index % 2 === 0 ? 'lg:flex-row-reverse' : ''} flex-col lg:flex-row`}
                  initial={{ opacity: 0, x: index % 2 === 0 ? 100 : -100 }}
                  animate={timelineInView ? { opacity: 1, x: 0 } : { opacity: 0, x: index % 2 === 0 ? 100 : -100 }}
                  transition={{ duration: 0.6, delay: index * 0.2 }}
                >
                  <div className={`lg:w-1/2 ${index % 2 === 0 ? 'lg:pl-12' : 'lg:pr-12'}`}>
                    <motion.div
                      whileHover={{ scale: 1.03, y: -5 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Card className="p-6 bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all duration-300">
                        <div className="flex items-center space-x-4 mb-4">
                          <motion.div
                            className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center"
                            whileHover={{ rotate: 360, scale: 1.1 }}
                            transition={{ duration: 0.6 }}
                          >
                            <span className="text-white font-bold text-sm">{milestone.year}</span>
                          </motion.div>
                          <h3 className="text-xl font-semibold text-white">{milestone.title}</h3>
                        </div>
                        <p className="text-gray-300">{milestone.description}</p>
                      </Card>
                    </motion.div>
                  </div>
                  
                  {/* Timeline dot */}
                  <motion.div
                    className="hidden lg:block w-4 h-4 bg-orange-500 rounded-full border-4 border-gray-900 z-10"
                    initial={{ scale: 0 }}
                    animate={timelineInView ? { scale: 1 } : { scale: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.2 + 0.3 }}
                  ></motion.div>
                  
                  <div className="lg:w-1/2"></div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </motion.section>

      {/* Board of Directors Section */}
      <motion.section
        ref={teamRef}
        className="py-20 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800"
        initial="hidden"
        animate={teamInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <motion.div className="text-center mb-16" variants={itemVariants}>
            <motion.div variants={itemVariants}>
              <Badge variant="secondary" className="w-fit mb-6">
                <span className="text-orange-500 font-semibold">Board of Directors</span>
              </Badge>
            </motion.div>
            
            <motion.h2
              className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}
              variants={itemVariants}
            >
              Leadership & Governance
            </motion.h2>
            
            <motion.p
              className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto"
              variants={itemVariants}
            >
              Our Board of Directors consists of experienced leaders and industry experts who provide strategic guidance and governance to ensure PT. Sydeco&apos;s continued growth and success.
            </motion.p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {boardMembers.map((member, index) => (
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
                <Card className="p-6 text-center hover:shadow-xl transition-all duration-300 group">
                  <div className="relative mb-6">
                    <div
                      className="w-64 h-64 mx-auto rounded-full overflow-hidden bg-gradient-to-br from-orange-400 to-blue-500 p-1"
                    >
                      <div className="w-full h-full rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                        <Image
                          src={member.image}
                          alt={member.name}
                          width={96}
                          height={96}
                          className="w-full h-full object-cover rounded-full"
                        />
                      </div>
                    </div>
                  </div>

                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">
                    {member.name}
                  </h3>
                  <p className="text-orange-500 font-medium mb-2">{member.role}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Values Section */}
      <motion.section
        ref={valuesRef}
        className="py-20 bg-white dark:bg-gray-900"
        initial="hidden"
        animate={valuesInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <motion.div className="text-center mb-16" variants={itemVariants}>
            <motion.div variants={itemVariants}>
              <Badge variant="secondary" className="w-fit mb-6">
                <span className="text-orange-500 font-semibold">Our Values</span>
              </Badge>
            </motion.div>
            
            <motion.h2
              className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}
              variants={itemVariants}
            >
              What Drives Us Forward
            </motion.h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: Shield,
                title: "Security First",
                description: "We prioritize security in every solution we deliver, ensuring the highest level of protection for our clients."
              },
              {
                icon: Target,
                title: "Excellence",
                description: "We strive for excellence in all our services, continuously improving our capabilities and expertise."
              },
              {
                icon: Users,
                title: "Client Focus",
                description: "Our clients' success is our success. We build long-term partnerships based on trust and results."
              },
              {
                icon: CheckCircle,
                title: "Integrity",
                description: "We conduct business with the highest ethical standards and transparency in all our interactions."
              }
            ].map((value, index) => {
              const IconComponent = value.icon;
              return (
                <motion.div
                  key={index}
                  className="text-center space-y-4"
                  variants={cardVariants}
                  whileHover={{
                    scale: 1.05,
                    y: -10,
                    transition: { duration: 0.3 }
                  }}
                >
                  <motion.div
                    className="w-16 h-16 bg-orange-500/10 rounded-2xl flex items-center justify-center mx-auto"
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                  >
                    <IconComponent className="h-8 w-8 text-orange-500" />
                  </motion.div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                    {value.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {value.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.section>

      <Footer />
    </div>
  );
}
