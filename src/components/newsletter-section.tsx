"use client";

import { Poppins } from "next/font/google";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight } from "lucide-react";
import { useState } from "react";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const navigationItems = [
  { name: "Home", active: true },
  { name: "About Us", active: false },
  { name: "Services", active: false },
  { name: "Process", active: false },
];

export default function NewsletterSection() {
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle newsletter subscription
    console.log("Newsletter subscription:", email);
    setEmail("");
  };

  return (
    <section className="relative py-20 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-8 lg:px-16 xl:px-24">
        <div className="grid lg:grid-cols-2 gap-16 items-start">
          {/* Left Content */}
          <div className="space-y-8">
            <div className="space-y-6">
              <h2 className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white leading-tight`}>
                Building Tomorrow&apos;s
                <br />
                Success Stories
              </h2>
              
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <span className="text-gray-600 dark:text-gray-400">Home</span>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-2 h-2 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
                  <span className="text-gray-600 dark:text-gray-400">About Us</span>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-2 h-2 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
                  <span className="text-gray-600 dark:text-gray-400">Services</span>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-2 h-2 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
                  <span className="text-gray-600 dark:text-gray-400">Process</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Content - Newsletter */}
          <div className="space-y-8">
            <div className="space-y-4">
              <h3 className="text-2xl font-semibold text-gray-900 dark:text-white">
                Subscribe to
                <br />
                our newsletter
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="relative">
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pr-12 py-6 text-lg bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-500 rounded-xl"
                    required
                  />
                </div>
                
                <Button 
                  type="submit"
                  className="w-12 h-12 bg-blue-600 hover:bg-blue-700 rounded-xl p-0 shadow-lg hover:shadow-xl transition-all duration-300 group"
                >
                  <ArrowRight className="h-5 w-5 text-white group-hover:translate-x-1 transition-transform" />
                </Button>
              </form>
            </div>
          </div>
        </div>

        {/* Large Background Text */}
        <div className="mt-20 relative overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center">
            <h1 className={`${poppins.className} text-8xl lg:text-9xl xl:text-[12rem] font-bold text-gray-100 dark:text-gray-800/30 select-none leading-none tracking-wider`}>
              MANUFACTURER
            </h1>
          </div>
          
          {/* Overlay content */}
          <div className="relative z-10 py-16">
            <div className="text-center space-y-4">
              <div className="inline-flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                <span className="text-sm">Building Excellence Since 2003</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
