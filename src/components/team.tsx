"use client";

import { Poppins } from "next/font/google";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const teamMembers = [
  {
    id: 1,
    name: "John Anderson",
    role: "Security Architect",
    image: "/api/placeholder/80/80",
  },
  {
    id: 2,
    name: "Sarah Wilson",
    role: "SOC Manager",
    image: "/api/placeholder/80/80",
  },
  {
    id: 3,
    name: "Michael Chen",
    role: "Penetration Tester",
    image: "/api/placeholder/80/80",
  },
  {
    id: 4,
    name: "Emma Rodriguez",
    role: "Compliance Officer",
    image: "/api/placeholder/80/80",
  },
];

const statistics = [
  {
    value: "99.9%",
    label: "Security uptime guarantee",
    color: "text-orange-500",
  },
  {
    value: "24/7",
    label: "Threat monitoring coverage",
    color: "text-blue-600",
  },
];

export default function Team() {
  return (
    <section className="relative py-20 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }} />   
      </div>

      <div className="container mx-auto px-8 lg:px-16 xl:px-24 relative z-10">
        {/* Header Section */}
        <div className="text-center mb-16">
          <Badge variant="secondary" className="w-fit mb-6">
            <span className="text-orange-500 font-semibold">About Us</span>
          </Badge>
          
          <h2 className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight`}>
            Trusted cybersecurity partner for over{" "}
            <span className="text-orange-500">15 years</span>
            <br />
            <span className="text-gray-400 dark:text-gray-500">of security excellence</span>
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <div className="space-y-12">
            {/* Team Member Profiles */}
            <div className="grid grid-cols-2 gap-6">
              {teamMembers.map((member) => (
                <Card key={member.id} className="p-6 bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all duration-300 group">
                  <div className="flex flex-col items-center text-center space-y-4">
                    <div className="relative">
                      <div className="w-20 h-20 rounded-full overflow-hidden bg-gradient-to-br from-orange-400 to-blue-500 p-1">
                        <div className="w-full h-full rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                          <div className="w-12 h-12 bg-gray-400 dark:bg-gray-600 rounded-full opacity-60"></div>
                        </div>
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white dark:border-gray-800"></div>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
                        {member.name}
                      </h4>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {member.role}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {/* Description */}
            <div className="space-y-6">
              <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
                We&apos;re committed to security, innovation, and protecting your digital assets.
              </p>
              
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                Our company specializes in delivering comprehensive cybersecurity solutions tailored to meet the diverse needs of enterprises, from financial services to healthcare.
              </p>

              {/* Statistics */}
              <div className="grid grid-cols-2 gap-8 pt-8">
                {statistics.map((stat, index) => (
                  <div key={index} className="text-center lg:text-left">
                    <div className={`text-4xl lg:text-5xl font-bold ${stat.color} mb-2`}>
                      {stat.value}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400 leading-tight">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Content - Worker Image */}
          <div className="relative">
            <Card className="relative overflow-hidden rounded-3xl shadow-2xl bg-white/10 backdrop-blur-sm border border-white/20">
              <div className="aspect-[3/4] relative">
                {/* Main Worker Image */}
                <div className="w-full h-full bg-gradient-to-br from-orange-100 to-blue-100 dark:from-orange-900/20 dark:to-blue-900/20 flex items-center justify-center">
                  <div className="text-center space-y-6 p-8">
                    {/* Worker Illustration */}
                    <div className="flex justify-center mb-8">
                      <div className="relative">
                        {/* Worker figure with safety vest */}
                        <div className="w-32 h-40 bg-gradient-to-b from-orange-500 to-orange-600 rounded-t-full rounded-b-lg flex flex-col items-center justify-end pb-4 shadow-lg">
                          {/* Head */}
                          <div className="w-12 h-12 bg-orange-300 rounded-full mb-2 flex items-center justify-center">
                            <div className="w-8 h-8 bg-white rounded-full opacity-80"></div>
                          </div>
                          {/* Safety vest details */}
                          <div className="flex space-x-1 mb-2">
                            <div className="w-2 h-2 bg-yellow-300 rounded-full"></div>
                            <div className="w-2 h-2 bg-yellow-300 rounded-full"></div>
                          </div>
                          {/* High-vis stripes */}
                          <div className="w-24 h-1 bg-yellow-300 rounded mb-1"></div>
                          <div className="w-20 h-1 bg-yellow-300 rounded"></div>
                        </div>
                        
                        {/* Hard hat */}
                        <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-14 h-8 bg-yellow-400 rounded-t-full shadow-md"></div>
                        
                        {/* Clipboard/tablet */}
                        <div className="absolute -right-4 top-8 w-8 h-10 bg-gray-800 rounded shadow-lg flex items-center justify-center">
                          <div className="w-6 h-8 bg-blue-500 rounded opacity-80"></div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Security Excellence
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        Security-first approach in all operations
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quality Badge */}
                <div className="absolute top-6 right-6 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-xs font-semibold text-gray-900 dark:text-white">
                      ISO 27001 Certified
                    </span>
                  </div>
                </div>

                {/* Safety Record Badge */}
                <div className="absolute bottom-6 left-6 bg-orange-500/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg">
                  <div className="text-center">
                    <div className="text-lg font-bold text-white">15+</div>
                    <div className="text-xs text-orange-100">Years Security</div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
