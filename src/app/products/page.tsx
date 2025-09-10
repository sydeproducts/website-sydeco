"use client"

import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Poppins } from "next/font/google";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Shield, 
  Lock, 
  Eye, 
  AlertTriangle, 
  Server,
  Cloud,
  Smartphone,
  FileText,
  Settings,
  CheckCircle,
  ArrowRight,
  Download,
  Star,
  Users,
  Zap
} from "lucide-react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const featuredProducts = [
  {
    id: 1,
    name: "Archangel",
    category: "Firewall",
    description: "The intelligent firewall solution with AI-driven threat detection and real-time monitoring.",
    price: "$299/month",
    rating: 4.9,
    reviews: 1250,
    features: [
      "AI-Powered Threat Detection",
      "Real-time Network Monitoring",
      "Advanced Firewall Protection",
      "Intrusion Prevention System",
      "24/7 Security Operations Center"
    ],
    icon: Shield,
    badge: "Most Popular",
    image: "/api/placeholder/400/250"
  },
  {
    id: 2,
    name: "Sydecloud",
    category: "Private Cloud Storage",
    description: "The secure and scalable cloud storage solution with end-to-end encryption and real-time monitoring.",
    price: "$199/month",
    rating: 4.8,
    reviews: 890,
    features: [
      "End-to-End Encryption",
      "Automated Backup Systems",
      "Compliance Management",
      "Data Loss Prevention",
      "Secure Cloud Storage"
    ],
    icon: Lock,
    badge: "Enterprise Choice",
    image: "/api/placeholder/400/250"
  },
  {
    id: 3,
    name: "RitAPI",
    category: "Web Application Firewall",
    description: "The comprehensive web application firewall with advanced threat intelligence and real-time monitoring.",
    price: "$399/month",
    rating: 4.9,
    reviews: 675,
    features: [
      "360° Threat Visibility",
      "Proactive Threat Hunting",
      "Behavioral Analytics",
      "Incident Response Automation",
      "Threat Intelligence Feeds"
    ],
    icon: Eye,
    badge: "Premium",
    image: "/api/placeholder/400/250"
  }
];

