"use client";

import { Poppins } from "next/font/google";
import { Card } from "@/components/ui/card";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { useState } from "react";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const customerStories = [
  {
    id: 1,
    name: "Emily Davis",
    title: "CISO at",
    company: "FinSecure Bank",
    image: "/api/placeholder/200/200",
    quote: "Exploring the Transformative Impact of Advanced Cybersecurity on Digital Banking Excellence",
    isVideo: true,
  },
  {
    id: 2,
    name: "John Smith",
    title: "IT Security Manager",
    company: "TechCorp Industries",
    image: "/api/placeholder/200/200",
    quote: "Their proactive threat detection and rapid response exceeded our security expectations.",
    isVideo: false,
  },
  {
    id: 3,
    name: "Jane Doe",
    title: "Compliance Director",
    company: "Healthcare Plus",
    image: "/api/placeholder/200/200",
    quote: "Outstanding security compliance and incident response. A true partner in our protection.",
    isVideo: false,
  },
];

export default function CustomerStories() {
  const [currentStory, setCurrentStory] = useState(0);

  const nextStory = () => {
    setCurrentStory((prev) => (prev + 1) % customerStories.length);
  };

  const prevStory = () => {
    setCurrentStory((prev) => (prev - 1 + customerStories.length) % customerStories.length);
  };

  return (
    <section className="relative py-20 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }} />   
      </div>

      <div className="container mx-auto px-8 lg:px-16 xl:px-24 relative z-10">
        {/* Header */}
        <div className="mb-16">
          <h2 className={`${poppins.className} text-4xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-2`}>
            Customer
          </h2>
          <div className="flex items-center space-x-3">
            <h2 className={`${poppins.className} text-4xl lg:text-6xl font-bold text-gray-400 dark:text-gray-500`}>
              Stories
            </h2>
            <div className="w-8 h-2 bg-orange-500 rounded-full transform rotate-12"></div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mt-6 max-w-md">
            Exploring the Transformative Impact of Advanced Cybersecurity on Business Excellence
          </p>
        </div>

        {/* Navigation */}
        <div className="flex justify-end mb-8 space-x-4">
          <button
            onClick={prevStory}
            className="w-12 h-12 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 group"
          >
            <ChevronLeft className="h-5 w-5 text-gray-600 dark:text-gray-400 group-hover:text-blue-600 transition-colors" />
          </button>
          <button
            onClick={nextStory}
            className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300"
          >
            <ChevronRight className="h-5 w-5 text-white" />
          </button>
        </div>

        {/* Stories Grid */}
        <div className="grid md:grid-cols-3 gap-8">
          {customerStories.map((story, index) => (
            <Card 
              key={story.id} 
              className={`relative overflow-hidden transition-all duration-500 ${
                index === 0 
                  ? 'md:col-span-2 aspect-[16/10]' 
                  : 'aspect-[4/5]'
              } ${
                index === currentStory 
                  ? 'ring-2 ring-blue-500 shadow-2xl' 
                  : 'shadow-lg hover:shadow-xl'
              }`}
            >
              {/* Background Image */}
              <div className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800">
                {/* Placeholder for customer image */}
                <div className="w-full h-full flex items-center justify-center">
                  {index === 0 ? (
                    // Main featured story
                    <div className="relative w-full h-full bg-gradient-to-br from-blue-100 to-orange-100 dark:from-blue-900/20 dark:to-orange-900/20 flex items-center justify-center">
                      {/* Worker illustration for main story */}
                      <div className="relative">
                        <div className="w-32 h-40 bg-gradient-to-b from-yellow-400 to-yellow-500 rounded-t-full rounded-b-lg flex flex-col items-center justify-end pb-4 shadow-lg">
                          <div className="w-16 h-16 bg-yellow-200 rounded-full mb-4 flex items-center justify-center">
                            <div className="w-12 h-12 bg-white rounded-full opacity-80"></div>
                          </div>
                        </div>
                        {/* Hard hat */}
                        <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-16 h-10 bg-yellow-400 rounded-t-full shadow-md"></div>
                        {/* Play button for video */}
                        {story.isVideo && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center shadow-lg">
                              <Play className="h-6 w-6 text-blue-600 ml-1" />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    // Side stories with different worker illustrations
                    <div className="w-full h-full bg-gradient-to-br from-gray-100 to-blue-100 dark:from-gray-800/20 dark:to-blue-900/20 flex items-center justify-center">
                      <div className="relative">
                        <div className={`w-24 h-32 ${index === 1 ? 'bg-gradient-to-b from-white to-gray-100' : 'bg-gradient-to-b from-blue-500 to-blue-600'} rounded-t-full rounded-b-lg flex flex-col items-center justify-end pb-3 shadow-lg`}>
                          <div className="w-12 h-12 bg-gray-200 rounded-full mb-3 flex items-center justify-center">
                            <div className="w-8 h-8 bg-gray-400 rounded-full opacity-60"></div>
                          </div>
                        </div>
                        {/* Hard hat */}
                        <div className={`absolute -top-1 left-1/2 transform -translate-x-1/2 w-12 h-8 ${index === 1 ? 'bg-white' : 'bg-white'} rounded-t-full shadow-md`}></div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Content Overlay */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6">
                <div className="text-white">
                  <h3 className="font-semibold text-lg mb-1">{story.name}</h3>
                  <p className="text-gray-200 text-sm mb-3">{story.title}</p>
                  {index === 0 && (
                    <p className="text-gray-300 text-sm leading-relaxed">
                      {story.quote}
                    </p>
                  )}
                </div>
              </div>

              {/* Video icon for main story */}
              {story.isVideo && index === 0 && (
                <div className="absolute top-6 right-6">
                  <div className="w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                    <Play className="h-4 w-4 text-white" />
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>

        {/* Story Indicators */}
        <div className="flex justify-center mt-8 space-x-2">
          {customerStories.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentStory(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentStory 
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
