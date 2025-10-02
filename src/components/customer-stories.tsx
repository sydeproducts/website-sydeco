"use client";

import { Poppins } from "next/font/google";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, Play, Quote, Star } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useTranslations } from 'next-intl';

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});


export default function CustomerStories() {
  const t = useTranslations();
  const [currentStory, setCurrentStory] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const customerStories = [
    {
      id: 1,
      name: t('customerStories.stories.emilyDavis.name'),
      title: t('customerStories.stories.emilyDavis.title'),
      company: t('customerStories.stories.emilyDavis.company'),
      image: "https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=880&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      quote: t('customerStories.stories.emilyDavis.quote'),
      isVideo: true,
      rating: 5,
      industry: t('customerStories.stories.emilyDavis.industry')
    },
    {
      id: 2,
      name: t('customerStories.stories.johnSmith.name'),
      title: t('customerStories.stories.johnSmith.title'),
      company: t('customerStories.stories.johnSmith.company'),
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=200&q=80",
      quote: t('customerStories.stories.johnSmith.quote'),
      isVideo: false,
      rating: 5,
      industry: t('customerStories.stories.johnSmith.industry')
    },
    {
      id: 3,
      name: t('customerStories.stories.janeDoe.name'),
      title: t('customerStories.stories.janeDoe.title'),
      company: t('customerStories.stories.janeDoe.company'),
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=200&q=80",
      quote: t('customerStories.stories.janeDoe.quote'),
      isVideo: false,
      rating: 5,
      industry: t('customerStories.stories.janeDoe.industry')
    },
    {
      id: 4,
      name: t('customerStories.stories.michaelChenCustomer.name'),
      title: t('customerStories.stories.michaelChenCustomer.title'),
      company: t('customerStories.stories.michaelChenCustomer.company'),
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=200&q=80",
      quote: t('customerStories.stories.michaelChenCustomer.quote'),
      isVideo: false,
      rating: 5,
      industry: t('customerStories.stories.michaelChenCustomer.industry')
    },
    {
      id: 5,
      name: t('customerStories.stories.sarahWilsonCustomer.name'),
      title: t('customerStories.stories.sarahWilsonCustomer.title'),
      company: t('customerStories.stories.sarahWilsonCustomer.company'),
      image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=200&q=80",
      quote: t('customerStories.stories.sarahWilsonCustomer.quote'),
      isVideo: false,
      rating: 5,
      industry: t('customerStories.stories.sarahWilsonCustomer.industry')
    },
  ];

  // Auto-play carousel
  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentStory((prev) => (prev + 1) % customerStories.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, customerStories.length]);

  const nextStory = () => {
    setCurrentStory((prev) => (prev + 1) % customerStories.length);
  };

  const prevStory = () => {
    setCurrentStory((prev) => (prev - 1 + customerStories.length) % customerStories.length);
  };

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
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.5 }
    }
  };

  return (
    <motion.section
      className="relative py-20 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 overflow-hidden"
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

      <div className="container mx-auto px-8 lg:px-16 xl:px-24 relative z-10">
        {/* Header */}
        <motion.div className="mb-16" variants={itemVariants}>
          <motion.div variants={itemVariants} className="mb-6">
            <Badge variant="secondary" className="w-fit bg-blue-500/20 border-blue-500/30">
              <span className="text-blue-600 font-semibold">{t('customerStories.badge')}</span>
            </Badge>
          </motion.div>

          <motion.h2
            className={`${poppins.className} text-4xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-2`}
            variants={itemVariants}
          >
            {t('customerStories.title')}
          </motion.h2>
          <motion.div className="flex items-center space-x-3" variants={itemVariants}>
            <h2 className={`${poppins.className} text-4xl lg:text-6xl font-bold text-gray-400 dark:text-gray-500`}>
              {t('customerStories.titleGray')}
            </h2>
            <div className="w-8 h-2 bg-blue-500 rounded-full transform rotate-12"></div>
          </motion.div>
          <motion.p
            className="text-gray-600 dark:text-gray-400 mt-6 max-w-2xl text-lg leading-relaxed"
            variants={itemVariants}
          >
            {t('customerStories.description')}
          </motion.p>
        </motion.div>

        {/* Navigation */}
        <motion.div
          className="flex justify-between items-center mb-12"
          variants={itemVariants}
        >
          <div className="flex items-center space-x-4">
            <motion.button
              onClick={prevStory}
              className="w-12 h-12 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 group"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <ChevronLeft className="h-5 w-5 text-gray-600 dark:text-gray-400 group-hover:text-blue-600 transition-colors" />
            </motion.button>
            <motion.button
              onClick={nextStory}
              className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <ChevronRight className="h-5 w-5 text-white" />
            </motion.button>
          </div>

          <div className="text-right">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {t('customerStories.pagination', { current: currentStory + 1, total: customerStories.length })}
            </p>
          </div>
        </motion.div>

        {/* Stories Grid */}
        <motion.div
          className="grid lg:grid-cols-3 gap-8"
          variants={itemVariants}
          onMouseEnter={() => setIsAutoPlaying(false)}
          onMouseLeave={() => setIsAutoPlaying(true)}
        >
          <AnimatePresence mode="wait">
            {customerStories.map((story, index) => (
              <motion.div
                key={`${story.id}-${currentStory}`}
                variants={cardVariants}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`${index === 0
                  ? 'lg:col-span-2'
                  : ''
                  }`}
              >
                <Card
                  className={`relative overflow-hidden transition-all duration-500 group h-full ${index === currentStory
                    ? 'ring-2 ring-blue-500 shadow-2xl scale-105'
                    : 'shadow-lg hover:shadow-xl'
                    }`}
                >
                  {/* Background Image */}
                  <div className="absolute inset-0">
                    <Image
                      src={story.image}
                      alt={story.name}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                  </div>

                  {/* Content Overlay */}
                  <div className="relative z-10 p-8 h-full flex flex-col justify-end">
                    <div className="text-white">
                      {/* Industry Badge */}
                      <Badge
                        variant="secondary"
                        className="mb-4 bg-white/20 text-white border-white/30"
                      >
                        {story.industry}
                      </Badge>

                      {/* Rating */}
                      <div className="flex items-center mb-4">
                        {[...Array(story.rating)].map((_, i) => (
                          <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                        ))}
                      </div>

                      {/* Quote */}
                      <blockquote className="text-lg leading-relaxed mb-6">
                        <Quote className="h-6 w-6 text-bluew-400 mb-2" />
                        <p className="italic">&ldquo;{story.quote}&rdquo;</p>
                      </blockquote>

                      {/* Customer Info */}
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white/30 relative">
                          <Image
                            src={story.image}
                            alt={story.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">{story.name}</h3>
                          <p className="text-gray-200 text-sm">{story.title}</p>
                          <p className="text-bluew-400 text-sm font-medium">{story.company}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Video Play Button */}
                  {story.isVideo && (
                    <div className="absolute top-6 right-6 z-20">
                      <motion.div
                        className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center cursor-pointer hover:bg-white/30 transition-all duration-300"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <Play className="h-5 w-5 text-white ml-1" />
                      </motion.div>
                    </div>
                  )}
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Story Indicators */}
        <motion.div
          className="flex justify-center mt-12 space-x-3"
          variants={itemVariants}
        >
          {customerStories.map((_, index) => (
            <motion.button
              key={index}
              onClick={() => setCurrentStory(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentStory 
                  ? 'bg-blue-600 scale-125' 
                  : 'bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500'
              }`}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.8 }}
            />
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
}