export default function ProductsPage() {
  const heroRef = useRef(null);
  const featuredRef = useRef(null);
  const catalogRef = useRef(null);
  const ctaRef = useRef(null);

  const heroInView = useInView(heroRef, { once: true, margin: "-100px" });
  const featuredInView = useInView(featuredRef, { once: true, margin: "-100px" });
  const catalogInView = useInView(catalogRef, { once: true, margin: "-100px" });
  const ctaInView = useInView(ctaRef, { once: true, margin: "-100px" });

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
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.5 }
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
                <span className="text-orange-500 font-semibold">Our Products</span>
              </Badge>
            </motion.div>
            
            <motion.h1 
              className={`${poppins.className} text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight`}
              variants={itemVariants}
            >
              Advanced
              <br />
              <motion.span 
                className="text-orange-500"
                initial={{ scale: 1 }}
                animate={{ scale: [1, 1.02, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                Cybersecurity Products
              </motion.span>
            </motion.h1>
            
            <motion.p 
              className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl mx-auto"
              variants={itemVariants}
            >
              Discover our comprehensive suite of cybersecurity products designed to protect your business from evolving threats with cutting-edge technology and innovative solutions.
            </motion.p>
          </div>
        </div>
      </motion.section>

      {/* Featured Products */}
      <motion.section 
        ref={featuredRef}
        className="py-20 bg-white dark:bg-gray-900"
        initial="hidden"
        animate={featuredInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <motion.div className="text-center mb-16" variants={itemVariants}>
            <motion.h2 
              className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}
              variants={itemVariants}
            >
              Featured Products
            </motion.h2>
            <motion.p 
              className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto"
              variants={itemVariants}
            >
              Our most popular and powerful cybersecurity solutions trusted by enterprises worldwide.
            </motion.p>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-8">
            {featuredProducts.map((product, index) => {
              const IconComponent = product.icon;
              return (
                <motion.div
                  key={product.id}
                  variants={cardVariants}
                  whileHover={{ 
                    scale: 1.02,
                    y: -5,
                    transition: { duration: 0.3 }
                  }}
                >
                  <Card className="relative p-6 hover:shadow-xl transition-all duration-300 group h-full overflow-hidden">
                    {/* Badge */}
                    <div className="absolute top-4 right-4">
                      <Badge variant="secondary" className="bg-orange-500 text-white">
                        {product.badge}
                      </Badge>
                    </div>

                    {/* Product Image Placeholder */}
                    <div className="w-full h-48 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 rounded-lg mb-6 flex items-center justify-center">
                      <motion.div
                        whileHover={{ rotate: 360 }}
                        transition={{ duration: 0.6 }}
                      >
                        <IconComponent className="h-16 w-16 text-orange-500" />
                      </motion.div>
                    </div>

                    {/* Product Info */}
                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <Badge variant="outline" className="text-xs">
                            {product.category}
                          </Badge>
                          <div className="flex items-center space-x-1">
                            <Star className="h-4 w-4 text-yellow-500 fill-current" />
                            <span className="text-sm font-medium">{product.rating}</span>
                            <span className="text-sm text-gray-500">({product.reviews})</span>
                          </div>
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                          {product.name}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 text-sm">
                          {product.description}
                        </p>
                      </div>

                      {/* Features */}
                      <div className="space-y-2">
                        <h4 className="font-medium text-gray-900 dark:text-white text-sm">Key Features:</h4>
                        <ul className="space-y-1">
                          {product.features.slice(0, 3).map((feature, featureIndex) => (
                            <motion.li 
                              key={featureIndex}
                              className="flex items-center space-x-2 text-sm"
                              initial={{ opacity: 0, x: -20 }}
                              animate={featuredInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
                              transition={{ delay: index * 0.1 + featureIndex * 0.05 }}
                            >
                              <CheckCircle className="h-3 w-3 text-green-500 flex-shrink-0" />
                              <span className="text-gray-600 dark:text-gray-400">{feature}</span>
                            </motion.li>
                          ))}
                        </ul>
                      </div>

                      {/* Price and Action */}
                      <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                        <div>
                          <p className="text-2xl font-bold text-gray-900 dark:text-white">
                            {product.price}
                          </p>
                        </div>
                        <motion.div
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Button className="bg-orange-500 hover:bg-orange-600 text-white">
                            Get Started
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Button>
                        </motion.div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* CTA Section */}
      <motion.section 
        ref={ctaRef}
        className="py-20 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800"
        initial="hidden"
        animate={ctaInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="text-center max-w-4xl mx-auto">
            <motion.h2 
              className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}
              variants={itemVariants}
            >
              Ready to Protect Your Business?
            </motion.h2>
            
            <motion.p 
              className="text-xl text-gray-600 dark:text-gray-300 mb-8 leading-relaxed"
              variants={itemVariants}
            >
              Contact our experts to find the perfect cybersecurity products for your organization&apos;s unique needs.
            </motion.p>

            <motion.div 
              className="flex flex-col sm:flex-row gap-4 justify-center"
              variants={itemVariants}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button size="lg" className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-6 rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300">
                  Request Demo
                  <Zap className="ml-2 h-5 w-5" />
                </Button>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button 
                  variant="outline" 
                  size="lg"
                  className="border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 px-8 py-6 rounded-full text-lg font-semibold transition-all duration-300"
                >
                  Download Catalog
                  <Download className="ml-2 h-5 w-5" />
                </Button>
              </motion.div>
            </motion.div>

            <motion.div 
              className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 pt-16 border-t border-gray-200 dark:border-gray-700"
              variants={containerVariants}
            >
              {[
                { value: "50+", label: "Security Products", color: "text-orange-500" },
                { value: "10K+", label: "Active Deployments", color: "text-blue-600" },
                { value: "99.9%", label: "Customer Satisfaction", color: "text-green-500" }
              ].map((stat, index) => (
                <motion.div 
                  key={index}
                  className="text-center"
                  variants={cardVariants}
                  whileHover={{ scale: 1.1, y: -5 }}
                >
                  <motion.div 
                    className={`text-3xl font-bold ${stat.color} mb-2`}
                    initial={{ scale: 0, rotate: 180 }}
                    animate={ctaInView ? { scale: 1, rotate: 0 } : { scale: 0, rotate: 180 }}
                    transition={{ delay: index * 0.2, duration: 0.8 }}
                  >
                    {stat.value}
                  </motion.div>
                  <div className="text-gray-600 dark:text-gray-400 text-sm">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </motion.section>

      <Footer />
    </div>
  );
}
