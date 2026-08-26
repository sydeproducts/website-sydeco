"use client"

import Image from "next/image";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Poppins } from "next/font/google";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Shield, Users, Target, CheckCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, useInView } from "framer-motion";
import React, { useRef, useState } from "react";
import { useTranslations } from 'next-intl';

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
    role: "Chief Executive Officer",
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
    image: "/achievements/icss-2025.jpg",
    title: "PT SYDECO attended ICSS 2025",
    description: "PT SYDECO was invited as a guest speaker on cybersecurity, sharing hands-on experience strengthening digital defenses and best practices for countering cyber threats, with Mr. Patrick speaking with Prof. Dr. Pratikno, M.Soc.Sc., Coordinating Minister for Human Development and Cultural Affairs of the Republic of Indonesia, and the guests."
  },
  {
    image: "/achievements/signed-mou.jpg",
    title: "PT SYDECO has signed an MOU with",
    description: "UGM (Gadjah Mada University) Faculty of Animal Science and AMIKOM Yogyakarta University established a center of excellence for research on artificial intelligence and its applications in IT security on November 10, 2016 and UGM (Gadjah Mada University) Faculty of Engineering, December 23, 2019"
  },
  {
    image: "/achievements/cebit-hanover.jpg",
    title: "CeBIT Hanover Participant",
    description: "PT SYDECO has also been invited by the Ministry of Industry to present SSP in the Indonesian Pavilion in CeBIT Hanover 2017"
  },
  {
    image: "/achievements/e2ecommerce-indonesia.jpg",
    title: "e2eCommerce Indonesia Participant",
    description: "PT SYDECO has participated to e2eCommerce Indonesia 2016. On the picture, H.E. Mr. Patrick HERMAN, Ambassador of the King of Belgium in Jakarta with the team."
  },
  {
    image: "/achievements/communicasia-singapore.jpg",
    title: "COMMUNICASIA SINGAPORE Participant",
    description: "PT SYDECO has been invited by the Ministry of Industry to present SSP in the Indonesian Pavilion in CommunicAsia Singapore 2017"
  },
  {
    image: "/achievements/smart-cooperative.jpg",
    title: "Launching SmartCooperative 'Saving & Loan', 8th  November 2016 .",
    description: "Early in 2016, PT SYDECO has been invited to create the program for the cooperative in   Indonesia using SSP as way of payment. The program has been officially launched last 11 August 2016 in Yogyakarta with the participation of the Ministry of Cooperatives."
  },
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
  const t = useTranslations();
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
                <span className="text-blue-500 font-semibold">{t('aboutPage.hero.badge')}</span>
              </Badge>
            </motion.div>

            <motion.h1
              className={`${poppins.className} text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight`}
              variants={itemVariants}
            >
              {t('aboutPage.hero.title').split('\n').map((line, index) => (
                <span key={index}>
                  {line}
                  {index < t('aboutPage.hero.title').split('\n').length - 1 && <br />}
                </span>
              ))}
            </motion.h1>

            <motion.p
              className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl mx-auto"
              variants={itemVariants}
            >
              {t('aboutPage.hero.description')}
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
                <span className="text-blue-500 font-semibold">{t('aboutPage.mission.badge')}</span>
              </Badge>
            </motion.div>

            <motion.h2
              className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}
              variants={itemVariants}
            >
              {t('aboutPage.mission.title')}
            </motion.h2>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
            {/* Left: Mission & Vision Text Blocks */}
            <div className="space-y-12">
              {/* Mission */}
              <motion.div variants={itemVariants}>
                <h3 className={`${poppins.className} text-4xl font-extrabold text-gray-900 dark:text-white mb-4`}>
                  <span className="underline underline-offset-8 decoration-4 decoration-gray-900 dark:decoration-white">{t('aboutPage.mission.missionTitle')}</span>
                </h3>
                <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
                  {t('aboutPage.mission.missionContent')}
                </p>
              </motion.div>

              {/* Vision */}
              <motion.div variants={itemVariants}>
                <h3 className={`${poppins.className} text-4xl font-extrabold text-gray-900 dark:text-white mb-4`}>
                  <span className="underline underline-offset-8 decoration-4 decoration-gray-900 dark:decoration-white">{t('aboutPage.mission.visionTitle')}</span>
                </h3>
                <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
                  {t('aboutPage.mission.visionContent')}
                </p>
              </motion.div>
            </div>

            {/* Right: Illustration Image */}
            <motion.div
              className="relative h-[420px] rounded-2xl overflow-hidden shadow-2xl"
              variants={cardVariants}
              whileHover={{ scale: 1.01 }}
            >
              <Image
                src="https://images.unsplash.com/photo-1600880292089-90a7e086ee0c?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                alt="Team collaboration"
                fill
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/10 to-transparent" />
            </motion.div>
          </div>

          {/* Achievements Section - Slider */}
          <motion.div
            className="mt-20 pt-16 border-t border-gray-200 dark:border-gray-700"
            variants={containerVariants}
          >
            <motion.div className="text-center mb-12" variants={itemVariants}>
              <h3 className={`${poppins.className} text-3xl font-bold text-gray-900 dark:text-white mb-4`}>
                {t('aboutPage.mission.achievementsTitle')}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                {t('aboutPage.mission.achievementsDescription')}
              </p>
            </motion.div>

            {/* Slider Container */}
            <div className="relative">
              {/* Navigation Buttons */}
              <motion.button
                onClick={prevSlide}
                className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center group hover:bg-blue-50 dark:hover:bg-blue-900/20"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600 dark:text-gray-400 group-hover:text-blue-500" />
              </motion.button>

              <motion.button
                onClick={nextSlide}
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center group hover:bg-blue-50 dark:hover:bg-blue-900/20"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600 dark:text-gray-400 group-hover:text-blue-500" />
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
                          <h4 className={`${poppins.className} text-lg sm:text-xl font-bold text-gray-900 dark:text-white group-hover:text-blue-500 transition-colors duration-300`}>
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
                          className="absolute top-3 sm:top-4 right-3 sm:right-4 w-6 h-6 sm:w-8 sm:h-8 bg-blue-500/20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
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
                      ? 'bg-blue-500 w-6 sm:w-8'
                      : 'bg-gray-300 dark:bg-gray-600 hover:bg-blue-300 dark:hover:bg-blue-700'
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
              <Badge variant="secondary" className="w-fit mb-6 bg-blue-500/20 border-blue-500/30">
                <span className="text-blue-400 font-semibold">{t('aboutPage.timeline.badge')}</span>
              </Badge>
            </motion.div>

            <motion.h2
              className={`${poppins.className} text-4xl lg:text-5xl font-bold text-white mb-6`}
              variants={itemVariants}
            >
              {t('aboutPage.timeline.title')}
            </motion.h2>
          </motion.div>

          <div className="relative">
            {/* Timeline line */}
            <motion.div
              className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-gradient-to-b from-blue-500 to-blue-600 hidden lg:block"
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
                            className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center"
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
                    className="hidden lg:block w-4 h-4 bg-blue-500 rounded-full border-4 border-gray-900 z-10"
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
                <span className="text-blue-500 font-semibold">{t('aboutPage.board.badge')}</span>
              </Badge>
            </motion.div>

            <motion.h2
              className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}
              variants={itemVariants}
            >
              {t('aboutPage.board.title')}
            </motion.h2>

            <motion.p
              className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto"
              variants={itemVariants}
            >
              {t('aboutPage.board.description')}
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
                      className="w-64 h-64 mx-auto rounded-full overflow-hidden bg-gradient-to-br from-blue-400 to-blue-500 p-1"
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
                  <p className="text-blue-500 font-medium mb-2">{member.role}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Partners Section */}
      <motion.section
        className="py-20 bg-white dark:bg-gray-900"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <motion.div className="text-center mb-16" variants={itemVariants}>
            <motion.div variants={itemVariants}>
              <Badge variant="secondary" className="w-fit mb-6">
                <span className="text-blue-500 font-semibold">Our Network</span>
              </Badge>
            </motion.div>

            <motion.h2
              className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}
              variants={itemVariants}
            >
              Partners
            </motion.h2>

            <motion.p
              className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto"
              variants={itemVariants}
            >
              We collaborate with trusted organizations to deliver the best cybersecurity solutions.
            </motion.p>
          </motion.div>

          <div className="flex flex-wrap justify-center items-center gap-12 lg:gap-20">
            {/* Partner 1: PLAI */}
            <motion.div
              variants={cardVariants}
              whileHover={{ scale: 1.08, y: -6, transition: { duration: 0.3 } }}
              className="group"
            >
              <div className="bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-8 shadow-md hover:shadow-xl transition-all duration-300 flex items-center justify-center w-56 h-40">
                <Image
                  src="/partner/PLAI-full-logo-vertikal_upscaled.png"
                  alt="PLAI Partner Logo"
                  width={160}
                  height={100}
                  className="object-contain max-h-24 w-auto filter dark:brightness-90 group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            </motion.div>

            {/* Partner 2: Madhava */}
            <motion.div
              variants={cardVariants}
              whileHover={{ scale: 1.08, y: -6, transition: { duration: 0.3 } }}
              className="group"
            >
              <div className="bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-8 shadow-md hover:shadow-xl transition-all duration-300 flex items-center justify-center w-56 h-40">
                <Image
                  src="/partner/Madhava detail logo_2.png"
                  alt="Madhava Partner Logo"
                  width={160}
                  height={100}
                  className="object-contain max-h-24 w-auto filter dark:brightness-90 group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            </motion.div>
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
                <span className="text-blue-500 font-semibold">{t('aboutPage.values.badge')}</span>
              </Badge>
            </motion.div>

            <motion.h2
              className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}
              variants={itemVariants}
            >
              {t('aboutPage.values.title')}
            </motion.h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: Shield,
                title: t('aboutPage.values.securityFirst.title'),
                description: t('aboutPage.values.securityFirst.description')
              },
              {
                icon: Target,
                title: t('aboutPage.values.excellence.title'),
                description: t('aboutPage.values.excellence.description')
              },
              {
                icon: Users,
                title: t('aboutPage.values.clientFocus.title'),
                description: t('aboutPage.values.clientFocus.description')
              },
              {
                icon: CheckCircle,
                title: t('aboutPage.values.integrity.title'),
                description: t('aboutPage.values.integrity.description')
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
                    className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mx-auto"
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                  >
                    <IconComponent className="h-8 w-8 text-blue-500" />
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
