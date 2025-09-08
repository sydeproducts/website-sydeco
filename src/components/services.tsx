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

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const services = [
  {
    id: 1,
    title: "Network Security",
    description: "Advanced firewall protection and network monitoring to safeguard your infrastructure.",
    icon: Shield,
  },
  {
    id: 2,
    title: "Data Encryption",
    description: "End-to-end encryption solutions protecting sensitive data across all platforms.",
    icon: Lock,
  },
  {
    id: 3,
    title: "Threat Monitoring",
    description: "24/7 security operations center with real-time threat detection and response.",
    icon: Eye,
  },
  {
    id: 4,
    title: "Incident Response",
    description: "Rapid incident response and forensic analysis to minimize security breaches.",
    icon: AlertTriangle,
  },
  {
    id: 5,
    title: "Security Training",
    description: "Comprehensive cybersecurity awareness training for your team and employees.",
    icon: Users,
  },
];

export default function Services() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLargeScreen, setIsLargeScreen] = useState(false);
  
  useEffect(() => {
    const checkScreenSize = () => {
      setIsLargeScreen(window.innerWidth >= 1024);
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);
  
  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % Math.ceil(services.length / 4));
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + Math.ceil(services.length / 4)) % Math.ceil(services.length / 4));
  };

  const visibleServices = isLargeScreen ? services.slice(currentIndex * 4, currentIndex * 4 + 4) : services.slice(0, 4);

  return (
    <section className="relative py-20 bg-gray-900 dark:bg-black overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }} />   
      </div>

      <div className="container mx-auto px-8 lg:px-16 xl:px-24 relative z-10">
        {/* Header Section */}
        <div className="mb-16">
          <Badge variant="secondary" className="w-fit mb-6 bg-orange-500/20 border-orange-500/30">
            <span className="text-orange-400 font-semibold">Our Services</span>
          </Badge>
          
          <h2 className={`${poppins.className} text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight max-w-2xl`}>
            Comprehensive
            <br />
            Cybersecurity
            <br />
            Services
          </h2>
        </div>

        {/* Services Grid */}
        <div className="relative">
          {/* Navigation Arrows */}
          <button
            onClick={prevSlide}
            className="absolute -left-4 top-1/2 transform -translate-y-1/2 z-10 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white p-3 rounded-full transition-all duration-300 hidden lg:flex"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          
          <button
            onClick={nextSlide}
            className="absolute -right-4 top-1/2 transform -translate-y-1/2 z-10 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white p-3 rounded-full transition-all duration-300 hidden lg:flex"
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          {/* Services Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {visibleServices.map((service) => {
              const IconComponent = service.icon;
              return (
                <Card key={service.id} className="p-8 bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all duration-300 group">
                  <div className="space-y-6">
                    {/* Icon */}
                    <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center group-hover:bg-orange-500/20 transition-all duration-300">
                      <IconComponent className="h-8 w-8 text-white group-hover:text-orange-400 transition-all duration-300" />
                    </div>
                    
                    {/* Content */}
                    <div className="space-y-3">
                      <h3 className="text-xl font-semibold text-white group-hover:text-orange-400 transition-colors duration-300">
                        {service.title}
                      </h3>
                      <p className="text-gray-400 text-sm leading-relaxed">
                        {service.description}
                      </p>
                    </div>
                    
                    {/* Hover indicator */}
                    <div className="w-12 h-1 bg-orange-500 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0"></div>
                  </div>
                </Card>
              );
            })}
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
                        <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center group-hover:bg-orange-500/20 transition-all duration-300 mx-auto">
                          <FifthServiceIcon className="h-8 w-8 text-white group-hover:text-orange-400 transition-all duration-300" />
                        </div>
                        
                        {/* Content */}
                        <div className="space-y-3 text-center">
                          <h3 className="text-xl font-semibold text-white group-hover:text-orange-400 transition-colors duration-300">
                            {services[4].title}
                          </h3>
                          <p className="text-gray-400 text-sm leading-relaxed">
                            {services[4].description}
                          </p>
                        </div>
                        
                        {/* Hover indicator */}
                        <div className="w-12 h-1 bg-orange-500 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 mx-auto"></div>
                      </div>
                    </Card>
                  );
                })()}
              </div>
            </div>
          )}
        </div>

        {/* Slide Indicators for Desktop */}
        {isLargeScreen && Math.ceil(services.length / 4) > 1 && (
          <div className="flex justify-center mt-12 space-x-2">
            {Array.from({ length: Math.ceil(services.length / 4) }).map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  index === currentIndex 
                    ? 'bg-orange-500 scale-125' 
                    : 'bg-white/30 hover:bg-white/50'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
