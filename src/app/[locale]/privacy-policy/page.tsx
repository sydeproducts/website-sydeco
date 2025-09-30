"use client";

import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Badge } from "@/components/ui/badge";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
export default function PrivacyPage() {
  const heroRef = useRef(null);
  const sectionsRef = useRef(null);

  const heroInView = useInView(heroRef, { once: true, margin: "-100px" });
  const sectionsInView = useInView(sectionsRef, { once: true, margin: "-100px" });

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
        className="relative pt-32 pb-20 bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-900 dark:to-blue-900/20 overflow-hidden"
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
                <span className="text-blue-500 font-semibold">Privacy Policy</span>
              </Badge>
            </motion.div>
            
            <motion.h1
              className="text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight"
              variants={itemVariants}
            >
              Privacy Policy<br />PT. Sydeco
            </motion.h1>
            
            <motion.p
              className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl mx-auto"
              variants={itemVariants}
            >
              We value your privacy and are committed to protecting the personal information you provide to us. This privacy policy explains how we collect, use, and protect your data.
            </motion.p>
          </div>
        </div>
      </motion.section>

      {/* Privacy Policy Content */}
      <motion.section
        ref={sectionsRef}
        className="py-20 bg-white dark:bg-gray-900"
        initial="hidden"
        animate={sectionsInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="max-w-4xl mx-auto">
            <motion.div
              variants={cardVariants}
              className="prose prose-lg max-w-none dark:prose-invert"
            >
              <div 
                className="text-gray-700 dark:text-gray-300 leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html: `
                    <h5 align="justify">
                      Privacy Policy
                      <br>
                      <br>
                      In general we never collect your personal data when you visit our websites or when you buy a product of PT SYDECO because you are the owner of the servers that will be installed in your premises and in which you will enter any data, private or not that you want.
                      <br>
                      <br>
                      PT SYDECO has no access to such data and in general to any device that is sold except the automatic update of the firewalls.
                      <br>
                      <br>
                      However data that you are giving when buying a product of PT SYDECO, such as your address, name, phone number or email address and bank references are deemed confidential and are never used by any third party or even by PT SYDECO unless you authorize such use as stipulated in the next section. They are kept safely in our company and will never leave it unless you claim to have them back.
                      <br>
                      <br>
                      You agree that we use your phone numbers and email addresses, to be able to contact you, send information on products and services that you might have interests on, or invite you to our promotions or surveys. You may request us to no longer us your Data for promotions or surveys by contacting&nbsp;our email address <a href="mailto:info@sydecloud.com">info@sydecloud.com</a>.
                      <br>
                      <br>
                      <b>Contact Us</b><br>
                      If you have other inquiries, comments, or suggestions, please send them via email to&nbsp;address info@sydecloud.com.
                    </h5>
                  `
                }}
              />
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Last Updated Notice */}
      <motion.section
        className="py-16 bg-gray-50 dark:bg-gray-800"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <motion.div
            className="text-center"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <p className="text-gray-500 dark:text-gray-400">
              Last updated: {new Date().toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </motion.div>
        </div>
      </motion.section>

      <Footer />
    </div>
  );
}
