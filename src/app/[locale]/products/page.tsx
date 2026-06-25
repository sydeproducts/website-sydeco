"use client"

import Image from "next/image";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Poppins } from "next/font/google";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  CheckCircle,
  ArrowRight,
  Zap
} from "lucide-react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import Link from "next/link";
import { featuredProducts } from "@/data/products";
import { useTranslations } from 'next-intl';

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function ProductsPage() {
  const t = useTranslations();
  const heroRef = useRef(null);
  const featuredRef = useRef(null);
  const ctaRef = useRef(null);

  const heroInView = useInView(heroRef, { once: true, margin: "-100px" });
  const featuredInView = useInView(featuredRef, { once: true, margin: "-100px" });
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
                <span className="text-blue-500 font-semibold">{t('productsPage.hero.badge')}</span>
              </Badge>
            </motion.div>
            
            <motion.h1 
              className={`${poppins.className} text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight`}
              variants={itemVariants}
            >
              {t('productsPage.hero.title').split('\n').map((line, index) => (
                <span key={index}>
                  {index === 1 ? (
                    <motion.span
                      className="text-blue-500"
                      initial={{ scale: 1 }}
                      animate={{ scale: [1, 1.02, 1] }}
                      transition={{ duration: 3, repeat: Infinity }}
                    >
                      {line}
                    </motion.span>
                  ) : (
                    line
                  )}
                  {index < t('productsPage.hero.title').split('\n').length - 1 && <br />}
                </span>
              ))}
            </motion.h1>
            
            <motion.p 
              className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl mx-auto"
              variants={itemVariants}
            >
              {t('productsPage.hero.description')}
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
              {t('productsPage.featured.title')}
            </motion.h2>
            <motion.p 
              className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto"
              variants={itemVariants}
            >
              {t('productsPage.featured.description')}
            </motion.p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.map((product, index) => {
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
                  <Link href={`/products/${product.slug}`}>
                    <Card className="relative p-6 hover:shadow-xl transition-all duration-300 group h-full overflow-hidden cursor-pointer">
                    {/* Badge */}
                    <div className="absolute top-4 right-4">
                        <Badge variant="secondary" className="bg-blue-500 text-white">
                        {product.badge}
                      </Badge>
                    </div>

                      {/* Product Image/Icon */}
                    <div className="w-full h-48 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 rounded-lg mb-6 flex items-center justify-center">
                        {product.useIconInsteadOfImage ? (
                          <product.icon className="h-24 w-24 text-blue-500" />
                        ) : (
                            <Image src={product.image} alt={product.name} width={300} height={300} />
                        )}
                    </div>

                    {/* Product Info */}
                      <div className="flex flex-col h-full space-y-4">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <Badge variant="outline" className="text-xs">
                            {product.category}
                          </Badge>
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                          {product.name}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 text-sm">
                          {product.description}
                        </p>
                      </div>

                      {/* Features */}
                        <div className="space-y-2 flex-grow">
                          <h4 className="font-medium text-gray-900 dark:text-white text-sm">{t('productsPage.featured.keyFeatures')}</h4>
                        <ul className="space-y-1">
                          {(product.slug === "contract-risk-analyzer" ? product.features : product.features.slice(0, 3)).map((feature, featureIndex) => (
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
                        <div className="flex items-center justify-end pt-4 border-t border-gray-200 dark:border-gray-700 mt-auto">
                        <motion.div
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                            <Button className="bg-blue-500 hover:bg-blue-600 text-white">
                              {t('productsPage.featured.viewDetails')}
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Button>
                        </motion.div>
                      </div>
                    </div>
                  </Card>
                  </Link>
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
              {t('productsPage.cta.title')}
            </motion.h2>
            
            <motion.p 
              className="text-xl text-gray-600 dark:text-gray-300 mb-8 leading-relaxed"
              variants={itemVariants}
            >
              {t('productsPage.cta.description')}
            </motion.p>

            <motion.div 
              className="flex flex-col sm:flex-row gap-4 justify-center"
              variants={itemVariants}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button size="lg" className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-6 rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300">
                  {t('productsPage.cta.requestDemo')}
                  <Zap className="ml-2 h-5 w-5" />
                </Button>
              </motion.div>
              {/* <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  variant="outline"
                  size="lg"
                  className="border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 px-8 py-6 rounded-full text-lg font-semibold transition-all duration-300"
                >
                  {t('productsPage.cta.downloadCatalog')}
                  <Download className="ml-2 h-5 w-5" />
                </Button>
              </motion.div> */}
            </motion.div>

            <motion.div 
              className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 pt-16 border-t border-gray-200 dark:border-gray-700"
              variants={containerVariants}
            >
              {[
                { value: t('productsPage.cta.stats.products.value'), label: t('productsPage.cta.stats.products.label'), color: "text-blue-500" },
                { value: t('productsPage.cta.stats.deployments.value'), label: t('productsPage.cta.stats.deployments.label'), color: "text-blue-600" },
                { value: t('productsPage.cta.stats.satisfaction.value'), label: t('productsPage.cta.stats.satisfaction.label'), color: "text-green-500" }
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
