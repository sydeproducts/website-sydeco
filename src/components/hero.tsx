"use client";

import { Poppins } from "next/font/google";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const heroSlides = [
  {
    id: 1,
    title: "Securing",
    subtitle: "Tomorrow",
    tagline: "Advanced Cybersecurity Solutions",
    description: "Comprehensive IT security services protecting your digital assets from evolving cyber threats.",
    image: "/api/placeholder/600/400",
    features: "24/7 threat monitoring and advanced security protocols",
    currentStep: "01",
    stepTitle: "Threat Assessment",
    totalSteps: "04"
  },
  {
    id: 2,
    title: "Protecting",
    subtitle: "Assets",
    tagline: "Enterprise Security Framework",
    description: "Robust security infrastructure with cutting-edge technology and expert threat intelligence.",
    image: "/api/placeholder/600/400",
    features: "Multi-layered defense systems for complete protection",
    currentStep: "02",
    stepTitle: "Security Implementation",
    totalSteps: "04"
  },
  {
    id: 3,
    title: "Defending",
    subtitle: "Excellence",
    tagline: "Continuous Security Monitoring",
    description: "Real-time threat detection and incident response ensuring your business stays secure.",
    image: "/api/placeholder/600/400",
    features: "Proactive monitoring and rapid incident response protocols",
    currentStep: "03",
    stepTitle: "Threat Response",
    totalSteps: "04"
  }
];

export default function Hero() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  // Auto-play carousel
  useEffect(() => {
    if (!isAutoPlaying) return;
    
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const currentSlideData = heroSlides[currentSlide];

  return (
    <section 
      className="relative min-h-screen flex items-center bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 overflow-hidden"
      onMouseEnter={() => setIsAutoPlaying(false)}
      onMouseLeave={() => setIsAutoPlaying(true)}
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
          <div className="space-y-8">
            {/* Badge */}
            <Badge variant="secondary" className="w-fit">
              <span className="text-orange-500 font-semibold">Security</span>
            </Badge>

            {/* Main Heading */}
            <div className="space-y-2">
              <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
                <span className={`${poppins.className} text-gray-900 dark:text-white`}>{currentSlideData.title}</span>
                <br />
                <span className={`${poppins.className} text-gray-400 dark:text-gray-500`}>{currentSlideData.subtitle}</span>
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300 font-medium">
                {currentSlideData.tagline}
              </p>
            </div>

            {/* Description */}
            <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed max-w-md">
              {currentSlideData.description}
            </p>

            {/* CTA Button */}
            <Button 
              size="lg" 
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300 group"
            >
              Get in touch
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>

          {/* Right Content */}
          <div className="relative">
            {/* Main Image Card */}
            <Card className="relative overflow-hidden rounded-3xl shadow-2xl bg-white/10 backdrop-blur-sm border border-white/20">
              <div className="aspect-[4/3] relative">
                {/* Placeholder for industrial workers image */}
                <div className="w-full h-full bg-gradient-to-br from-orange-100 to-blue-100 dark:from-orange-900/20 dark:to-blue-900/20 flex items-center justify-center">
                  <div className="text-center space-y-4 p-8">
                    {/* Industrial Workers Illustration */}
                    <div className="flex justify-center space-x-4 mb-6">
                      <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center">
                        <div className="w-8 h-8 bg-white rounded-full opacity-80"></div>
                      </div>
                      <div className="w-16 h-16 bg-green-400 rounded-full flex items-center justify-center">
                        <div className="w-8 h-8 bg-white rounded-full opacity-80"></div>
                      </div>
                    </div>
                    
                    {/* Tablet/Device Mockup */}
                    <div className="w-24 h-16 bg-gray-800 rounded-lg mx-auto flex items-center justify-center">
                      <div className="w-20 h-12 bg-blue-500 rounded opacity-80"></div>
                    </div>
                    
                    <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                      Cybersecurity Operations Center
                    </p>
                  </div>
                </div>

                {/* Feature Callout */}
                <div className="absolute top-4 right-4 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg max-w-xs">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    {currentSlideData.features}
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="flex items-center justify-between mt-16">
          {/* Process Steps */}
          <div className="flex items-center space-x-8">
            {heroSlides.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`flex items-center space-x-3 transition-all duration-300 ${
                  index === currentSlide 
                    ? 'text-gray-900 dark:text-white' 
                    : 'text-gray-400 dark:text-gray-600 hover:text-gray-600 dark:hover:text-gray-400'
                }`}
              >
                <span className={`text-2xl font-bold ${
                  index === currentSlide ? 'text-blue-600' : ''
                }`}>
                  0{index + 1}
                </span>
                {index === currentSlide && (
                  <span className="text-sm font-medium">
                    {currentSlideData.stepTitle}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Learn More Button */}
          <Button 
            variant="outline" 
            className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-gray-200 dark:border-gray-700 hover:bg-white/80 dark:hover:bg-gray-800/80 transition-all duration-300"
          >
            Learn More About Our Process
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>

        {/* Carousel Controls */}
        <div className="absolute right-8 top-1/2 transform -translate-y-1/2 flex flex-col space-y-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={prevSlide}
            className="bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm hover:bg-white/40 dark:hover:bg-gray-800/40 text-gray-700 dark:text-gray-300"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={nextSlide}
            className="bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm hover:bg-white/40 dark:hover:bg-gray-800/40 text-gray-700 dark:text-gray-300"
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>

        {/* Slide Indicators */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-2">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentSlide 
                  ? 'bg-blue-600 scale-125' 
                  : 'bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
